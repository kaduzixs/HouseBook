package HouseBook.company.controller;

import HouseBook.company.dto.review.ReviewRequest;
import HouseBook.company.dto.review.ReviewResponse;
import HouseBook.company.service.review.BookReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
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
@SecurityRequirement(name = "sessionCookie")
public class BookReviewController {
    private final BookReviewService service;

    public BookReviewController(BookReviewService service) {
        this.service = service;
    }

    private Long userId(Authentication auth) {
        if (auth == null || !(auth.getPrincipal() instanceof Long id))
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Faça login para realizar esta ação.");
        return id;
    }

    @Operation(summary = "Listar avaliações de um livro", description = "Retorna as avaliações mais recentes do livro indicado. Requer sessão autenticada.")
    @GetMapping("/book/{bookId}")
    public List<ReviewResponse> byBook(@PathVariable Long bookId) {
        return service.forBook(bookId);
    }

    @Operation(summary = "Feed global da comunidade", description = "Retorna todas as avaliações, ordenadas da mais recente para a mais antiga. Requer sessão autenticada.")
    @GetMapping("/global")
    public List<ReviewResponse> global() {
        return service.global();
    }

    @Operation(summary = "Publicar avaliação", description = "Cria uma avaliação com nota de 1 a 5 e comentário de até 2.000 caracteres. Cada usuário pode avaliar um livro apenas uma vez. Requer sessão e token CSRF.")
    @PostMapping("/book/{bookId}")
    public ResponseEntity<ReviewResponse> create(
            @PathVariable Long bookId,
            @Valid @RequestBody ReviewRequest request,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.create(bookId, userId(auth), request));
    }

    @Operation(summary = "Editar minha avaliação", description = "Atualiza a nota e o comentário somente se a avaliação pertencer ao usuário autenticado. Requer sessão e token CSRF.")
    @PutMapping("/{reviewId}")
    public ReviewResponse update(
            @PathVariable Long reviewId,
            @Valid @RequestBody ReviewRequest request,
            Authentication auth) {
        return service.update(reviewId, userId(auth), request);
    }

    @Operation(summary = "Excluir minha avaliação", description = "Exclui somente a avaliação pertencente ao usuário autenticado. Requer sessão e token CSRF.")
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> delete(
            @PathVariable Long reviewId,
            Authentication auth) {
        service.delete(reviewId, userId(auth));
        return ResponseEntity.noContent().build();
    }
}
