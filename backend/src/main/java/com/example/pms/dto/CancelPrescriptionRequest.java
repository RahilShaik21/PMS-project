package com.example.pms.dto;

import jakarta.validation.constraints.NotBlank;

public class CancelPrescriptionRequest {

    @NotBlank(message = "Clinical cancellation reason is mandatory to maintain medical audit records")
    private String cancellationReason;

    public CancelPrescriptionRequest() {}

    public CancelPrescriptionRequest(String cancellationReason) {
        this.cancellationReason = cancellationReason;
    }

    public String getCancellationReason() { return cancellationReason; }
    public void setCancellationReason(String cancellationReason) { this.cancellationReason = cancellationReason; }
}
