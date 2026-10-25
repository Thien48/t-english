CREATE TABLE ipa_completions (
    user_id UUID NOT NULL,
    sound_key VARCHAR(32) NOT NULL,
    CONSTRAINT pk_ipa_completions PRIMARY KEY (user_id, sound_key),
    CONSTRAINT fk_ipa_completions_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT ck_ipa_completions_sound_key CHECK (
        sound_key IN (
            'i-long','i-short','e','ae','uh','a-long','o-short','o-long',
            'u-short','u-long','er-long','schwa','ei','ai','oi','ou','au','ia','ea','ua',
            'f','v','th-voiceless','th-voiced','s','z','sh','zh','h',
            'p','b','t','d','k','g','ch','jh','r','y','w','l','m','n','ng'
        )
    )
);
