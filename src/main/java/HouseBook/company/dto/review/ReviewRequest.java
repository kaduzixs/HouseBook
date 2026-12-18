package HouseBook.company.dto.review;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReviewRequest(@Min(1) @Max(5) Integer rating, @NotBlank @Size(max = 2000) String comment) {}
