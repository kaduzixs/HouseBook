package HouseBook.company.util;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Bloqueio temporário de uma conta após várias senhas erradas seguidas (defesa contra força bruta). */
public final class LoginAttempts {

    private record State(int failures, long lockedUntil) {
    }

    private final int maxFailures;
    private final long lockMillis;
    private final Map<String, State> states = new ConcurrentHashMap<>();

    public LoginAttempts(int maxFailures, long lockMillis) {
        this.maxFailures = maxFailures;
        this.lockMillis = lockMillis;
    }

    public boolean isLocked(String key, long now) {
        State s = states.get(key);
        return s != null && s.lockedUntil > now;
    }

    public void recordFailure(String key, long now) {
        if (states.size() > 20_000) {
            states.entrySet().removeIf(e -> e.getValue().lockedUntil <= now);
        }
        states.merge(key, new State(1, 0), (old, ignored) -> {
            int failures = old.lockedUntil != 0 && old.lockedUntil <= now ? 1 : old.failures + 1;
            return failures >= maxFailures ? new State(0, now + lockMillis) : new State(failures, 0);
        });
        if (maxFailures <= 1) {
            states.put(key, new State(0, now + lockMillis));
        }
    }

    public void recordSuccess(String key) {
        states.remove(key);
    }
}
