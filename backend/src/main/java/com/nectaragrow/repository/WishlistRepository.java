package com.nectaragrow.repository;

import com.nectaragrow.entity.Product;
import com.nectaragrow.entity.User;
import com.nectaragrow.entity.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    List<Wishlist> findByUserOrderByCreatedAtDesc(User user);
    Optional<Wishlist> findByUserAndProduct(User user, Product product);
    boolean existsByUserAndProduct(User user, Product product);

    @Modifying
    @Query("DELETE FROM Wishlist w WHERE w.user = :user AND w.product = :product")
    void deleteByUserAndProduct(@Param("user") User user, @Param("product") Product product);
}
