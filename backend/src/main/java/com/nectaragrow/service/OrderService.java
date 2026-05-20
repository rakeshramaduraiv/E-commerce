package com.nectaragrow.service;

import com.nectaragrow.dto.OrderDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.exception.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.ArrayList;
import java.util.Map;
import java.util.stream.Collectors;
import java.math.BigDecimal;
import lombok.extern.slf4j.Slf4j;
@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
@Slf4j
public class OrderService {
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final CartItemRepository cartItemRepository;

    public Page<Response> getBuyerOrders(String email, Pageable pageable) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        return orderRepository.findByBuyer(buyer, pageable).map(this::toResponse);
    }

    public Page<Response> getVendorOrders(String email, Pageable pageable) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        return orderRepository.findByVendor(vendor, pageable).map(this::toResponse);
    }

    public Page<Response> getAllOrders(Pageable pageable) {
        return orderRepository.findAll(pageable).map(this::toResponse);
    }

    @Transactional
    public Response updateOrderStatus(String email, Long id, UpdateStatusRequest request) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        User vendor = userRepository.findByEmail(email).orElseThrow();
        if (!order.getVendor().getId().equals(vendor.getId())) {
            throw new BadRequestException("Not your order");
        }
        if (order.getOrderStatus() == Order.OrderStatus.DELIVERED || order.getOrderStatus() == Order.OrderStatus.CANCELLED) {
            throw new BadRequestException("Order is already " + order.getOrderStatus());
        }

        Order.OrderStatus newStatus = Order.OrderStatus.valueOf(request.getOrderStatus());
        order.setOrderStatus(newStatus);
        if (request.getTrackingId() != null) {
            order.setTrackingId(request.getTrackingId());
        }
        // Auto-mark payment as PAID when delivered
        if (newStatus == Order.OrderStatus.DELIVERED) {
            order.setPaymentStatus(Order.PaymentStatus.PAID);
        }
        orderRepository.save(order);

        notificationService.create(order.getBuyer(), "Order Update",
                "Order #" + order.getId() + " is now " + newStatus.name());
        // Notify admin of status changes
        notifyAdmins("Order Status Update",
                "Order #" + order.getId() + " status changed to " + newStatus.name() + " by vendor " + vendor.getName());
        return toResponse(order);
    }

    public Response getOrder(Long id) {
        return toResponse(orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found")));
    }

    @Transactional
    public Response cancelOrder(String email, Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        User buyer = userRepository.findByEmail(email).orElseThrow();
        if (!order.getBuyer().getId().equals(buyer.getId())) {
            throw new BadRequestException("Not your order");
        }
        if (order.getOrderStatus() == Order.OrderStatus.SHIPPED || order.getOrderStatus() == Order.OrderStatus.DELIVERED) {
            throw new BadRequestException("Cannot cancel order that is already " + order.getOrderStatus());
        }
        order.setOrderStatus(Order.OrderStatus.CANCELLED);
        order.setPaymentStatus(Order.PaymentStatus.REFUNDED);
        orderRepository.save(order);
        notificationService.create(order.getVendor(), "Order Cancelled",
                "Order #" + order.getId() + " was cancelled by buyer");
        // Notify admin of cancellation
        notifyAdmins("Order Cancelled",
                "Order #" + order.getId() + " was cancelled by buyer " + buyer.getName());
        return toResponse(order);
    }

    @Transactional
    public List<Response> checkoutCart(String email, List<Long> cartItemIds) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        List<CartItem> cartItems;
        if (cartItemIds != null && !cartItemIds.isEmpty()) {
            cartItems = cartItemRepository.findAllById(cartItemIds).stream()
                .filter(c -> c.getUser().getId().equals(buyer.getId()))
                .collect(Collectors.toList());
        } else {
            cartItems = cartItemRepository.findByUserAndSavedForLaterFalseOrderByCreatedAtDesc(buyer);
        }

        if (cartItems.isEmpty()) {
            throw new BadRequestException("Cart is empty");
        }

        // Group by vendor
        Map<User, List<CartItem>> itemsByVendor = cartItems.stream()
                .collect(Collectors.groupingBy(c -> c.getProduct().getVendor()));

        List<Order> createdOrders = new ArrayList<>();

        for (Map.Entry<User, List<CartItem>> entry : itemsByVendor.entrySet()) {
            User vendor = entry.getKey();
            List<CartItem> vendorItems = entry.getValue();

            BigDecimal totalAmount = BigDecimal.ZERO;
            List<OrderItem> orderItems = new ArrayList<>();
            Order order = Order.builder()
                    .buyer(buyer)
                    .vendor(vendor)
                    .orderStatus(Order.OrderStatus.PENDING)
                    .paymentStatus(Order.PaymentStatus.PENDING)
                    .build();

            for (CartItem ci : vendorItems) {
                Product p = ci.getProduct();
                if (p.getStockQuantity() < ci.getQuantity()) {
                    throw new BadRequestException("Insufficient stock for product: " + p.getProductName());
                }
                // Deduct stock
                p.setStockQuantity(p.getStockQuantity() - ci.getQuantity());
                
                BigDecimal price = p.getBasePrice().subtract(p.getBasePrice().multiply(p.getDiscountPercentage()).divide(new BigDecimal("100")));
                totalAmount = totalAmount.add(price.multiply(new BigDecimal(ci.getQuantity())));

                orderItems.add(OrderItem.builder()
                        .order(order)
                        .product(p)
                        .productName(p.getProductName())
                        .quantity(ci.getQuantity())
                        .price(price)
                        .build());
            }

            order.setTotalAmount(totalAmount);
            order.setItems(orderItems);
            createdOrders.add(orderRepository.save(order));

            notificationService.create(vendor, "New Order", "You have a new order from " + buyer.getName());
        }

        notificationService.create(buyer, "Order Placed", "Successfully placed " + createdOrders.size() + " order(s).");
        // Notify admins about new orders
        notifyAdmins("New Order Alert",
                createdOrders.size() + " new order(s) placed by " + buyer.getName() + " — Total: ₹" + 
                createdOrders.stream().map(Order::getTotalAmount).reduce(BigDecimal.ZERO, BigDecimal::add));
        
        cartItemRepository.deleteAll(cartItems);

        return createdOrders.stream().map(this::toResponse).collect(Collectors.toList());
    }

    private Response toResponse(Order o) {
        var items = o.getItems() != null ? o.getItems().stream()
                .map(i -> ItemResponse.builder()
                        .id(i.getId()).productName(i.getProductName())
                        .quantity(i.getQuantity()).price(i.getPrice()).build())
                .toList() : Collections.<ItemResponse>emptyList();
        return Response.builder()
                .id(o.getId()).buyerId(o.getBuyer().getId()).buyerName(o.getBuyer().getName())
                .vendorId(o.getVendor().getId()).vendorName(o.getVendor().getCompanyName())
                .quotationId(o.getQuotation() != null ? o.getQuotation().getId() : null)
                .totalAmount(o.getTotalAmount()).paymentStatus(o.getPaymentStatus().name())
                .orderStatus(o.getOrderStatus().name()).trackingId(o.getTrackingId())
                .items(items).createdAt(o.getCreatedAt())
                .build();
    }

    private void notifyAdmins(String title, String message) {
        try {
            List<User> admins = userRepository.findByRole(User.Role.ROLE_ADMIN);
            for (User admin : admins) {
                notificationService.create(admin, title, message);
            }
        } catch (Exception e) {
            log.warn("Failed to notify admins: {}", e.getMessage());
        }
    }
}
