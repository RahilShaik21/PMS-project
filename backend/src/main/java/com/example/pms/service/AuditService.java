package com.example.pms.service;

import com.example.pms.dto.AuditLogDto;
import com.example.pms.entity.AuditLog;
import com.example.pms.repository.AuditLogRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @Transactional
    public void log(String actorEmail, String actorRole, String action, String entityType, String entityId, String details) {
        try {
            AuditLog entry = new AuditLog(actorEmail, actorRole, action, entityType, entityId, details);
            auditLogRepository.save(entry);
        } catch (Exception e) {
            // Audit logging failure should not crash primary business transaction, but should be logged to stderr
            System.err.println("Failed to write audit log: " + e.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<AuditLogDto> getRecentLogs() {
        return auditLogRepository.findTop50ByOrderByTimestampDesc()
                .stream()
                .map(log -> new AuditLogDto(
                        log.getId(),
                        log.getActorEmail(),
                        log.getActorRole(),
                        log.getAction(),
                        log.getEntityType(),
                        log.getEntityId(),
                        log.getDetails(),
                        log.getTimestamp()
                ))
                .collect(Collectors.toList());
    }
}
