package com.demo.bloomfilter.controller;

import com.demo.bloomfilter.dto.BenchmarkRequest;
import com.demo.bloomfilter.dto.BenchmarkResponse;
import com.demo.bloomfilter.service.SearchService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * REST Controller for running performance benchmarks comparing Normal and Bloom searches.
 */
@RestController
@CrossOrigin(origins = "*")
public class BenchmarkController {

    private final SearchService searchService;

    public BenchmarkController(SearchService searchService) {
        this.searchService = searchService;
    }

    /**
     * Executes comparative benchmark over N iterations with given existing email ratio.
     * Accessible at both /benchmark and /api/benchmark.
     */
    @PostMapping(value = {"/benchmark", "/api/benchmark"})
    public ResponseEntity<BenchmarkResponse> runBenchmark(@Valid @RequestBody BenchmarkRequest request) {
        BenchmarkResponse response = searchService.benchmark(request);
        return ResponseEntity.ok(response);
    }
}
