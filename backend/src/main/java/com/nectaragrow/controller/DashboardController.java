package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.DashboardDto.*;
import com.nectaragrow.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class DashboardController {
    private final DashboardService dashboardService;

    @GetMapping("/buyer/dashboard")
    public ResponseEntity<ApiResponse<BuyerDashboard>> buyerDashboard(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getBuyerDashboard(auth.getName())));
    }

    @GetMapping("/vendor/dashboard")
    public ResponseEntity<ApiResponse<VendorDashboard>> vendorDashboard(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getVendorDashboard(auth.getName())));
    }

    @GetMapping("/admin/dashboard")
    public ResponseEntity<ApiResponse<AdminDashboard>> adminDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getAdminDashboard()));
    }

    @GetMapping("/recommendations/{enquiryId}")
    public ResponseEntity<ApiResponse<List<VendorRecommendation>>> recommendations(@PathVariable Long enquiryId) {
        return ResponseEntity.ok(ApiResponse.ok(dashboardService.getVendorRecommendations(enquiryId)));
    }
}
