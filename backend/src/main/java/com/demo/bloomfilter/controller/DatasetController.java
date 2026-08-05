package com.demo.bloomfilter.controller;

import com.demo.bloomfilter.dto.DatasetResponse;
import com.demo.bloomfilter.repository.EmailRepository;
import com.demo.bloomfilter.service.DatasetService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for dataset generation, statistics, and sample queries.
 */
@RestController
@RequestMapping("/api/dataset")
@CrossOrigin(origins = "*")
public class DatasetController {

    private final DatasetService datasetService;
    private final EmailRepository emailRepository;

    public DatasetController(DatasetService datasetService, EmailRepository emailRepository) {
        this.datasetService = datasetService;
        this.emailRepository = emailRepository;
    }

    /**
     * Generates a batch of unique emails and indexes them in MySQL & Bloom Filter.
     * Supported presets: 1000, 10000, 50000, 100000, 500000, 1000000.
     */
    @PostMapping("/generate")
    public ResponseEntity<DatasetResponse> generate(@RequestParam(name = "count", defaultValue = "10000") int count) {
        if (count <= 0 || count > 1_000_000) {
            return ResponseEntity.badRequest().body(
                    new DatasetResponse(0, 0, 0, "Count must be between 1 and 1,000,000")
            );
        }
        DatasetResponse response = datasetService.generateDataset(count);
        return ResponseEntity.ok(response);
    }

    /**
     * Clears all email records and resets the Bloom Filter.
     */
    @PostMapping("/clear")
    public ResponseEntity<DatasetResponse> clear() {
        DatasetResponse response = datasetService.clearDataset();
        return ResponseEntity.ok(response);
    }

    /**
     * Get dataset statistics.
     */
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getStats() {
        long count = datasetService.getCount();
        return ResponseEntity.ok(Map.of(
                "totalEmails", count
        ));
    }

    /**
     * Get a small sample of existing emails to aid the user in testing lookups.
     */
    @GetMapping("/sample")
    public ResponseEntity<List<String>> getSample(@RequestParam(name = "limit", defaultValue = "10") int limit) {
        List<String> sample = emailRepository.findSampleEmails(Math.min(limit, 50));
        return ResponseEntity.ok(sample);
    }
}
