package com.example.pms.repository;

import com.example.pms.entity.Doctor;
import com.example.pms.entity.DoctorPatientAssignment;
import com.example.pms.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorPatientAssignmentRepository extends JpaRepository<DoctorPatientAssignment, Long> {
    List<DoctorPatientAssignment> findByDoctorAndActiveTrue(Doctor doctor);
    Optional<DoctorPatientAssignment> findByPatientAndActiveTrue(Patient patient);
    boolean existsByDoctorAndPatientAndActiveTrue(Doctor doctor, Patient patient);
    List<DoctorPatientAssignment> findByDoctorUserIdAndActiveTrue(Long userId);
    Optional<DoctorPatientAssignment> findByPatientUserIdAndActiveTrue(Long userId);
}
