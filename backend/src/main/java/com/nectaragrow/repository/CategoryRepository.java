package com.nectaragrow.repository;

import com.nectaragrow.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    List<Category> findByParentIsNullAndIsActiveTrue();
    List<Category> findByParentAndIsActiveTrue(Category parent);

    @Query("SELECT c FROM Category c WHERE c.categorySlug = :slug")
    Optional<Category> findByCategorySlug(@Param("slug") String slug);

    boolean existsByCategorySlug(String slug);
}
