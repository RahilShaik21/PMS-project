package com.example.pms.controller;

import com.example.pms.dto.DashboardSummaryDto;
import com.example.pms.security.UserPrincipal;
import com.example.pms.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/summary")
    public ResponseEntity<DashboardSummaryDto> getSummary(@AuthenticationPrincipal UserPrincipal principal) {
        DashboardSummaryDto summary = dashboardService.getDashboardSummary(principal.getUser());
        return ResponseEntity.ok(summary);
    }
}
