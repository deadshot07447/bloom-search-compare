package com.demo.bloomfilter.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

/**
 * Request payload for the benchmark endpoint.
 *
 * @param iterations    Number of simulated email search lookups (e.g. 1000, 10000)
 * @param existingRatio Percentage of queries using existing emails (0 - 100)
 */
public record BenchmarkRequest(
        @Min(value = 1, message = "Iterations must be at least 1")
        @Max(value = 100000, message = "Iterations cannot exceed 100,000 for web responsiveness")
        int iterations,

        @Min(value = 0, message = "Existing ratio cannot be negative")
        @Max(value = 100, message = "Existing ratio cannot exceed 100")
        int existingRatio
) {}
