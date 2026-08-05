package com.demo.bloomfilter.config;

import com.demo.bloomfilter.dto.BloomFilterStatsResponse;
import com.demo.bloomfilter.service.BloomFilterService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Startup runner that reads emails from MySQL on application boot,
 * populates the Bloom Filter, measures loading time, and logs startup statistics.
 */
@Component
public class StartupInitializer implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(StartupInitializer.class);

    private final BloomFilterService bloomFilterService;
    private final boolean loadOnStartup;

    public StartupInitializer(
            BloomFilterService bloomFilterService,
            @Value("${bloom.filter.load-on-startup:true}") boolean loadOnStartup
    ) {
        this.bloomFilterService = bloomFilterService;
        this.loadOnStartup = loadOnStartup;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (!loadOnStartup) {
            log.info("Bloom Filter startup loading is disabled in configuration.");
            return;
        }

        log.info("================================================================");
        log.info("  Initializing Bloom Filter Demonstration System");
        log.info("================================================================");

        try {
            long loadingTimeMs = bloomFilterService.initializeFromDatabase();
            BloomFilterStatsResponse stats = bloomFilterService.getStats();

            log.info("  Startup Loading Completed in: {} ms", loadingTimeMs);
            log.info("  Total Emails in MySQL:       {}", String.format("%,d", stats.datasetSize()));
            log.info("  Bloom Filter Bit Size (m):   {}", String.format("%,d bits", stats.bitSize()));
            log.info("  Hash Functions (k):          {}", stats.hashFunctions());
            log.info("  Bits Set to 1:               {} ({}%)", String.format("%,d", stats.bitsSet()), stats.occupancyRatio());
            log.info("  Estimated False Positive:    {}%", String.format("%.4f", stats.falsePositiveRate() * 100));
            log.info("  Memory Footprint:            {}", stats.memoryUsage());
            log.info("================================================================");
        } catch (Exception e) {
            log.warn("Could not populate Bloom Filter on startup (database may be uninitialized or empty): {}", e.getMessage());
            log.info("The application is running and will initialize when database connection is ready.");
        }
    }
}
