package com.festivalert.gift;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "GIFTS")
@Data
public class Gift {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "gift_seq")
    @SequenceGenerator(name = "gift_seq", sequenceName = "GIFT_SEQ", allocationSize = 1)
    private Long id;

    @Column(name = "CATEGORY", nullable = false)
    private String category;

    @Column(name = "GIFT_NAME", nullable = false)
    private String giftName;
}