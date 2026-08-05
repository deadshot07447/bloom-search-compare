package com.demo.bloomfilter.dto;

/**
 * Detailed benchmark comparison result between Normal Search and Bloom Filter Search.
 */
public record BenchmarkResponse(
        int iterations,
        int existingRatio,
        long datasetSize,
        String memoryUsage,
        NormalResult normal,
        BloomResult bloom
) {

    /**
     * Benchmark metrics for Normal (direct DB) search.
     *
     * @param avgMicroseconds Average execution time per lookup in microseconds
     * @param avgMilliseconds  Average execution time per lookup in milliseconds
     * @param totalMs          Total execution time for all iterations in milliseconds
     * @param dbCalls          Total database queries executed
     * @param foundCount       Number of positive search hits
     * @param notFoundCount    Number of negative search hits
     */
    public record NormalResult(
            double avgMicroseconds,
            double avgMilliseconds,
            double totalMs,
            int dbCalls,
            int foundCount,
            int notFoundCount
    ) {}

    /**
     * Benchmark metrics for Bloom Filter assisted search.
     *
     * @param avgMicroseconds   Average execution time per lookup in microseconds
     * @param avgMilliseconds    Average execution time per lookup in milliseconds
     * @param totalMs            Total execution time for all iterations in milliseconds
     * @param dbCalls            Total database queries executed (only on Bloom positive)
     * @param bloomHits          Count of items Bloom reported as "Probably Present"
     * @param bloomMisses        Count of items Bloom reported as "Definitely Not Present"
     * @param falsePositives     Count of false positives (Bloom said YES, DB returned false)
     * @param falsePositiveRate  Observed empirical false positive rate percentage
     * @param avoidedQueries     Total MySQL queries avoided (equal to bloomMisses)
     * @param speedImprovement   Percentage faster than normal search ((normalTime - bloomTime) / normalTime * 100)
     */
    public record BloomResult(
            double avgMicroseconds,
            double avgMilliseconds,
            double totalMs,
            int dbCalls,
            int bloomHits,
            int bloomMisses,
            int falsePositives,
            double falsePositiveRate,
            int avoidedQueries,
            double speedImprovement
    ) {}
}
