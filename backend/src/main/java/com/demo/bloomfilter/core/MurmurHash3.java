package com.demo.bloomfilter.core;

import java.nio.charset.StandardCharsets;

/**
 * MurmurHash3 128-bit implementation (x64 variant) implemented from scratch.
 * Produces two 64-bit independent hash values (h1, h2) used for double-hashing
 * in the Bloom Filter (Kirsch-Mitzenmacher technique: hash_i = h1 + i * h2).
 */
public final class MurmurHash3 {

    private static final long C1 = 0x87c37b9d114e53e9L;
    private static final long C2 = 0x4cf5ad432745937fL;

    private MurmurHash3() {
        // Utility class
    }

    /**
     * Hash result containing two 64-bit hash values (h1, h2).
     */
    public record Hash128(long h1, long h2) {}

    /**
     * Compute 128-bit MurmurHash3 for a string with default seed 0.
     *
     * @param data input string
     * @return Hash128 containing (h1, h2)
     */
    public static Hash128 hash128(String data) {
        return hash128(data, 0);
    }

    /**
     * Compute 128-bit MurmurHash3 for a string with custom seed.
     *
     * @param data input string
     * @param seed integer seed
     * @return Hash128 containing (h1, h2)
     */
    public static Hash128 hash128(String data, int seed) {
        if (data == null) {
            return new Hash128(0, 0);
        }
        byte[] bytes = data.getBytes(StandardCharsets.UTF_8);
        return hash128(bytes, 0, bytes.length, seed);
    }

    /**
     * Compute 128-bit MurmurHash3 for byte array.
     */
    public static Hash128 hash128(byte[] data, int offset, int length, int seed) {
        long h1 = seed & 0xFFFFFFFFL;
        long h2 = seed & 0xFFFFFFFFL;

        int nblocks = length / 16;

        // Body: 16-byte blocks
        for (int i = 0; i < nblocks; i++) {
            int index = offset + (i * 16);
            long k1 = getLittleEndianLong(data, index);
            long k2 = getLittleEndianLong(data, index + 8);

            k1 *= C1;
            k1 = Long.rotateLeft(k1, 31);
            k1 *= C2;
            h1 ^= k1;

            h1 = Long.rotateLeft(h1, 27);
            h1 += h2;
            h1 = h1 * 5 + 0x52dce729L;

            k2 *= C2;
            k2 = Long.rotateLeft(k2, 33);
            k2 *= C1;
            h2 ^= k2;

            h2 = Long.rotateLeft(h2, 31);
            h2 += h1;
            h2 = h2 * 5 + 0x38495ab5L;
        }

        // Tail: remaining bytes (0..15)
        int tailOffset = offset + (nblocks * 16);
        long k1 = 0;
        long k2 = 0;

        switch (length & 15) {
            case 15:
                k2 ^= ((long) data[tailOffset + 14] & 0xFF) << 48;
            case 14:
                k2 ^= ((long) data[tailOffset + 13] & 0xFF) << 40;
            case 13:
                k2 ^= ((long) data[tailOffset + 12] & 0xFF) << 32;
            case 12:
                k2 ^= ((long) data[tailOffset + 11] & 0xFF) << 24;
            case 11:
                k2 ^= ((long) data[tailOffset + 10] & 0xFF) << 16;
            case 10:
                k2 ^= ((long) data[tailOffset + 9] & 0xFF) << 8;
            case 9:
                k2 ^= ((long) data[tailOffset + 8] & 0xFF);
                k2 *= C2;
                k2 = Long.rotateLeft(k2, 33);
                k2 *= C1;
                h2 ^= k2;

            case 8:
                k1 ^= ((long) data[tailOffset + 7] & 0xFF) << 56;
            case 7:
                k1 ^= ((long) data[tailOffset + 6] & 0xFF) << 48;
            case 6:
                k1 ^= ((long) data[tailOffset + 5] & 0xFF) << 40;
            case 5:
                k1 ^= ((long) data[tailOffset + 4] & 0xFF) << 32;
            case 4:
                k1 ^= ((long) data[tailOffset + 3] & 0xFF) << 24;
            case 3:
                k1 ^= ((long) data[tailOffset + 2] & 0xFF) << 16;
            case 2:
                k1 ^= ((long) data[tailOffset + 1] & 0xFF) << 8;
            case 1:
                k1 ^= ((long) data[tailOffset] & 0xFF);
                k1 *= C1;
                k1 = Long.rotateLeft(k1, 31);
                k1 *= C2;
                h1 ^= k1;
            default:
                break;
        }

        // Finalization
        h1 ^= length;
        h2 ^= length;

        h1 += h2;
        h2 += h1;

        h1 = fmix64(h1);
        h2 = fmix64(h2);

        h1 += h2;
        h2 += h1;

        return new Hash128(h1, h2);
    }

    private static long getLittleEndianLong(byte[] data, int offset) {
        return (((long) data[offset] & 0xFF))
                | (((long) data[offset + 1] & 0xFF) << 8)
                | (((long) data[offset + 2] & 0xFF) << 16)
                | (((long) data[offset + 3] & 0xFF) << 24)
                | (((long) data[offset + 4] & 0xFF) << 32)
                | (((long) data[offset + 5] & 0xFF) << 40)
                | (((long) data[offset + 6] & 0xFF) << 48)
                | (((long) data[offset + 7] & 0xFF) << 56);
    }

    private static long fmix64(long k) {
        k ^= k >>> 33;
        k *= 0xff51afd7ed558ccdL;
        k ^= k >>> 33;
        k *= 0xc4ceb9fe1a85ec53L;
        k ^= k >>> 33;
        return k;
    }
}
