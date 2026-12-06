package com.example.pms.controller;

import com.example.pms.dto.PatientDto;
import com.example.pms.security.UserPrincipal;
import com.example.pms.service.PatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping
    public ResponseEntity<List<PatientDto>> getPatients(@AuthenticationPrincipal UserPrincipal principal) {
        List<PatientDto> patients = patientService.getPatientsForUser(principal.getUser());
        return ResponseEntity.ok(patients);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PatientDto> getPatientById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        PatientDto patient = patientService.getPatientById(id, principal.getUser());
        return ResponseEntity.ok(patient);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PatientDto> updatePatient(
            @PathVariable Long id,
            @RequestBody PatientDto updateDto,
            @AuthenticationPrincipal UserPrincipal principal) {
        PatientDto updated = patientService.updatePatient(id, updateDto, principal.getUser());
        return ResponseEntity.ok(updated);
    }
}
