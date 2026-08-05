package com.demo.bloomfilter.controller;

import com.demo.bloomfilter.dto.BloomFilterStatsResponse;
import com.demo.bloomfilter.service.BloomFilterService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

/**
 * REST Controller for Bloom Filter inspection, reset, and synchronization.
 */
@RestController
@RequestMapping("/api/bloom")
@CrossOrigin(origins = "*")
public class BloomFilterController {

    private final BloomFilterService bloomFilterService;

    public BloomFilterController(BloomFilterService bloomFilterService) {
        this.bloomFilterService = bloomFilterService;
    }

    /**
     * Get real-time statistics of the Bloom Filter.
     */
    @GetMapping("/stats")
    public ResponseEntity<BloomFilterStatsResponse> getStats() {
        return ResponseEntity.ok(bloomFilterService.getStats());
    }

    /**
     * Resets / clears the in-memory Bloom Filter.
     */
    @PostMapping("/reset")
    public ResponseEntity<Map<String, Object>> reset() {
        bloomFilterService.reset();
        return ResponseEntity.ok(Map.of(
                "message", "Bloom Filter reset successfully.",
                "stats", bloomFilterService.getStats()
        ));
    }

    /**
     * Reloads all emails from MySQL into the Bloom Filter.
     */
    @PostMapping("/reload")
    public ResponseEntity<BloomFilterStatsResponse> reload() {
        BloomFilterStatsResponse response = bloomFilterService.reload();
        return ResponseEntity.ok(response);
    }
}
