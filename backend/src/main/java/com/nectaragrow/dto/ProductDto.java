package com.nectaragrow.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class ProductDto {

    @Data
    public static class CreateRequest {
        @NotBlank private String productName;
        private String shortDescription;
        private String fullDescription;
        private Long categoryId;
        private String brand;
        private String sku;
        private String unit;
        private Integer minimumOrderQuantity;
        private Integer maximumOrderQuantity;
        @NotNull @DecimalMin("0.01") private BigDecimal basePrice;
        private BigDecimal discountPercentage;
        private BigDecimal gstPercentage;
        private BigDecimal shippingCharge;
        @Min(0) private Integer stockQuantity;
        private BigDecimal productWeight;
        private String productDimensions;
        private String thumbnailImage;
        private String specifications;
        private String tags;
        private List<ImageRequest> images;
        private List<VariantRequest> variants;
    }

    @Data
    public static class UpdateRequest {
        private String productName;
        private String shortDescription;
        private String fullDescription;
        private Long categoryId;
        private String brand;
        private String sku;
        private String unit;
        private Integer minimumOrderQuantity;
        private Integer maximumOrderQuantity;
        private BigDecimal basePrice;
        private BigDecimal discountPercentage;
        private BigDecimal gstPercentage;
        private BigDecimal shippingCharge;
        private Integer stockQuantity;
        private BigDecimal productWeight;
        private String productDimensions;
        private String thumbnailImage;
        private String specifications;
        private String tags;
        private String productStatus;
        private Boolean isFeatured;
    }

    @Data
    public static class ImageRequest {
        private String imageUrl;
        private String imageType;
        private Boolean isPrimary;
    }

    @Data
    public static class VariantRequest {
        private String variantName;
        private String variantValue;
        private BigDecimal priceDifference;
        private Integer stockQuantity;
        private String sku;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class Response {
        private Long id;
        private Long vendorId;
        private String vendorName;
        private String vendorCompany;
        private String productName;
        private String productSlug;
        private String shortDescription;
        private String fullDescription;
        private Long categoryId;
        private String categoryName;
        private String brand;
        private String sku;
        private String unit;
        private Integer minimumOrderQuantity;
        private Integer maximumOrderQuantity;
        private BigDecimal basePrice;
        private BigDecimal discountPercentage;
        private BigDecimal finalPrice;
        private BigDecimal gstPercentage;
        private BigDecimal shippingCharge;
        private Integer stockQuantity;
        private Integer availableStock;
        private BigDecimal productWeight;
        private String productDimensions;
        private String productStatus;
        private String thumbnailImage;
        private Boolean isFeatured;
        private Double averageRating;
        private Integer totalReviews;
        private Integer totalSales;
        private Integer viewCount;
        private String specifications;
        private String tags;
        private List<ImageResponse> images;
        private List<VariantResponse> variants;
        private LocalDateTime createdAt;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ListResponse {
        private Long id;
        private String productName;
        private String productSlug;
        private String shortDescription;
        private String brand;
        private String categoryName;
        private String vendorName;
        private BigDecimal basePrice;
        private BigDecimal finalPrice;
        private BigDecimal discountPercentage;
        private String thumbnailImage;
        private Integer availableStock;
        private Double averageRating;
        private Integer totalReviews;
        private Integer totalSales;
        private String productStatus;
        private Boolean isFeatured;
        private String tags;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ImageResponse {
        private Long id;
        private String imageUrl;
        private String imageType;
        private Boolean isPrimary;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class VariantResponse {
        private Long id;
        private String variantName;
        private String variantValue;
        private BigDecimal priceDifference;
        private Integer stockQuantity;
        private String sku;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ReviewResponse {
        private Long id;
        private Long buyerId;
        private String buyerName;
        private Integer rating;
        private String reviewTitle;
        private String reviewDescription;
        private String imageUrl;
        private Boolean isVerifiedPurchase;
        private Integer helpfulVotes;
        private LocalDateTime createdAt;
    }

    @Data
    public static class ReviewRequest {
        @NotNull @Min(1) @Max(5) private Integer rating;
        private String reviewTitle;
        private String reviewDescription;
        private String imageUrl;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CartResponse {
        private Long id;
        private Long productId;
        private String productName;
        private String thumbnailImage;
        private BigDecimal price;
        private Integer quantity;
        private Integer availableStock;
        private String vendorName;
        private Boolean savedForLater;
    }

    @Data
    public static class CartRequest {
        @NotNull private Long productId;
        @NotNull @Min(1) private Integer quantity;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class CategoryResponse {
        private Long id;
        private String categoryName;
        private String categorySlug;
        private String categoryImage;
        private Long parentId;
        private List<CategoryResponse> children;
    }
}
