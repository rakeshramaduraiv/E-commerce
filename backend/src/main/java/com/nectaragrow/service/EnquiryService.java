package com.nectaragrow.service;

import com.nectaragrow.dto.EnquiryDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.exception.ResourceNotFoundException;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class EnquiryService {
    private final EnquiryRepository enquiryRepository;
    private final QuotationRepository quotationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    @Transactional
    public Response createEnquiry(String email, CreateRequest request) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        Enquiry enquiry = Enquiry.builder()
                .buyer(buyer).productName(request.getProductName())
                .quantity(request.getQuantity()).budget(request.getBudget())
                .location(request.getLocation())
                .urgency(request.getUrgency() != null ? Enquiry.Urgency.valueOf(request.getUrgency()) : Enquiry.Urgency.NORMAL)
                .description(request.getDescription())
                .build();
        enquiry = enquiryRepository.save(enquiry);
        // Notify all approved vendors
        List<User> vendors = userRepository.findByRoleAndIsApproved(User.Role.ROLE_VENDOR, true);
        for (User v : vendors) {
            notificationService.create(v, "New Enquiry", "New requirement: " + request.getProductName() + " (Qty: " + request.getQuantity() + ")");
        }
        return toResponse(enquiry);
    }

    public Page<Response> getBuyerEnquiries(String email, Pageable pageable) {
        User buyer = userRepository.findByEmail(email).orElseThrow();
        return enquiryRepository.findByBuyer(buyer, pageable).map(this::toResponse);
    }

    public Page<Response> getAllEnquiries(String status, Pageable pageable) {
        if (status != null && !status.isBlank()) {
            return enquiryRepository.findByStatus(Enquiry.Status.valueOf(status), pageable).map(this::toResponse);
        }
        return enquiryRepository.findAll(pageable).map(this::toResponse);
    }

    public Page<Response> getOpenEnquiries(Pageable pageable) {
        return enquiryRepository.findByStatus(Enquiry.Status.OPEN, pageable).map(this::toResponse);
    }

    public Response getEnquiry(Long id) {
        return toResponse(enquiryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found")));
    }

    private Response toResponse(Enquiry e) {
        long quotationCount = quotationRepository.countByEnquiry(e);
        return Response.builder()
                .id(e.getId()).buyerId(e.getBuyer().getId())
                .buyerName(e.getBuyer().getName()).buyerCompany(e.getBuyer().getCompanyName())
                .productName(e.getProductName()).quantity(e.getQuantity())
                .budget(e.getBudget()).location(e.getLocation())
                .urgency(e.getUrgency().name()).description(e.getDescription())
                .status(e.getStatus().name()).quotationCount((int) quotationCount)
                .createdAt(e.getCreatedAt())
                .build();
    }
}
