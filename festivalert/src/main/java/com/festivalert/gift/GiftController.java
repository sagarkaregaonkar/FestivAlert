package com.festivalert.gift;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/gifts")
public class GiftController {

    @Autowired
    private GiftRepository giftRepository;

    @GetMapping("/suggest/{category}")
    public ResponseEntity<List<Gift>> getGiftSuggestions(@PathVariable String category) {
        List<Gift> suggestions = giftRepository.findByCategory(category);

        if (suggestions.isEmpty()) {
            // Return an empty list if no suggestions found
            return ResponseEntity.ok(List.of()); 
        }
        return ResponseEntity.ok(suggestions);
    }
}