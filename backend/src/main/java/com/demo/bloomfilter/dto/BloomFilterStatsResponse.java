package com.demo.bloomfilter.dto;

import com.demo.bloomfilter.core.BloomFilterStats;

/**
 * Detailed API response for the Bloom Filter statistics and health.
 */
public record BloomFilterStatsResponse(
        long datasetSize,
        long bitSize,
        int hashFunctions,
        long bitsSet,
        double occupancyRatio,
        double falsePositiveRate,
        double theoreticalFpp,
        long itemCount,
        long memoryBytes,
        String memoryUsage,
        long databaseQueriesSaved,
        long totalSearches,
        long startupLoadingTimeMs
) {
    public static BloomFilterStatsResponse from(
            BloomFilterStats stats,
            long datasetSize,
            double theoreticalFpp,
            long startupLoadingTimeMs
    ) {
        return new BloomFilterStatsResponse(
                datasetSize,
                stats.bitSize(),
                stats.hashFunctions(),
                stats.bitsSet(),
                stats.occupancyRatio(),
                stats.estimatedFpp(),
                theoreticalFpp,
                stats.itemCount(),
                stats.memoryBytes(),
                stats.memoryFormatted(),
                stats.queriesSaved(),
                stats.totalSearches(),
                startupLoadingTimeMs
        );
    }
}
