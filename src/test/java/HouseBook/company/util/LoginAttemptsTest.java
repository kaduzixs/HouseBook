package HouseBook.company.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class LoginAttemptsTest {

    private static final long LOCK = 60_000;

    @Test
    void locksAfterMaxFailures() {
        LoginAttempts attempts = new LoginAttempts(3, LOCK);
        for (int i = 0; i < 2; i++) {
            attempts.recordFailure("a@x.com", 1_000);
        }
        assertFalse(attempts.isLocked("a@x.com", 1_000));
        attempts.recordFailure("a@x.com", 1_000);
        assertTrue(attempts.isLocked("a@x.com", 1_001));
    }

    @Test
    void unlocksAfterLockTime() {
        LoginAttempts attempts = new LoginAttempts(1, LOCK);
        attempts.recordFailure("a@x.com", 1_000);
        assertTrue(attempts.isLocked("a@x.com", 1_000 + LOCK - 1));
        assertFalse(attempts.isLocked("a@x.com", 1_000 + LOCK + 1));
    }

    @Test
    void successResetsCounter() {
        LoginAttempts attempts = new LoginAttempts(3, LOCK);
        attempts.recordFailure("a@x.com", 1);
        attempts.recordFailure("a@x.com", 1);
        attempts.recordSuccess("a@x.com");
        attempts.recordFailure("a@x.com", 1);
        assertFalse(attempts.isLocked("a@x.com", 2));
    }

    @Test
    void accountsAreIndependent() {
        LoginAttempts attempts = new LoginAttempts(1, LOCK);
        attempts.recordFailure("a@x.com", 1);
        assertTrue(attempts.isLocked("a@x.com", 2));
        assertFalse(attempts.isLocked("b@x.com", 2));
    }

    @Test
    void failuresAfterExpiredLockStartOver() {
        LoginAttempts attempts = new LoginAttempts(2, LOCK);
        attempts.recordFailure("a@x.com", 0);
        attempts.recordFailure("a@x.com", 0);
        assertTrue(attempts.isLocked("a@x.com", 1));
        long later = LOCK + 10;
        attempts.recordFailure("a@x.com", later);
        assertFalse(attempts.isLocked("a@x.com", later + 1));
    }
}
