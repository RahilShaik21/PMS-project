package com.example.pms.exception;

public class InvalidLifecycleOperationException extends RuntimeException {
    public InvalidLifecycleOperationException(String message) {
        super(message);
    }
}
