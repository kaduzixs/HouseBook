package HouseBook.company.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PasswordPolicyTest {

    @Test
    void acceptsStrongPassword() {
        assertNull(PasswordPolicy.validate("SenhaForte123"));
        assertNull(PasswordPolicy.validate("magia2026x"));
    }

    @Test
    void rejectsNullAndTooShort() {
        assertNotNull(PasswordPolicy.validate(null));
        assertNotNull(PasswordPolicy.validate(""));
        assertNotNull(PasswordPolicy.validate("ab1"));
        assertNotNull(PasswordPolicy.validate("abc123"));
    }

    @Test
    void rejectsMoreThan72Bytes() {
        assertNull(PasswordPolicy.validate("a1".repeat(36)));          // 72 bytes
        assertNotNull(PasswordPolicy.validate("a1".repeat(36) + "x"));  // 73 bytes
        assertNotNull(PasswordPolicy.validate("ç1".repeat(30)));        // 90 bytes (2 bytes por "ç")
    }

    @Test
    void requiresLetterAndDigit() {
        assertNotNull(PasswordPolicy.validate("somenteletras"));
        assertNotNull(PasswordPolicy.validate("1234567890123"));
        assertNotNull(PasswordPolicy.validate("        "));
    }

    @Test
    void rejectsCommonPasswordsIgnoringCase() {
        assertNotNull(PasswordPolicy.validate("Password123"));
        assertNotNull(PasswordPolicy.validate("QWERTY123"));
        assertNotNull(PasswordPolicy.validate("12345678"));
    }
}
