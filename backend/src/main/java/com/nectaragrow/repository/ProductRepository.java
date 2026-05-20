package com.nectaragrow.repository;

import com.nectaragrow.entity.Category;
import com.nectaragrow.entity.Product;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findByProductSlug(String slug);
    Page<Product> findByVendor(User vendor, Pageable pageable);
    Page<Product> findByVendorAndProductStatus(User vendor, Product.ProductStatus status, Pageable pageable);
    long countByVendor(User vendor);
    long countByVendorAndProductStatus(User vendor, Product.ProductStatus status);
    Page<Product> findByProductStatus(Product.ProductStatus status, Pageable pageable);
    Page<Product> findByProductStatusAndCategory(Product.ProductStatus status, Category category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.productStatus = :status AND p.isFeatured = true ORDER BY p.totalSales DESC")
    List<Product> findFeaturedProducts(@Param("status") Product.ProductStatus status, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.productStatus = :status ORDER BY p.totalSales DESC")
    List<Product> findBestSellers(@Param("status") Product.ProductStatus status, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.productStatus = :status ORDER BY p.createdAt DESC")
    List<Product> findNewArrivals(@Param("status") Product.ProductStatus status, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.productStatus = :status AND p.category = :cat AND p.id <> :excludeId ORDER BY p.totalSales DESC")
    List<Product> findRelatedProducts(@Param("status") Product.ProductStatus status, @Param("cat") Category cat, @Param("excludeId") Long excludeId, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.vendor = :vendor AND p.stockQuantity <= :threshold AND p.productStatus = :status")
    List<Product> findLowStockProducts(@Param("vendor") User vendor, @Param("threshold") int threshold, @Param("status") Product.ProductStatus status);

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.productStatus = :status AND p.brand IS NOT NULL")
    List<String> findDistinctBrands(@Param("status") Product.ProductStatus status);
}
