package com.nectaragrow.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class DashboardDto {
    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class BuyerDashboard {
        private long totalEnquiries;
        private long activeOrders;
        private long completedOrders;
        private BigDecimal totalSpending;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class VendorDashboard {
        private long totalProducts;
        private long activeQuotations;
        private long completedOrders;
        private BigDecimal monthlyRevenue;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class AdminDashboard {
        private long totalUsers;
        private long totalVendors;
        private long totalBuyers;
        private long totalOrders;
        private long activeEnquiries;
        private BigDecimal totalRevenue;
        private List<Map<String, Object>> recentOrders;
    }

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class VendorRecommendation {
        private Long vendorId;
        private String vendorName;
        private String companyName;
        private double score;
        private double priceScore;
        private double deliveryScore;
        private double reliabilityScore;
        private double stockScore;
    }
}
