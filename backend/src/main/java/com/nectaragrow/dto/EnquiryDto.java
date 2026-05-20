package com.nectaragrow.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class EnquiryDto {
    @Data
    public static class CreateRequest {
        @NotBlank private String productName;
        @NotNull @Min(1) private Integer quantity;
        private BigDecimal budget;
        private String location;
        private String urgency;
        private String description;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class Response {
        private Long id;
        private Long buyerId;
        private String buyerName;
        private String buyerCompany;
        private String productName;
        private Integer quantity;
        private BigDecimal budget;
        private String location;
        private String urgency;
        private String description;
        private String status;
        private Integer quotationCount;
        private LocalDateTime createdAt;
    }
}
