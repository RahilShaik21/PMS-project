package com.example.pms.repository;

import com.example.pms.entity.Prescription;
import com.example.pms.entity.PrescriptionVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PrescriptionVersionRepository extends JpaRepository<PrescriptionVersion, Long> {
    List<PrescriptionVersion> findByPrescriptionOrderByVersionNumberAsc(Prescription prescription);
    List<PrescriptionVersion> findByPrescriptionIdOrderByVersionNumberAsc(Long prescriptionId);
}
