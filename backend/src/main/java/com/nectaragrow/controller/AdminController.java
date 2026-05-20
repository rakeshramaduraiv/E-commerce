package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.AuthDto.UserResponse;
import com.nectaragrow.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final AdminService adminService;

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<Page<UserResponse>>> getUsers(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getAllUsers(PageRequest.of(page, size))));
    }

    @PatchMapping("/users/{id}/approve")
    public ResponseEntity<ApiResponse<UserResponse>> approveVendor(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Vendor approved", adminService.approveVendor(id)));
    }

    @PatchMapping("/users/{id}/toggle")
    public ResponseEntity<ApiResponse<UserResponse>> toggleStatus(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Status toggled", adminService.toggleUserStatus(id)));
    }
}
