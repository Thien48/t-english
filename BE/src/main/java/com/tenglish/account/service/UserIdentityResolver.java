package com.tenglish.account.service;

import com.tenglish.account.domain.UserAccount;
import com.tenglish.account.domain.UserIdentity;
import com.tenglish.account.repository.UserAccountRepository;
import com.tenglish.account.repository.UserIdentityRepository;
import com.tenglish.account.repository.UserRoleRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import java.time.Clock;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.TransactionDefinition;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class UserIdentityResolver {
    private final UserAccountRepository users;
    private final UserIdentityRepository identities;
    private final EntityManager entityManager;
    private final UserRoleRepository roles;
    private final Clock clock;
    private final TransactionTemplate transactions;

    @Autowired
    public UserIdentityResolver(UserAccountRepository users, UserIdentityRepository identities, UserRoleRepository roles, EntityManager entityManager,
            PlatformTransactionManager transactionManager, Clock clock) {
        this.users = users;
        this.identities = identities;
        this.roles = roles;
        this.entityManager = entityManager;
        this.clock = clock;
        transactions = new TransactionTemplate(transactionManager);
        transactions.setPropagationBehavior(TransactionDefinition.PROPAGATION_REQUIRES_NEW);
    }

    public LocalUserPrincipal resolve(VerifiedExternalIdentity verifiedIdentity) {
        var existing = transactions.execute(status -> resolveExisting(verifiedIdentity, true));
        if (existing != null) return existing;
        try {
            return required(transactions.execute(status -> create(verifiedIdentity)));
        } catch (DataIntegrityViolationException race) {
            return required(transactions.execute(status -> resolveExisting(verifiedIdentity, false)));
        }
    }

    @Transactional
    public LocalUserPrincipal requireActive(LocalUserPrincipal principal) {
        var user = users.findById(principal.userId()).orElseThrow(LocalAccountUnavailableException::new);
        requireActive(user);
        return principal(user);
    }

    @Transactional
    public LocalUserPrincipal requireExistingForReauthentication(VerifiedExternalIdentity external, UUID expectedUserId) {
        var identity = identities.findByProviderAndIssuerAndProviderSubject(
                external.provider(), external.issuer(), external.subject()).orElseThrow(LocalAccountUnavailableException::new);
        var user = identity.getUser();
        requireActive(user);
        if (!user.getId().equals(expectedUserId)) throw new LocalAccountUnavailableException();
        return principal(user);
    }

    private LocalUserPrincipal create(VerifiedExternalIdentity external) {
        var now = clock.instant();
        var user = users.save(UserAccount.active(external.email(), external.displayName(), external.avatarUrl(),
                "vi", null, now));
        identities.saveAndFlush(UserIdentity.create(user, external.provider(), external.issuer(),
                external.subject(), now));
        roles.grantMandatoryUser(user.getId());
        return principal(user);
    }

    private LocalUserPrincipal resolveExisting(VerifiedExternalIdentity external, boolean refreshProfile) {
        var identity = identities.findByProviderAndIssuerAndProviderSubject(
                external.provider(), external.issuer(), external.subject()).orElse(null);
        if (identity == null) return null;
        var user = refreshProfile
                ? users.findByIdForUpdate(identity.getUser().getId()).orElseThrow(LocalAccountUnavailableException::new)
                : identity.getUser();
        // The identity query joins the user row. If it ran before a concurrent deletion
        // committed, Hibernate may already hold a stale managed UserAccount. Refresh it
        // after acquiring the row lock so the status check observes the committed state.
        if (refreshProfile) entityManager.refresh(user, LockModeType.PESSIMISTIC_WRITE);
        requireActive(user);
        if (refreshProfile) {
            user.refreshProviderProfile(external.email(), external.displayName(), external.avatarUrl(), clock.instant());
            users.saveAndFlush(user);
        }
        return principal(user);
    }

    private void requireActive(UserAccount user) {
        if (!"active".equals(user.getStatus())) throw new LocalAccountUnavailableException();
    }

    private LocalUserPrincipal required(LocalUserPrincipal principal) {
        if (principal == null) {
            throw new IdentityResolutionException("Identity conflict did not resolve to an existing account");
        }
        return principal;
    }

    private LocalUserPrincipal principal(UserAccount user) {
        var assigned = roles.findRoles(user.getId());
        if (!assigned.contains(ApplicationRole.USER)) {
            roles.grantMandatoryUser(user.getId());
            assigned = roles.findRoles(user.getId());
        }
        return new LocalUserPrincipal(user.getId(), assigned);
    }
}
