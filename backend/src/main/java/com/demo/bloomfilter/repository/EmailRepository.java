package com.demo.bloomfilter.repository;

import com.demo.bloomfilter.entity.Email;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.stream.Stream;

/**
 * Spring Data JPA Repository for Email entities.
 */
@Repository
public interface EmailRepository extends JpaRepository<Email, Long> {

    /**
     * Check existence by email string with indexed lookup.
     */
    boolean existsByEmail(String email);

    /**
     * Fetch all email addresses as a stream for memory-efficient Bloom Filter population.
     */
    @Query("SELECT e.email FROM Email e")
    Stream<String> streamAllEmails();

    /**
     * Fetch all email addresses as a List (for small to medium datasets).
     */
    @Query("SELECT e.email FROM Email e")
    List<String> findAllEmailStrings();

    /**
     * Retrieve a sample of existing emails to use for benchmarking.
     */
    @Query(value = "SELECT email FROM emails ORDER BY RAND() LIMIT :limit", nativeQuery = true)
    List<String> findRandomSample(@Param("limit") int limit);

    /**
     * Fast slice retrieval by ID offset for predictable sample picking without full table RAND() overhead.
     */
    @Query(value = "SELECT email FROM emails LIMIT :limit", nativeQuery = true)
    List<String> findSampleEmails(@Param("limit") int limit);
}
