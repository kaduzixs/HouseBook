package HouseBook.company.controller;

import HouseBook.company.dto.review.ReviewRequest;
import HouseBook.company.dto.review.ReviewResponse;
import HouseBook.company.service.review.BookReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@Tag(name = "Avaliações da comunidade", description = "Avaliações globais de livros publicadas por usuários HouseBook.")
public class BookReviewController {
    private final BookReviewService service;
    public BookReviewController(BookReviewService service) { this.service = service; }

    private Long userId(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof Long id))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Faça login para realizar esta ação.");
        return id;
    }

    @Operation(summary = "Listar avaliações de um livro")
    @GetMapping("/book/{bookId}")
    public List<ReviewResponse> byBook(@PathVariable Long bookId) { return service.forBook(bookId); }

    @Operation(summary = "Feed global da comunidade")
    @GetMapping("/global")
    public List<ReviewResponse> global() { return service.global(); }

    @Operation(summary = "Publicar avaliação")
    @PostMapping("/book/{bookId}")
    public ResponseEntity<ReviewResponse> create(@PathVariable Long bookId, @Valid @RequestBody ReviewRequest request, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(bookId, userId(auth), request));
    }

    @Operation(summary = "Editar minha avaliação")
    @PutMapping("/{reviewId}")
    public ReviewResponse update(@PathVariable Long reviewId, @Valid @RequestBody ReviewRequest request, Authentication auth) {
        return service.update(reviewId, userId(auth), request);
    }

    @Operation(summary = "Excluir minha avaliação")
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> delete(@PathVariable Long reviewId, Authentication auth) {
        service.delete(reviewId, userId(auth)); return ResponseEntity.noContent().build();
    }
}
