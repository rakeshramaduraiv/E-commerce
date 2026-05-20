package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.EnquiryDto.*;
import com.nectaragrow.service.EnquiryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class EnquiryController {
    private final EnquiryService enquiryService;

    @PostMapping("/buyer/enquiries")
    public ResponseEntity<ApiResponse<Response>> create(Authentication auth, @Valid @RequestBody CreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Enquiry created", enquiryService.createEnquiry(auth.getName(), request)));
    }

    @GetMapping("/buyer/enquiries")
    public ResponseEntity<ApiResponse<Page<Response>>> getBuyerEnquiries(
            Authentication auth, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                enquiryService.getBuyerEnquiries(auth.getName(), PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/vendor/enquiries")
    public ResponseEntity<ApiResponse<Page<Response>>> getOpenEnquiries(
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                enquiryService.getOpenEnquiries(PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/enquiries/{id}")
    public ResponseEntity<ApiResponse<Response>> getEnquiry(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(enquiryService.getEnquiry(id)));
    }

    @GetMapping("/admin/enquiries")
    public ResponseEntity<ApiResponse<Page<Response>>> getAllEnquiries(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                enquiryService.getAllEnquiries(status, PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }
}
