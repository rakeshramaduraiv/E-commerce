package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.ProductDto.*;
import com.nectaragrow.service.ProductService;
import com.nectaragrow.service.CartService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {
    private final ProductService productService;
    private final CartService cartService;

    // ===== PUBLIC PRODUCT ENDPOINTS =====

    @GetMapping("/products/public")
    public ResponseEntity<ApiResponse<Page<ListResponse>>> getProducts(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Double minRating,
            @RequestParam(required = false, defaultValue = "createdAt") String sort,
            @RequestParam(required = false, defaultValue = "desc") String direction,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {
        Sort sortObj = Sort.by(direction.equals("asc") ? Sort.Direction.ASC : Sort.Direction.DESC, sort);
        return ResponseEntity.ok(ApiResponse.ok(productService.getPublicProducts(search, category, brand, minPrice, maxPrice, minRating, sort, PageRequest.of(page, size, sortObj))));
    }

    @GetMapping("/products/public/{id}")
    public ResponseEntity<ApiResponse<Response>> getProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProductById(id)));
    }

    @GetMapping("/products/public/slug/{slug}")
    public ResponseEntity<ApiResponse<Response>> getProductBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProductBySlug(slug)));
    }

    @GetMapping("/products/public/featured")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getFeatured() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getFeaturedProducts()));
    }

    @GetMapping("/products/public/bestsellers")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getBestSellers() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getBestSellers()));
    }

    @GetMapping("/products/public/new-arrivals")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getNewArrivals() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getNewArrivals()));
    }

    @GetMapping("/products/public/{id}/related")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getRelated(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getRelatedProducts(id)));
    }

    @GetMapping("/products/public/{id}/reviews")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getReviews(@PathVariable Long id,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getProductReviews(id, PageRequest.of(page, size))));
    }

    @GetMapping("/products/public/categories")
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getCategories()));
    }

    @GetMapping("/products/public/brands")
    public ResponseEntity<ApiResponse<List<String>>> getBrands() {
        return ResponseEntity.ok(ApiResponse.ok(productService.getBrands()));
    }

    // ===== VENDOR PRODUCT ENDPOINTS =====

    @GetMapping("/vendor/products")
    public ResponseEntity<ApiResponse<Page<ListResponse>>> getVendorProducts(Authentication auth,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getVendorProducts(auth.getName(), status, PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @PostMapping("/vendor/products")
    public ResponseEntity<ApiResponse<Response>> createProduct(Authentication auth, @Valid @RequestBody CreateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Product created", productService.createProduct(auth.getName(), req)));
    }

    @PutMapping("/vendor/products/{id}")
    public ResponseEntity<ApiResponse<Response>> updateProduct(Authentication auth, @PathVariable Long id, @RequestBody UpdateRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Product updated", productService.updateProduct(auth.getName(), id, req)));
    }

    @DeleteMapping("/vendor/products/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(Authentication auth, @PathVariable Long id) {
        productService.deleteProduct(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted", null));
    }

    @GetMapping("/vendor/products/low-stock")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getLowStock(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getLowStockProducts(auth.getName())));
    }

    // ===== BUYER REVIEW ENDPOINT =====

    @PostMapping("/buyer/products/{id}/reviews")
    public ResponseEntity<ApiResponse<ReviewResponse>> addReview(Authentication auth, @PathVariable Long id, @Valid @RequestBody ReviewRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Review added", productService.addReview(auth.getName(), id, req)));
    }

    // ===== CART ENDPOINTS =====

    @GetMapping("/buyer/cart")
    public ResponseEntity<ApiResponse<List<CartResponse>>> getCart(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCart(auth.getName())));
    }

    @PostMapping("/buyer/cart")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(Authentication auth, @Valid @RequestBody CartRequest req) {
        return ResponseEntity.ok(ApiResponse.ok("Added to cart", cartService.addToCart(auth.getName(), req)));
    }

    @PatchMapping("/buyer/cart/{id}")
    public ResponseEntity<ApiResponse<CartResponse>> updateCart(Authentication auth, @PathVariable Long id, @RequestParam Integer quantity) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.updateCartQuantity(auth.getName(), id, quantity)));
    }

    @DeleteMapping("/buyer/cart/{id}")
    public ResponseEntity<ApiResponse<Void>> removeFromCart(Authentication auth, @PathVariable Long id) {
        cartService.removeFromCart(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Removed", null));
    }

    @PostMapping("/buyer/cart/{id}/save-later")
    public ResponseEntity<ApiResponse<Void>> saveForLater(Authentication auth, @PathVariable Long id) {
        cartService.saveForLater(auth.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Saved for later", null));
    }

    @GetMapping("/buyer/cart/count")
    public ResponseEntity<ApiResponse<Long>> cartCount(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getCartCount(auth.getName())));
    }

    // ===== WISHLIST ENDPOINTS =====

    @GetMapping("/buyer/wishlist")
    public ResponseEntity<ApiResponse<List<ListResponse>>> getWishlist(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(cartService.getWishlist(auth.getName())));
    }

    @PostMapping("/buyer/wishlist/{productId}")
    public ResponseEntity<ApiResponse<Void>> addToWishlist(Authentication auth, @PathVariable Long productId) {
        cartService.addToWishlist(auth.getName(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Added to wishlist", null));
    }

    @DeleteMapping("/buyer/wishlist/{productId}")
    public ResponseEntity<ApiResponse<Void>> removeFromWishlist(Authentication auth, @PathVariable Long productId) {
        cartService.removeFromWishlist(auth.getName(), productId);
        return ResponseEntity.ok(ApiResponse.ok("Removed from wishlist", null));
    }

    // ===== ADMIN PRODUCT ENDPOINTS =====

    @GetMapping("/admin/products/pending")
    public ResponseEntity<ApiResponse<Page<ListResponse>>> getPendingProducts(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(productService.getPendingProducts(PageRequest.of(page, size))));
    }

    @PatchMapping("/admin/products/{id}/approve")
    public ResponseEntity<ApiResponse<Response>> approveProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Product approved", productService.approveProduct(id)));
    }

    @PatchMapping("/admin/products/{id}/reject")
    public ResponseEntity<ApiResponse<Response>> rejectProduct(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Product rejected", productService.rejectProduct(id)));
    }
}
