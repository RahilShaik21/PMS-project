package com.example.pms.controller;

import com.example.pms.dto.AmendPrescriptionRequest;
import com.example.pms.dto.CancelPrescriptionRequest;
import com.example.pms.dto.CreatePrescriptionRequest;
import com.example.pms.dto.PrescriptionDto;
import com.example.pms.dto.PrescriptionVersionDto;
import com.example.pms.dto.UpdateDraftPrescriptionRequest;
import com.example.pms.entity.PrescriptionStatus;
import com.example.pms.security.UserPrincipal;
import com.example.pms.service.PrescriptionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/prescriptions")
public class PrescriptionController {

    private final PrescriptionService prescriptionService;

    public PrescriptionController(PrescriptionService prescriptionService) {
        this.prescriptionService = prescriptionService;
    }

    @GetMapping
    public ResponseEntity<List<PrescriptionDto>> listPrescriptions(
            @RequestParam(required = false) PrescriptionStatus status,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<PrescriptionDto> list = prescriptionService.listPrescriptions(principal.getUser(), status);
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PrescriptionDto> getPrescriptionById(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto dto = prescriptionService.getPrescriptionById(id, principal.getUser());
        return ResponseEntity.ok(dto);
    }

    @PostMapping
    public ResponseEntity<PrescriptionDto> createPrescription(
            @Valid @RequestBody CreatePrescriptionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto created = prescriptionService.createPrescription(request, principal.getUser());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{id}/draft")
    public ResponseEntity<PrescriptionDto> updateDraft(
            @PathVariable Long id,
            @Valid @RequestBody UpdateDraftPrescriptionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto updated = prescriptionService.updateDraft(id, request, principal.getUser());
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/{id}/finalize")
    public ResponseEntity<PrescriptionDto> finalizePrescription(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto finalized = prescriptionService.finalizePrescription(id, principal.getUser());
        return ResponseEntity.ok(finalized);
    }

    @PostMapping("/{id}/amend")
    public ResponseEntity<PrescriptionDto> amendPrescription(
            @PathVariable Long id,
            @Valid @RequestBody AmendPrescriptionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto amended = prescriptionService.amendPrescription(id, request, principal.getUser());
        return ResponseEntity.ok(amended);
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<PrescriptionDto> cancelPrescription(
            @PathVariable Long id,
            @Valid @RequestBody CancelPrescriptionRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        PrescriptionDto cancelled = prescriptionService.cancelPrescription(id, request, principal.getUser());
        return ResponseEntity.ok(cancelled);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePrescription(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        prescriptionService.deletePrescription(id, principal.getUser());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/versions")
    public ResponseEntity<List<PrescriptionVersionDto>> getVersions(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal principal) {
        List<PrescriptionVersionDto> versions = prescriptionService.getPrescriptionVersions(id, principal.getUser());
        return ResponseEntity.ok(versions);
    }
}
