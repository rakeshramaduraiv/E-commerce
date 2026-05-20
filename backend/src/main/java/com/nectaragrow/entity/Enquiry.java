package com.nectaragrow.entity;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "enquiries")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"buyer"})
@EqualsAndHashCode(of = "id")
public class Enquiry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @Column(nullable = false)
    private String productName;

    @Column(nullable = false)
    private Integer quantity;

    private BigDecimal budget;
    private String location;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private Urgency urgency = Urgency.NORMAL;

    private String description;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private Status status = Status.OPEN;

    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();

    public enum Urgency { LOW, NORMAL, HIGH, CRITICAL }
    public enum Status { OPEN, QUOTED, CLOSED, CANCELLED }
}
