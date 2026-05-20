package com.nectaragrow.service;

import com.nectaragrow.dto.ProductDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.exception.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class ProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final InventoryLogRepository inventoryLogRepository;
    private final ProductReviewRepository productReviewRepository;

    // ===== PUBLIC ENDPOINTS =====

    public Page<ListResponse> getPublicProducts(String search, String category, String brand,
                                                 Double minPrice, Double maxPrice, Double minRating,
                                                 String sort, Pageable pageable) {
        return productRepository.findAll((root, query, cb) -> {
            var predicates = new java.util.ArrayList<jakarta.persistence.criteria.Predicate>();
            predicates.add(cb.equal(root.get("productStatus"), Product.ProductStatus.APPROVED));

            if (search != null && !search.isBlank()) {
                String pattern = "%" + search.trim().toLowerCase() + "%";
                var nameLike = cb.like(cb.lower(root.get("productName")), pattern);
                var brandLike = cb.and(cb.isNotNull(root.get("brand")), cb.like(cb.lower(root.get("brand")), pattern));
                var tagsLike = cb.and(cb.isNotNull(root.get("tags")), cb.like(cb.lower(root.get("tags")), pattern));
                predicates.add(cb.or(nameLike, brandLike, tagsLike));
            }
            if (category != null && !category.isBlank()) {
                Category cat = categoryRepository.findByCategorySlug(category).orElse(null);
                if (cat != null) predicates.add(cb.equal(root.get("category"), cat));
            }
            if (brand != null && !brand.isBlank()) {
                predicates.add(cb.equal(root.get("brand"), brand));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), BigDecimal.valueOf(minPrice)));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), BigDecimal.valueOf(maxPrice)));
            }
            if (minRating != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("averageRating"), minRating));
            }
            return cb.and(predicates.toArray(new jakarta.persistence.criteria.Predicate[0]));
        }, pageable).map(this::toListResponse);
    }

    public Response getProductBySlug(String slug) {
        Product p = productRepository.findByProductSlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (p.getProductStatus() == Product.ProductStatus.APPROVED) {
            p.setViewCount(p.getViewCount() + 1);
            productRepository.save(p);
        }
        return toFullResponse(p);
    }

    public Response getProductById(Long id) {
        Product p = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (p.getProductStatus() == Product.ProductStatus.APPROVED) {
            p.setViewCount(p.getViewCount() + 1);
            productRepository.save(p);
        }
        return toFullResponse(p);
    }

    public List<ListResponse> getFeaturedProducts() {
        return productRepository.findFeaturedProducts(Product.ProductStatus.APPROVED, PageRequest.of(0, 8)).stream().map(this::toListResponse).toList();
    }

    public List<ListResponse> getBestSellers() {
        return productRepository.findBestSellers(Product.ProductStatus.APPROVED, PageRequest.of(0, 8)).stream().map(this::toListResponse).toList();
    }

    public List<ListResponse> getNewArrivals() {
        return productRepository.findNewArrivals(Product.ProductStatus.APPROVED, PageRequest.of(0, 8)).stream().map(this::toListResponse).toList();
    }

    public List<ListResponse> getRelatedProducts(Long productId) {
        Product p = productRepository.findById(productId).orElseThrow();
        if (p.getCategory() == null) return List.of();
        return productRepository.findRelatedProducts(Product.ProductStatus.APPROVED, p.getCategory(), productId, PageRequest.of(0, 6))
                .stream().map(this::toListResponse).toList();
    }

    public List<String> getBrands() {
        return productRepository.findDistinctBrands(Product.ProductStatus.APPROVED);
    }

    public List<CategoryResponse> getCategories() {
        // Load ALL categories at once to avoid lazy loading issues
        List<Category> all = categoryRepository.findAll();
        // Build tree in memory
        return all.stream()
                .filter(c -> c.getParent() == null && c.getIsActive())
                .map(c -> buildCategoryTree(c, all))
                .toList();
    }

    // ===== VENDOR ENDPOINTS =====

    public Page<ListResponse> getVendorProducts(String email, String status, Pageable pageable) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        if (status != null && !status.isBlank()) {
            return productRepository.findByVendorAndProductStatus(vendor, Product.ProductStatus.valueOf(status), pageable).map(this::toListResponse);
        }
        return productRepository.findByVendor(vendor, pageable).map(this::toListResponse);
    }

    @Transactional
    public Response createProduct(String email, CreateRequest req) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        if (vendor.getRole() != User.Role.ROLE_VENDOR) throw new BadRequestException("Only vendors can create products");

        String slug = generateSlug(req.getProductName());
        Product product = Product.builder()
                .vendor(vendor).productName(req.getProductName()).productSlug(slug)
                .shortDescription(req.getShortDescription()).fullDescription(req.getFullDescription())
                .brand(req.getBrand()).sku(req.getSku()).unit(req.getUnit() != null ? req.getUnit() : "piece")
                .minimumOrderQuantity(req.getMinimumOrderQuantity() != null ? req.getMinimumOrderQuantity() : 1)
                .maximumOrderQuantity(req.getMaximumOrderQuantity())
                .basePrice(req.getBasePrice())
                .discountPercentage(req.getDiscountPercentage() != null ? req.getDiscountPercentage() : BigDecimal.ZERO)
                .gstPercentage(req.getGstPercentage() != null ? req.getGstPercentage() : new BigDecimal("18.00"))
                .shippingCharge(req.getShippingCharge() != null ? req.getShippingCharge() : BigDecimal.ZERO)
                .stockQuantity(req.getStockQuantity() != null ? req.getStockQuantity() : 0)
                .productWeight(req.getProductWeight()).productDimensions(req.getProductDimensions())
                .thumbnailImage(req.getThumbnailImage()).specifications(req.getSpecifications())
                .tags(req.getTags())
                .build();

        if (req.getCategoryId() != null) {
            product.setCategory(categoryRepository.findById(req.getCategoryId()).orElse(null));
        }

        // Add images inline before save
        if (req.getImages() != null) {
            for (ImageRequest img : req.getImages()) {
                product.getImages().add(ProductImage.builder()
                        .product(product).imageUrl(img.getImageUrl())
                        .imageType(img.getImageType() != null ? ProductImage.ImageType.valueOf(img.getImageType()) : ProductImage.ImageType.GALLERY)
                        .isPrimary(img.getIsPrimary() != null ? img.getIsPrimary() : false)
                        .build());
            }
        }
        // Add variants inline before save
        if (req.getVariants() != null) {
            for (VariantRequest v : req.getVariants()) {
                product.getVariants().add(ProductVariant.builder()
                        .product(product).variantName(v.getVariantName()).variantValue(v.getVariantValue())
                        .priceDifference(v.getPriceDifference() != null ? v.getPriceDifference() : BigDecimal.ZERO)
                        .stockQuantity(v.getStockQuantity() != null ? v.getStockQuantity() : 0)
                        .sku(v.getSku()).build());
            }
        }
        return toFullResponse(productRepository.save(product));
    }

    @Transactional
    public Response updateProduct(String email, Long id, UpdateRequest req) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!p.getVendor().getEmail().equals(email)) throw new BadRequestException("Not your product");

        if (req.getProductName() != null) { p.setProductName(req.getProductName()); p.setProductSlug(generateSlug(req.getProductName())); }
        if (req.getShortDescription() != null) p.setShortDescription(req.getShortDescription());
        if (req.getFullDescription() != null) p.setFullDescription(req.getFullDescription());
        if (req.getCategoryId() != null) p.setCategory(categoryRepository.findById(req.getCategoryId()).orElse(null));
        if (req.getBrand() != null) p.setBrand(req.getBrand());
        if (req.getSku() != null) p.setSku(req.getSku());
        if (req.getUnit() != null) p.setUnit(req.getUnit());
        if (req.getMinimumOrderQuantity() != null) p.setMinimumOrderQuantity(req.getMinimumOrderQuantity());
        if (req.getMaximumOrderQuantity() != null) p.setMaximumOrderQuantity(req.getMaximumOrderQuantity());
        if (req.getBasePrice() != null) p.setBasePrice(req.getBasePrice());
        if (req.getDiscountPercentage() != null) p.setDiscountPercentage(req.getDiscountPercentage());
        if (req.getGstPercentage() != null) p.setGstPercentage(req.getGstPercentage());
        if (req.getShippingCharge() != null) p.setShippingCharge(req.getShippingCharge());
        if (req.getStockQuantity() != null) {
            int before = p.getStockQuantity();
            p.setStockQuantity(req.getStockQuantity());
            inventoryLogRepository.save(InventoryLog.builder().product(p).stockBefore(before).stockAfter(req.getStockQuantity()).reason("Manual update").build());
        }
        if (req.getProductWeight() != null) p.setProductWeight(req.getProductWeight());
        if (req.getProductDimensions() != null) p.setProductDimensions(req.getProductDimensions());
        if (req.getThumbnailImage() != null) p.setThumbnailImage(req.getThumbnailImage());
        if (req.getSpecifications() != null) p.setSpecifications(req.getSpecifications());
        if (req.getTags() != null) p.setTags(req.getTags());
        if (req.getIsFeatured() != null) p.setIsFeatured(req.getIsFeatured());
        p.setUpdatedAt(LocalDateTime.now());
        return toFullResponse(productRepository.save(p));
    }

    @Transactional
    public void deleteProduct(String email, Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!p.getVendor().getEmail().equals(email)) throw new BadRequestException("Not your product");
        p.setProductStatus(Product.ProductStatus.INACTIVE);
        productRepository.save(p);
    }

    public List<ListResponse> getLowStockProducts(String email) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        return productRepository.findLowStockProducts(vendor, 10, Product.ProductStatus.APPROVED).stream().map(this::toListResponse).toList();
    }

    // ===== ADMIN ENDPOINTS =====

    @Transactional
    public Response approveProduct(Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        p.setProductStatus(Product.ProductStatus.APPROVED);
        return toFullResponse(productRepository.save(p));
    }

    @Transactional
    public Response rejectProduct(Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        p.setProductStatus(Product.ProductStatus.REJECTED);
        return toFullResponse(productRepository.save(p));
    }

    public Page<ListResponse> getPendingProducts(Pageable pageable) {
        return productRepository.findByProductStatus(Product.ProductStatus.PENDING_APPROVAL, pageable).map(this::toListResponse);
    }

    // ===== REVIEWS =====

    @Transactional
    public ReviewResponse addReview(String email, Long productId, ReviewRequest req) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (productReviewRepository.findByProductAndBuyer(product, buyer).isPresent()) {
            throw new BadRequestException("You already reviewed this product");
        }
        ProductReview review = ProductReview.builder()
                .product(product).buyer(buyer).rating(req.getRating())
                .reviewTitle(req.getReviewTitle()).reviewDescription(req.getReviewDescription())
                .imageUrl(req.getImageUrl()).build();
        review = productReviewRepository.save(review);

        // Update product rating
        Double avg = productReviewRepository.averageRatingByProduct(product);
        product.setAverageRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
        product.setTotalReviews((int) productReviewRepository.countByProduct(product));
        productRepository.save(product);
        return toReviewResponse(review);
    }

    public Page<ReviewResponse> getProductReviews(Long productId, Pageable pageable) {
        Product product = productRepository.findById(productId).orElseThrow();
        return productReviewRepository.findByProductOrderByCreatedAtDesc(product, pageable).map(this::toReviewResponse);
    }

    // ===== HELPERS =====

    private String generateSlug(String name) {
        String slug = name.toLowerCase().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
        if (productRepository.findByProductSlug(slug).isPresent()) {
            slug = slug + "-" + System.currentTimeMillis() % 10000;
        }
        return slug;
    }

    private ListResponse toListResponse(Product p) {
        return ListResponse.builder()
                .id(p.getId()).productName(p.getProductName()).productSlug(p.getProductSlug())
                .shortDescription(p.getShortDescription()).brand(p.getBrand())
                .categoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null)
                .vendorName(p.getVendor().getCompanyName() != null ? p.getVendor().getCompanyName() : p.getVendor().getName())
                .basePrice(p.getBasePrice()).finalPrice(p.getFinalPrice())
                .discountPercentage(p.getDiscountPercentage()).thumbnailImage(p.getThumbnailImage())
                .availableStock(p.getAvailableStock()).averageRating(p.getAverageRating())
                .totalReviews(p.getTotalReviews()).totalSales(p.getTotalSales())
                .productStatus(p.getProductStatus().name()).isFeatured(p.getIsFeatured())
                .tags(p.getTags()).build();
    }

    private Response toFullResponse(Product p) {
        List<ImageResponse> images = p.getImages().stream()
                .map(i -> ImageResponse.builder().id(i.getId()).imageUrl(i.getImageUrl())
                        .imageType(i.getImageType().name()).isPrimary(i.getIsPrimary()).build()).toList();
        List<VariantResponse> variants = p.getVariants().stream()
                .map(v -> VariantResponse.builder().id(v.getId()).variantName(v.getVariantName())
                        .variantValue(v.getVariantValue()).priceDifference(v.getPriceDifference())
                        .stockQuantity(v.getStockQuantity()).sku(v.getSku()).build()).toList();

        return Response.builder()
                .id(p.getId()).vendorId(p.getVendor().getId())
                .vendorName(p.getVendor().getName())
                .vendorCompany(p.getVendor().getCompanyName())
                .productName(p.getProductName()).productSlug(p.getProductSlug())
                .shortDescription(p.getShortDescription()).fullDescription(p.getFullDescription())
                .categoryId(p.getCategory() != null ? p.getCategory().getId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null)
                .brand(p.getBrand()).sku(p.getSku()).unit(p.getUnit())
                .minimumOrderQuantity(p.getMinimumOrderQuantity()).maximumOrderQuantity(p.getMaximumOrderQuantity())
                .basePrice(p.getBasePrice()).discountPercentage(p.getDiscountPercentage())
                .finalPrice(p.getFinalPrice()).gstPercentage(p.getGstPercentage())
                .shippingCharge(p.getShippingCharge()).stockQuantity(p.getStockQuantity())
                .availableStock(p.getAvailableStock()).productWeight(p.getProductWeight())
                .productDimensions(p.getProductDimensions()).productStatus(p.getProductStatus().name())
                .thumbnailImage(p.getThumbnailImage()).isFeatured(p.getIsFeatured())
                .averageRating(p.getAverageRating()).totalReviews(p.getTotalReviews())
                .totalSales(p.getTotalSales()).viewCount(p.getViewCount())
                .specifications(p.getSpecifications()).tags(p.getTags())
                .images(images).variants(variants).createdAt(p.getCreatedAt())
                .build();
    }

    private ReviewResponse toReviewResponse(ProductReview r) {
        return ReviewResponse.builder()
                .id(r.getId()).buyerId(r.getBuyer().getId()).buyerName(r.getBuyer().getName())
                .rating(r.getRating()).reviewTitle(r.getReviewTitle())
                .reviewDescription(r.getReviewDescription()).imageUrl(r.getImageUrl())
                .isVerifiedPurchase(r.getIsVerifiedPurchase()).helpfulVotes(r.getHelpfulVotes())
                .createdAt(r.getCreatedAt()).build();
    }

    private CategoryResponse buildCategoryTree(Category c, List<Category> all) {
        List<CategoryResponse> children = all.stream()
                .filter(child -> child.getParent() != null && child.getParent().getId().equals(c.getId()) && child.getIsActive())
                .map(child -> buildCategoryTree(child, all))
                .toList();
        return CategoryResponse.builder()
                .id(c.getId()).categoryName(c.getCategoryName()).categorySlug(c.getCategorySlug())
                .categoryImage(c.getCategoryImage()).parentId(c.getParent() != null ? c.getParent().getId() : null)
                .children(children).build();
    }
}
