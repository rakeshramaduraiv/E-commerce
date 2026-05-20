package com.nectaragrow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_reviews")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@ToString(exclude = {"product", "buyer"})
@EqualsAndHashCode(of = "id")
public class ProductReview {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @Column(nullable = false)
    private Integer rating;

    private String reviewTitle;

    @Column(columnDefinition = "TEXT")
    private String reviewDescription;

    private String imageUrl;

    @Builder.Default
    private Boolean isVerifiedPurchase = false;

    @Builder.Default
    private Integer helpfulVotes = 0;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
