package com.demo.bloomfilter.dto;

/**
 * Response returned from the Bloom Search endpoint.
 *
 * @param exists        Whether the email actually exists in the database
 * @param bloomResult   Bloom filter determination ("Definitely Not Present" or "Probably Present")
 * @param falsePositive True if Bloom filter said "Probably Present" but MySQL returned false
 * @param executionTime Total execution time in milliseconds (with microsecond precision)
 * @param databaseCalls Number of database queries made (0 if Bloom says NO, 1 if Bloom says YES)
 */
public record BloomSearchResponse(
        boolean exists,
        String bloomResult,
        boolean falsePositive,
        double executionTime,
        int databaseCalls
) {}
