package com.demo.bloomfilter.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * Request payload for search endpoints.
 */
public record SearchRequest(
        @NotBlank(message = "Email is required")
        String email
) {}
