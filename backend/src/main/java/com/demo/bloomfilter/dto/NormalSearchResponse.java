package com.demo.bloomfilter.dto;

/**
 * Response returned from the Normal Search endpoint (direct database query).
 *
 * @param exists        Whether the email exists in the database
 * @param executionTime Execution time in milliseconds (with microsecond precision)
 * @param databaseCalls Number of database queries made (always 1 for normal search)
 */
public record NormalSearchResponse(
        boolean exists,
        double executionTime,
        int databaseCalls
) {}
