package HouseBook.company.util;

import java.nio.charset.StandardCharsets;
import java.util.Locale;
import java.util.Set;

/** Regras de senha: tamanho, letra + número e bloqueio das senhas mais óbvias. */
public final class PasswordPolicy {

    public static final int MIN_LENGTH = 8;
    /** O BCrypt só considera os 72 primeiros BYTES; acima disso a senha seria truncada (ou rejeitada). */
    public static final int MAX_BYTES = 72;

    private static final Set<String> COMMON = Set.of(
            "12345678", "123456789", "1234567890", "password", "password1", "password123", "qwerty123",
            "senha123", "senha1234", "abc12345", "11111111", "00000000", "iloveyou1", "admin123",
            "harrypotter1", "hogwarts123", "senhaforte1");

    private PasswordPolicy() {
    }

    /** Devolve a mensagem de erro, ou {@code null} se a senha é aceitável. */
    public static String validate(String password) {
        if (password == null || password.length() < MIN_LENGTH
                || password.getBytes(StandardCharsets.UTF_8).length > MAX_BYTES) {
            return "A senha deve ter de " + MIN_LENGTH + " a " + MAX_BYTES + " caracteres.";
        }
        if (password.isBlank()) {
            return "A senha não pode conter apenas espaços.";
        }
        boolean letter = false;
        boolean digit = false;
        for (int i = 0; i < password.length(); i++) {
            char c = password.charAt(i);
            letter |= Character.isLetter(c);
            digit |= Character.isDigit(c);
        }
        if (!letter || !digit) {
            return "A senha deve ter pelo menos uma letra e um número.";
        }
        if (COMMON.contains(password.toLowerCase(Locale.ROOT))) {
            return "Essa senha é muito comum. Escolha outra.";
        }
        return null;
    }
}
