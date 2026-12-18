package HouseBook.company.service.review;

import HouseBook.company.dto.review.ReviewRequest;
import HouseBook.company.dto.review.ReviewResponse;
import HouseBook.company.model.Book.BookRepository;
import HouseBook.company.model.Review.BookReview;
import HouseBook.company.model.Review.BookReviewRepository;
import HouseBook.company.model.User.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class BookReviewService {
    private final BookReviewRepository reviews;
    private final BookRepository books;
    private final UserRepository users;

    public BookReviewService(BookReviewRepository reviews, BookRepository books, UserRepository users) {
        this.reviews = reviews; this.books = books; this.users = users;
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> forBook(Long bookId) {
        if (!books.existsById(bookId)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Livro não encontrado.");
        return reviews.findByBook_IdOrderByCreatedAtDesc(bookId).stream().map(ReviewResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public List<ReviewResponse> global() {
        return reviews.findAllByOrderByCreatedAtDesc().stream().map(ReviewResponse::from).toList();
    }

    @Transactional
    public ReviewResponse create(Long bookId, Long userId, ReviewRequest request) {
        if (reviews.existsByUser_IdAndBook_Id(userId, bookId))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Você já avaliou este livro. Edite sua avaliação existente.");
        BookReview review = new BookReview();
        review.setBook(books.findById(bookId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Livro não encontrado.")));
        review.setUser(users.findById(userId).orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Usuário não encontrado.")));
        review.setRating(request.rating()); review.setComment(request.comment().trim());
        return ReviewResponse.from(reviews.save(review));
    }

    @Transactional
    public ReviewResponse update(Long reviewId, Long userId, ReviewRequest request) {
        BookReview review = owned(reviewId, userId);
        review.setRating(request.rating()); review.setComment(request.comment().trim());
        return ReviewResponse.from(reviews.save(review));
    }

    @Transactional
    public void delete(Long reviewId, Long userId) { reviews.delete(owned(reviewId, userId)); }

    private BookReview owned(Long reviewId, Long userId) {
        BookReview review = reviews.findById(reviewId).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Avaliação não encontrada."));
        if (!review.getUser().getId().equals(userId)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Você só pode alterar sua própria avaliação.");
        return review;
    }
}
