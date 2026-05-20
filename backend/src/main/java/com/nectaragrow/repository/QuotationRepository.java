package com.nectaragrow.repository;

import com.nectaragrow.entity.Enquiry;
import com.nectaragrow.entity.Quotation;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface QuotationRepository extends JpaRepository<Quotation, Long> {
    List<Quotation> findByEnquiry(Enquiry enquiry);
    Page<Quotation> findByVendor(User vendor, Pageable pageable);
    long countByVendor(User vendor);
    long countByVendorAndStatus(User vendor, Quotation.Status status);
    long countByEnquiry(Enquiry enquiry);

    @Query("SELECT COUNT(q) FROM Quotation q WHERE q.vendor = :vendor AND q.status = com.nectaragrow.entity.Quotation$Status.ACCEPTED")
    long countAcceptedByVendor(@Param("vendor") User vendor);

    @Query("SELECT q FROM Quotation q WHERE q.enquiry.id = :enquiryId ORDER BY q.totalAmount ASC")
    List<Quotation> findByEnquiryIdOrderByPrice(@Param("enquiryId") Long enquiryId);

    @Modifying
    @Query("UPDATE Quotation q SET q.status = :status WHERE q.enquiry = :enquiry AND q.id <> :excludeId")
    void rejectOtherQuotations(@Param("enquiry") Enquiry enquiry, @Param("excludeId") Long excludeId, @Param("status") Quotation.Status status);
}
