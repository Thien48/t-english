package com.tenglish.account.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "app.account-deletion.purge-enabled", havingValue = "true", matchIfMissing = true)
public class AccountDeletionPurgeScheduler {
    private final AccountDeletionService deletion;

    public AccountDeletionPurgeScheduler(AccountDeletionService deletion) {
        this.deletion = deletion;
    }

    @Scheduled(fixedDelayString = "${app.account-deletion.purge-delay:60000}")
    public void purgeExpiredAccounts() {
        deletion.purgeExpiredAccounts();
    }
}
