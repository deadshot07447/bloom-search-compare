package com.demo.bloomfilter.core;

import java.text.DecimalFormat;
import java.util.BitSet;
import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.locks.ReentrantReadWriteLock;

/**
 * High-performance, thread-safe Bloom Filter implemented from scratch using {@link java.util.BitSet}.
 *
 * <p>Uses the Kirsch-Mitzenmacher double-hashing optimization:
 * {@code hash_i(x) = (h1 + i * h2) mod m} derived from a single 128-bit MurmurHash3 calculation.
 * This simulates {@code k} independent, uniform hash functions with O(1) hash computation overhead.
 */
public class BloomFilter {

    private final int bitSize;
    private final int numHashFunctions;
    private final BitSet bitSet;
    private final AtomicLong itemCount = new AtomicLong(0);
    private final AtomicLong queriesSaved = new AtomicLong(0);
    private final AtomicLong totalSearches = new AtomicLong(0);

    private final ReentrantReadWriteLock rwLock = new ReentrantReadWriteLock();
    private final ReentrantReadWriteLock.ReadLock readLock = rwLock.readLock();
    private final ReentrantReadWriteLock.WriteLock writeLock = rwLock.writeLock();

    /**
     * Constructs a Bloom Filter with explicit bit size and number of hash functions.
     *
     * @param bitSize          Total number of bits (m) in the BitSet. Must be positive.
     * @param numHashFunctions Number of hash functions (k). Must be >= 1.
     */
    public BloomFilter(int bitSize, int numHashFunctions) {
        if (bitSize <= 0) {
            throw new IllegalArgumentException("bitSize must be greater than 0");
        }
        if (numHashFunctions <= 0) {
            throw new IllegalArgumentException("numHashFunctions must be greater than 0");
        }
        this.bitSize = bitSize;
        this.numHashFunctions = numHashFunctions;
        this.bitSet = new BitSet(bitSize);
    }

    /**
     * Adds an element (email string) to the Bloom Filter.
     *
     * @param element the string to add
     */
    public void add(String element) {
        if (element == null || element.isEmpty()) {
            return;
        }

        MurmurHash3.Hash128 hash = MurmurHash3.hash128(element);
        long h1 = hash.h1();
        long h2 = hash.h2();

        writeLock.lock();
        try {
            for (int i = 0; i < numHashFunctions; i++) {
                long combinedHash = h1 + (i * h2);
                int bitIndex = Math.toIntExact(Math.floorMod(combinedHash, (long) bitSize));
                bitSet.set(bitIndex);
            }
            itemCount.incrementAndGet();
        } finally {
            writeLock.unlock();
        }
    }

    /**
     * Batch adds multiple elements to the Bloom Filter with a single lock acquisition.
     *
     * @param elements collection of strings to add
     */
    public void addAll(Iterable<String> elements) {
        if (elements == null) {
            return;
        }

        writeLock.lock();
        try {
            for (String element : elements) {
                if (element == null || element.isEmpty()) {
                    continue;
                }
                MurmurHash3.Hash128 hash = MurmurHash3.hash128(element);
                long h1 = hash.h1();
                long h2 = hash.h2();

                for (int i = 0; i < numHashFunctions; i++) {
                    long combinedHash = h1 + (i * h2);
                    int bitIndex = Math.toIntExact(Math.floorMod(combinedHash, (long) bitSize));
                    bitSet.set(bitIndex);
                }
                itemCount.incrementAndGet();
            }
        } finally {
            writeLock.unlock();
        }
    }

    /**
     * Tests whether an element might be in the set.
     *
     * @param element the string to test
     * @return {@code false} if the element is definitely NOT in the set (true negative),
     *         {@code true} if the element MIGHT be in the set (possible false positive or true match).
     */
    public boolean mightContain(String element) {
        if (element == null || element.isEmpty()) {
            return false;
        }

        totalSearches.incrementAndGet();
        MurmurHash3.Hash128 hash = MurmurHash3.hash128(element);
        long h1 = hash.h1();
        long h2 = hash.h2();

        readLock.lock();
        try {
            for (int i = 0; i < numHashFunctions; i++) {
                long combinedHash = h1 + (i * h2);
                int bitIndex = Math.toIntExact(Math.floorMod(combinedHash, (long) bitSize));
                if (!bitSet.get(bitIndex)) {
                    queriesSaved.incrementAndGet();
                    return false; // Definitely not present
                }
            }
            return true; // Probably present
        } finally {
            readLock.unlock();
        }
    }

    /**
     * Clears the Bloom Filter and resets item counters.
     */
    public void clear() {
        writeLock.lock();
        try {
            bitSet.clear();
            itemCount.set(0);
            queriesSaved.set(0);
            totalSearches.set(0);
        } finally {
            writeLock.unlock();
        }
    }

    /**
     * Calculates the estimated False Positive Probability (FPP) based on
     * current bit set occupancy (actual bits set to 1 vs total bits).
     *
     * <p>Formula: {@code (p)^k} where {@code p = bitsSet / bitSize}.
     *
     * @return estimated false positive rate between 0.0 and 1.0
     */
    public double falsePositiveRate() {
        readLock.lock();
        try {
            int cardinality = bitSet.cardinality();
            if (cardinality == 0) {
                return 0.0;
            }
            double occupancy = (double) cardinality / bitSize;
            return Math.pow(occupancy, numHashFunctions);
        } finally {
            readLock.unlock();
        }
    }

    /**
     * Calculates the theoretical False Positive Rate based on inserted item count (n).
     *
     * <p>Formula: {@code (1 - e^(-k * n / m))^k}
     *
     * @return theoretical false positive rate between 0.0 and 1.0
     */
    public double theoreticalFalsePositiveRate() {
        long n = itemCount.get();
        if (n == 0) {
            return 0.0;
        }
        double exponent = -((double) numHashFunctions * n) / bitSize;
        return Math.pow(1.0 - Math.exp(exponent), numHashFunctions);
    }

    /**
     * Returns an immutable statistical snapshot of the Bloom Filter.
     */
    public BloomFilterStats statistics() {
        readLock.lock();
        try {
            int bitsSetCount = bitSet.cardinality();
            double occupancyPercent = ((double) bitsSetCount / bitSize) * 100.0;
            double fpp = bitsSetCount == 0 ? 0.0 : Math.pow((double) bitsSetCount / bitSize, numHashFunctions);

            // Memory estimation: BitSet internal long array size
            long memoryBytes = (long) Math.ceil((double) bitSize / 8.0);
            String formattedMemory = formatBytes(memoryBytes);

            return new BloomFilterStats(
                    bitSize,
                    numHashFunctions,
                    bitsSetCount,
                    round(occupancyPercent, 4),
                    round(fpp, 6),
                    itemCount.get(),
                    memoryBytes,
                    formattedMemory,
                    queriesSaved.get(),
                    totalSearches.get()
            );
        } finally {
            readLock.unlock();
        }
    }

    public int getBitSize() {
        return bitSize;
    }

    public int getNumHashFunctions() {
        return numHashFunctions;
    }

    public long getItemCount() {
        return itemCount.get();
    }

    public int getBitsSetCount() {
        readLock.lock();
        try {
            return bitSet.cardinality();
        } finally {
            readLock.unlock();
        }
    }

    public long getQueriesSaved() {
        return queriesSaved.get();
    }

    public void incrementQueriesSaved() {
        queriesSaved.incrementAndGet();
    }

    public void setQueriesSaved(long value) {
        queriesSaved.set(value);
    }

    private static double round(double value, int places) {
        if (Double.isNaN(value) || Double.isInfinite(value)) {
            return 0.0;
        }
        double scale = Math.pow(10, places);
        return Math.round(value * scale) / scale;
    }

    private static String formatBytes(long bytes) {
        if (bytes < 1024) return bytes + " B";
        int exp = (int) (Math.log(bytes) / Math.log(1024));
        char pre = "KMGTPE".charAt(exp - 1);
        DecimalFormat df = new DecimalFormat("#.##");
        return df.format(bytes / Math.pow(1024, exp)) + " " + pre + "B";
    }
}
