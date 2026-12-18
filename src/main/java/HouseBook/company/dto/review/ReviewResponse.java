package HouseBook.company.dto.review;

import HouseBook.company.model.Review.BookReview;
import java.time.LocalDateTime;

public record ReviewResponse(Long id, Long bookId, String bookTitle, Long userId, String userName, Integer rating, String comment, LocalDateTime createdAt, LocalDateTime updatedAt) {
    public static ReviewResponse from(BookReview review) {
        return new ReviewResponse(review.getId(), review.getBook().getId(), review.getBook().getTitle(),
                review.getUser().getId(), review.getUser().getName(), review.getRating(),
                review.getComment(), review.getCreatedAt(), review.getUpdatedAt());
    }
}
