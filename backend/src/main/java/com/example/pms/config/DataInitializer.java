package com.example.pms.config;

import com.example.pms.entity.*;
import com.example.pms.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@Profile("dev")
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final DoctorPatientAssignmentRepository assignmentRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PrescriptionVersionRepository versionRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.initial.admin.email:admin@pms-clinic.org}")
    private String adminEmail;

    @Value("${app.initial.admin.password:}")
    private String adminPassword;

    @Value("${app.demo.doctor-password:}")
    private String demoDoctorPassword;

    @Value("${app.demo.patient-password:}")
    private String demoPatientPassword;

    @Value("${app.demo.sample-password:}")
    private String demoSamplePassword;

    public DataInitializer(UserRepository userRepository,
                           DoctorRepository doctorRepository,
                           PatientRepository patientRepository,
                           DoctorPatientAssignmentRepository assignmentRepository,
                           PrescriptionRepository prescriptionRepository,
                           PrescriptionVersionRepository versionRepository,
                           PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.assignmentRepository = assignmentRepository;
        this.prescriptionRepository = prescriptionRepository;
        this.versionRepository = versionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        // 1. Admin account (idempotent; requires APP_INITIAL_ADMIN_PASSWORD to seed or update)
        if (adminPassword != null && !adminPassword.isBlank()) {
            User admin = userRepository.findByEmailIgnoreCase(adminEmail)
                    .orElseGet(() -> new User("Admin", adminEmail, passwordEncoder.encode(adminPassword), Role.ADMIN, "+1 (555) 019-2831"));
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            userRepository.save(admin);
        } else {
            log.info("APP_INITIAL_ADMIN_PASSWORD not configured; skipping dev admin account seed/reset.");
        }

        // 2. Demo Doctor account (requires APP_DEMO_DOCTOR_PASSWORD)
        Doctor demoDoctor = null;
        if (demoDoctorPassword != null && !demoDoctorPassword.isBlank()) {
            User demoDoctorUser = userRepository.findByEmailIgnoreCase("doctor@pms-clinic.org")
                    .map(user -> {
                        if (user.getRole() != Role.DOCTOR) {
                            user.setRole(Role.DOCTOR);
                        }
                        user.setPasswordHash(passwordEncoder.encode(demoDoctorPassword));
                        return userRepository.save(user);
                    })
                    .orElseGet(() -> userRepository.save(
                            new User("Dr. Demo", "doctor@pms-clinic.org", passwordEncoder.encode(demoDoctorPassword), Role.DOCTOR, "+1 (555) 123-4567")));
            demoDoctor = doctorRepository.findByUser(demoDoctorUser)
                    .orElseGet(() -> doctorRepository.save(new Doctor(demoDoctorUser, "General Practice", "Demo Department", "DEMO-DR-001")));
        } else {
            demoDoctor = userRepository.findByEmailIgnoreCase("doctor@pms-clinic.org")
                    .flatMap(doctorRepository::findByUser)
                    .orElse(null);
            log.info("APP_DEMO_DOCTOR_PASSWORD not configured; skipping demo doctor account seed/reset.");
        }

        // 3. Demo Patient account (requires APP_DEMO_PATIENT_PASSWORD)
        Patient demoPatient = null;
        if (demoPatientPassword != null && !demoPatientPassword.isBlank()) {
            User demoPatientUser = userRepository.findByEmailIgnoreCase("patient@pms-clinic.org")
                    .map(user -> {
                        if (user.getRole() != Role.PATIENT) {
                            user.setRole(Role.PATIENT);
                        }
                        user.setPasswordHash(passwordEncoder.encode(demoPatientPassword));
                        return userRepository.save(user);
                    })
                    .orElseGet(() -> userRepository.save(
                            new User("Demo Patient", "patient@pms-clinic.org", passwordEncoder.encode(demoPatientPassword), Role.PATIENT, "+1 (555) 987-6543")));
            demoPatient = patientRepository.findByUser(demoPatientUser)
                    .orElseGet(() -> patientRepository.save(new Patient(demoPatientUser, LocalDate.of(1990, 1, 1), "123 Demo Street, Demo City")));
        } else {
            demoPatient = userRepository.findByEmailIgnoreCase("patient@pms-clinic.org")
                    .flatMap(patientRepository::findByUser)
                    .orElse(null);
            log.info("APP_DEMO_PATIENT_PASSWORD not configured; skipping demo patient account seed/reset.");
        }

        // Ensure assignment exists when both demo profiles are present
        if (demoDoctor != null && demoPatient != null
                && !assignmentRepository.existsByDoctorAndPatientAndActiveTrue(demoDoctor, demoPatient)) {
            assignmentRepository.save(new DoctorPatientAssignment(demoDoctor, demoPatient));
        }

        // 4. Sample clinical data (only create if prescriptions table is empty and sample password is configured)
        if (prescriptionRepository.count() == 0 && demoSamplePassword != null && !demoSamplePassword.isBlank()) {
            User doctorUser1 = userRepository.findByEmailIgnoreCase("dr.priya@pms-clinic.org")
                    .orElseGet(() -> userRepository.save(new User("Dr. Priya Nair, MD", "dr.priya@pms-clinic.org", passwordEncoder.encode(demoSamplePassword), Role.DOCTOR, "+1 (555) 014-8820")));
            Doctor doctor1 = doctorRepository.findByUser(doctorUser1)
                    .orElseGet(() -> doctorRepository.save(new Doctor(doctorUser1, "Internal Medicine", "Department of Internal Medicine", "MED-IN-8820")));

            User doctorUser2 = userRepository.findByEmailIgnoreCase("dr.sam@pms-clinic.org")
                    .orElseGet(() -> userRepository.save(new User("Dr. Sam Okonkwo, MD", "dr.sam@pms-clinic.org", passwordEncoder.encode(demoSamplePassword), Role.DOCTOR, "+1 (555) 018-7734")));
            Doctor doctor2 = doctorRepository.findByUser(doctorUser2)
                    .orElseGet(() -> doctorRepository.save(new Doctor(doctorUser2, "Cardiology & Family Medicine", "Cardiology & Primary Care", "MED-CD-7734")));

            User patientUser1 = userRepository.findByEmailIgnoreCase("patient.jordan@email.com")
                    .orElseGet(() -> userRepository.save(new User("Jordan Hale", "patient.jordan@email.com", passwordEncoder.encode(demoSamplePassword), Role.PATIENT, "+1 (555) 012-4491")));
            Patient patient1 = patientRepository.findByUser(patientUser1)
                    .orElseGet(() -> patientRepository.save(new Patient(patientUser1, LocalDate.of(1988, 4, 12), "742 Evergreen Terrace, Springfield")));

            User patientUser2 = userRepository.findByEmailIgnoreCase("mina@email.com")
                    .orElseGet(() -> userRepository.save(new User("Mina Patel", "mina@email.com", passwordEncoder.encode(demoSamplePassword), Role.PATIENT, "+1 (555) 016-5523")));
            Patient patient2 = patientRepository.findByUser(patientUser2)
                    .orElseGet(() -> patientRepository.save(new Patient(patientUser2, LocalDate.of(1994, 9, 22), "108 Ocean Drive, Metro City")));

            if (!assignmentRepository.existsByDoctorAndPatientAndActiveTrue(doctor1, patient1)) {
                assignmentRepository.save(new DoctorPatientAssignment(doctor1, patient1));
            }
            if (!assignmentRepository.existsByDoctorAndPatientAndActiveTrue(doctor2, patient2)) {
                assignmentRepository.save(new DoctorPatientAssignment(doctor2, patient2));
            }

            Prescription rx1 = new Prescription("RX-2026-10492", patient1, doctor1, PrescriptionStatus.FINALIZED);
            rx1.setFinalizedAt(LocalDateTime.now().minusDays(15));
            PrescriptionVersion v1 = new PrescriptionVersion(1, PrescriptionStatus.FINALIZED, "Essential Primary Hypertension", "Lisinopril", "10mg", "1 Tablet", "Oral", "Once daily in morning", "90 Days", "Monitor blood pressure weekly; report dizziness.", null, doctor1.getUser().getName());
            rx1.addVersion(v1);
            prescriptionRepository.save(rx1);
        }
    }
}
