package com.nectaragrow.repository;

import com.nectaragrow.entity.Enquiry;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    Page<Enquiry> findByBuyer(User buyer, Pageable pageable);
    Page<Enquiry> findByStatus(Enquiry.Status status, Pageable pageable);
    List<Enquiry> findByStatusIn(List<Enquiry.Status> statuses);
    long countByBuyer(User buyer);
    long countByStatus(Enquiry.Status status);
}
