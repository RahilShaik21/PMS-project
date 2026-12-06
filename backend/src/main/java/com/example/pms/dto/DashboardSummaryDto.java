package com.example.pms.dto;

import java.util.List;

public class DashboardSummaryDto {
    private long totalPatients;
    private long totalDoctors;
    private long totalPrescriptions;
    private long draftPrescriptions;
    private long finalizedPrescriptions;
    private long cancelledPrescriptions;

    private List<PrescriptionDto> recentPrescriptions;
    private List<AuditLogDto> recentActivities;

    public DashboardSummaryDto() {}

    public long getTotalPatients() { return totalPatients; }
    public void setTotalPatients(long totalPatients) { this.totalPatients = totalPatients; }

    public long getTotalDoctors() { return totalDoctors; }
    public void setTotalDoctors(long totalDoctors) { this.totalDoctors = totalDoctors; }

    public long getTotalPrescriptions() { return totalPrescriptions; }
    public void setTotalPrescriptions(long totalPrescriptions) { this.totalPrescriptions = totalPrescriptions; }

    public long getDraftPrescriptions() { return draftPrescriptions; }
    public void setDraftPrescriptions(long draftPrescriptions) { this.draftPrescriptions = draftPrescriptions; }

    public long getFinalizedPrescriptions() { return finalizedPrescriptions; }
    public void setFinalizedPrescriptions(long finalizedPrescriptions) { this.finalizedPrescriptions = finalizedPrescriptions; }

    public long getCancelledPrescriptions() { return cancelledPrescriptions; }
    public void setCancelledPrescriptions(long cancelledPrescriptions) { this.cancelledPrescriptions = cancelledPrescriptions; }

    public List<PrescriptionDto> getRecentPrescriptions() { return recentPrescriptions; }
    public void setRecentPrescriptions(List<PrescriptionDto> recentPrescriptions) { this.recentPrescriptions = recentPrescriptions; }

    public List<AuditLogDto> getRecentActivities() { return recentActivities; }
    public void setRecentActivities(List<AuditLogDto> recentActivities) { this.recentActivities = recentActivities; }
}
