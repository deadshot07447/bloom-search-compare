package com.demo.bloomfilter.service;

import com.demo.bloomfilter.core.BloomFilter;
import com.demo.bloomfilter.core.BloomFilterStats;
import com.demo.bloomfilter.dto.BloomFilterStatsResponse;
import com.demo.bloomfilter.repository.EmailRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Stream;

/**
 * Service managing the in-memory Bloom Filter lifecycle and synchronization with MySQL.
 */
@Service
public class BloomFilterService {

    private static final Logger log = LoggerFactory.getLogger(BloomFilterService.class);

    private final EmailRepository emailRepository;
    private final int configuredBitSize;
    private final int configuredHashFunctions;

    private volatile BloomFilter bloomFilter;
    private final AtomicLong startupLoadingTimeMs = new AtomicLong(0);

    public BloomFilterService(
            EmailRepository emailRepository,
            @Value("${bloom.filter.bit-size:10000000}") int configuredBitSize,
            @Value("${bloom.filter.hash-functions:7}") int configuredHashFunctions
    ) {
        this.emailRepository = emailRepository;
        this.configuredBitSize = configuredBitSize;
        this.configuredHashFunctions = configuredHashFunctions;
        this.bloomFilter = new BloomFilter(configuredBitSize, configuredHashFunctions);
    }

    /**
     * Loads all existing emails from MySQL into the Bloom Filter.
     * Uses streaming inside a read-only transaction to minimize memory overhead.
     *
     * @return time elapsed in milliseconds
     */
    @Transactional(readOnly = true)
    public long initializeFromDatabase() {
        log.info("Populating Bloom Filter from database...");
        long start = System.currentTimeMillis();

        long dbCount = emailRepository.count();

        // Dynamically compute optimal size if database already has a huge count
        int bitSize = configuredBitSize;
        if (dbCount * 10 > bitSize) {
            // Allocate 10 bits per expected element for ~1% FPP
            bitSize = (int) Math.min((long) Integer.MAX_VALUE - 8, dbCount * 10);
            log.info("Adjusting Bloom Filter bit size to {} for {} records", bitSize, dbCount);
        }

        BloomFilter newFilter = new BloomFilter(bitSize, configuredHashFunctions);

        try (Stream<String> emailStream = emailRepository.streamAllEmails()) {
            emailStream.forEach(newFilter::add);
        }

        this.bloomFilter = newFilter;
        long elapsed = System.currentTimeMillis() - start;
        this.startupLoadingTimeMs.set(elapsed);

        BloomFilterStats stats = newFilter.statistics();
        log.info("Bloom Filter initialized successfully with {} items in {} ms (occupancy: {}%, memory: {})",
                stats.itemCount(), elapsed, stats.occupancyRatio(), stats.memoryFormatted());

        return elapsed;
    }

    /**
     * Tests if an email might be present in the filter.
     */
    public boolean mightContain(String email) {
        return bloomFilter.mightContain(email);
    }

    /**
     * Adds an email to the Bloom Filter in-memory.
     */
    public void add(String email) {
        bloomFilter.add(email);
    }

    /**
     * Batch adds emails to the Bloom Filter.
     */
    public void addAll(Collection<String> emails) {
        bloomFilter.addAll(emails);
    }

    /**
     * Resets the Bloom Filter completely.
     */
    public void reset() {
        log.warn("Clearing Bloom Filter");
        bloomFilter.clear();
    }

    /**
     * Reloads the Bloom Filter from MySQL.
     */
    public BloomFilterStatsResponse reload() {
        long loadTime = initializeFromDatabase();
        return getStats();
    }

    /**
     * Retrieves current Bloom Filter and dataset statistics for the dashboard.
     */
    public BloomFilterStatsResponse getStats() {
        long datasetCount = emailRepository.count();
        BloomFilterStats stats = bloomFilter.statistics();
        double theoreticalFpp = bloomFilter.theoreticalFalsePositiveRate();

        return BloomFilterStatsResponse.from(
                stats,
                datasetCount,
                round(theoreticalFpp, 6),
                startupLoadingTimeMs.get()
        );
    }

    public BloomFilter getBloomFilter() {
        return bloomFilter;
    }

    private static double round(double value, int places) {
        if (Double.isNaN(value) || Double.isInfinite(value)) {
            return 0.0;
        }
        double scale = Math.pow(10, places);
        return Math.round(value * scale) / scale;
    }
}
