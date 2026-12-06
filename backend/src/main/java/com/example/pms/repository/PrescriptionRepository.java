package com.example.pms.repository;

import com.example.pms.entity.Doctor;
import com.example.pms.entity.Patient;
import com.example.pms.entity.Prescription;
import com.example.pms.entity.PrescriptionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PrescriptionRepository extends JpaRepository<Prescription, Long> {
    Optional<Prescription> findByPrescriptionCode(String prescriptionCode);
    List<Prescription> findByPatientOrderByUpdatedAtDesc(Patient patient);
    List<Prescription> findByDoctorOrderByUpdatedAtDesc(Doctor doctor);
    List<Prescription> findByPatientIdOrderByUpdatedAtDesc(Long patientId);
    List<Prescription> findByDoctorIdOrderByUpdatedAtDesc(Long doctorId);
    List<Prescription> findAllByOrderByUpdatedAtDesc();

    long countByStatus(PrescriptionStatus status);
    long countByDoctor(Doctor doctor);
    long countByDoctorAndStatus(Doctor doctor, PrescriptionStatus status);
    long countByPatient(Patient patient);
    long countByPatientAndStatus(Patient patient, PrescriptionStatus status);
}
