package com.tenglish.account.service;

import com.tenglish.account.domain.UserAccount;
import com.tenglish.account.domain.UserIdentity;
import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserIdentityRepository;
import java.time.Clock;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserIdentityPersistenceService {
    private final UserAccountRepository users;
    private final UserIdentityRepository identities;
    private final Clock clock;

    @Autowired
    public UserIdentityPersistenceService(UserAccountRepository users, UserIdentityRepository identities) {
        this(users, identities, Clock.systemUTC());
    }

    UserIdentityPersistenceService(UserAccountRepository users, UserIdentityRepository identities, Clock clock) {
        this.users = users;
        this.identities = identities;
        this.clock = clock;
    }

    @Transactional
    public UUID createUserWithIdentity(String contactEmail, String displayName, String avatarUrl,
            String preferredLanguage, String timezone, String provider, String issuer, String providerSubject) {
        var now = clock.instant();
        var user = users.save(UserAccount.active(contactEmail, displayName, avatarUrl,
                preferredLanguage, timezone, now));
        identities.saveAndFlush(UserIdentity.create(user, provider, issuer, providerSubject, now));
        return user.getId();
    }
}
