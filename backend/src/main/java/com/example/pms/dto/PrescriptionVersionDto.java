package com.example.pms.dto;

import com.example.pms.entity.PrescriptionStatus;
import java.time.LocalDateTime;

public class PrescriptionVersionDto {
    private Long id;
    private int versionNumber;
    private PrescriptionStatus status;
    private String diagnosis;
    private String medicationName;
    private String strength;
    private String dosage;
    private String route;
    private String frequency;
    private String duration;
    private String instructions;
    private String amendmentReason;
    private String createdByDoctorName;
    private LocalDateTime createdAt;

    public PrescriptionVersionDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getVersionNumber() { return versionNumber; }
    public void setVersionNumber(int versionNumber) { this.versionNumber = versionNumber; }

    public PrescriptionStatus getStatus() { return status; }
    public void setStatus(PrescriptionStatus status) { this.status = status; }

    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }

    public String getMedicationName() { return medicationName; }
    public void setMedicationName(String medicationName) { this.medicationName = medicationName; }

    public String getStrength() { return strength; }
    public void setStrength(String strength) { this.strength = strength; }

    public String getDosage() { return dosage; }
    public void setDosage(String dosage) { this.dosage = dosage; }

    public String getRoute() { return route; }
    public void setRoute(String route) { this.route = route; }

    public String getFrequency() { return frequency; }
    public void setFrequency(String frequency) { this.frequency = frequency; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public String getInstructions() { return instructions; }
    public void setInstructions(String instructions) { this.instructions = instructions; }

    public String getAmendmentReason() { return amendmentReason; }
    public void setAmendmentReason(String amendmentReason) { this.amendmentReason = amendmentReason; }

    public String getCreatedByDoctorName() { return createdByDoctorName; }
    public void setCreatedByDoctorName(String createdByDoctorName) { this.createdByDoctorName = createdByDoctorName; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
