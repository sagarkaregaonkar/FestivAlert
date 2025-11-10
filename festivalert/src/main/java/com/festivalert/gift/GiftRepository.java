package com.festivalert.gift;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface GiftRepository extends JpaRepository<Gift, Long> {
    
    // Custom method to fetch gifts based on event category
    List<Gift> findByCategory(String category);
}