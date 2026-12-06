package com.example.pms.service;

import com.example.pms.dto.AuthRequest;
import com.example.pms.dto.AuthResponse;
import com.example.pms.dto.ChangePasswordRequest;
import com.example.pms.dto.CreateAccountRequest;
import com.example.pms.dto.UserDto;
import com.example.pms.entity.Doctor;
import com.example.pms.entity.DoctorPatientAssignment;
import com.example.pms.entity.Patient;
import com.example.pms.entity.Role;
import com.example.pms.entity.User;
import com.example.pms.exception.ResourceNotFoundException;
import com.example.pms.exception.ValidationException;
import com.example.pms.repository.DoctorPatientAssignmentRepository;
import com.example.pms.repository.DoctorRepository;
import com.example.pms.repository.PatientRepository;
import com.example.pms.repository.UserRepository;
import com.example.pms.security.JwtTokenProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final AuditService auditService;

    public AuthService(UserRepository userRepository,
                       DoctorRepository doctorRepository,
                       PatientRepository patientRepository,
                       DoctorPatientAssignmentRepository assignmentRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.assignmentRepository = assignmentRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.auditService = auditService;
    }

    @Transactional
    public AuthResponse login(AuthRequest request) {
        String cleanEmail = request.getEmail().trim().toLowerCase();
        Optional<User> userOpt = userRepository.findByEmailIgnoreCase(cleanEmail);

        if (userOpt.isEmpty() || !userOpt.get().isActive()) {
            auditService.log(cleanEmail, "UNKNOWN", "LOGIN_FAILED", "USER", cleanEmail, "Failed login attempt: user not found or inactive");
            throw new BadCredentialsException("Invalid email or password.");
        }

        User user = userOpt.get();

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            auditService.log(cleanEmail, user.getRole().name(), "LOGIN_FAILED", "USER", String.valueOf(user.getId()), "Failed login attempt: incorrect password");
            throw new BadCredentialsException("Invalid email or password.");
        }

        String token = tokenProvider.generateToken(user);
        auditService.log(user.getEmail(), user.getRole().name(), "LOGIN_SUCCESS", "USER", String.valueOf(user.getId()), "Successful user authentication");

        UserDto userDto = convertToDto(user);
        return new AuthResponse(userDto, token, "Authentication successful");
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUserDto(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + email));
        return convertToDto(user);
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPasswordHash())) {
            auditService.log(email, user.getRole().name(), "PASSWORD_CHANGE_FAILED", "USER", String.valueOf(user.getId()), "Current password verification failed");
            throw new BadCredentialsException("Current password is incorrect.");
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 8) {
            throw new ValidationException("New password must be at least 8 characters long.");
        }

        user.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);

        auditService.log(email, user.getRole().name(), "PASSWORD_CHANGED", "USER", String.valueOf(user.getId()), "User successfully changed password");
    }

    @Transactional
    public UserDto provisionAccount(CreateAccountRequest request, String adminEmail) {
        String email = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ValidationException("An account with email " + email + " already exists.");
        }

        if (request.getRole() == Role.ADMIN) {
            throw new ValidationException("Administrative accounts cannot be self-provisioned via this form.");
        }

        String initialPassword = "Password123!"; // Default initial credential for clinical provisioning
        User user = new User(
                request.getName().trim(),
                email,
                passwordEncoder.encode(initialPassword),
                request.getRole(),
                request.getPhone()
        );
        user.setMustChangePassword(true);
        user = userRepository.save(user);

        if (request.getRole() == Role.DOCTOR) {
            String specialty = (request.getSpecialty() != null && !request.getSpecialty().isBlank())
                    ? request.getSpecialty().trim() : "General Medicine";
            String department = (request.getDepartment() != null && !request.getDepartment().isBlank())
                    ? request.getDepartment().trim() : "Outpatient Clinic";
            Doctor doctor = new Doctor(user, specialty, department, request.getLicenseNumber());
            doctorRepository.save(doctor);
        } else if (request.getRole() == Role.PATIENT) {
            Patient patient = new Patient(user, request.getDateOfBirth(), request.getAddress());
            patient = patientRepository.save(patient);

            if (request.getAssignedDoctorId() != null) {
                Optional<Doctor> doctorOpt = doctorRepository.findById(request.getAssignedDoctorId());
                if (doctorOpt.isPresent()) {
                    DoctorPatientAssignment assignment = new DoctorPatientAssignment(doctorOpt.get(), patient);
                    assignmentRepository.save(assignment);
                }
            }
        }

        auditService.log(adminEmail, "ADMIN", "ACCOUNT_PROVISIONED", "USER", String.valueOf(user.getId()),
                "Provisioned " + user.getRole().name() + " account for " + user.getEmail());

        return convertToDto(user);
    }

    public UserDto convertToDto(User user) {
        String title = switch (user.getRole()) {
            case ADMIN -> "Clinic Operations Administrator";
            case DOCTOR -> "Attending Physician";
            case PATIENT -> "Registered Patient";
        };

        String department = "";
        String specialty = null;
        Long patientId = null;
        Long doctorId = null;

        if (user.getRole() == Role.DOCTOR) {
            Optional<Doctor> doctorOpt = doctorRepository.findByUser(user);
            if (doctorOpt.isPresent()) {
                Doctor doc = doctorOpt.get();
                doctorId = doc.getId();
                specialty = doc.getSpecialty();
                department = doc.getDepartment();
                title = "Attending Physician - " + doc.getSpecialty();
            }
        } else if (user.getRole() == Role.PATIENT) {
            Optional<Patient> patientOpt = patientRepository.findByUser(user);
            if (patientOpt.isPresent()) {
                patientId = patientOpt.get().getId();
                department = "Outpatient Services";
            }
        } else if (user.getRole() == Role.ADMIN) {
            department = "Health Informatics & Clinical Administration";
        }

        return new UserDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getPhone(),
                title,
                department,
                specialty,
                patientId,
                doctorId,
                user.isMustChangePassword()
        );
    }
}
