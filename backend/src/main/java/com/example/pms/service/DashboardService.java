package com.example.pms.service;

import com.example.pms.dto.DashboardSummaryDto;
import com.example.pms.dto.PrescriptionDto;
import com.example.pms.entity.Doctor;
import com.example.pms.entity.Patient;
import com.example.pms.entity.PrescriptionStatus;
import com.example.pms.entity.Role;
import com.example.pms.entity.User;
import com.example.pms.repository.DoctorPatientAssignmentRepository;
import com.example.pms.repository.DoctorRepository;
import com.example.pms.repository.PatientRepository;
import com.example.pms.repository.PrescriptionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final PrescriptionService prescriptionService;
    private final AuditService auditService;

    public DashboardService(PatientRepository patientRepository,
                            DoctorRepository doctorRepository,
                            PrescriptionRepository prescriptionRepository,
                            DoctorPatientAssignmentRepository assignmentRepository,
                            PrescriptionService prescriptionService,
                            AuditService auditService) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.assignmentRepository = assignmentRepository;
        this.prescriptionService = prescriptionService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDto getDashboardSummary(User user) {
        DashboardSummaryDto summary = new DashboardSummaryDto();

        if (user.getRole() == Role.ADMIN) {
            summary.setTotalPatients(patientRepository.count());
            summary.setTotalDoctors(doctorRepository.count());
            summary.setTotalPrescriptions(prescriptionRepository.count());
            summary.setDraftPrescriptions(prescriptionRepository.countByStatus(PrescriptionStatus.DRAFT));
            summary.setFinalizedPrescriptions(prescriptionRepository.countByStatus(PrescriptionStatus.FINALIZED));
            summary.setCancelledPrescriptions(prescriptionRepository.countByStatus(PrescriptionStatus.CANCELLED));

            List<PrescriptionDto> recent = prescriptionRepository.findAllByOrderByUpdatedAtDesc().stream()
                    .limit(5)
                    .map(prescriptionService::convertToDto)
                    .collect(Collectors.toList());
            summary.setRecentPrescriptions(recent);
            summary.setRecentActivities(auditService.getRecentLogs().stream().limit(10).collect(Collectors.toList()));

        } else if (user.getRole() == Role.DOCTOR) {
            Optional<Doctor> docOpt = doctorRepository.findByUser(user);
            if (docOpt.isPresent()) {
                Doctor doctor = docOpt.get();
                long assignedPatientCount = assignmentRepository.findByDoctorAndActiveTrue(doctor).size();
                summary.setTotalPatients(assignedPatientCount);
                summary.setTotalDoctors(1);
                summary.setTotalPrescriptions(prescriptionRepository.countByDoctor(doctor));
                summary.setDraftPrescriptions(prescriptionRepository.countByDoctorAndStatus(doctor, PrescriptionStatus.DRAFT));
                summary.setFinalizedPrescriptions(prescriptionRepository.countByDoctorAndStatus(doctor, PrescriptionStatus.FINALIZED));
                summary.setCancelledPrescriptions(prescriptionRepository.countByDoctorAndStatus(doctor, PrescriptionStatus.CANCELLED));

                List<PrescriptionDto> recent = prescriptionRepository.findByDoctorOrderByUpdatedAtDesc(doctor).stream()
                        .limit(5)
                        .map(prescriptionService::convertToDto)
                        .collect(Collectors.toList());
                summary.setRecentPrescriptions(recent);
                summary.setRecentActivities(auditService.getRecentLogs().stream()
                        .filter(l -> l.getActorEmail().equalsIgnoreCase(user.getEmail()))
                        .limit(10)
                        .collect(Collectors.toList()));
            }

        } else if (user.getRole() == Role.PATIENT) {
            Optional<Patient> patOpt = patientRepository.findByUser(user);
            if (patOpt.isPresent()) {
                Patient patient = patOpt.get();
                summary.setTotalPatients(1);
                summary.setTotalDoctors(assignmentRepository.findByPatientAndActiveTrue(patient).isPresent() ? 1 : 0);
                summary.setTotalPrescriptions(prescriptionRepository.countByPatient(patient));
                summary.setDraftPrescriptions(0); // Patients only track issued or cancelled prescriptions
                summary.setFinalizedPrescriptions(prescriptionRepository.countByPatientAndStatus(patient, PrescriptionStatus.FINALIZED));
                summary.setCancelledPrescriptions(prescriptionRepository.countByPatientAndStatus(patient, PrescriptionStatus.CANCELLED));

                List<PrescriptionDto> recent = prescriptionRepository.findByPatientOrderByUpdatedAtDesc(patient).stream()
                        .limit(5)
                        .map(prescriptionService::convertToDto)
                        .collect(Collectors.toList());
                summary.setRecentPrescriptions(recent);
                summary.setRecentActivities(Collections.emptyList());
            }
        }

        return summary;
    }
}
