package com.nectaragrow.service;

import com.nectaragrow.dto.ProductDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.exception.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class CartService {
    private final CartItemRepository cartItemRepository;
    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public List<CartResponse> getCart(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return cartItemRepository.findByUserAndSavedForLaterFalseOrderByCreatedAtDesc(user).stream().map(this::toCartResponse).toList();
    }

    public List<CartResponse> getSavedForLater(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return cartItemRepository.findByUserAndSavedForLaterTrueOrderByCreatedAtDesc(user).stream().map(this::toCartResponse).toList();
    }

    @Transactional
    public CartResponse addToCart(String email, CartRequest req) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (product.getProductStatus() != Product.ProductStatus.APPROVED) {
            throw new BadRequestException("Product is not available for purchase");
        }
        if (product.getAvailableStock() < req.getQuantity()) {
            throw new BadRequestException("Insufficient stock. Available: " + product.getAvailableStock());
        }
        if (product.getMinimumOrderQuantity() != null && req.getQuantity() < product.getMinimumOrderQuantity()) {
            throw new BadRequestException("Minimum order quantity is " + product.getMinimumOrderQuantity() + " " + product.getUnit());
        }
        if (product.getMaximumOrderQuantity() != null && req.getQuantity() > product.getMaximumOrderQuantity()) {
            throw new BadRequestException("Maximum order quantity is " + product.getMaximumOrderQuantity() + " " + product.getUnit());
        }
        CartItem item = cartItemRepository.findByUserAndProduct(user, product)
                .map(existing -> { existing.setQuantity(existing.getQuantity() + req.getQuantity()); return existing; })
                .orElse(CartItem.builder().user(user).product(product).quantity(req.getQuantity()).build());
        return toCartResponse(cartItemRepository.save(item));
    }

    @Transactional
    public CartResponse updateCartQuantity(String email, Long cartItemId, Integer quantity) {
        CartItem item = cartItemRepository.findById(cartItemId).orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        if (!item.getUser().getEmail().equals(email)) throw new BadRequestException("Not your cart item");
        if (quantity <= 0) { cartItemRepository.delete(item); return null; }
        item.setQuantity(quantity);
        return toCartResponse(cartItemRepository.save(item));
    }

    @Transactional
    public void removeFromCart(String email, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId).orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));
        if (!item.getUser().getEmail().equals(email)) throw new BadRequestException("Not your cart item");
        cartItemRepository.delete(item);
    }

    @Transactional
    public void saveForLater(String email, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId).orElseThrow();
        if (!item.getUser().getEmail().equals(email)) throw new BadRequestException("Not your cart item");
        item.setSavedForLater(true);
        cartItemRepository.save(item);
    }

    @Transactional
    public void moveToCart(String email, Long cartItemId) {
        CartItem item = cartItemRepository.findById(cartItemId).orElseThrow();
        if (!item.getUser().getEmail().equals(email)) throw new BadRequestException("Not your cart item");
        item.setSavedForLater(false);
        cartItemRepository.save(item);
    }

    // Wishlist
    public List<ListResponse> getWishlist(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return wishlistRepository.findByUserOrderByCreatedAtDesc(user).stream()
                .map(w -> toProductListResponse(w.getProduct())).toList();
    }

    @Transactional
    public void addToWishlist(String email, Long productId) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        if (!wishlistRepository.existsByUserAndProduct(user, product)) {
            wishlistRepository.save(Wishlist.builder().user(user).product(product).build());
        }
    }

    @Transactional
    public void removeFromWishlist(String email, Long productId) {
        User user = userRepository.findByEmail(email).orElseThrow();
        Product product = productRepository.findById(productId).orElseThrow();
        wishlistRepository.deleteByUserAndProduct(user, product);
    }

    public long getCartCount(String email) {
        User user = userRepository.findByEmail(email).orElseThrow();
        return cartItemRepository.countByUserAndSavedForLaterFalse(user);
    }

    private CartResponse toCartResponse(CartItem item) {
        Product p = item.getProduct();
        return CartResponse.builder()
                .id(item.getId()).productId(p.getId()).productName(p.getProductName())
                .thumbnailImage(p.getThumbnailImage()).price(p.getFinalPrice())
                .quantity(item.getQuantity()).availableStock(p.getAvailableStock())
                .vendorName(p.getVendor().getCompanyName()).savedForLater(item.getSavedForLater())
                .build();
    }

    private ListResponse toProductListResponse(Product p) {
        return ListResponse.builder()
                .id(p.getId()).productName(p.getProductName()).productSlug(p.getProductSlug())
                .brand(p.getBrand()).basePrice(p.getBasePrice()).finalPrice(p.getFinalPrice())
                .discountPercentage(p.getDiscountPercentage()).thumbnailImage(p.getThumbnailImage())
                .availableStock(p.getAvailableStock()).averageRating(p.getAverageRating())
                .totalReviews(p.getTotalReviews()).build();
    }
}
