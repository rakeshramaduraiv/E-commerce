package com.nectaragrow.repository;

import com.nectaragrow.entity.Order;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.math.BigDecimal;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    Page<Order> findByBuyer(User buyer, Pageable pageable);
    Page<Order> findByVendor(User vendor, Pageable pageable);
    long countByBuyer(User buyer);
    long countByVendor(User vendor);
    long countByBuyerAndOrderStatus(User buyer, Order.OrderStatus status);
    long countByVendorAndOrderStatus(User vendor, Order.OrderStatus status);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.buyer = :user")
    BigDecimal totalSpendingByBuyer(@Param("user") User user);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.vendor = :user AND o.orderStatus = com.nectaragrow.entity.Order$OrderStatus.DELIVERED")
    BigDecimal totalRevenueByVendor(@Param("user") User user);

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM Order o WHERE o.orderStatus = com.nectaragrow.entity.Order$OrderStatus.DELIVERED")
    BigDecimal totalPlatformRevenue();

    List<Order> findByVendorAndOrderStatus(User vendor, Order.OrderStatus status);
}
