package com.example.pms.service;

import com.example.pms.dto.AmendPrescriptionRequest;
import com.example.pms.dto.CancelPrescriptionRequest;
import com.example.pms.dto.CreatePrescriptionRequest;
import com.example.pms.dto.PrescriptionDto;
import com.example.pms.dto.PrescriptionVersionDto;
import com.example.pms.dto.UpdateDraftPrescriptionRequest;
import com.example.pms.entity.Doctor;
import com.example.pms.entity.Patient;
import com.example.pms.entity.Prescription;
import com.example.pms.entity.PrescriptionStatus;
import com.example.pms.entity.PrescriptionVersion;
import com.example.pms.entity.Role;
import com.example.pms.entity.User;
import com.example.pms.exception.ForbiddenException;
import com.example.pms.exception.InvalidLifecycleOperationException;
import com.example.pms.exception.ResourceNotFoundException;
import com.example.pms.exception.ValidationException;
import com.example.pms.repository.DoctorPatientAssignmentRepository;
import com.example.pms.repository.DoctorRepository;
import com.example.pms.repository.PatientRepository;
import com.example.pms.repository.PrescriptionRepository;
import com.example.pms.repository.PrescriptionVersionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.Year;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionVersionRepository versionRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final AuditService auditService;
    private final SecureRandom random = new SecureRandom();

    public PrescriptionService(PrescriptionRepository prescriptionRepository,
                               PrescriptionVersionRepository versionRepository,
                               DoctorRepository doctorRepository,
                               PatientRepository patientRepository,
                               DoctorPatientAssignmentRepository assignmentRepository,
                               AuditService auditService) {
        this.prescriptionRepository = prescriptionRepository;
        this.versionRepository = versionRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.assignmentRepository = assignmentRepository;
        this.auditService = auditService;
    }

    @Transactional
    public PrescriptionDto createPrescription(CreatePrescriptionRequest req, User doctorUser) {
        Doctor doctor = getDoctorFromUser(doctorUser);

        Patient patient = patientRepository.findById(req.getPatientId())
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + req.getPatientId()));

        // Doctor must be assigned to this patient
        if (!assignmentRepository.existsByDoctorAndPatientAndActiveTrue(doctor, patient)) {
            throw new ForbiddenException("Cannot prescribe: You are not assigned to patient " + patient.getUser().getName());
        }

        PrescriptionStatus initialStatus = req.isSaveAsDraft() ? PrescriptionStatus.DRAFT : PrescriptionStatus.FINALIZED;
        String prescriptionCode = generatePrescriptionCode();

        Prescription prescription = new Prescription(prescriptionCode, patient, doctor, initialStatus);
        if (initialStatus == PrescriptionStatus.FINALIZED) {
            prescription.setFinalizedAt(LocalDateTime.now());
        }

        PrescriptionVersion version = new PrescriptionVersion(
                1,
                initialStatus,
                req.getDiagnosis().trim(),
                req.getMedicationName().trim(),
                req.getStrength().trim(),
                req.getDosage().trim(),
                req.getRoute() != null ? req.getRoute().trim() : "Oral",
                req.getFrequency().trim(),
                req.getDuration().trim(),
                req.getInstructions() != null ? req.getInstructions().trim() : "",
                null,
                doctor.getUser().getName()
        );

        prescription.addVersion(version);
        Prescription saved = prescriptionRepository.save(prescription);

        String action = initialStatus == PrescriptionStatus.DRAFT ? "PRESCRIPTION_DRAFT_CREATED" : "PRESCRIPTION_FINALIZED";
        auditService.log(doctorUser.getEmail(), doctorUser.getRole().name(), action, "PRESCRIPTION",
                saved.getPrescriptionCode(), "Created " + initialStatus.name() + " prescription for patient " + patient.getUser().getName());

        return convertToDto(saved);
    }

    @Transactional
    public PrescriptionDto updateDraft(Long prescriptionId, UpdateDraftPrescriptionRequest req, User doctorUser) {
        Doctor doctor = getDoctorFromUser(doctorUser);
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validateDoctorAuthority(prescription, doctor);

        if (prescription.getStatus() != PrescriptionStatus.DRAFT) {
            throw new InvalidLifecycleOperationException("Only draft prescriptions can be modified directly. Finalized prescriptions must be amended with a clinical reason.");
        }

        List<PrescriptionVersion> versions = prescription.getVersions();
        if (versions.isEmpty()) {
            throw new IllegalStateException("Prescription has no versions");
        }

        // Update the latest draft version
        PrescriptionVersion latest = versions.get(versions.size() - 1);
        latest.setDiagnosis(req.getDiagnosis().trim());
        latest.setMedicationName(req.getMedicationName().trim());
        latest.setStrength(req.getStrength().trim());
        latest.setDosage(req.getDosage().trim());
        latest.setRoute(req.getRoute() != null ? req.getRoute().trim() : "Oral");
        latest.setFrequency(req.getFrequency().trim());
        latest.setDuration(req.getDuration().trim());
        latest.setInstructions(req.getInstructions() != null ? req.getInstructions().trim() : "");

        if (req.isFinalizeImmediately()) {
            prescription.setStatus(PrescriptionStatus.FINALIZED);
            prescription.setFinalizedAt(LocalDateTime.now());
            latest.setStatus(PrescriptionStatus.FINALIZED);
        }

        Prescription saved = prescriptionRepository.save(prescription);

        String action = req.isFinalizeImmediately() ? "PRESCRIPTION_FINALIZED" : "PRESCRIPTION_DRAFT_UPDATED";
        auditService.log(doctorUser.getEmail(), doctorUser.getRole().name(), action, "PRESCRIPTION",
                saved.getPrescriptionCode(), "Updated prescription " + saved.getPrescriptionCode());

        return convertToDto(saved);
    }

    @Transactional
    public PrescriptionDto finalizePrescription(Long prescriptionId, User doctorUser) {
        Doctor doctor = getDoctorFromUser(doctorUser);
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validateDoctorAuthority(prescription, doctor);

        if (prescription.getStatus() != PrescriptionStatus.DRAFT) {
            throw new InvalidLifecycleOperationException("Only prescriptions currently in DRAFT status can be finalized.");
        }

        prescription.setStatus(PrescriptionStatus.FINALIZED);
        prescription.setFinalizedAt(LocalDateTime.now());

        if (!prescription.getVersions().isEmpty()) {
            PrescriptionVersion latest = prescription.getVersions().get(prescription.getVersions().size() - 1);
            latest.setStatus(PrescriptionStatus.FINALIZED);
        }

        Prescription saved = prescriptionRepository.save(prescription);
        auditService.log(doctorUser.getEmail(), doctorUser.getRole().name(), "PRESCRIPTION_FINALIZED", "PRESCRIPTION",
                saved.getPrescriptionCode(), "Finalized prescription " + saved.getPrescriptionCode());

        return convertToDto(saved);
    }

    @Transactional
    public PrescriptionDto amendPrescription(Long prescriptionId, AmendPrescriptionRequest req, User doctorUser) {
        Doctor doctor = getDoctorFromUser(doctorUser);
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validateDoctorAuthority(prescription, doctor);

        if (prescription.getStatus() == PrescriptionStatus.DRAFT) {
            throw new InvalidLifecycleOperationException("Draft prescriptions must be finalized or edited directly, not amended.");
        }

        if (prescription.getStatus() == PrescriptionStatus.CANCELLED) {
            throw new InvalidLifecycleOperationException("Cannot amend a cancelled prescription. Cancelled prescriptions are permanently closed.");
        }

        if (req.getAmendmentReason() == null || req.getAmendmentReason().trim().isBlank()) {
            throw new ValidationException("An amendment reason is mandatory to maintain clinical audit compliance.");
        }

        int nextVersionNumber = prescription.getVersions().size() + 1;

        PrescriptionVersion newVersion = new PrescriptionVersion(
                nextVersionNumber,
                PrescriptionStatus.FINALIZED,
                req.getDiagnosis().trim(),
                req.getMedicationName().trim(),
                req.getStrength().trim(),
                req.getDosage().trim(),
                req.getRoute() != null ? req.getRoute().trim() : "Oral",
                req.getFrequency().trim(),
                req.getDuration().trim(),
                req.getInstructions() != null ? req.getInstructions().trim() : "",
                req.getAmendmentReason().trim(),
                doctor.getUser().getName()
        );

        prescription.addVersion(newVersion);
        prescription.setStatus(PrescriptionStatus.FINALIZED);
        Prescription saved = prescriptionRepository.save(prescription);

        auditService.log(doctorUser.getEmail(), doctorUser.getRole().name(), "PRESCRIPTION_AMENDED", "PRESCRIPTION",
                saved.getPrescriptionCode(), "Amended prescription (v" + nextVersionNumber + ") with reason: " + req.getAmendmentReason().trim());

        return convertToDto(saved);
    }

    @Transactional
    public PrescriptionDto cancelPrescription(Long prescriptionId, CancelPrescriptionRequest req, User doctorUser) {
        Doctor doctor = getDoctorFromUser(doctorUser);
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validateDoctorAuthority(prescription, doctor);

        if (prescription.getStatus() == PrescriptionStatus.CANCELLED) {
            throw new InvalidLifecycleOperationException("Prescription is already cancelled. Cancellation cannot be repeated or reversed.");
        }

        if (req.getCancellationReason() == null || req.getCancellationReason().trim().isBlank()) {
            throw new ValidationException("A clinical cancellation reason is mandatory.");
        }

        prescription.setStatus(PrescriptionStatus.CANCELLED);
        prescription.setCancellationReason(req.getCancellationReason().trim());
        prescription.setCancelledAt(LocalDateTime.now());

        Prescription saved = prescriptionRepository.save(prescription);
        auditService.log(doctorUser.getEmail(), doctorUser.getRole().name(), "PRESCRIPTION_CANCELLED", "PRESCRIPTION",
                saved.getPrescriptionCode(), "Cancelled prescription with reason: " + req.getCancellationReason().trim());

        return convertToDto(saved);
    }

    public void deletePrescription(Long prescriptionId, User user) {
        // Enforce non-negotiable rule: prescriptions can never be permanently deleted
        auditService.log(user.getEmail(), user.getRole().name(), "ILLEGAL_DELETE_ATTEMPT", "PRESCRIPTION",
                String.valueOf(prescriptionId), "Rejected permanent deletion attempt. Prescriptions are legally immutable.");
        throw new InvalidLifecycleOperationException("Prescription records are immutable clinical legal documents and can never be permanently deleted. Use cancellation instead.");
    }

    @Transactional(readOnly = true)
    public PrescriptionDto getPrescriptionById(Long prescriptionId, User user) {
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validatePrescriptionAccess(prescription, user);
        return convertToDto(prescription);
    }

    @Transactional(readOnly = true)
    public List<PrescriptionDto> listPrescriptions(User user, PrescriptionStatus statusFilter) {
        List<Prescription> list;

        if (user.getRole() == Role.ADMIN) {
            list = prescriptionRepository.findAllByOrderByUpdatedAtDesc();
        } else if (user.getRole() == Role.DOCTOR) {
            Optional<Doctor> doctorOpt = doctorRepository.findByUser(user);
            if (doctorOpt.isEmpty()) {
                return Collections.emptyList();
            }
            list = prescriptionRepository.findByDoctorOrderByUpdatedAtDesc(doctorOpt.get());
        } else if (user.getRole() == Role.PATIENT) {
            Optional<Patient> patientOpt = patientRepository.findByUser(user);
            if (patientOpt.isEmpty()) {
                return Collections.emptyList();
            }
            list = prescriptionRepository.findByPatientOrderByUpdatedAtDesc(patientOpt.get());
        } else {
            return Collections.emptyList();
        }

        if (statusFilter != null) {
            list = list.stream()
                    .filter(p -> p.getStatus() == statusFilter)
                    .collect(Collectors.toList());
        }

        return list.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PrescriptionVersionDto> getPrescriptionVersions(Long prescriptionId, User user) {
        Prescription prescription = prescriptionRepository.findById(prescriptionId)
                .orElseThrow(() -> new ResourceNotFoundException("Prescription not found with ID: " + prescriptionId));

        validatePrescriptionAccess(prescription, user);

        return versionRepository.findByPrescriptionOrderByVersionNumberAsc(prescription).stream()
                .map(this::convertVersionToDto)
                .collect(Collectors.toList());
    }

    private Doctor getDoctorFromUser(User user) {
        if (user.getRole() != Role.DOCTOR) {
            throw new ForbiddenException("Administrative and patient accounts do not have clinical prescribing authority. Only licensed physicians can manage prescriptions.");
        }
        return doctorRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Physician profile not found for user: " + user.getEmail()));
    }

    private void validateDoctorAuthority(Prescription prescription, Doctor doctor) {
        if (!prescription.getDoctor().getId().equals(doctor.getId())) {
            throw new ForbiddenException("Access denied: You are not the prescribing physician for prescription " + prescription.getPrescriptionCode());
        }
    }

    public void validatePrescriptionAccess(Prescription prescription, User user) {
        if (user.getRole() == Role.ADMIN) {
            return; // Admin can view metadata/records for operations
        }

        if (user.getRole() == Role.DOCTOR) {
            Doctor doctor = doctorRepository.findByUser(user).orElse(null);
            if (doctor == null) {
                throw new ForbiddenException("Doctor profile not found.");
            }
            if (prescription.getDoctor().getId().equals(doctor.getId()) ||
                    assignmentRepository.existsByDoctorAndPatientAndActiveTrue(doctor, prescription.getPatient())) {
                return;
            }
            throw new ForbiddenException("Access denied: You are not assigned to this patient.");
        }

        if (user.getRole() == Role.PATIENT) {
            Patient patient = patientRepository.findByUser(user).orElse(null);
            if (patient == null || !prescription.getPatient().getId().equals(patient.getId())) {
                throw new ForbiddenException("Access denied: You can only view your own prescriptions.");
            }
            return;
        }

        throw new ForbiddenException("Access denied: insufficient permissions.");
    }

    private String generatePrescriptionCode() {
        int year = Year.now().getValue();
        String code;
        int attempts = 0;
        do {
            int num = 10000 + random.nextInt(90000);
            code = "RX-" + year + "-" + num;
            attempts++;
            if (attempts > 50) {
                code = "RX-" + year + "-" + System.currentTimeMillis() % 100000;
                break;
            }
        } while (prescriptionRepository.findByPrescriptionCode(code).isPresent());

        return code;
    }

    public PrescriptionDto convertToDto(Prescription p) {
        PrescriptionDto dto = new PrescriptionDto();
        dto.setId(p.getId());
        dto.setPrescriptionCode(p.getPrescriptionCode());
        dto.setPatientId(p.getPatient().getId());
        dto.setPatientName(p.getPatient().getUser().getName());
        dto.setDoctorId(p.getDoctor().getId());
        dto.setDoctorName(p.getDoctor().getUser().getName());
        dto.setStatus(p.getStatus());
        dto.setCancellationReason(p.getCancellationReason());
        dto.setCreatedAt(p.getCreatedAt());
        dto.setUpdatedAt(p.getUpdatedAt());
        dto.setFinalizedAt(p.getFinalizedAt());
        dto.setCancelledAt(p.getCancelledAt());

        List<PrescriptionVersion> versions = p.getVersions();
        dto.setCurrentVersion(versions.size());

        if (!versions.isEmpty()) {
            PrescriptionVersion latest = versions.stream()
                    .max(Comparator.comparingInt(PrescriptionVersion::getVersionNumber))
                    .orElse(versions.get(versions.size() - 1));

            dto.setDiagnosis(latest.getDiagnosis());
            dto.setSummary(latest.getMedicationName() + " " + latest.getStrength() + " - " + latest.getDosage() + " (" + latest.getFrequency() + ")");
        }

        dto.setVersions(versions.stream()
                .sorted(Comparator.comparingInt(PrescriptionVersion::getVersionNumber))
                .map(this::convertVersionToDto)
                .collect(Collectors.toList()));

        return dto;
    }

    public PrescriptionVersionDto convertVersionToDto(PrescriptionVersion v) {
        PrescriptionVersionDto dto = new PrescriptionVersionDto();
        dto.setId(v.getId());
        dto.setVersionNumber(v.getVersionNumber());
        dto.setStatus(v.getStatus());
        dto.setDiagnosis(v.getDiagnosis());
        dto.setMedicationName(v.getMedicationName());
        dto.setStrength(v.getStrength());
        dto.setDosage(v.getDosage());
        dto.setRoute(v.getRoute());
        dto.setFrequency(v.getFrequency());
        dto.setDuration(v.getDuration());
        dto.setInstructions(v.getInstructions());
        dto.setAmendmentReason(v.getAmendmentReason());
        dto.setCreatedByDoctorName(v.getCreatedByDoctorName());
        dto.setCreatedAt(v.getCreatedAt());
        return dto;
    }
}
