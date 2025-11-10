package com.festivalert.event;

import com.festivalert.user.User;
import jakarta.persistence.*;
import java.time.LocalDate;
// import lombok.Data; // <-- REMOVE or COMMENT OUT THIS LINE

@Entity
@Table(name = "EVENTS")
// @Data // <-- REMOVE or COMMENT OUT THIS ANNOTATION
public class Event {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "event_seq")
    @SequenceGenerator(name = "event_seq", sequenceName = "EVENT_SEQ", allocationSize = 1)
    private Long id;

    // ManyToOne relationship with User
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "USER_ID", nullable = false)
    private User user; 
    
    @Column(name = "NAME", nullable = false)
    private String name;

    @Column(name = "EVENT_DATE", nullable = false)
    private LocalDate date;

    @Column(name = "CATEGORY", nullable = false)
    private String category; 

    @Column(name = "GIFT_SUGGESTION")
    private String giftSuggestion; 

    // --- MANUAL GETTERS AND SETTERS START HERE ---
    
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getGiftSuggestion() {
        return giftSuggestion;
    }

    public void setGiftSuggestion(String giftSuggestion) {
        this.giftSuggestion = giftSuggestion;
    }

    // --- MANUAL GETTERS AND SETTERS END HERE ---
}