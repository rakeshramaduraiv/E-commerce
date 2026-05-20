package com.nectaragrow.repository;

import com.nectaragrow.entity.InventoryLog;
import com.nectaragrow.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface InventoryLogRepository extends JpaRepository<InventoryLog, Long> {
    List<InventoryLog> findByProductOrderByUpdatedAtDesc(Product product);
}
