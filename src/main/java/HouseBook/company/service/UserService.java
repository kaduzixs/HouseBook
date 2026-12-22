
package HouseBook.company.service;

import HouseBook.company.model.User.User;

import HouseBook.company.model.User.UserRepository;
import HouseBook.company.util.ImageSniffer;
import HouseBook.company.util.LoginAttempts;
import HouseBook.company.util.PasswordPolicy;
import jakarta.transaction.Transactional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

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

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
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
            User usuario = new User(nome, emailNormalizado, passwordEncoder.encode(password), fotoBytes, contentType);userRepository.saveAndFlush(usuario);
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
        boolean ok = usuario.getPassword() != null && !usuario.getPassword().isBlank()
                && passwordEncoder.matches(password, usuario.getPassword());
        if (ok) {
            attempts.recordSuccess(key);
            return found;
        }
        attempts.recordFailure(key, now);
        return Optional.empty();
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
            } catch (IOException ex) {
                throw new IllegalArgumentException("Não foi possível ler a foto enviada.");
            }
        }
        return userRepository.save(user);
    }

    public Optional<User> buscarPorId(Long id) {
        return userRepository.findById(id);
    }
}
