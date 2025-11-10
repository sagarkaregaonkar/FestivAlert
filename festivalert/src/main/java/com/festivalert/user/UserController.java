package com.festivalert.user;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/users") // Base URL for all user endpoints
public class UserController {

    @Autowired
    private UserRepository userRepository;

    /**
     * POST /api/users
     * Creates a new User.
     */
    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        // NOTE: Since security is removed, we save the user as is.
        // No password hashing or security checks are performed.
        
        User savedUser = userRepository.save(user);
        
        // Return 201 Created and the new user object
        return new ResponseEntity<>(savedUser, HttpStatus.CREATED);
    }
    
    /**
     * GET /api/users
     * Retrieves all Users.
     */
    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        List<User> users = userRepository.findAll();
        return ResponseEntity.ok(users);
    }

    /**
     * GET /api/users/{id}
     * Retrieves a single User by ID.
     */
    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userRepository.findById(id)
            .map(ResponseEntity::ok)
            .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }
    
    // Add PUT and DELETE endpoints here if needed, but we'll stick to POST/GET for setup.
}