package HouseBook.company.model.Review;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BookReviewRepository extends JpaRepository<BookReview, Long> {
    List<BookReview> findByBook_IdOrderByCreatedAtDesc(Long bookId);
    Optional<BookReview> findByUser_IdAndBook_Id(Long userId, Long bookId);
    boolean existsByUser_IdAndBook_Id(Long userId, Long bookId);
    long countByBook_Id(Long bookId);
    List<BookReview> findAllByOrderByCreatedAtDesc();
}
