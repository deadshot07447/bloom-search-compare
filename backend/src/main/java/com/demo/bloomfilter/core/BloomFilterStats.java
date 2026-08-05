package com.demo.bloomfilter.core;

/**
 * Immutable statistical snapshot of the Bloom Filter state.
 *
 * @param bitSize           Total number of bits in the bit set (m)
 * @param hashFunctions     Number of independent hash functions (k)
 * @param bitsSet           Number of bits currently set to 1
 * @param occupancyRatio    Percentage of bits set to 1 (0.0 - 100.0%)
 * @param estimatedFpp      Theoretical / calculated false positive probability based on current occupancy
 * @param itemCount         Total number of elements added to the filter (n)
 * @param memoryBytes       Estimated memory consumed by the BitSet in bytes
 * @param memoryFormatted   Human-readable memory string (e.g., "1.19 MB")
 * @param queriesSaved      Total database queries saved by Bloom Filter negative responses
 * @param totalSearches     Total Bloom searches processed
 */
public record BloomFilterStats(
        long bitSize,
        int hashFunctions,
        long bitsSet,
        double occupancyRatio,
        double estimatedFpp,
        long itemCount,
        long memoryBytes,
        String memoryFormatted,
        long queriesSaved,
        long totalSearches
) {}
