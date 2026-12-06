package com.example.pms;

import com.example.pms.dto.AuthRequest;
import com.example.pms.dto.AuthResponse;
import com.example.pms.dto.CreatePrescriptionRequest;
import com.example.pms.entity.*;
import com.example.pms.exception.ForbiddenException;
import com.example.pms.repository.*;
import com.example.pms.service.AuthService;
import com.example.pms.service.PatientService;
import com.example.pms.service.PrescriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class AuthorizationTests {

    @Autowired
    private AuthService authService;

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private PatientService patientService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User adminUser;
    private User doctorUser;
    private User patientUser1;
    private Patient patient1;
    private User patientUser2;
    private Patient patient2;

    @BeforeEach
    void setUp() {
        adminUser = new User("Admin Test", "admin.auth@test.org", passwordEncoder.encode("RealSecretPass1!"), Role.ADMIN, "555-0001");
        adminUser = userRepository.save(adminUser);

        doctorUser = new User("Dr. Physician", "physician@test.org", passwordEncoder.encode("DocSecretPass1!"), Role.DOCTOR, "555-0002");
        doctorUser = userRepository.save(doctorUser);
        Doctor doctor = new Doctor(doctorUser, "General Practice", "Family Health", "MED-AUTH-01");
        doctorRepository.save(doctor);

        patientUser1 = new User("Patient One", "patient1@test.org", passwordEncoder.encode("PatSecretPass1!"), Role.PATIENT, "555-0003");
        patientUser1 = userRepository.save(patientUser1);
        patient1 = new Patient(patientUser1, LocalDate.of(1985, 5, 10), "456 First Ave");
        patient1 = patientRepository.save(patient1);

        patientUser2 = new User("Patient Two", "patient2@test.org", passwordEncoder.encode("PatSecretPass2!"), Role.PATIENT, "555-0004");
        patientUser2 = userRepository.save(patientUser2);
        patient2 = new Patient(patientUser2, LocalDate.of(1992, 8, 20), "789 Second Ave");
        patient2 = patientRepository.save(patient2);
    }

    @Test
    void testAuthWithValidCredentialsSucceeds() {
        AuthRequest req = new AuthRequest("admin.auth@test.org", "RealSecretPass1!");
        AuthResponse response = authService.login(req);

        assertNotNull(response);
        assertNotNull(response.getToken());
        assertEquals("admin.auth@test.org", response.getUser().getEmail());
    }

    @Test
    void testAuthWithInvalidPasswordFails() {
        AuthRequest req = new AuthRequest("admin.auth@test.org", "WrongPassword!");
        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }

    @Test
    void testUniversalBypassIsRejected() {
        // Universal bypass 'Password123!' must be rejected when account has a different password
        AuthRequest req = new AuthRequest("admin.auth@test.org", "Password123!");
        assertThrows(BadCredentialsException.class, () -> authService.login(req));
    }

    @Test
    void testAdminCannotCreatePrescriptions() {
        CreatePrescriptionRequest req = new CreatePrescriptionRequest();
        req.setPatientId(patient1.getId());
        req.setDiagnosis("Hypertension");
        req.setMedicationName("Lisinopril");
        req.setStrength("10mg");
        req.setDosage("1 tablet");
        req.setFrequency("Daily");
        req.setDuration("30 days");
        req.setSaveAsDraft(true);

        assertThrows(ForbiddenException.class, () -> prescriptionService.createPrescription(req, adminUser));
    }

    @Test
    void testPatientCannotAccessOtherPatientRecord() {
        assertThrows(ForbiddenException.class, () ->
                patientService.getPatientById(patient2.getId(), patientUser1));
    }

    @Test
    void testPatientCanAccessOwnRecord() {
        var result = patientService.getPatientById(patient1.getId(), patientUser1);
        assertNotNull(result);
        assertEquals(patient1.getId(), result.getId());
    }
}
