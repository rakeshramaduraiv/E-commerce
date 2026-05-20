package com.nectaragrow.service;

import com.nectaragrow.dto.QuotationDto.*;
import com.nectaragrow.entity.*;
import com.nectaragrow.exception.*;
import com.nectaragrow.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class QuotationService {
    private final QuotationRepository quotationRepository;
    private final EnquiryRepository enquiryRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final NotificationService notificationService;

    @Transactional
    public Response createQuotation(String email, CreateRequest request) {
        User vendor = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found"));
        Enquiry enquiry = enquiryRepository.findById(request.getEnquiryId())
                .orElseThrow(() -> new ResourceNotFoundException("Enquiry not found"));

        if (enquiry.getStatus() == Enquiry.Status.CLOSED || enquiry.getStatus() == Enquiry.Status.CANCELLED) {
            throw new BadRequestException("Enquiry is no longer accepting quotations");
        }

        BigDecimal gst = request.getGstPercentage() != null ? request.getGstPercentage() : new BigDecimal("18.00");
        BigDecimal shipping = request.getShippingCharge() != null ? request.getShippingCharge() : BigDecimal.ZERO;
        BigDecimal baseAmount = request.getQuotedPrice().multiply(BigDecimal.valueOf(enquiry.getQuantity()));
        BigDecimal gstAmount = baseAmount.multiply(gst).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal total = baseAmount.add(gstAmount).add(shipping);

        Quotation quotation = Quotation.builder()
                .enquiry(enquiry).vendor(vendor)
                .quotedPrice(request.getQuotedPrice()).deliveryDays(request.getDeliveryDays())
                .gstPercentage(gst).shippingCharge(shipping).totalAmount(total)
                .message(request.getMessage())
                .build();
        quotation = quotationRepository.save(quotation);

        if (enquiry.getStatus() == Enquiry.Status.OPEN) {
            enquiry.setStatus(Enquiry.Status.QUOTED);
            enquiryRepository.save(enquiry);
        }

        notificationService.create(enquiry.getBuyer(), "New Quotation",
                vendor.getCompanyName() + " quoted ₹" + total + " for: " + enquiry.getProductName());
        return toResponse(quotation);
    }

    public List<Response> getQuotationsForEnquiry(Long enquiryId) {
        return quotationRepository.findByEnquiryIdOrderByPrice(enquiryId).stream()
                .map(this::toResponse).toList();
    }

    public Page<Response> getVendorQuotations(String email, Pageable pageable) {
        User vendor = userRepository.findByEmail(email).orElseThrow();
        return quotationRepository.findByVendor(vendor, pageable).map(this::toResponse);
    }

    @Transactional
    public Response acceptQuotation(String email, Long id) {
        Quotation quotation = quotationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Quotation not found"));
        User buyer = userRepository.findByEmail(email).orElseThrow();

        if (!quotation.getEnquiry().getBuyer().getId().equals(buyer.getId())) {
            throw new BadRequestException("Not your enquiry");
        }
        if (quotation.getStatus() != Quotation.Status.PENDING) {
            throw new BadRequestException("Quotation is no longer pending");
        }

        quotation.setStatus(Quotation.Status.ACCEPTED);
        quotationRepository.save(quotation);

        // Reject other quotations for same enquiry using batch update
        quotationRepository.rejectOtherQuotations(quotation.getEnquiry(), id, Quotation.Status.REJECTED);

        // Close enquiry
        Enquiry enquiry = quotation.getEnquiry();
        enquiry.setStatus(Enquiry.Status.CLOSED);
        enquiryRepository.save(enquiry);

        // Create order
        Order order = Order.builder()
                .buyer(buyer).vendor(quotation.getVendor())
                .quotation(quotation).totalAmount(quotation.getTotalAmount())
                .build();
        orderRepository.save(order);

        notificationService.create(quotation.getVendor(), "Quotation Accepted",
                "Your quotation for " + enquiry.getProductName() + " was accepted! Order #" + order.getId());
        return toResponse(quotation);
    }

    public double calculateVendorScore(User vendor) {
        long totalOrders = orderRepository.countByVendor(vendor);
        long deliveredOrders = orderRepository.countByVendorAndOrderStatus(vendor, Order.OrderStatus.DELIVERED);
        long totalQuotations = quotationRepository.countByVendor(vendor);
        long acceptedQuotations = quotationRepository.countAcceptedByVendor(vendor);
        long totalProducts = productRepository.countByVendor(vendor);

        double reliabilityScore = totalOrders > 0 ? (double) deliveredOrders / totalOrders * 100 : 50;
        double acceptanceRate = totalQuotations > 0 ? (double) acceptedQuotations / totalQuotations * 100 : 50;
        double stockScore = totalProducts > 0 ? Math.min(totalProducts * 10, 100) : 0;

        return (reliabilityScore * 0.4) + (acceptanceRate * 0.35) + (stockScore * 0.25);
    }

    private Response toResponse(Quotation q) {
        double score = calculateVendorScore(q.getVendor());
        return Response.builder()
                .id(q.getId()).enquiryId(q.getEnquiry().getId())
                .enquiryProductName(q.getEnquiry().getProductName())
                .enquiryQuantity(q.getEnquiry().getQuantity())
                .vendorId(q.getVendor().getId()).vendorName(q.getVendor().getName())
                .vendorCompany(q.getVendor().getCompanyName())
                .quotedPrice(q.getQuotedPrice()).deliveryDays(q.getDeliveryDays())
                .gstPercentage(q.getGstPercentage()).shippingCharge(q.getShippingCharge())
                .totalAmount(q.getTotalAmount()).message(q.getMessage())
                .status(q.getStatus().name()).vendorScore(Math.round(score * 10.0) / 10.0)
                .createdAt(q.getCreatedAt())
                .build();
    }
}
