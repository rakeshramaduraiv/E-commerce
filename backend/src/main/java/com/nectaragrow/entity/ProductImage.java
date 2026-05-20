package com.nectaragrow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "product_images")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@ToString(exclude = {"product"})
@EqualsAndHashCode(of = "id")
public class ProductImage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;

    @Column(nullable = false)
    private String imageUrl;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private ImageType imageType = ImageType.GALLERY;

    @Builder.Default
    private Boolean isPrimary = false;

    private Integer sortOrder;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum ImageType { THUMBNAIL, GALLERY, ZOOM, VARIANT }
}
