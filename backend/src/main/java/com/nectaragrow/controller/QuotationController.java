package com.nectaragrow.controller;

import com.nectaragrow.dto.ApiResponse;
import com.nectaragrow.dto.QuotationDto.*;
import com.nectaragrow.service.QuotationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class QuotationController {
    private final QuotationService quotationService;

    @PostMapping("/vendor/quotations")
    public ResponseEntity<ApiResponse<Response>> create(Authentication auth, @Valid @RequestBody CreateRequest request) {
        return ResponseEntity.ok(ApiResponse.ok("Quotation submitted", quotationService.createQuotation(auth.getName(), request)));
    }

    @GetMapping("/vendor/quotations")
    public ResponseEntity<ApiResponse<Page<Response>>> getVendorQuotations(
            Authentication auth, @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(ApiResponse.ok(
                quotationService.getVendorQuotations(auth.getName(), PageRequest.of(page, size, Sort.by("createdAt").descending()))));
    }

    @GetMapping("/quotations/enquiry/{enquiryId}")
    public ResponseEntity<ApiResponse<List<Response>>> getForEnquiry(@PathVariable Long enquiryId) {
        return ResponseEntity.ok(ApiResponse.ok(quotationService.getQuotationsForEnquiry(enquiryId)));
    }

    @PostMapping("/buyer/quotations/{id}/accept")
    public ResponseEntity<ApiResponse<Response>> accept(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Quotation accepted", quotationService.acceptQuotation(auth.getName(), id)));
    }
}
