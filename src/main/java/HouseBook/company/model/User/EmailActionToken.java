package HouseBook.company.model.User;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "email_action_tokens", indexes = @Index(name = "idx_email_action_token_hash", columnList = "token_hash", unique = true))
public class EmailActionToken {
    public enum Purpose { VERIFY_EMAIL, RESET_PASSWORD }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private Purpose purpose;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "used_at")
    private Instant usedAt;

    protected EmailActionToken() {}
    public EmailActionToken(User user, String tokenHash, Purpose purpose, Instant expiresAt) {
        this.user = user; this.tokenHash = tokenHash; this.purpose = purpose; this.expiresAt = expiresAt;
    }
    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getTokenHash() { return tokenHash; }
    public Purpose getPurpose() { return purpose; }
    public Instant getExpiresAt() { return expiresAt; }
    public Instant getUsedAt() { return usedAt; }
    public void setUsedAt(Instant usedAt) { this.usedAt = usedAt; }
}
