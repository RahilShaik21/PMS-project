package com.example.pms.service;

import com.example.pms.dto.PatientDto;
import com.example.pms.entity.Doctor;
import com.example.pms.entity.DoctorPatientAssignment;
import com.example.pms.entity.Patient;
import com.example.pms.entity.Role;
import com.example.pms.entity.User;
import com.example.pms.exception.ForbiddenException;
import com.example.pms.exception.ResourceNotFoundException;
import com.example.pms.repository.DoctorPatientAssignmentRepository;
import com.example.pms.repository.DoctorRepository;
import com.example.pms.repository.PatientRepository;
import com.example.pms.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public PatientService(PatientRepository patientRepository,
                          DoctorRepository doctorRepository,
                          DoctorPatientAssignmentRepository assignmentRepository,
                          UserRepository userRepository,
                          AuditService auditService) {
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<PatientDto> getPatientsForUser(User user) {
        if (user.getRole() == Role.ADMIN) {
            return patientRepository.findAll().stream()
                    .map(this::convertToDto)
                    .collect(Collectors.toList());
        }

        if (user.getRole() == Role.DOCTOR) {
            Optional<Doctor> doctorOpt = doctorRepository.findByUser(user);
            if (doctorOpt.isEmpty()) {
                return Collections.emptyList();
            }
            List<DoctorPatientAssignment> assignments = assignmentRepository.findByDoctorAndActiveTrue(doctorOpt.get());
            return assignments.stream()
                    .map(DoctorPatientAssignment::getPatient)
                    .map(this::convertToDto)
                    .collect(Collectors.toList());
        }

        if (user.getRole() == Role.PATIENT) {
            return patientRepository.findByUser(user)
                    .map(p -> List.of(convertToDto(p)))
                    .orElse(Collections.emptyList());
        }

        return Collections.emptyList();
    }

    @Transactional(readOnly = true)
    public PatientDto getPatientById(Long patientId, User user) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + patientId));

        validatePatientAccess(patient, user);
        return convertToDto(patient);
    }

    @Transactional
    public PatientDto updatePatient(Long patientId, PatientDto updateDto, User user) {
        Patient patient = patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + patientId));

        if (user.getRole() != Role.ADMIN && !patient.getUser().getId().equals(user.getId())) {
            throw new ForbiddenException("You do not have permission to update this patient record.");
        }

        if (updateDto.getAddress() != null) {
            patient.setAddress(updateDto.getAddress().trim());
        }
        if (updateDto.getDateOfBirth() != null) {
            patient.setDateOfBirth(updateDto.getDateOfBirth());
        }
        if (updateDto.getPhone() != null) {
            User patientUser = patient.getUser();
            patientUser.setPhone(updateDto.getPhone().trim());
            userRepository.save(patientUser);
        }

        if (user.getRole() == Role.ADMIN && updateDto.getAssignedDoctorId() != null) {
            Optional<Doctor> newDoctorOpt = doctorRepository.findById(updateDto.getAssignedDoctorId());
            if (newDoctorOpt.isPresent()) {
                Optional<DoctorPatientAssignment> currentAssignment = assignmentRepository.findByPatientAndActiveTrue(patient);
                if (currentAssignment.isPresent()) {
                    DoctorPatientAssignment existing = currentAssignment.get();
                    if (!existing.getDoctor().getId().equals(newDoctorOpt.get().getId())) {
                        existing.setActive(false);
                        assignmentRepository.save(existing);
                        assignmentRepository.save(new DoctorPatientAssignment(newDoctorOpt.get(), patient));
                    }
                } else {
                    assignmentRepository.save(new DoctorPatientAssignment(newDoctorOpt.get(), patient));
                }
            }
        }

        patient = patientRepository.save(patient);
        auditService.log(user.getEmail(), user.getRole().name(), "PATIENT_RECORD_UPDATED", "PATIENT",
                String.valueOf(patient.getId()), "Updated demographics for patient " + patient.getUser().getName());

        return convertToDto(patient);
    }

    public void validatePatientAccess(Patient patient, User user) {
        if (user.getRole() == Role.ADMIN) {
            return;
        }

        if (user.getRole() == Role.DOCTOR) {
            Optional<Doctor> doctorOpt = doctorRepository.findByUser(user);
            if (doctorOpt.isEmpty() || !assignmentRepository.existsByDoctorAndPatientAndActiveTrue(doctorOpt.get(), patient)) {
                throw new ForbiddenException("Access denied: You are not the assigned physician for this patient.");
            }
            return;
        }

        if (user.getRole() == Role.PATIENT) {
            if (!patient.getUser().getId().equals(user.getId())) {
                throw new ForbiddenException("Access denied: You can only view your own medical records.");
            }
            return;
        }

        throw new ForbiddenException("Access denied: insufficient permissions.");
    }

    public PatientDto convertToDto(Patient patient) {
        PatientDto dto = new PatientDto();
        dto.setId(patient.getId());
        dto.setUserId(patient.getUser().getId());
        dto.setName(patient.getUser().getName());
        dto.setEmail(patient.getUser().getEmail());
        dto.setPhone(patient.getUser().getPhone());
        dto.setDateOfBirth(patient.getDateOfBirth());
        dto.setAddress(patient.getAddress());
        dto.setAccountStatus(patient.getAccountStatus());
        dto.setCreatedAt(patient.getCreatedAt());
        dto.setUpdatedAt(patient.getUpdatedAt());

        Optional<DoctorPatientAssignment> assignment = assignmentRepository.findByPatientAndActiveTrue(patient);
        if (assignment.isPresent()) {
            dto.setAssignedDoctorId(assignment.get().getDoctor().getId());
            dto.setAssignedDoctorName(assignment.get().getDoctor().getUser().getName());
        }

        return dto;
    }
}
