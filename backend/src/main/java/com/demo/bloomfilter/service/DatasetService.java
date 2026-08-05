package com.demo.bloomfilter.service;

import com.demo.bloomfilter.dto.DatasetResponse;
import com.demo.bloomfilter.repository.EmailRepository;
import com.demo.bloomfilter.util.EmailGenerator;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.PreparedStatement;
import java.util.List;

/**
 * Service for high-performance generation and batch ingestion of unique emails.
 */
@Service
public class DatasetService {

    private static final Logger log = LoggerFactory.getLogger(DatasetService.class);
    private static final int BATCH_SIZE = 1000;

    private final JdbcTemplate jdbcTemplate;
    private final EmailRepository emailRepository;
    private final BloomFilterService bloomFilterService;

    public DatasetService(
            JdbcTemplate jdbcTemplate,
            EmailRepository emailRepository,
            BloomFilterService bloomFilterService
    ) {
        this.jdbcTemplate = jdbcTemplate;
        this.emailRepository = emailRepository;
        this.bloomFilterService = bloomFilterService;
    }

    /**
     * Generates and bulk-inserts unique email records into MySQL and populates the Bloom Filter.
     *
     * @param count target number of records to generate (e.g. 1000, 10000, 50000, 100000, 500000, 1000000)
     * @return DatasetResponse containing total records and generation time
     */
    public DatasetResponse generateDataset(int count) {
        log.info("Starting generation of {} unique emails...", count);
        long start = System.currentTimeMillis();

        String insertSql = "INSERT IGNORE INTO emails (email) VALUES (?)";
        int totalInserted = 0;
        int remaining = count;

        while (remaining > 0) {
            int currentBatchSize = Math.min(remaining, BATCH_SIZE);
            List<String> uniqueBatch = EmailGenerator.generateUniqueBatch(currentBatchSize);

            // Fast batch insert via JDBC
            jdbcTemplate.batchUpdate(
                    insertSql,
                    uniqueBatch,
                    uniqueBatch.size(),
                    (PreparedStatement ps, String email) -> ps.setString(1, email)
            );

            // Add batch to in-memory Bloom Filter
            bloomFilterService.addAll(uniqueBatch);

            totalInserted += uniqueBatch.size();
            remaining -= currentBatchSize;

            if (totalInserted % 50000 == 0 || remaining == 0) {
                log.info("Dataset generation progress: {}/{} emails processed", totalInserted, count);
            }
        }

        long elapsedMs = System.currentTimeMillis() - start;
        long totalInDb = emailRepository.count();

        log.info("Finished dataset generation in {} ms. Total emails in MySQL: {}", elapsedMs, totalInDb);

        return new DatasetResponse(
                totalInDb,
                count,
                elapsedMs,
                String.format("Successfully generated and indexed %,d emails in %,d ms.", count, elapsedMs)
        );
    }

    /**
     * Clears all email records from database and resets the Bloom Filter.
     */
    @Transactional
    public DatasetResponse clearDataset() {
        log.warn("Clearing entire dataset from database...");
        long start = System.currentTimeMillis();
        emailRepository.deleteAllInBatch();
        bloomFilterService.reset();
        long elapsedMs = System.currentTimeMillis() - start;

        return new DatasetResponse(
                0,
                0,
                elapsedMs,
                "Dataset and Bloom Filter cleared successfully."
        );
    }

    /**
     * Get current email count from database.
     */
    public long getCount() {
        return emailRepository.count();
    }
}
