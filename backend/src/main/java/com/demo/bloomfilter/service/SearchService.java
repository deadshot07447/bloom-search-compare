package com.demo.bloomfilter.service;

import com.demo.bloomfilter.core.BloomFilterStats;
import com.demo.bloomfilter.dto.BenchmarkRequest;
import com.demo.bloomfilter.dto.BenchmarkResponse;
import com.demo.bloomfilter.dto.BloomSearchResponse;
import com.demo.bloomfilter.dto.NormalSearchResponse;
import com.demo.bloomfilter.repository.EmailRepository;
import com.demo.bloomfilter.util.EmailGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Service responsible for executing Normal searches, Bloom searches,
 * and high-performance comparative benchmarks.
 */
@Service
public class SearchService {

    private static final Logger log = LoggerFactory.getLogger(SearchService.class);

    private final EmailRepository emailRepository;
    private final BloomFilterService bloomFilterService;

    public SearchService(EmailRepository emailRepository, BloomFilterService bloomFilterService) {
        this.emailRepository = emailRepository;
        this.bloomFilterService = bloomFilterService;
    }

    /**
     * Executes a Normal Search: direct query to MySQL database.
     * Always requires 1 database call.
     */
    @Transactional(readOnly = true)
    public NormalSearchResponse normalSearch(String email) {
        long startNano = System.nanoTime();

        boolean exists = emailRepository.existsByEmail(email);

        long elapsedNano = System.nanoTime() - startNano;
        double elapsedMs = elapsedNano / 1_000_000.0;

        return new NormalSearchResponse(
                exists,
                round(elapsedMs, 3),
                1
        );
    }

    /**
     * Executes a Bloom Filter Search:
     * 1. Query in-memory Bloom Filter.
     * 2. If Bloom returns FALSE -> Return immediately (0 DB calls, exists=false).
     * 3. If Bloom returns TRUE -> Query MySQL to verify (1 DB call).
     *    Indicates whether it was an Actual Match or a False Positive.
     */
    @Transactional(readOnly = true)
    public BloomSearchResponse bloomSearch(String email) {
        long startNano = System.nanoTime();

        boolean bloomSaysYes = bloomFilterService.mightContain(email);

        if (!bloomSaysYes) {
            long elapsedNano = System.nanoTime() - startNano;
            double elapsedMs = elapsedNano / 1_000_000.0;
            return new BloomSearchResponse(
                    false,
                    "Definitely Not Present",
                    false,
                    round(elapsedMs, 3),
                    0
            );
        }

        // Bloom indicated probably present: verify with MySQL
        boolean actualExists = emailRepository.existsByEmail(email);
        boolean isFalsePositive = !actualExists;

        long elapsedNano = System.nanoTime() - startNano;
        double elapsedMs = elapsedNano / 1_000_000.0;

        return new BloomSearchResponse(
                actualExists,
                "Probably Present",
                isFalsePositive,
                round(elapsedMs, 3),
                1
        );
    }

    /**
     * Runs side-by-side benchmark comparing Normal Search and Bloom Filter Search
     * over a batch of requests with the specified ratio of existing vs non-existing emails.
     */
    @Transactional(readOnly = true)
    public BenchmarkResponse benchmark(BenchmarkRequest request) {
        int iterations = request.iterations();
        int existingRatio = request.existingRatio();

        long datasetSize = emailRepository.count();

        int existingCount = (int) Math.round((iterations * existingRatio) / 100.0);
        int nonExistingCount = iterations - existingCount;

        // Prepare test dataset
        List<String> existingEmails = new ArrayList<>();
        if (existingCount > 0 && datasetSize > 0) {
            existingEmails = emailRepository.findSampleEmails(Math.min(existingCount, 5000));
        }

        List<String> testQueries = new ArrayList<>(iterations);

        // Fill existing queries (cycle through sample if fewer than needed)
        if (!existingEmails.isEmpty()) {
            for (int i = 0; i < existingCount; i++) {
                testQueries.add(existingEmails.get(i % existingEmails.size()));
            }
        } else {
            // If no existing emails in DB, substitute with randoms
            nonExistingCount += existingCount;
        }

        // Fill non-existing queries
        for (int i = 0; i < nonExistingCount; i++) {
            testQueries.add(EmailGenerator.generateBenchmarkNonExistingEmail());
        }

        // Shuffle test queries to simulate realistic random arrival order
        Collections.shuffle(testQueries);

        // -------------------------------------------------------------
        // Phase 1: Benchmark Normal Search (Direct DB for every query)
        // -------------------------------------------------------------
        long normalStartNano = System.nanoTime();
        int normalFound = 0;
        int normalNotFound = 0;
        int normalDbCalls = 0;

        for (String query : testQueries) {
            boolean found = emailRepository.existsByEmail(query);
            normalDbCalls++;
            if (found) {
                normalFound++;
            } else {
                normalNotFound++;
            }
        }
        long normalTotalNano = System.nanoTime() - normalStartNano;
        double normalTotalMs = normalTotalNano / 1_000_000.0;
        double normalAvgMs = normalTotalMs / iterations;
        double normalAvgMicro = (normalTotalNano / 1_000.0) / iterations;

        // -------------------------------------------------------------
        // Phase 2: Benchmark Bloom Filter Search (Filter first, DB if YES)
        // -------------------------------------------------------------
        long bloomStartNano = System.nanoTime();
        int bloomHits = 0;
        int bloomMisses = 0;
        int bloomDbCalls = 0;
        int falsePositives = 0;

        for (String query : testQueries) {
            boolean mightBePresent = bloomFilterService.mightContain(query);
            if (!mightBePresent) {
                bloomMisses++;
            } else {
                bloomHits++;
                bloomDbCalls++;
                boolean actuallyFound = emailRepository.existsByEmail(query);
                if (!actuallyFound) {
                    falsePositives++;
                }
            }
        }
        long bloomTotalNano = System.nanoTime() - bloomStartNano;
        double bloomTotalMs = bloomTotalNano / 1_000_000.0;
        double bloomAvgMs = bloomTotalMs / iterations;
        double bloomAvgMicro = (bloomTotalNano / 1_000.0) / iterations;

        // Avoided queries = number of negative bloom decisions (where DB was not touched)
        int avoidedQueries = bloomMisses;

        // Speed improvement %: ((normalTime - bloomTime) / normalTime) * 100
        double speedImprovement = normalTotalNano > 0
                ? Math.max(0.0, ((double) (normalTotalNano - bloomTotalNano) / normalTotalNano) * 100.0)
                : 0.0;

        double observedFpp = (bloomHits > 0)
                ? ((double) falsePositives / iterations) * 100.0
                : 0.0;

        BloomFilterStats stats = bloomFilterService.getBloomFilter().statistics();

        return new BenchmarkResponse(
                iterations,
                existingRatio,
                datasetSize,
                stats.memoryFormatted(),
                new BenchmarkResponse.NormalResult(
                        round(normalAvgMicro, 2),
                        round(normalAvgMs, 4),
                        round(normalTotalMs, 2),
                        normalDbCalls,
                        normalFound,
                        normalNotFound
                ),
                new BenchmarkResponse.BloomResult(
                        round(bloomAvgMicro, 2),
                        round(bloomAvgMs, 4),
                        round(bloomTotalMs, 2),
                        bloomDbCalls,
                        bloomHits,
                        bloomMisses,
                        falsePositives,
                        round(observedFpp, 3),
                        avoidedQueries,
                        round(speedImprovement, 2)
                )
        );
    }

    private static double round(double value, int places) {
        if (Double.isNaN(value) || Double.isInfinite(value)) {
            return 0.0;
        }
        double scale = Math.pow(10, places);
        return Math.round(value * scale) / scale;
    }
}
