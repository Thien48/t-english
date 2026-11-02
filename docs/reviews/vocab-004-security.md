# VOCAB-004 scoped review

Reviewed 2026-11-01. Scope: session-only quiz over the already loaded personal notebook, flashcard IPA visibility and quiz UI/tests. No new endpoint, request, database, provider, dependency or score persistence.

- Notebook remains under the verified account route with `key={profile.id}`. Account route replacement unmounts the notebook and quiz. Existing reads retain same-origin credentials/no-store; the quiz accepts no owner identifier and performs no requests.
- Questions and answers live only in mounted React state. Close, reload, account remount and locale remount discard quiz state. The dialog snapshots generated questions; restart generates a new shuffle. No local/session storage or streak/mastery writes.
- Render saved text as React text, never HTML. Quiz input is bounded to 2,000 characters. Only meanings present in the active locale are eligible; duplicate terms are excluded. Choice mode requires four normalized distinct meanings, with exactly one matching option. Typed mode compares the complete saved meaning after NFC/case/whitespace/edge-punctuation normalization; it does not claim semantic/synonym grading.
- Existing browser speech hook handles stop, failure and unmount. Quiz entry stops notebook speech; check/next stop question speech. Flashcard flow remains separate.
- Tests use synthetic notebook fixtures and account A/B, zero write requests, load failures/401/403 and reload reset. These frontend fixtures do not re-prove backend ownership or OIDC validation; those boundaries are unchanged.

No confirmed new security defect found in this scope. Physical devices, actual voice services, screen readers and non-Chromium browsers are not covered by this review.
