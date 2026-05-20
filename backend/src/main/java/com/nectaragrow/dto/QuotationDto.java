package com.nectaragrow.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class QuotationDto {
    @Data
    public static class CreateRequest {
        @NotNull private Long enquiryId;
        @NotNull @DecimalMin("0.01") private BigDecimal quotedPrice;
        @NotNull @Min(1) private Integer deliveryDays;
        private BigDecimal gstPercentage;
        private BigDecimal shippingCharge;
        private String message;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class Response {
        private Long id;
        private Long enquiryId;
        private String enquiryProductName;
        private Integer enquiryQuantity;
        private Long vendorId;
        private String vendorName;
        private String vendorCompany;
        private BigDecimal quotedPrice;
        private Integer deliveryDays;
        private BigDecimal gstPercentage;
        private BigDecimal shippingCharge;
        private BigDecimal totalAmount;
        private String message;
        private String status;
        private Double vendorScore;
        private LocalDateTime createdAt;
    }
}
