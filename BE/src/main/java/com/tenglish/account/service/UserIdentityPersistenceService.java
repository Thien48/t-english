package com.tenglish.account.service;

import com.tenglish.account.domain.UserAccount;
import com.tenglish.account.domain.UserIdentity;
import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserIdentityRepository;
import com.tenglish.account.repository.UserRoleRepository;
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
    private final UserRoleRepository roles;

    @Autowired
    public UserIdentityPersistenceService(UserAccountRepository users, UserIdentityRepository identities,
            UserRoleRepository roles) {
        this(users, identities, roles, Clock.systemUTC());
    }

    UserIdentityPersistenceService(UserAccountRepository users, UserIdentityRepository identities,
            UserRoleRepository roles, Clock clock) {
        this.users = users;
        this.identities = identities;
        this.roles = roles;
        this.clock = clock;
    }

    @Transactional
    public UUID createUserWithIdentity(String contactEmail, String displayName, String avatarUrl,
            String preferredLanguage, String timezone, String provider, String issuer, String providerSubject) {
        var now = clock.instant();
        var user = users.save(UserAccount.active(contactEmail, displayName, avatarUrl,
                preferredLanguage, timezone, now));
        identities.saveAndFlush(UserIdentity.create(user, provider, issuer, providerSubject, now));
        roles.grantMandatoryUser(user.getId());
        return user.getId();
    }
}
