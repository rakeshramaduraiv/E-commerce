package com.nectaragrow.repository;

import com.nectaragrow.entity.ActivityLog;
import com.nectaragrow.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ActivityLogRepository extends JpaRepository<ActivityLog, Long> {
    Page<ActivityLog> findByUserOrderByCreatedAtDesc(User user, Pageable pageable);
}
