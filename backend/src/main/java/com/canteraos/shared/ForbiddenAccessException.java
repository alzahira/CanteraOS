package com.canteraos.shared;

/**
 * Thrown when an authenticated user lacks permission or attempts to access another family's minor data (HTTP 403).
 */
public class ForbiddenAccessException extends RuntimeException {

    public ForbiddenAccessException(String message) {
        super(message);
    }
}
