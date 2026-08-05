package com.demo.bloomfilter.util;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.concurrent.ThreadLocalRandom;

/**
 * Utility for generating realistic, unique email addresses for simulation and dataset seeding.
 */
public final class EmailGenerator {

    private static final String[] FIRST_NAMES = {
            "alex", "emma", "noah", "olivia", "liam", "ava", "william", "sophia", "james", "isabella",
            "oliver", "charlotte", "benjamin", "amelia", "lucas", "mia", "henry", "harper", "alexander", "evelyn",
            "daniel", "abigail", "matthew", "emily", "samuel", "ella", "david", "elizabeth", "joseph", "camila",
            "carter", "luna", "owen", "sofia", "wyatt", "avery", "john", "mila", "jack", "aria",
            "luke", "scarlett", "julian", "penelope", "levi", "layla", "isaac", "chloe", "gabriel", "victoria",
            "anthony", "madison", "dylan", "eleanor", "leo", "grace", "lincoln", "nora", "jaxon", "riley",
            "nathan", "zoey", "aaron", "hazel", "ryan", "hannah", "adrian", "lily", "christian", "ellie"
    };

    private static final String[] LAST_NAMES = {
            "smith", "johnson", "williams", "brown", "jones", "garcia", "miller", "davis", "rodriguez", "martinez",
            "hernandez", "lopez", "gonzalez", "wilson", "anderson", "thomas", "taylor", "moore", "jackson", "martin",
            "lee", "perez", "thompson", "white", "harris", "sanchez", "clark", "ramirez", "lewis", "robinson",
            "walker", "young", "allen", "king", "wright", "scott", "torres", "nguyen", "hill", "flores",
            "green", "adams", "nelson", "baker", "hall", "rivera", "campbell", "mitchell", "carter", "roberts"
    };

    private static final String[] DOMAINS = {
            "gmail.com"
    };

    private static final String[] SEPARATORS = { ".", "_", "" };

    private EmailGenerator() {
    }

    /**
     * Generate a single random email with @gmail.com domain.
     */
    public static String generateRandomEmail() {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        String first = FIRST_NAMES[random.nextInt(FIRST_NAMES.length)];
        String last = LAST_NAMES[random.nextInt(LAST_NAMES.length)];
        String sep = SEPARATORS[random.nextInt(SEPARATORS.length)];
        int number = random.nextInt(10, 999999);
        return first + sep + last + number + "@gmail.com";
    }

    /**
     * Generate a guaranteed unique non-existing random email for benchmark misses.
     */
    public static String generateBenchmarkNonExistingEmail() {
        ThreadLocalRandom random = ThreadLocalRandom.current();
        long randomSuffix = random.nextLong(100_000_000_000L, 999_999_999_999L);
        return "unregistered_test_" + randomSuffix + "@gmail.com";
    }

    /**
     * Generate a batch of unique emails.
     *
     * @param count desired number of unique emails
     * @return List of unique email strings
     */
    public static List<String> generateUniqueBatch(int count) {
        Set<String> uniqueEmails = new HashSet<>(count * 4 / 3 + 1);
        ThreadLocalRandom random = ThreadLocalRandom.current();

        while (uniqueEmails.size() < count) {
            String first = FIRST_NAMES[random.nextInt(FIRST_NAMES.length)];
            String last = LAST_NAMES[random.nextInt(LAST_NAMES.length)];
            String sep = SEPARATORS[random.nextInt(SEPARATORS.length)];
            int number = random.nextInt(1, 99_999_999);
            String domain = DOMAINS[random.nextInt(DOMAINS.length)];
            uniqueEmails.add(first + sep + last + number + "@" + domain);
        }

        return new ArrayList<>(uniqueEmails);
    }
}
