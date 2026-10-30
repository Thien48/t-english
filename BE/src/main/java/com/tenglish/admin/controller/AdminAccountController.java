package com.tenglish.admin.controller;

import com.tenglish.account.service.LocalUserPrincipal;
import com.tenglish.admin.api.AdminAccountPage;
import com.tenglish.admin.service.AdminAccountManagementException;
import com.tenglish.admin.service.AdminAccountManagementService;
import java.util.UUID;
import org.springframework.http.CacheControl;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/accounts")
public class AdminAccountController {
    private final AdminAccountManagementService service;
    public AdminAccountController(AdminAccountManagementService service) { this.service = service; }

    @GetMapping
    ResponseEntity<AdminAccountPage> list(@RequestParam(defaultValue = "") String query,
            @RequestParam(required = false) String role, @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.list(query, role, status, page, size));
    }

    @PutMapping("/{userId}/roles/ADMIN")
    ResponseEntity<Void> grant(@PathVariable UUID userId, @AuthenticationPrincipal LocalUserPrincipal principal) {
        service.grantAdmin(userId, principal.userId());
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    @DeleteMapping("/{userId}/roles/ADMIN")
    ResponseEntity<Void> revoke(@PathVariable UUID userId) {
        service.revokeAdmin(userId);
        return ResponseEntity.noContent().cacheControl(CacheControl.noStore()).build();
    }

    @ExceptionHandler(AdminAccountManagementException.class)
    ResponseEntity<ProblemDetail> handle(AdminAccountManagementException exception) {
        var problem = ProblemDetail.forStatusAndDetail(exception.status(), exception.getMessage());
        problem.setTitle("Account role update failed");
        return ResponseEntity.status(exception.status()).cacheControl(CacheControl.noStore()).body(problem);
    }
}
