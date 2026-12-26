package com.canteraos.shared;

import java.time.Instant;

/**
 * Standard error payload returned by {@code GlobalExceptionHandler}.
 */
public record ApiError(
        Instant timestamp,
        int status,
        String error,
        String message,
        String path
) {
}
