package com.nectaragrow.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class OrderDto {
    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class Response {
        private Long id;
        private Long buyerId;
        private String buyerName;
        private Long vendorId;
        private String vendorName;
        private Long quotationId;
        private BigDecimal totalAmount;
        private String paymentStatus;
        private String orderStatus;
        private String trackingId;
        private List<ItemResponse> items;
        private LocalDateTime createdAt;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ItemResponse {
        private Long id;
        private String productName;
        private Integer quantity;
        private BigDecimal price;
    }

    @Data
    public static class UpdateStatusRequest {
        private String orderStatus;
        private String trackingId;
    }
}
