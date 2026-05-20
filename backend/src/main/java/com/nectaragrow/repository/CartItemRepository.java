package com.nectaragrow.repository;

import com.nectaragrow.entity.CartItem;
import com.nectaragrow.entity.Product;
import com.nectaragrow.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserAndSavedForLaterFalseOrderByCreatedAtDesc(User user);
    List<CartItem> findByUserAndSavedForLaterTrueOrderByCreatedAtDesc(User user);
    Optional<CartItem> findByUserAndProduct(User user, Product product);
    long countByUserAndSavedForLaterFalse(User user);

    @Modifying
    @Query("DELETE FROM CartItem c WHERE c.user = :user AND c.product = :product")
    void deleteByUserAndProduct(@Param("user") User user, @Param("product") Product product);
}
