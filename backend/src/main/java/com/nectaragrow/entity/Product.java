package com.nectaragrow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@ToString(exclude = {"vendor", "category", "images", "variants", "reviews"})
@EqualsAndHashCode(of = "id")
public class Product {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vendor_id", nullable = false)
    private User vendor;

    @Column(nullable = false)
    private String productName;

    private String productSlug;
    private String shortDescription;

    @Column(columnDefinition = "TEXT")
    private String fullDescription;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "category_id")
    private Category category;

    private String brand;
    private String sku;
    private String barcode;

    @Builder.Default
    private String unit = "piece";

    @Builder.Default
    private Integer minimumOrderQuantity = 1;

    private Integer maximumOrderQuantity;

    @Column(nullable = false)
    private BigDecimal basePrice;

    @Builder.Default
    private BigDecimal discountPercentage = BigDecimal.ZERO;

    @Builder.Default
    private BigDecimal gstPercentage = new BigDecimal("18.00");

    @Builder.Default
    private BigDecimal shippingCharge = BigDecimal.ZERO;

    @Builder.Default
    private Integer stockQuantity = 0;

    @Builder.Default
    private Integer reservedStock = 0;

    private BigDecimal productWeight;
    private String productDimensions;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ProductStatus productStatus = ProductStatus.PENDING_APPROVAL;

    private String thumbnailImage;

    @Builder.Default
    private Boolean isFeatured = false;

    @Builder.Default
    private Double averageRating = 0.0;

    @Builder.Default
    private Integer totalReviews = 0;

    @Builder.Default
    private Integer totalSales = 0;

    @Builder.Default
    private Integer viewCount = 0;

    @Column(columnDefinition = "TEXT")
    private String specifications;

    private String tags;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL)
    @Builder.Default
    private List<ProductReview> reviews = new ArrayList<>();

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    @Builder.Default
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Computed fields
    public Integer getAvailableStock() {
        return stockQuantity - reservedStock;
    }

    public BigDecimal getFinalPrice() {
        if (discountPercentage == null || discountPercentage.compareTo(BigDecimal.ZERO) == 0) return basePrice;
        BigDecimal discount = basePrice.multiply(discountPercentage).divide(BigDecimal.valueOf(100), 2, java.math.RoundingMode.HALF_UP);
        return basePrice.subtract(discount);
    }

    public enum ProductStatus {
        DRAFT, PENDING_APPROVAL, APPROVED, REJECTED, OUT_OF_STOCK, INACTIVE
    }
}
