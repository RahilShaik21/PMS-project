package com.example.pms;

import com.example.pms.dto.AmendPrescriptionRequest;
import com.example.pms.dto.CancelPrescriptionRequest;
import com.example.pms.dto.CreatePrescriptionRequest;
import com.example.pms.dto.PrescriptionDto;
import com.example.pms.dto.UpdateDraftPrescriptionRequest;
import com.example.pms.entity.*;
import com.example.pms.exception.ForbiddenException;
import com.example.pms.exception.InvalidLifecycleOperationException;
import com.example.pms.repository.*;
import com.example.pms.service.PrescriptionService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
class PrescriptionLifecycleTests {

    @Autowired
    private PrescriptionService prescriptionService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DoctorRepository doctorRepository;

    @Autowired
    private PatientRepository patientRepository;

    @Autowired
    private DoctorPatientAssignmentRepository assignmentRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private User doctorUser;
    private Doctor doctor;
    private User patientUser;
    private Patient patient;
    private User unassignedDoctorUser;
    private Doctor unassignedDoctor;

    @BeforeEach
    void setUp() {
        // Setup doctor
        doctorUser = new User("Dr. Alice Test", "dr.alice@test.org", passwordEncoder.encode("Pass123!"), Role.DOCTOR, "555-1001");
        doctorUser = userRepository.save(doctorUser);
        doctor = new Doctor(doctorUser, "Cardiology", "Cardiology Dept", "LIC-1001");
        doctor = doctorRepository.save(doctor);

        // Setup patient
        patientUser = new User("Bob Test", "bob@test.org", passwordEncoder.encode("Pass123!"), Role.PATIENT, "555-2002");
        patientUser = userRepository.save(patientUser);
        patient = new Patient(patientUser, LocalDate.of(1990, 1, 1), "123 Test St");
        patient = patientRepository.save(patient);

        // Setup assignment between Alice and Bob
        DoctorPatientAssignment assignment = new DoctorPatientAssignment(doctor, patient);
        assignmentRepository.save(assignment);

        // Setup unassigned doctor
        unassignedDoctorUser = new User("Dr. Eve Unassigned", "dr.eve@test.org", passwordEncoder.encode("Pass123!"), Role.DOCTOR, "555-3003");
        unassignedDoctorUser = userRepository.save(unassignedDoctorUser);
        unassignedDoctor = new Doctor(unassignedDoctorUser, "Pediatrics", "Pediatrics Dept", "LIC-3003");
        unassignedDoctor = doctorRepository.save(unassignedDoctor);
    }

    @Test
    void testCreateDraftPrescriptionSuccess() {
        CreatePrescriptionRequest req = new CreatePrescriptionRequest();
        req.setPatientId(patient.getId());
        req.setDiagnosis("Hypertension Stage 1");
        req.setMedicationName("Lisinopril");
        req.setStrength("10mg");
        req.setDosage("1 tablet");
        req.setRoute("Oral");
        req.setFrequency("Daily in the morning");
        req.setDuration("30 days");
        req.setInstructions("Take with water");
        req.setSaveAsDraft(true);

        PrescriptionDto created = prescriptionService.createPrescription(req, doctorUser);

        assertNotNull(created.getId());
        assertEquals(PrescriptionStatus.DRAFT, created.getStatus());
        assertEquals(1, created.getCurrentVersion());
        assertEquals("Hypertension Stage 1", created.getDiagnosis());
    }

    @Test
    void testUnassignedDoctorCannotPrescribe() {
        CreatePrescriptionRequest req = new CreatePrescriptionRequest();
        req.setPatientId(patient.getId());
        req.setDiagnosis("Hypertension");
        req.setMedicationName("Lisinopril");
        req.setStrength("10mg");
        req.setDosage("1 tablet");
        req.setFrequency("Daily");
        req.setDuration("30 days");
        req.setSaveAsDraft(true);

        assertThrows(ForbiddenException.class, () -> prescriptionService.createPrescription(req, unassignedDoctorUser));
    }

    @Test
    void testDraftCanBeUpdated() {
        CreatePrescriptionRequest createReq = new CreatePrescriptionRequest();
        createReq.setPatientId(patient.getId());
        createReq.setDiagnosis("Hypertension");
        createReq.setMedicationName("Lisinopril");
        createReq.setStrength("10mg");
        createReq.setDosage("1 tablet");
        createReq.setFrequency("Daily");
        createReq.setDuration("30 days");
        createReq.setSaveAsDraft(true);

        PrescriptionDto created = prescriptionService.createPrescription(createReq, doctorUser);

        UpdateDraftPrescriptionRequest updateReq = new UpdateDraftPrescriptionRequest();
        updateReq.setDiagnosis("Hypertension - Moderate");
        updateReq.setMedicationName("Lisinopril");
        updateReq.setStrength("20mg");
        updateReq.setDosage("1 tablet");
        updateReq.setFrequency("Daily in morning");
        updateReq.setDuration("60 days");
        updateReq.setInstructions("Monitor BP");

        PrescriptionDto updated = prescriptionService.updateDraft(created.getId(), updateReq, doctorUser);

        assertEquals("Hypertension - Moderate", updated.getDiagnosis());
        assertEquals(1, updated.getCurrentVersion());
        assertEquals(PrescriptionStatus.DRAFT, updated.getStatus());
    }

    @Test
    void testFinalizeDraftPrescription() {
        CreatePrescriptionRequest createReq = new CreatePrescriptionRequest();
        createReq.setPatientId(patient.getId());
        createReq.setDiagnosis("Hypertension");
        createReq.setMedicationName("Lisinopril");
        createReq.setStrength("10mg");
        createReq.setDosage("1 tablet");
        createReq.setFrequency("Daily");
        createReq.setDuration("30 days");
        createReq.setSaveAsDraft(true);

        PrescriptionDto created = prescriptionService.createPrescription(createReq, doctorUser);
        PrescriptionDto finalized = prescriptionService.finalizePrescription(created.getId(), doctorUser);

        assertEquals(PrescriptionStatus.FINALIZED, finalized.getStatus());
        assertNotNull(finalized.getFinalizedAt());

        // Finalized prescription cannot be updated as draft
        UpdateDraftPrescriptionRequest updateReq = new UpdateDraftPrescriptionRequest();
        updateReq.setDiagnosis("Hypertension");
        updateReq.setMedicationName("Lisinopril");
        updateReq.setStrength("20mg");
        updateReq.setDosage("1 tablet");
        updateReq.setFrequency("Daily");
        updateReq.setDuration("30 days");

        assertThrows(InvalidLifecycleOperationException.class, () ->
                prescriptionService.updateDraft(created.getId(), updateReq, doctorUser));
    }

    @Test
    void testAmendFinalizedPrescriptionPreservesVersionHistory() {
        CreatePrescriptionRequest createReq = new CreatePrescriptionRequest();
        createReq.setPatientId(patient.getId());
        createReq.setDiagnosis("Hypertension");
        createReq.setMedicationName("Lisinopril");
        createReq.setStrength("10mg");
        createReq.setDosage("1 tablet");
        createReq.setFrequency("Daily");
        createReq.setDuration("30 days");
        createReq.setSaveAsDraft(false); // Finalized directly

        PrescriptionDto finalized = prescriptionService.createPrescription(createReq, doctorUser);
        assertEquals(1, finalized.getCurrentVersion());

        AmendPrescriptionRequest amendReq = new AmendPrescriptionRequest();
        amendReq.setAmendmentReason("Blood pressure remains elevated at 145/95; increased to 20mg.");
        amendReq.setDiagnosis("Hypertension Uncontrolled");
        amendReq.setMedicationName("Lisinopril");
        amendReq.setStrength("20mg");
        amendReq.setDosage("1 tablet");
        amendReq.setFrequency("Daily in morning");
        amendReq.setDuration("90 days");
        amendReq.setInstructions("Take with breakfast; follow up in 4 weeks.");

        PrescriptionDto amended = prescriptionService.amendPrescription(finalized.getId(), amendReq, doctorUser);

        assertEquals(PrescriptionStatus.FINALIZED, amended.getStatus());
        assertEquals(2, amended.getCurrentVersion());
        assertEquals(2, amended.getVersions().size());

        // Check version 1 is preserved untouched
        assertEquals("10mg", amended.getVersions().get(0).getStrength());
        assertNull(amended.getVersions().get(0).getAmendmentReason());

        // Check version 2 has new strength and amendment reason
        assertEquals("20mg", amended.getVersions().get(1).getStrength());
        assertEquals("Blood pressure remains elevated at 145/95; increased to 20mg.", amended.getVersions().get(1).getAmendmentReason());
    }

    @Test
    void testCancelPrescriptionRequiresReasonAndIsIrreversible() {
        CreatePrescriptionRequest createReq = new CreatePrescriptionRequest();
        createReq.setPatientId(patient.getId());
        createReq.setDiagnosis("Hypertension");
        createReq.setMedicationName("Lisinopril");
        createReq.setStrength("10mg");
        createReq.setDosage("1 tablet");
        createReq.setFrequency("Daily");
        createReq.setDuration("30 days");
        createReq.setSaveAsDraft(false);

        PrescriptionDto finalized = prescriptionService.createPrescription(createReq, doctorUser);

        // Cancel without reason must fail
        CancelPrescriptionRequest emptyReasonReq = new CancelPrescriptionRequest("");
        assertThrows(Exception.class, () -> prescriptionService.cancelPrescription(finalized.getId(), emptyReasonReq, doctorUser));

        // Cancel with valid reason succeeds
        CancelPrescriptionRequest validReq = new CancelPrescriptionRequest("Patient developed dry cough; switching medication class.");
        PrescriptionDto cancelled = prescriptionService.cancelPrescription(finalized.getId(), validReq, doctorUser);

        assertEquals(PrescriptionStatus.CANCELLED, cancelled.getStatus());
        assertEquals("Patient developed dry cough; switching medication class.", cancelled.getCancellationReason());
        assertNotNull(cancelled.getCancelledAt());

        // Second cancellation must fail
        assertThrows(InvalidLifecycleOperationException.class, () ->
                prescriptionService.cancelPrescription(finalized.getId(), validReq, doctorUser));

        // Amending a cancelled prescription must fail
        AmendPrescriptionRequest amendReq = new AmendPrescriptionRequest();
        amendReq.setAmendmentReason("Try to amend");
        amendReq.setDiagnosis("Hypertension");
        amendReq.setMedicationName("Lisinopril");
        amendReq.setStrength("20mg");
        amendReq.setDosage("1 tablet");
        amendReq.setFrequency("Daily");
        amendReq.setDuration("30 days");

        assertThrows(InvalidLifecycleOperationException.class, () ->
                prescriptionService.amendPrescription(finalized.getId(), amendReq, doctorUser));
    }

    @Test
    void testPermanentDeletionIsStrictlyForbidden() {
        CreatePrescriptionRequest createReq = new CreatePrescriptionRequest();
        createReq.setPatientId(patient.getId());
        createReq.setDiagnosis("Hypertension");
        createReq.setMedicationName("Lisinopril");
        createReq.setStrength("10mg");
        createReq.setDosage("1 tablet");
        createReq.setFrequency("Daily");
        createReq.setDuration("30 days");
        createReq.setSaveAsDraft(true);

        PrescriptionDto created = prescriptionService.createPrescription(createReq, doctorUser);

        // Deletion must throw InvalidLifecycleOperationException
        assertThrows(InvalidLifecycleOperationException.class, () ->
                prescriptionService.deletePrescription(created.getId(), doctorUser));
    }
}
