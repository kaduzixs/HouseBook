
package HouseBook.company.service;

import HouseBook.company.model.User.User;

import HouseBook.company.model.User.UserRepository;
import HouseBook.company.model.User.EmailActionToken;
import HouseBook.company.model.User.EmailActionTokenRepository;
import HouseBook.company.util.ImageSniffer;
import HouseBook.company.util.LoginAttempts;
import HouseBook.company.util.PasswordPolicy;
import jakarta.transaction.Transactional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.security.SecureRandom;
import java.security.MessageDigest;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.Duration;
import java.util.Base64;

@Service
public class UserService {
    private static final long MAX_PHOTO_SIZE = 2L * 1024 * 1024;
    private static final Set<String> ALLOWED_PHOTO_TYPES = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    /** Hash BCrypt falso: gasta o mesmo tempo quando o e-mail não existe, evitando descobrir contas pelo tempo de resposta. */
    private static final String DUMMY_HASH = "$2a$10$erB5dESMt6duLd/ZyhVvSOHP2OO..YZTTjmXYVXvkAszTQfGok.pG";
    private final LoginAttempts attempts = new LoginAttempts(5, 15L * 60 * 1000);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailActionTokenRepository tokenRepository;
    private final EmailDeliveryService emailDelivery;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       EmailActionTokenRepository tokenRepository, EmailDeliveryService emailDelivery) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenRepository = tokenRepository;
        this.emailDelivery = emailDelivery;
    }

    // Construtor mantido para testes unitários legados; a aplicação usa o construtor injetado pelo Spring.
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenRepository = null;
        this.emailDelivery = null;
    }

    private String normalizarEmail(String email) {
        return email == null ? "" : email.trim().toLowerCase(Locale.ROOT);
    }

    @Transactional
    public boolean register(String name, String email, String password, MultipartFile foto) {
        String nome = name == null ? "" : name.trim();
        String emailNormalizado = normalizarEmail(email);

        if (nome.isBlank() || nome.length() > 100) {
            throw new IllegalArgumentException("Informe um nome válido com até 100 caracteres.");
        }
        if (emailNormalizado.length() > 254 || !EMAIL_PATTERN.matcher(emailNormalizado).matches()) {
            throw new IllegalArgumentException("Informe um e-mail válido.");
        }
        String passwordError = PasswordPolicy.validate(password);
        if (passwordError != null) {
            throw new IllegalArgumentException(passwordError);
        }

        byte[] fotoBytes = null;
        String contentType = null;

        if (foto != null && !foto.isEmpty()) {
            if (foto.getSize() > MAX_PHOTO_SIZE) {
                throw new IllegalArgumentException("A foto deve ter no máximo 2 MB.");
            }
            contentType = foto.getContentType();
            if (contentType == null || !ALLOWED_PHOTO_TYPES.contains(contentType.toLowerCase(Locale.ROOT))) {
                throw new IllegalArgumentException("A foto deve ser JPG, PNG ou WEBP.");
            }
            try {
                fotoBytes = foto.getBytes();
            }
            catch (IOException ex) {
                throw new IllegalArgumentException("Não foi possível ler a foto enviada.");
            }
            contentType = ImageSniffer.detect(fotoBytes);
            if (contentType == null) {
                throw new IllegalArgumentException("O arquivo enviado não é uma imagem JPG, PNG ou WEBP válida.");
            }
        }

        if (userRepository.findByEmail(emailNormalizado).isPresent()) {
            return false;
        }

        try {
            User usuario = new User(nome, emailNormalizado, passwordEncoder.encode(password), fotoBytes, contentType);
            // Em produção, a conta só é ativada depois do clique no link enviado à caixa postal.
            usuario.setEmailVerified(tokenRepository == null);
            userRepository.saveAndFlush(usuario);
            if (tokenRepository != null && emailDelivery != null) {
                String rawToken = criarToken(usuario, EmailActionToken.Purpose.VERIFY_EMAIL, Duration.ofHours(24));
                emailDelivery.sendVerification(usuario.getEmail(), usuario.getName(), rawToken);
            }
            return true;
        }
        catch (DataIntegrityViolationException ex) {
            return false;
        }
    }

    public Optional<User> login(String email, String password) {
        if (email == null || password == null || email.isBlank() || password.isEmpty()) {
            return Optional.empty();
        }

        String key = normalizarEmail(email);
        long now = System.currentTimeMillis();
        if (attempts.isLocked(key, now)) {
            return Optional.empty();
        }

        Optional<User> found = userRepository.findByEmail(key);
        if (found.isEmpty()) {
            passwordEncoder.matches(password, DUMMY_HASH);
            attempts.recordFailure(key, now);
            return Optional.empty();
        }

        User usuario = found.get();
        boolean ok = usuario.isEmailVerified() && usuario.getPassword() != null && !usuario.getPassword().isBlank()
                && passwordEncoder.matches(password, usuario.getPassword());
        if (ok) {
            attempts.recordSuccess(key);
            return found;
        }
        attempts.recordFailure(key, now);
        return Optional.empty();
    }


    private String criarToken(User user, EmailActionToken.Purpose purpose, Duration validity) {
        byte[] bytes = new byte[32];
        SECURE_RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        tokenRepository.deleteByUserAndPurpose(user, purpose);
        tokenRepository.save(new EmailActionToken(user, hashToken(raw), purpose, Instant.now().plus(validity)));
        return raw;
    }

    private String hashToken(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return java.util.HexFormat.of().formatHex(digest);
        } catch (Exception ex) { throw new IllegalStateException("Não foi possível proteger o token.", ex); }
    }

    @Transactional
    public boolean verificarEmail(String rawToken) {
        if (rawToken == null || rawToken.isBlank() || tokenRepository == null) return false;
        EmailActionToken token = tokenRepository.findByTokenHashAndPurposeAndUsedAtIsNull(
                hashToken(rawToken), EmailActionToken.Purpose.VERIFY_EMAIL).orElse(null);
        if (token == null || token.getExpiresAt().isBefore(Instant.now())) return false;
        token.setUsedAt(Instant.now());
        token.getUser().setEmailVerified(true);
        userRepository.save(token.getUser());
        tokenRepository.save(token);
        return true;
    }

    @Transactional
    public void solicitarRedefinicao(String email) {
        String key = normalizarEmail(email);
        if (key.isBlank() || tokenRepository == null || emailDelivery == null) return;
        userRepository.findByEmail(key).ifPresent(user -> {
            String rawToken = criarToken(user, EmailActionToken.Purpose.RESET_PASSWORD, Duration.ofMinutes(30));
            emailDelivery.sendPasswordReset(user.getEmail(), user.getName(), rawToken);
        });
    }

    @Transactional
    public boolean redefinirSenha(String rawToken, String novaSenha) {
        String passwordError = PasswordPolicy.validate(novaSenha);
        if (passwordError != null) throw new IllegalArgumentException(passwordError);
        if (rawToken == null || rawToken.isBlank() || tokenRepository == null) return false;
        EmailActionToken token = tokenRepository.findByTokenHashAndPurposeAndUsedAtIsNull(
                hashToken(rawToken), EmailActionToken.Purpose.RESET_PASSWORD).orElse(null);
        if (token == null || token.getExpiresAt().isBefore(Instant.now())) return false;
        token.getUser().setPassword(passwordEncoder.encode(novaSenha));
        token.setUsedAt(Instant.now());
        userRepository.save(token.getUser());
        tokenRepository.save(token);
        return true;
    }

    @Transactional
    public User atualizarPerfil(Long id, String name, MultipartFile foto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado."));
        if (name == null || name.isBlank() || name.trim().length() > 100) {
            throw new IllegalArgumentException("Informe um nome válido com até 100 caracteres.");
        }
        user.setName(name.trim());
        if (foto != null && !foto.isEmpty()) {
            if (foto.getSize() > MAX_PHOTO_SIZE) {
                throw new IllegalArgumentException("A foto deve ter no máximo 2 MB.");
            }
            String type = foto.getContentType();
            if (type == null || !ALLOWED_PHOTO_TYPES.contains(type.toLowerCase(Locale.ROOT))) {
                throw new IllegalArgumentException("A foto deve ser JPG, PNG ou WEBP.");
            }
            try {
                byte[] bytes = foto.getBytes();
                String realType = ImageSniffer.detect(bytes);
                if (realType == null) {
                    throw new IllegalArgumentException("O arquivo enviado não é uma imagem JPG, PNG ou WEBP válida.");
                }
                user.setFoto(bytes);
                user.setFotoContentType(realType);
            }
            catch (IOException ex) {
                throw new IllegalArgumentException("Não foi possível ler a foto enviada.");
            }
        }
        return userRepository.save(user);
    }

    public Optional<User> buscarPorId(Long id) {
        return userRepository.findById(id);
    }
}
