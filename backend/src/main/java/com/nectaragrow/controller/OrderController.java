package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.OrderDto.*;
import com.nectaragrow.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderController {
    private final OrderService orderService;

    @GetMapping("/buyer/orders")
    public ResponseEntity<ApiResponse<Page<Response>>> getBuyerOrders(
            Authentication auth, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getBuyerOrders(auth.getName(), PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/vendor/orders")
    public ResponseEntity<ApiResponse<Page<Response>>> getVendorOrders(
            Authentication auth, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getVendorOrders(auth.getName(), PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<Response>> getOrder(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(orderService.getOrder(id)));
    }

    @PostMapping("/buyer/orders/{id}/cancel")
    public ResponseEntity<ApiResponse<Response>> cancelOrder(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Order cancelled", orderService.cancelOrder(auth.getName(), id)));
    }

    @PostMapping("/buyer/orders/checkout")
    public ResponseEntity<ApiResponse<List<Response>>> checkoutCart(Authentication auth, @RequestBody(required = false) List<Long> cartItemIds) {
        return ResponseEntity.ok(ApiResponse.ok("Orders placed successfully", orderService.checkoutCart(auth.getName(), cartItemIds)));
    }

    @PatchMapping("/vendor/orders/{id}/status")
    public ResponseEntity<ApiResponse<Response>> updateStatus(
            Authentication auth, @PathVariable Long id, @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Status updated", orderService.updateOrderStatus(auth.getName(), id, request)));
    }

    @GetMapping("/admin/orders")
    public ResponseEntity<ApiResponse<Page<Response>>> getAllOrders(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                orderService.getAllOrders(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }
}
