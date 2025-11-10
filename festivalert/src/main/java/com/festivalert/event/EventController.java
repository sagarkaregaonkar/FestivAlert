package com.festivalert.event;

import com.festivalert.user.User;
import com.festivalert.user.UserRepository;
import com.festivalert.notification.MailService; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private MailService mailService; 

    // POST: Create a new event for a specific user ID passed in the URL
    // URL will now look like: /api/events/user/{userId}
    @PostMapping("/user/{userId}") // <--- MAPPING CHANGED HERE
    public ResponseEntity<Event> createEvent(
        @PathVariable Long userId, // <--- NEW PARAMETER TO CAPTURE USER ID
        @RequestBody Event event
    ) {
        
        // Use the ID from the URL path to find the user
        Optional<User> userOpt = userRepository.findById(userId);
        
        if (userOpt.isEmpty()) {
             // If the user doesn't exist, return a 404
             System.err.println("User ID " + userId + " not found! Cannot create event.");
             return new ResponseEntity<>(HttpStatus.NOT_FOUND); // Changed to NOT_FOUND
        }
        
        User user = userOpt.get(); // Get the specified user object
        event.setUser(user);
        Event savedEvent = eventRepository.save(event);
        
        // ------------------------------------------------------------------
        // Send immediate confirmation email
        // ------------------------------------------------------------------
        try {
            mailService.sendEventConfirmation(
                user.getEmail(), 
                savedEvent.getName(), 
                savedEvent.getDate().toString()
            );
            System.out.println("Confirmation email successfully triggered for: " + user.getEmail());
        } catch (Exception e) {
            // Log the error but continue to return the 201 response
            System.err.println("Error sending confirmation email: " + e.getMessage());
        }
        // ------------------------------------------------------------------
        
        return new ResponseEntity<>(savedEvent, HttpStatus.CREATED);
    }
    
    // NOTE: The original @PostMapping without the userId is now replaced by the one above.

    // GET: List ALL events in the system
    @GetMapping
    public ResponseEntity<List<Event>> getAllEvents() {
        // Returns ALL events since we removed the user filtering.
        List<Event> events = eventRepository.findAll(); 
        return ResponseEntity.ok(events);
    }

    // GET: Get a single event by ID
    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        
        return eventRepository.findById(id)
            .map(event -> ResponseEntity.ok(event))
            .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }


    // PUT: Update an event 
    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody Event eventDetails) {
        // ... (methods remain unchanged)
        return eventRepository.findById(id)
                .map(event -> {
                    // All ownership checks are DELETED. Anyone can update any event now.
                    
                    event.setName(eventDetails.getName());
                    event.setDate(eventDetails.getDate());
                    event.setCategory(eventDetails.getCategory());
                    event.setGiftSuggestion(eventDetails.getGiftSuggestion());

                    Event updatedEvent = eventRepository.save(event);
                    return ResponseEntity.ok(updatedEvent);
                })
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }

    // DELETE: Delete an event
    @DeleteMapping("/{id}")
    public ResponseEntity<Object> deleteEvent(@PathVariable Long id) {
        // ... (methods remain unchanged)
        return eventRepository.findById(id)
                .map(event -> {
                    // All ownership checks are DELETED. Anyone can delete any event now.
                    eventRepository.delete(event);
                    return new ResponseEntity<>(HttpStatus.NO_CONTENT);
                })
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
}