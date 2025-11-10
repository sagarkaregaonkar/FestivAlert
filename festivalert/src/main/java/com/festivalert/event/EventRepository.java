package com.festivalert.event;

import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    // 1. Find all events for a specific user (required by the project)
    List<Event> findByUser_Id(Long userId);

    // 2. Find events approaching soon (required for the email scheduler)
    List<Event> findByDateBetween(LocalDate startDate, LocalDate endDate);
}