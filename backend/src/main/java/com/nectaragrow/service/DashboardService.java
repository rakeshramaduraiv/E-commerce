package com.nectaragrow.service;

import com.nectaragrow.dto.DashboardDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DashboardService {
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final EnquiryRepository enquiryRepository;
    private final QuotationRepository quotationRepository;
    private final ProductRepository productRepository;

    public BuyerDashboard getBuyerDashboard(String email) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        BigDecimal spending = orderRepository.totalSpendingByBuyer(buyer);
        return BuyerDashboard.builder()
                .totalEnquiries(enquiryRepository.countByBuyer(buyer))
                .activeOrders(orderRepository.countByBuyerAndOrderStatus(buyer, Order.OrderStatus.PENDING)
                        + orderRepository.countByBuyerAndOrderStatus(buyer, Order.OrderStatus.PROCESSING)
                        + orderRepository.countByBuyerAndOrderStatus(buyer, Order.OrderStatus.PACKED)
                        + orderRepository.countByBuyerAndOrderStatus(buyer, Order.OrderStatus.SHIPPED))
                .completedOrders(orderRepository.countByBuyerAndOrderStatus(buyer, Order.OrderStatus.DELIVERED))
                .totalSpending(spending != null ? spending : BigDecimal.ZERO)
                .build();
    }

    public VendorDashboard getVendorDashboard(String email) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        BigDecimal revenue = orderRepository.totalRevenueByVendor(vendor);
        return VendorDashboard.builder()
                .totalProducts(productRepository.countByVendor(vendor))
                .activeQuotations(quotationRepository.countByVendorAndStatus(vendor, Quotation.Status.PENDING))
                .completedOrders(orderRepository.countByVendorAndOrderStatus(vendor, Order.OrderStatus.DELIVERED))
                .monthlyRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .build();
    }

    public AdminDashboard getAdminDashboard() {
        BigDecimal revenue = orderRepository.totalPlatformRevenue();
        return AdminDashboard.builder()
                .totalUsers(userRepository.count())
                .totalVendors(userRepository.countByRole(User.Role.ROLE_VENDOR))
                .totalBuyers(userRepository.countByRole(User.Role.ROLE_BUYER))
                .totalOrders(orderRepository.count())
                .activeEnquiries(enquiryRepository.countByStatus(Enquiry.Status.OPEN))
                .totalRevenue(revenue != null ? revenue : BigDecimal.ZERO)
                .build();
    }

    public List<VendorRecommendation> getVendorRecommendations(Long enquiryId) {
        List<User> vendors = userRepository.findByRoleAndIsApproved(User.Role.ROLE_VENDOR, true);
        List<VendorRecommendation> recommendations = new ArrayList<>();

        for (User vendor : vendors) {
            long totalOrders = orderRepository.countByVendor(vendor);
            long delivered = orderRepository.countByVendorAndOrderStatus(vendor, Order.OrderStatus.DELIVERED);
            long totalQuotes = quotationRepository.countByVendor(vendor);
            long accepted = quotationRepository.countAcceptedByVendor(vendor);
            long products = productRepository.countByVendor(vendor);

            double reliability = totalOrders > 0 ? (double) delivered / totalOrders : 0.5;
            double acceptance = totalQuotes > 0 ? (double) accepted / totalQuotes : 0.5;
            double stockAvail = Math.min(products / 10.0, 1.0);
            double priceComp = acceptance > 0.3 ? 0.8 : 0.5;
            double deliverySpeed = reliability > 0.7 ? 0.9 : 0.6;

            // Weighted: Price(30%) + Delivery(25%) + Reliability(25%) + Stock(20%)
            double score = (priceComp * 30 + deliverySpeed * 25 + reliability * 25 + stockAvail * 20);

            recommendations.add(VendorRecommendation.builder()
                    .vendorId(vendor.getId()).vendorName(vendor.getName())
                    .companyName(vendor.getCompanyName())
                    .score(Math.round(score * 10.0) / 10.0)
                    .priceScore(Math.round(priceComp * 1000.0) / 10.0)
                    .deliveryScore(Math.round(deliverySpeed * 1000.0) / 10.0)
                    .reliabilityScore(Math.round(reliability * 1000.0) / 10.0)
                    .stockScore(Math.round(stockAvail * 1000.0) / 10.0)
                    .build());
        }
        recommendations.sort((a, b) -> Double.compare(b.getScore(), a.getScore()));
        return recommendations;
    }
}
