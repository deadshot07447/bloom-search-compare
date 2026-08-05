package com.demo.bloomfilter.dto;

/**
 * Response returned from dataset generation or stats query.
 */
public record DatasetResponse(
        long totalEmails,
        long generatedCount,
        long generationTimeMs,
        String message
) {}
