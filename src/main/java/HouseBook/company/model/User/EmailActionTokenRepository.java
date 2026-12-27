package HouseBook.company.model.User;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface EmailActionTokenRepository extends JpaRepository<EmailActionToken, Long> {
    Optional<EmailActionToken> findByTokenHashAndPurposeAndUsedAtIsNull(String tokenHash, EmailActionToken.Purpose purpose);
    void deleteByUserAndPurpose(User user, EmailActionToken.Purpose purpose);
}
