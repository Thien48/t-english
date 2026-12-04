# SPEAKING-003 timing check against official pages

Checked on **2026-12-02** (SPEAKING-003-AC1) by web search of the public pages below. The pages were read through search summaries, not saved copies, so a reviewer should open them once more (SPEAKING-003-V3 includes this check). Task timings live in `FE/src/features/speaking/exam-speaking.ts` (`timingFor`, `READ_INFO_SECONDS`) and are pinned by `FE/tests/unit/exam-speaking-content.test.ts`.

## TOEIC Speaking (11 questions, about 20 minutes)

Sources: ETS [About the TOEIC Speaking and Writing Test](https://www.ets.org/toeic/about/speaking-writing.html), [content and format](https://origin-www.ets.org/toeic/test-takers/speaking-writing/about/content-format/) and the [examinee handbook](https://www.eu.ets.org/content/dam/ets-org/eu/pdfs/toeic/toeic-speaking-writing-examinee-handbook.pdf).

| Questions | Task | Preparation | Response |
| --- | --- | --- | --- |
| 1–2 | Read a text aloud | 45 s | 45 s |
| 3–4 | Describe a picture | 45 s | 30 s |
| 5–7 | Respond to questions | 3 s each | 15 s, 15 s, 30 s |
| 8–10 | Respond to questions using information provided | 45 s to read, then 3 s each | 15 s, 15 s, 30 s |
| 11 | Express an opinion | 45 s | 60 s |

Notes:

- The older ETS sample-test PDFs list different values for questions 1–2 (30 s to prepare and 60 s to speak). The current format page was used, as it is the newest source; a reviewer should confirm which version applies to the test they target.
- `harness/english-path-plan.md` (section 4) numbers the TOEIC items slightly differently (for example "5–7" for personal questions and "8–10" for information tasks); the table above follows ETS and the app's task names follow it too.
- ETS rates questions 1–10 on a 0–3 scale and question 11 on a 0–5 scale. The app shows no score; its self-check is a self-assessment.
- No "propose a solution" task appears on the current 11-question format page, so none was built.

## IELTS Speaking (11–14 minutes, three parts)

Sources: [ielts.org Academic speaking format](https://ielts.org/take-a-test/test-types/ielts-academic-test/ielts-academic-format-speaking), [General Training speaking format](https://ielts.org/take-a-test/test-types/ielts-general-training-test/ielts-general-training-format-speaking) and the British Council [speaking format page](https://takeielts.britishcouncil.org/what-is-ielts/how-it-works/test-format/speaking).

| Part | Task | Time |
| --- | --- | --- |
| 1 | Introduction and interview on familiar topics | 4–5 minutes in total, no per-answer limit |
| 2 | Cue card, individual long turn | 1 minute to prepare, up to 2 minutes to speak (3–4 minutes with follow-up questions) |
| 3 | Two-way discussion of abstract issues | 4–5 minutes in total, no per-answer limit |

Notes:

- The app uses 1 minute and 2 minutes for Part 2 as official limits. For Parts 1 and 3 it uses **practice guides** of 30 s and 45 s per answer, shown as "practice guide, not an official limit" because the exam publishes no per-answer limit.
- Self-check criteria for IELTS paraphrase the four public band-descriptor areas: fluency and coherence, lexical resource, grammatical range and accuracy, and pronunciation. The wording is original and is part of SPEAKING-003-V3.
