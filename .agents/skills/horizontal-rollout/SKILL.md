---
name: horizontal-rollout
description: After any change or bug fix in T-English, find the other places with the same pattern (same data shape, component, copy, style or bug cause) and apply the same change there, with one shared fix and a test that covers every instance. Use whenever fixing a bug, adjusting UI/content in one screen, or when the user asks to "triển khai ngang" / check "chỗ khác có bị tương tự không".
---

# Horizontal rollout (triển khai ngang)

A change made in one place usually has siblings: the same table shape in another section, the same component in the guest
tree, the same copy key in EN/VI/ES/JA, the same bug cause in another handler. Fix the class of problem, not one instance.

## 1. Name the pattern before searching

Write one line: *what* changed and *why* (the root cause or the rule). Then list what makes another place "the same":
- **Data shape** — same JSON/TS structure (e.g. `table.rows` in `minna-grammar.json`, lesson document kinds, word-set rows).
- **Component / renderer** — same component or a copy of its markup (home vs `/guest`, practice vs test run, card variants).
- **Rule or cause** — same wrong assumption (timezone, missing `lang`, focus not moved, native `<select>`, unescaped regex, missing locale key).
- **Copy / style** — same i18n key family in every locale (`src/i18n/*` EN/VI/ES/JA), same CSS module rule, same design token misuse.
- **Feature twins** — English ↔ Japanese features, IELTS ↔ TOEIC tracks, course ↔ toeic-path, checkpoint ↔ mock ↔ full test.

## 2. Search wide, read narrow

- `Grep` for the identifier, data key, class name, copy text and the *cause* (e.g. the regex, the API call), in `FE/src`, `FE/tests`, `FE/scripts`, `FE/src/server`.
- Enumerate data, not just code: run a one-line `node -e` over the JSON/catalog to list every entry with the same shape.
- Check every locale file and both route trees (`/home`, `/guest`).
- Do not read generated dirs, lockfiles or old `*.log` files.

## 3. Decide per candidate

Make a short table: place · same pattern? (yes / no / different on purpose) · action. Only "yes" rows change. "Different on
purpose" needs a reason (e.g. a table of particles is not a conjugation table). Ask the user only when a candidate is a
product decision, not when it is the same bug.

## 4. One shared fix

- Prefer one helper/component/token used by all instances over N copies of the same edit (put pure logic in a `.ts` module so it can be unit-tested).
- Preserve each instance's existing behaviour that is not part of the pattern; keep dirty working-tree changes of others.
- Shared files (`i18n/messages.ts`, design tokens, catalogs) follow AGENTS.md: check `git diff` first.

## 5. Guard every instance

- Add a unit test that **enumerates** the instances from the data/catalog (so a future entry with the same shape is covered automatically), plus focused cases for edge rows (irregular forms, variants, empty values).
- Run the affected e2e specs (with axe in light/dark) for each screen that changed; look at a screenshot when the change is visual.

## 6. Report

List in the reply: the pattern, the places changed, the places checked and left alone (with the reason), tests run.
Record a PROGRESS line when the rollout is material. Never commit or push without the user's request.
