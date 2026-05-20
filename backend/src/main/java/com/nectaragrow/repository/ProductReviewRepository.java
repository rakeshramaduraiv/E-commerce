package com.nectaragrow.repository;

import com.nectaragrow.entity.Product;
import com.nectaragrow.entity.ProductReview;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface ProductReviewRepository extends JpaRepository<ProductReview, Long> {
    Page<ProductReview> findByProductOrderByCreatedAtDesc(Product product, Pageable pageable);
    Optional<ProductReview> findByProductAndBuyer(Product product, User buyer);
    long countByProduct(Product product);

    @Query("SELECT AVG(r.rating) FROM ProductReview r WHERE r.product = :product")
    Double averageRatingByProduct(@Param("product") Product product);
}
