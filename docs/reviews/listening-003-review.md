# LISTENING-003 corrected inline behavior review — 2026-10-26

The initial popup interpretation was rejected by the user. Current scope: retain ten source-grounded MCQs (five per lesson) and ten gap items; render gaps in the same lesson, not a separate popup, and seek the shared speech controller to their source position. Earlier popup test records are historical and superseded for current criteria.

Content: five distinct MCQs per passage with exact evidence, three options and localized explanations reviewed against the original scripts. Five single-word gaps per passage; each clip/sentence belongs to the canonical script. Configured11 alias only. Existing full-sentence dictation retains its own popup.

Playback: sourceClipRange computes absolute character offsets and displayed sentence indices from the lesson script. seek validates offsets, cancels the active utterance, replaces the same controller with the selected script range and prevents duplicate active-range queuing. Old callbacks cannot end the replacement voice. Canonical source offsets, changed voice text, cancel counts, selected sentence position and cross-question switching are tested. This is synthesized speech by sentence position, NOT a file currentTime/timecode seek. No fake recorded timeline.

Inline input: labelled masked sentence plus80-character field and replay/Stop per question; normal button state shows active playback. All five words required before grading; readonly confirmed result, answer review and reset. No claim of unaided mastery. The MCQ form now has five questions; gaps are numbered6–10, exactly ten total. Header/card shortcut focuses gaps without opening a modal.

Boundary/lifecycle: only bundled public script slices enter existing explicit browser speech. Answers remain plain React text/state, never uploaded/persisted/logged; no new backend/auth/provider/dependency. One controller prevents full lesson and row clips overlapping. Stop/exit/unmount clear audio; retry/exit/reload clear relevant state. Existing protected route unchanged.

No confirmed unresolved scoped issue. Tests use controlled browser voices/APIs; physical voice/touch, real screen reader, WebKit and Google protocol remain untested. Automated A/AA and emulated viewports do not certify complete accessibility. No DB/backend test or migration for this frontend-only correction.
