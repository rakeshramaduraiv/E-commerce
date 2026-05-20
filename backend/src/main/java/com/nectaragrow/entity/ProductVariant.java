package com.nectaragrow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "product_variants")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@ToString(exclude = {"product"})
@EqualsAndHashCode(of = "id")
public class ProductVariant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String variantName;

    @Column(nullable = false)
    private String variantValue;

    @Builder.Default
    private BigDecimal priceDifference = BigDecimal.ZERO;

    @Builder.Default
    private Integer stockQuantity = 0;

    private String sku;
    private String imageUrl;
}
