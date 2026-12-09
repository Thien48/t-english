# JPN-003 — Shared Japanese example enrichment

2026-11-14 · STANDARD · approved checklist T1–T4. Active feature remains JPN-003 in_progress. This is the approved shared-content extension for catalog/study/game, not a second active feature. Started from clean main at f6e4815b3cae45b8412554c8ae4a15f52279cf11. No commit/deploy, backend/API/schema/dependency change.

## Result

- [x] T1 — Searched source vocabulary N5–N1 for all97 selected Kanji and remaining non-bound readings.
- [x] T2 — Exact source word/reading/sentence/furigana alignment, provenance and license records.
- [x] T3 — Appended48 reading-example associations and46 Vietnamese translations; shared display and source-review notes.
- [x] T4 — Targeted tests, full affected FE checks,32 enrichment screenshots and report/handoff. Human review remains pending.

Total examples76→124; unique sentences68→114. Forty Kanji receive at least one addition. Characters with no linked example35→14. There remain246 non-bound readings without an aligned example, plus59 context-bound forms intentionally not assigned isolated examples. The14 characters with no examples are 七 月 曜 毎 午 天 電 父 母 校 聞 書 飲 長. This was a bounded source search, not a claim that no example exists anywhere.

三 now has a サン / さん example: 二、三デメリットがありますね。 → Có vài nhược điểm nhỉ. ([Tatoeba #123182](https://tatoeba.org/en/sentences/show/123182)). Existingみっ.つ / 三つ example #224844 is preserved. ゾウ, み andみ.つ remain missing; do not reuse a さん orみっつ sentence for them.

## Follow-up audit: bound 一/ひと-

The screenshot's `ひと` is the KANJIDIC prefix form `一/ひと-`, which is context-bound and is not the independent Kun reading `人/ひと`. The latter already has its own matched example (`どんな人でもいないよりはましだ。`, Tatoeba #199395). No new example was attached to the prefix form: the two pinned N5 `一人/ひとり` candidates (#201572 and #158458) currently have Tatoeba Hrkt transcriptions reading `一|いち` + `人|にん`, which conflicts with the pinned vocabulary annotation `ひとり`. They were rejected rather than teaching a disputed reading. The detail dialog previously showed both the context-bound note and the generic “no verified example” message; it now shows only the explicit prefix/context note for bound forms. Unavailable notices remain for independent readings without a verified example.

The full catalog audit still reports 246 non-bound readings without aligned examples and59 bound source forms, with14 characters lacking any linked example. These are the results of the documented pinned OpenJLPT N5–N1 and bounded Tatoeba search, not proof that no example exists in any other corpus. No additional association was verified in this follow-up.

The screenshot for this correction is `bound-prefix-context.png` (captured in the recorded Playwright run; temporary artifact no longer retained). The browser regression also opens `人/ひと` and verifies its existing source-backed example is present.

## Follow-up verification

- Focused first: catalog/source tests (9 passed); final targeted catalog/source/study tests (11 passed).
- Browser regression: `npx.cmd --no-install playwright test tests/e2e/japanese-enrichment.spec.ts --project=desktop --grep "bound 一/ひと" --output=test-results/bound-prefix-verified --reporter=line` — 1 passed; captured and inspected the screenshot above.
- Affected frontend checks: `npm.cmd test -- --maxWorkers=2` — 202 tests/44 files passed; `npm.cmd run lint` — passed; `npm.cmd run typecheck` — passed; `npm.cmd run build` — passed.
- `git diff --check` — passed. No catalog data or game scoring changed in this follow-up. JPN-003 remains in progress pending human review/listening of the newly added source content.

All97 record meanings, source readings/group order and76 existing examples are byte-equivalent when serialized as records. Baseline record SHA25600461287d165f435afdbfd622435e3c8f235af96f79709bd1d2fcc06182cf445 is enforced in tests. Existing translations/meanings are retained; original translation-file formatting was preserved and only46 entries appended. The190-target game pool, accepted answers and scoring are unchanged.

## Sources and reuse

- [OpenJLPT pinned snapshot](https://github.com/evanclan/OpenJLPT/tree/0d1d3410bec90bd4098a7c72de820543cb4f707c) with [NOTICE](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/NOTICE.md), CC BY-SA4.0. Added vocabulary lookup covers N5–N1, keeping the user-curated97 Kanji unchanged.
- [EDRDG license](https://www.edrdg.org/edrdg/licence.html) applies to JMdict/KANJIDIC2 source fields, with attribution/share-alike retained in the data folder's LICENSE/NOTICE.
- [Tatoeba downloads/license information](https://tatoeba.org/en/downloads) covers sentence text (CC BY2.0 FR; some other data is CC0). This import accepts only responses explicitly marked CC BY2.0 FR. No recorded audio is downloaded; existing browser Japanese speech is reused.
-38 additions reuse exact pinned OpenJLPT furigana;10 use exact Tatoeba Hrkt transcription markup converted from brackets to existing ruby notation. Source URL,transcription ID/text/modification time,response SHA256,English translation ID and retrieval date are retained in example-enrichment.json. Five pinned vocabulary-file hashes are also retained.
- Addition vocabulary source levels: N5=10,N3=25,N2=4,N1=9. UI labels these as vocabulary source levels, not official N5 sentence difficulty or changed Kanji membership.
-45 new annotations are flagged for review; three Tatoeba transcriptions are marked reviewed upstream. This is upstream metadata, not a local human approval claim. All46 new Vietnamese translations are AI-generated and remain unreviewed. Existing AI labels are preserved.

## Quality boundaries

Source transcription conversion never invents kana and rejects changed Japanese surface text, incomplete sentence kana, malformed markup and HTML. Exact single-character annotation must occur within the verified dictionary-word span, with matching word reading and okurigana. A new enrichment rule rejects truncating the longer verb分ける to fill the shorterわ.け variant, while preservingわ.ける.

Two source sentences were excluded during editorial review: #219631 has a suspect numeric-compound transcription; #74282 has an adult context unsuitable for this introductory set. The生/なま example instead uses source sentence #225838 about eating cabbage raw. No Japanese sentence/readings were fabricated or silently corrected.

Tatoeba lookup is bounded to three candidate sentences per unresolved reading, preferring N5 and shorter sentences, with three concurrent request workers and15s request timeouts. Repeated IDs are coalesced/cached. Final discovery has zero fetch errors.294 Tatoeba records were cached during research; only aligned, selected data is shipped. API text and direct English translation must match the pinned sentence; rejected/unmatched candidates remain outside product data.

## Files

- FE/scripts/enrich-japanese-examples.mjs
- FE/src/features/japanese/catalog.ts
- FE/src/features/japanese/data/catalog-source.json
- FE/src/features/japanese/data/catalog-translations.json
- FE/src/features/japanese/data/example-enrichment.json
- FE/src/features/japanese/japanese-example-notes.module.css
- FE/src/features/japanese/japanese-example-notes.tsx
- FE/src/features/japanese/japanese-study-table.tsx
- FE/src/features/japanese/japanese-typing-game.tsx
- FE/src/features/japanese/kanji-examples.tsx
- FE/src/features/japanese/source-alignment.ts
- FE/src/i18n/japanese-content.ts
- FE/tests/e2e/japanese-enrichment.spec.ts
- FE/tests/unit/japanese-catalog.test.ts
- FE/tests/unit/japanese-enrichment.test.ts
- FE/tests/unit/japanese-example-notes.test.tsx
- FE/tests/unit/japanese-source-alignment.test.ts
- docs/japanese-n5-plan.md — approved enrichment boundary.
- docs/reviews/jpn-003-example-enrichment.md — this report and review queue.
- harness/feature_list.json,harness/PROGRESS.md,harness/session-handoff.md — evidence and restart point.

Product/data/test fingerprint, sorted path/NUL/bytes/NUL SHA256: 6183be44fdc34b4d5476a80c8703b533014881a1164515a7db61e498579c630b.

## Authoring pipeline

Run from FE. These are explicit editorial commands, not application startup or ordinary tests:

1. node scripts/enrich-japanese-examples.mjs --discover — pinned vocabulary lookup and bounded Tatoeba transcription research, with ignored local cache/discovery output under test-results/kanji-enrichment.
2. Review discovery.json, add Vietnamese translations to catalog-translations.json and retain their AI review status. --discover --cache-only replays cached research without remote Tatoeba calls.
3. node scripts/enrich-japanese-examples.mjs --apply — rejects a changed baseline or attempts to replace existing examples, revalidates alignment/translations, then appends data and provenance.

The base import-japanese-catalog.mjs still represents the original base import; do not use it as the enrichment command. Source refresh/reconciliation must preserve these editorial additions and provenance. Live API is not used at runtime or in unit/browser verification. Node emits the existing nonfatal MODULE_TYPELESS_PACKAGE_JSON warning for the direct TS helper import; no package module-mode change was introduced just to silence it.

## Actual verification

Commands from FE unless noted:

- npm.cmd test -- --run tests/unit/japanese-source-alignment.test.ts tests/unit/japanese-catalog.test.ts — initial PASS8 targeted tests.
- npm.cmd test -- --run tests/unit/japanese-source-alignment.test.ts — PASS6 after the tighter okurigana rule.
- npm.cmd test -- --run tests/unit/japanese-enrichment.test.ts tests/unit/japanese-catalog.test.ts tests/unit/japanese-source-alignment.test.ts tests/unit/japanese-example-notes.test.tsx tests/unit/japanese-typing-game.test.ts — PASS17 after import.
- npm.cmd test -- --maxWorkers=2 — PASS202 tests /44 files.
- npm.cmd run lint — PASS.
- npm.cmd run typecheck — final PASS.
- npm.cmd run build — final normal production build PASS after browser fixture builds.
- npx.cmd --no-install playwright test tests/e2e/japanese-enrichment.spec.ts --project=desktop --grep '375 light M' --output=test-results/enrichment-focused --reporter=line — PASS1 focused catalog/study/game integration journey.
- npx.cmd --no-install playwright test tests/e2e/japanese-enrichment.spec.ts tests/e2e/japanese-game.spec.ts tests/e2e/japanese-study.spec.ts tests/e2e/japanese.spec.ts tests/e2e/japanese-card-ui.spec.ts --project=desktop --output=test-results/enrichment-final --reporter=line — PASS86 combined Japanese journeys.
- node harness/verify.mjs (root) — result recorded at handoff; it does not replace FE checks.
- git diff --check — PASS, CRLF normalization warnings only.

One new test initially assumed every imported transcription was unreviewed. Corrected it to honor the real upstream boolean:45 pending/3 upstream-reviewed. No source flags were changed to satisfy the test. The initial uncured discovery had49 candidates; editorial filtering and the okurigana rule produced the48 additions actually shipped. Existing data-preservation digest and all124 source alignments pass.

## Visual/audio review and limits

32 new screenshots cover375/768/1440 light/dark M plus375 light/dark L, each across catalog dialog,study table,game feedback and post-round review. Agent inspected mobile dark L modal and desktop light M table. New note text respects text-size offsets, wraps, uses existing theme tokens and does not introduce controls/dependencies. Combined regression retains broaderS/M/L,keyboard/focus,44px actions,ruby spacing,no horizontal overflow,reduced motion and controlled account journeys.

Controlled speech confirms exact new targetsさん andに、さんデメリットがありますね。 across the integrated views; answer audio remains hidden before game submission. No new human listening-quality, physical mobile keyboard/touch, screen-reader or non-Chromium test was performed. User review of the new translations/annotations remains required. JPN-003 is not auto-completed.

## Addition review queue

### 二 · On · ニ

- Word: 二 (に); JMdict 1461140; vocabulary N5.
- Japanese: 二、三デメリットがありますね。
- Kana: に、さんデメリットがありますね。
- Vietnamese (AI): Có vài nhược điểm nhỉ.
- [Tatoeba #123182](https://tatoeba.org/en/sentences/show/123182); annotation Tatoeba, awaiting review.

### 三 · On · サン

- Word: 三 (さん); JMdict 1579350; vocabulary N5.
- Japanese: 二、三デメリットがありますね。
- Kana: に、さんデメリットがありますね。
- Vietnamese (AI): Có vài nhược điểm nhỉ.
- [Tatoeba #123182](https://tatoeba.org/en/sentences/show/123182); annotation Tatoeba, awaiting review.

### 五 · On · ゴ

- Word: 五 (ご); JMdict 1268060; vocabulary N5.
- Japanese: どこかは今五時だろう。
- Kana: どこかはいまごじだろう。
- Vietnamese (AI): Ở đâu đó bây giờ hẳn là năm giờ.
- [Tatoeba #201024](https://tatoeba.org/en/sentences/show/201024); annotation Tatoeba, awaiting review.

### 六 · On · ロク

- Word: 六 (ろく); JMdict 1585310; vocabulary N5.
- Japanese: もうすぐ六時です。
- Kana: もうすぐろくじです。
- Vietnamese (AI): Sắp sáu giờ rồi.
- [Tatoeba #519112](https://tatoeba.org/en/sentences/show/519112); annotation Tatoeba, marked reviewed upstream.

### 八 · On · ハチ

- Word: 八 (はち); JMdict 1583090; vocabulary N5.
- Japanese: それは八時から十時の間に起こった。
- Kana: それははちじからじゅうときのまにおこった。
- Vietnamese (AI): Chuyện đó xảy ra trong khoảng từ tám đến mười giờ.
- [Tatoeba #204945](https://tatoeba.org/en/sentences/show/204945); annotation Tatoeba, awaiting review.

### 九 · On · キュウ

- Word: 九 (きゅう); JMdict 1578150; vocabulary N5.
- Japanese: 九ページを開きなさい。
- Kana: きゅうページをひらきなさい。
- Vietnamese (AI): Hãy mở sách đến trang chín.
- [Tatoeba #179548](https://tatoeba.org/en/sentences/show/179548); annotation Tatoeba, marked reviewed upstream.

### 十 · On · ジュウ

- Word: 十 (じゅう); JMdict 1579840; vocabulary N5.
- Japanese: その会は十時に終わった。
- Kana: そのかいはじゅうじにおわった。
- Vietnamese (AI): Buổi tiệc kết thúc lúc mười giờ.
- [Tatoeba #211902](https://tatoeba.org/en/sentences/show/211902); annotation Tatoeba, awaiting review.

### 百 · On · ヒャク

- Word: 百 (ひゃく); JMdict 1488000; vocabulary N5.
- Japanese: 百年後にはみな同じになる。
- Kana: ひゃくねんごにはみなおなじになる。
- Vietnamese (AI): Một trăm năm nữa thì tất cả cũng như nhau.
- [Tatoeba #85413](https://tatoeba.org/en/sentences/show/85413); annotation Tatoeba, awaiting review.

### 千 · On · セン

- Word: 千 (せん); JMdict 1388740; vocabulary N5.
- Japanese: 千人もの人がそこにいた。
- Kana: せんにんものひとがそこにいた。
- Vietnamese (AI): Có tới một nghìn người ở đó.
- [Tatoeba #141432](https://tatoeba.org/en/sentences/show/141432); annotation Tatoeba, awaiting review.

### 万 · On · マン

- Word: 万 (まん); JMdict 1584460; vocabulary N5.
- Japanese: 一千万円くらいかな？
- Kana: いっせんまんえんくらいかな？
- Vietnamese (AI): Khoảng mười triệu yên phải không?
- [Tatoeba #190376](https://tatoeba.org/en/sentences/show/190376); annotation Tatoeba, marked reviewed upstream.

### 円 · On · エン

- Word: 円 (えん); JMdict 1175570; vocabulary N3.
- Japanese: 私はそのレコードを買うのに３０００円かかった。
- Kana: わたしはそのレコードをかうのに３０００えんかかった。
- Vietnamese (AI): Tôi đã tốn 3.000 yên để mua đĩa nhạc đó.
- [Tatoeba #160305](https://tatoeba.org/en/sentences/show/160305); annotation OpenJLPT, awaiting review.

### 土 · Kun · つち

- Word: 土 (つち); JMdict 1445270; vocabulary N3.
- Japanese: 種の上に少し土をかぶせなさい。
- Kana: たねのうえにすこしつちをかぶせなさい。
- Vietnamese (AI): Hãy phủ một ít đất lên hạt giống.
- [Tatoeba #148478](https://tatoeba.org/en/sentences/show/148478); annotation OpenJLPT, awaiting review.

### 時 · Kun · とき

- Word: 時 (とき); JMdict 1315840; vocabulary N3.
- Japanese: 夜はたいていの人が寝る時である。
- Kana: よるはたいていのひとがねるときである。
- Vietnamese (AI): Ban đêm là lúc phần lớn mọi người đi ngủ.
- [Tatoeba #79711](https://tatoeba.org/en/sentences/show/79711); annotation OpenJLPT, awaiting review.

### 分 · Kun · わ.ける

- Word: 分ける (わける); JMdict 1503000; vocabulary N3.
- Japanese: 君は夢と現実を分けることができないのか。
- Kana: きみはゆめとげんじつをわけることができないのか。
- Vietnamese (AI): Cậu không phân biệt được mơ mộng với thực tế sao?
- [Tatoeba #176861](https://tatoeba.org/en/sentences/show/176861); annotation OpenJLPT, awaiting review.

### 分 · On · ブン

- Word: 分 (ぶん); JMdict 1502860; vocabulary N3.
- Japanese: このビールはアルコール分が５％だ。
- Kana: このビールはアルコールぶんが５％だ。
- Vietnamese (AI): Loại bia này có nồng độ cồn 5%.
- [Tatoeba #223288](https://tatoeba.org/en/sentences/show/223288); annotation OpenJLPT, awaiting review.

### 半 · Kun · なか.ば

- Word: 半ば (なかば); JMdict 1478780; vocabulary N3.
- Japanese: 彼女は４０代半ばで再婚した。
- Kana: かのじょは４０だいなかばでさいこんした。
- Vietnamese (AI): Cô ấy tái hôn khi khoảng 45 tuổi.
- [Tatoeba #93529](https://tatoeba.org/en/sentences/show/93529); annotation OpenJLPT, awaiting review.

### 前 · Kun · まえ

- Word: 前もって (まえもって); JMdict 1603820; vocabulary N1.
- Japanese: 私は前もってあなたに知らせる。
- Kana: わたしはまえもってあなたにしらせる。
- Vietnamese (AI): Tôi sẽ báo trước cho bạn.
- [Tatoeba #155416](https://tatoeba.org/en/sentences/show/155416); annotation OpenJLPT, awaiting review.

### 前 · On · ゼン

- Word: 前 (ぜん); JMdict 1392570; vocabulary N1.
- Japanese: 前学期は成績がよかった。
- Kana: ぜんがっきはせいせきがよかった。
- Vietnamese (AI): Học kỳ trước tôi đạt kết quả tốt.
- [Tatoeba #140952](https://tatoeba.org/en/sentences/show/140952); annotation OpenJLPT, awaiting review.

### 後 · Kun · のち

- Word: 後 (のち); JMdict 1269330; vocabulary N3.
- Japanese: 日記が彼女が後に書いた本の基盤となった。
- Kana: にっきがかのじょがのちにかいたほんのきばんとなった。
- Vietnamese (AI): Những cuốn nhật ký là cơ sở cho cuốn sách cô ấy viết sau này.
- [Tatoeba #122897](https://tatoeba.org/en/sentences/show/122897); annotation OpenJLPT, awaiting review.

### 週 · On · シュウ

- Word: 週 (しゅう); JMdict 1333450; vocabulary N3.
- Japanese: それはその前の週に買ったものでした。
- Kana: それはその#1392580のしゅうにかったものでした。
- Vietnamese (AI): Tôi đã mua nó vào tuần trước đó.
- [Tatoeba #205482](https://tatoeba.org/en/sentences/show/205482); annotation OpenJLPT, awaiting review.

### 何 · Kun · なに

- Word: 何 (なに); JMdict 1577100; vocabulary N3.
- Japanese: 今のアナウンスは何だったのですか。
- Kana: いまのアナウンスはなにだったのですか。
- Vietnamese (AI): Thông báo vừa rồi nói gì vậy?
- [Tatoeba #172752](https://tatoeba.org/en/sentences/show/172752); annotation OpenJLPT, awaiting review.

### 来 · On · ライ

- Word: 来 (らい); JMdict 1547710; vocabulary N3.
- Japanese: 来年末までで、ここで働き始めてどれくらいの期間になりますか。
- Kana: らいねんまつまでで、ここではたらきはじめてどれくらいのきかんになりますか。
- Vietnamese (AI): Tính đến cuối năm sau, bạn sẽ làm việc ở đây được bao lâu?
- [Tatoeba #78569](https://tatoeba.org/en/sentences/show/78569); annotation OpenJLPT, awaiting review.

### 先 · On · セン

- Word: 先だって (せんだって); JMdict 1388100; vocabulary N1.
- Japanese: 先だって彼にあったときには、彼はとても元気だった。
- Kana: せんだってかれにあったときには、かれはとてもげんきだった。
- Vietnamese (AI): Lần gần đây tôi gặp anh ấy, anh ấy rất khỏe.
- [Tatoeba #141913](https://tatoeba.org/en/sentences/show/141913); annotation OpenJLPT, awaiting review.

### 上 · Kun · あ.がり

- Word: 上がり (あがり); JMdict 1352190; vocabulary N1.
- Japanese: 道はなだらかな上がりになっていた。
- Kana: みちはなだらかなあがりになっていた。
- Vietnamese (AI): Con đường dốc lên thoai thoải.
- [Tatoeba #123585](https://tatoeba.org/en/sentences/show/123585); annotation OpenJLPT, awaiting review.

### 上 · Kun · あ.げる

- Word: 読み上げる (よみあげる); JMdict 1456260; vocabulary N1.
- Japanese: 私は彼らに向かってそれを読み上げる以外に仕方がなかった。
- Kana: わたしはかれらにむかってそれをよみあげるいがいにしかたがなかった。
- Vietnamese (AI): Tôi không còn cách nào khác ngoài việc đọc to nó cho họ nghe.
- [Tatoeba #153705](https://tatoeba.org/en/sentences/show/153705); annotation OpenJLPT, awaiting review.

### 上 · Kun · のぼ.り

- Word: 上り (のぼり); JMdict 1352510; vocabulary N2.
- Japanese: 道はここからゆるやかな上りだ。
- Kana: みちはここからゆるやかなのぼりだ。
- Vietnamese (AI): Từ đây, con đường dốc lên thoai thoải.
- [Tatoeba #123593](https://tatoeba.org/en/sentences/show/123593); annotation OpenJLPT, awaiting review.

### 下 · Kun · くだ.す

- Word: 下す (くだす); JMdict 1184320; vocabulary N3.
- Japanese: 問題は誰が決定を下すかということだ。
- Kana: もんだいはだれがけっていをくだすかということだ。
- Vietnamese (AI): Vấn đề là ai sẽ đưa ra quyết định.
- [Tatoeba #79819](https://tatoeba.org/en/sentences/show/79819); annotation OpenJLPT, awaiting review.

### 大 · On · タイ

- Word: 大した (たいした); JMdict 1412960; vocabulary N3.
- Japanese: 彼は大した人物にはなれないわね。
- Kana: かれはたいしたじんぶつにはなれないわね。
- Vietnamese (AI): Anh ta sẽ chẳng làm nên trò trống gì đâu.
- [Tatoeba #102474](https://tatoeba.org/en/sentences/show/102474); annotation OpenJLPT, awaiting review.

### 大 · On · ダイ

- Word: 大 (だい); JMdict 2082450; vocabulary N3.
- Japanese: 彼女はハーバード大に入学した。
- Kana: かのじょはハーバードだいににゅうがくした。
- Vietnamese (AI): Cô ấy đã được nhận vào Đại học Harvard.
- [Tatoeba #91769](https://tatoeba.org/en/sentences/show/91769); annotation OpenJLPT, awaiting review.

### 小 · On · ショウ

- Word: 小 (しょう); JMdict 2083540; vocabulary N3.
- Japanese: 大か、小か。
- Kana: だいか、しょうか。
- Vietnamese (AI): Cỡ lớn hay cỡ nhỏ?
- [Tatoeba #137762](https://tatoeba.org/en/sentences/show/137762); annotation OpenJLPT, awaiting review.

### 田 · Kun · た

- Word: 田 (た); JMdict 1442730; vocabulary N3.
- Japanese: 彼女は田んぼの方に進んだ。
- Kana: かのじょはたんぼのほうにすすんだ。
- Vietnamese (AI): Cô ấy đi về phía cánh đồng lúa.
- [Tatoeba #87778](https://tatoeba.org/en/sentences/show/87778); annotation OpenJLPT, awaiting review.

### 気 · On · ケ

- Word: 吐き気 (はきけ); JMdict 1444120; vocabulary N2.
- Japanese: なんだかめまいと吐き気がします。
- Kana: なんだかめまいとはきけがします。
- Vietnamese (AI): Tôi thấy hơi chóng mặt và buồn nôn.
- [Tatoeba #198954](https://tatoeba.org/en/sentences/show/198954); annotation OpenJLPT, awaiting review.

### 人 · On · ジン

- Word: 人 (じん); JMdict 1366410; vocabulary N1.
- Japanese: インカ人は信心深い民族だった。
- Kana: インカじんはしんじんぶかいみんぞくだった。
- Vietnamese (AI): Người Inca là một dân tộc sùng đạo.
- [Tatoeba #228416](https://tatoeba.org/en/sentences/show/228416); annotation OpenJLPT, awaiting review.

### 友 · Kun · とも

- Word: 友 (とも); JMdict 1539980; vocabulary N3.
- Japanese: まさかの時の友こそ真の友。
- Kana: まさかのときのともこそしんのとも。
- Vietnamese (AI): Hoạn nạn mới biết bạn hiền.
- [Tatoeba #195675](https://tatoeba.org/en/sentences/show/195675); annotation OpenJLPT, awaiting review.

### 語 · On · ゴ

- Word: 語 (ご); JMdict 1270910; vocabulary N3.
- Japanese: メキシコではなに語を話すのですか。
- Kana: メキシコではなにごをはなすのですか。
- Vietnamese (AI): Ở Mexico người ta nói ngôn ngữ gì?
- [Tatoeba #194658](https://tatoeba.org/en/sentences/show/194658); annotation OpenJLPT, awaiting review.

### 学 · Kun · まな.ぶ

- Word: 学ぶ (まなぶ); JMdict 1206530; vocabulary N3.
- Japanese: いくつになっても学ぶことはある。
- Kana: いくつになってもまなぶことはある。
- Vietnamese (AI): Dù bao nhiêu tuổi, vẫn có điều để học.
- [Tatoeba #229183](https://tatoeba.org/en/sentences/show/229183); annotation OpenJLPT, awaiting review.

### 学 · On · ガク

- Word: 学 (がく); JMdict 1955900; vocabulary N3.
- Japanese: 彼は非常に学がある。
- Kana: かれはひじょうにがくがある。
- Vietnamese (AI): Anh ấy rất uyên bác.
- [Tatoeba #100723](https://tatoeba.org/en/sentences/show/100723); annotation OpenJLPT, awaiting review.

### 生 · Kun · なま

- Word: 生 (なま); JMdict 1378450; vocabulary N3.
- Japanese: キャベツは生でも食べられる。
- Kana: キャベツはなまでもたべられる。
- Vietnamese (AI): Bắp cải cũng có thể ăn sống.
- [Tatoeba #225838](https://tatoeba.org/en/sentences/show/225838); annotation OpenJLPT, awaiting review.

### 生 · On · ショウ

- Word: 生じる (しょうじる); JMdict 1378650; vocabulary N3.
- Japanese: 事故は不注意から生じる。
- Kana: じこはふちゅういからしょうじる。
- Vietnamese (AI): Tai nạn xảy ra do bất cẩn.
- [Tatoeba #150815](https://tatoeba.org/en/sentences/show/150815); annotation OpenJLPT, awaiting review.

### 名 · Kun · な

- Word: 名 (な); JMdict 1531330; vocabulary N3.
- Japanese: 彼女は歌手として名を挙げた。
- Kana: かのじょはかしゅとしてなをあげた。
- Vietnamese (AI): Cô ấy đã tạo dựng tên tuổi với vai trò ca sĩ.
- [Tatoeba #90819](https://tatoeba.org/en/sentences/show/90819); annotation OpenJLPT, awaiting review.

### 食 · Kun · く.う

- Word: 食う (くう); JMdict 1592100; vocabulary N3.
- Japanese: この事業は金を食う。
- Kana: このじぎょうはかねをくう。
- Vietnamese (AI): Dự án này ngốn nhiều tiền.
- [Tatoeba #221667](https://tatoeba.org/en/sentences/show/221667); annotation OpenJLPT, awaiting review.

### 行 · On · ギョウ

- Word: 行 (ぎょう); JMdict 1281690; vocabulary N1.
- Japanese: 彼は１０行に１０個の間違いをした。
- Kana: かれは１０ぎょうに１０このまちがいをした。
- Vietnamese (AI): Anh ấy mắc mười lỗi trong mười dòng.
- [Tatoeba #115318](https://tatoeba.org/en/sentences/show/115318); annotation OpenJLPT, awaiting review.

### 入 · Kun · い.れる

- Word: 取り入れる (とりいれる); JMdict 1326880; vocabulary N2.
- Japanese: 日本人は新しい思想を非常に良く取り入れる。
- Kana: にほんじんはあたらしいしそうをひじょうによくとりいれる。
- Vietnamese (AI): Người Nhật rất cởi mở với những tư tưởng mới.
- [Tatoeba #122243](https://tatoeba.org/en/sentences/show/122243); annotation OpenJLPT, awaiting review.

### 高 · Kun · たか.める

- Word: 高める (たかめる); JMdict 1283240; vocabulary N2.
- Japanese: 社長は従業員に生産性を高めるように命じた。
- Kana: しゃちょうはじゅうぎょういんにせいさんせいをたかめるようにめいじた。
- Vietnamese (AI): Giám đốc đã yêu cầu nhân viên nâng cao năng suất.
- [Tatoeba #149171](https://tatoeba.org/en/sentences/show/149171); annotation OpenJLPT, awaiting review.

### 新 · Kun · あら.た

- Word: 新た (あらた); JMdict 1361510; vocabulary N3.
- Japanese: 彼女は記憶を新たにするためにその写真を見た。
- Kana: かのじょはきおくをあらたにするためにそのしゃしんをみた。
- Vietnamese (AI): Cô ấy xem bức ảnh đó để gợi lại ký ức.
- [Tatoeba #90566](https://tatoeba.org/en/sentences/show/90566); annotation OpenJLPT, awaiting review.

### 新 · On · シン

- Word: 新 (しん); JMdict 1361480; vocabulary N1.
- Japanese: 彼らは新領主を尊敬できなかった。
- Kana: かれらはしんりょうしゅをそんけいできなかった。
- Vietnamese (AI): Họ không thể kính trọng lãnh chúa mới của mình.
- [Tatoeba #96790](https://tatoeba.org/en/sentences/show/96790); annotation OpenJLPT, awaiting review.

### 休 · Kun · やす.める

- Word: 休める (やすめる); JMdict 1227570; vocabulary N1.
- Japanese: この仕事がすんだらたっぷり休める。
- Kana: このしごとがすんだらたっぷりやすめる。
- Vietnamese (AI): Xong công việc này, tôi có thể nghỉ ngơi thật thoải mái.
- [Tatoeba #221845](https://tatoeba.org/en/sentences/show/221845); annotation OpenJLPT, awaiting review.

### 会 · On · カイ

- Word: 会 (かい); JMdict 1198170; vocabulary N3.
- Japanese: この会の名称はＥ．Ｓ．Ｓ．とする。
- Kana: このかいのめいしょうはＥ．Ｓ．Ｓ．とする。
- Vietnamese (AI): Hội này sẽ mang tên E.S.S.
- [Tatoeba #222689](https://tatoeba.org/en/sentences/show/222689); annotation OpenJLPT, awaiting review.

## Remaining non-bound reading gaps

- 一: On イツ
- 二: On ジ · Kun ふたたび
- 三: On ゾウ · Kun み · Kun み.つ
- 四: On シ · Kun よ · Kun よ.つ · Kun よん
- 六: On リク · Kun む · Kun む.つ · Kun むっ.つ · Kun むい
- 七: On シチ · Kun なな · Kun なな.つ · Kun なの
- 八: On ハツ · Kun や · Kun や.つ · Kun よう
- 九: On ク · Kun ここの · Kun ここの.つ
- 十: On ジッ · On ジュッ · Kun とお · Kun と · Kun そ
- 百: On ビャク · Kun もも
- 千: Kun ち
- 万: On バン · Kun よろず
- 円: Kun まる.い · Kun まる · Kun まど · Kun まど.か · Kun まろ.やか
- 年: On ネン
- 日: On ニチ · On ジツ
- 月: On ゲツ · On ガツ · Kun つき
- 火: On カ
- 水: On スイ
- 木: On ボク · On モク
- 金: On キン · On コン · On ゴン
- 土: On ド · On ト
- 曜: On ヨウ
- 時: On ジ
- 分: On フン · On ブ · Kun わ.け · Kun わ.かれる · Kun わ.かる · Kun わ.かつ
- 今: On コン · On キン
- 毎: On マイ · Kun ごと
- 後: On ゴ · On コウ · Kun うしろ · Kun おく.れる
- 午: On ゴ · Kun うま
- 何: On カ
- 来: On タイ · Kun く.る · Kun きた.る · Kun きた.す · Kun き.たす · Kun き.たる · Kun き · Kun こ
- 先: Kun ま.ず
- 上: On ジョウ · On ショウ · On シャン · Kun かみ · Kun のぼ.る · Kun のぼ.せる · Kun のぼ.す · Kun たてまつ.る
- 下: On カ · On ゲ · Kun しも · Kun もと · Kun さ.げる · Kun さ.がる · Kun くだ.る · Kun くだ.り · Kun くだ.さる · Kun お.ろす · Kun お.りる
- 中: On チュウ · Kun うち · Kun あた.る
- 山: On サン · On セン
- 川: On セン
- 田: On デン
- 天: On テン · Kun あまつ · Kun あめ
- 気: Kun いき
- 雨: On ウ
- 花: On カ · On ケ
- 電: On デン
- 車: On シャ
- 白: On ハク · On ビャク
- 人: On ニン
- 男: On ダン · On ナン · Kun お
- 女: On ジョ · On ニョ · On ニョウ · Kun め
- 子: On シ · On ス · On ツ · Kun ね
- 友: On ユウ
- 父: On フ · Kun ちち
- 母: On ボ · Kun はは · Kun も
- 外: On ガイ · On ゲ · Kun ほか · Kun はず.す · Kun はず.れる
- 国: On コク
- 語: Kun かた.る · Kun かた.らう
- 本: Kun もと
- 校: On コウ · On キョウ
- 生: On セイ · Kun い.かす · Kun い.ける · Kun うま.れる · Kun うまれ · Kun う.む · Kun お.う · Kun は.える · Kun は.やす · Kun き · Kun な.る · Kun な.す · Kun む.す
- 名: On メイ · On ミョウ
- 見: On ケン · Kun み.る · Kun み.せる
- 聞: On ブン · On モン · Kun き.く · Kun き.こえる
- 読: On ドク · On トク · On トウ
- 書: On ショ · Kun か.く
- 話: On ワ · Kun はな.す
- 食: On ショク · On ジキ · Kun く.らう · Kun た.べる · Kun は.む
- 飲: On イン · On オン · Kun の.む
- 行: On コウ · On アン · Kun い.く · Kun ゆ.く · Kun おこ.なう
- 出: On シュツ · On スイ · Kun で.る · Kun い.でる · Kun い.だす
- 入: On ニュウ · On ジュ · Kun い.る
- 東: On トウ
- 西: On セイ · On サイ · On ス
- 南: On ナン · On ナ
- 北: On ホク
- 右: On ウ · On ユウ
- 左: On サ · On シャ
- 口: On コウ · On ク
- 目: On モク · On ボク
- 耳: On ジ
- 手: On シュ · On ズ
- 足: On ソク · Kun た.りる · Kun た.る
- 高: On コウ · Kun たか.まる
- 長: On チョウ · Kun なが.い · Kun おさ
- 安: On アン · Kun やす.まる · Kun やす.らか
- 古: On コ
- 少: On ショウ
- 多: On タ · Kun まさ.に · Kun まさ.る
- 休: On キュウ · Kun やす.む · Kun やす.まる
- 店: On テン · Kun たな
- 間: On カン · On ケン · Kun あい
- 会: On エ · Kun あ.う · Kun あ.わせる · Kun あつ.まる

## Screenshot paths

### 375px · light · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 375px · dark · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 375px · light · L

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 375px · dark · L

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 768px · light · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 768px · dark · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 1440px · light · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

### 1440px · dark · M

- catalog-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- study-example (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-feedback (captured in the recorded Playwright run; temporary artifact no longer retained)
- game-review (captured in the recorded Playwright run; temporary artifact no longer retained)

## 2026-11-14 — User-provided N5 PDF example display

Reviewed the 10-PDF inventory (21 pages) and the source table format: 音 / 訓, reading-specific vocabulary, Vietnamese meaning, and Japanese sentence examples. This implementation transcribes only two missing readings from Bai6.pdf: 時 / On / ジ → 何時 (なんじ), and 間 / On / カン → 時間 (じかん). The Kanji catalog snapshot and its original examples are unchanged; additions are in `FE/src/features/japanese/data/course-reading-examples.json` with `verified: false` and file/page provenance. No sentence translation was added because the PDF does not provide one.

The catalog dialog now shows available PDF suggestions in a muted panel with an explicit “Chưa kiểm chứng” label, term audio, sentence audio, Vietnamese meaning where present, and source page. When no source suggestion exists, the empty message explains that the reading should be checked in a compound containing the Kanji. This source material is currently catalog-dialog-only; the remaining Bai PDFs have not been transcribed, no full missing-reading report was generated, and the PDF license was not identified, so this is not a complete catalog import or distribution-rights review.

Verification on 2026-11-14: baseline 15 focused units passed; after change 16 focused units and 203 full FE units passed, lint/typecheck/build passed, and the targeted Playwright flow passed with 375px no-overflow plus word/sentence audio checks. Screenshot: 時 / On ジ suggestion, 375px dark (captured in the recorded Playwright run; temporary artifact no longer retained). The screenshot was visually inspected. Full light/dark and viewport coverage for this new PDF state, listening review on a real Japanese voice, transcription of the remaining PDFs, and user review are still pending.

