package com.demo.bloomfilter.controller;

import com.demo.bloomfilter.dto.BloomSearchResponse;
import com.demo.bloomfilter.dto.NormalSearchResponse;
import com.demo.bloomfilter.dto.SearchRequest;
import com.demo.bloomfilter.service.SearchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST Controller for executing search queries using Normal and Bloom Filter approaches.
 */
@RestController
@CrossOrigin(origins = "*")
public class SearchController {

    private final SearchService searchService;

    public SearchController(SearchService searchService) {
        this.searchService = searchService;
    }

    /**
     * Normal Search: Directly queries MySQL database.
     * Accessible at both /search/normal and /api/search/normal.
     */
    @PostMapping(value = {"/search/normal", "/api/search/normal"})
    public ResponseEntity<NormalSearchResponse> normalSearch(@Valid @RequestBody SearchRequest request) {
        NormalSearchResponse response = searchService.normalSearch(request.email().trim());
        return ResponseEntity.ok(response);
    }

    /**
     * Bloom Search: Queries in-memory Bloom Filter first, queries MySQL only on positive.
     * Accessible at both /search/bloom and /api/search/bloom.
     */
    @PostMapping(value = {"/search/bloom", "/api/search/bloom"})
    public ResponseEntity<BloomSearchResponse> bloomSearch(@Valid @RequestBody SearchRequest request) {
        BloomSearchResponse response = searchService.bloomSearch(request.email().trim());
        return ResponseEntity.ok(response);
    }
}
