# JPN-001 catalog implementation — 2026-11-14

The user requested completion of JPN-001 before JPN-002. This authorizes expansion from the ten-character sample to the exact 97-character, 20-group study set supplied by the user. Human language review and listening sign-off remain separate required evidence. JPN-001 stays in_progress until those requirements are met and the user confirms completion.

## Delivered behavior

The catalog loads all 97 characters in the requested order. Search, the shared AppSelect group filter, ten-card pagination and filtered bulk selection preserve selections while changing pages and filters. All/filtered counts distinguish total loaded content from selected content. The last group contains 間 and 会.

On/Kun controls use explicit Japanese voices and normalized kana, including okurigana. Context-bound readings are marked and excluded from isolated playback. Example word playback uses the source dictionary reading; sentence playback uses the kana from the source furigana. The example modal handles keyboard focus, background scrolling, dismissal and playback cleanup. Missing readings, missing examples and unavailable/failed voices have explicit states.

Source characters come from the pinned OpenJLPT release, which derives character fields from KANJIDIC2. The product membership is the user's list. Its source classifications are 80 N5, 16 N4 and one N3; these source labels do not replace the user's selected study membership. Display describes a curated N5 study set without claiming official JLPT coverage.

## Content checks and limits

- 97 unique characters across 20 groups, all with source readings/meanings and a Vietnamese meaning.
- 429 source readings, including 59 context-bound forms. There are 370 independent reading playback targets.
- Zero empty On groups; four empty Kun groups are 曜, 週, 電 and 校.
- 76 examples aligned to a specific reading, representing 70 dictionary entries and 68 unique source sentences.
- Example source files are N5 vocabulary (64 reading examples) and N4 vocabulary (12).
- 353 readings have no linked example, including all 59 context-bound forms. Thirty-five characters have no aligned example in the selected source vocabulary snapshots.
- All 97 Vietnamese meanings and 68 unique Vietnamese sentence translations are flagged ai-generated. Zero content records are human-reviewed. Japanese source fields are source, not reviewed.

Alignment requires an explicit annotation for the exact character inside a matching vocabulary span, the exact stem/okurigana, agreement with the dictionary word reading, and complete sentence kana. The importer rejects guessing readings from indivisible compounds. For example, 二人 / ふたり cannot establish an isolated ニ reading. Missing examples are reported instead of invented.

## Commands and evidence

- `node FE/scripts/import-japanese-catalog.mjs --inspect` inspected all candidates from the pinned source.
- `node FE/scripts/import-japanese-catalog.mjs` imported 97 records with 76 aligned examples after validating required translations. Node emitted a module-type detection warning for the TypeScript helper; import succeeded.
- `npm.cmd test -- --run tests/unit/japanese-catalog.test.ts tests/unit/japanese-source-alignment.test.ts tests/unit/japanese-speech.test.tsx` passed nine focused tests.
- `npm.cmd test -- --maxWorkers=2` passed all 183 tests in 39 files.
- `npm.cmd run lint`, `npm.cmd run typecheck` and `npm.cmd run build` passed for the final frontend.
- `npx.cmd playwright test tests/e2e/japanese.spec.ts tests/e2e/course-selection.spec.ts --project=desktop --reporter=line` passed 29 cases after updating the keyboard expectation for the new group filter and making an example sentence locator exact. An earlier run failed 19 cases on those outdated test expectations.
- Final screenshots and the last font/control updates were verified with `npx.cmd --no-install playwright test tests/e2e/japanese.spec.ts --project=desktop --reporter=line`, 21 passed. The eight course-navigation journeys also passed in the preceding 29-case run.
- A real Chromium voice probe selected local Microsoft Ayumi, ja-JP. The four texts いち, ひとつ, くに and これはとうきょういちのインドレストランです。 each emitted both start and end events. This establishes actual engine operation, without establishing human-rated pronunciation quality.

One screenshot command was accidentally invoked from the repository root. Its npx invocation downloaded Playwright 1.65.1 to the temporary npm cache and failed because that directory has no desktop project. Successful verification used the FE-installed Playwright 1.64.1. Automatic approval review rejected cleanup of that temporary cache with the reason “blocked by policy”; the cache remains. No project dependency version change was made.

## Responsive and accessibility evidence

Captured catalog and open-example screenshots at 375/768/1440px, light/dark and S/M/L, 36 images. Browser assertions check actual audio-button bounds against each card, minimum 44px targets, no page overflow, modal centering/focus restoration, scoped axe rules, selection state, missing Japanese voice, exact audio targets and keyboard tab order. Reduced motion was enabled in the browser configuration.

Mobile L uses one column so enlarged kana and audio controls remain readable; mobile S/M uses two columns. Audio text and sentence ruby scale with text-size preferences. Pagination bounds rendered cards to ten rather than rendering 97 expanded cards at once.

Human listening quality, physical-phone behavior, real screen readers and non-Chromium browsers remain unverified. JPN-002/003 implementation is pending. The tables below list every record and source-linked example requiring content review.

## Data refresh and attribution

Retain [NOTICE](../../FE/src/features/japanese/data/NOTICE.md) and [LICENSE](../../FE/src/features/japanese/data/LICENSE). OpenJLPT-derived data is CC BY-SA 4.0; KANJIDIC2/JMdict credit EDRDG and sentence attribution links to Tatoeba IDs under CC BY 2.0 FR. Revisit the upstream release monthly, review source/license changes, update the pinned revision, rerun the importer and content tests, and review changed translations/examples before release. The application and ordinary tests do not fetch provider data.

Pinned revision 0d1d3410bec90bd4098a7c72de820543cb4f707c. Downloaded 2026-11-14T05:07:55.606Z. KANJIDIC2 database 2026-272 (created 2026-09-29); JMdict 2026-09-29.

## Changed files in the catalog scope

- [FE/scripts/import-japanese-catalog.mjs](../../FE/scripts/import-japanese-catalog.mjs)
- [FE/src/features/japanese/source-alignment.ts](../../FE/src/features/japanese/source-alignment.ts)
- [FE/src/features/japanese/data/catalog-source.json](../../FE/src/features/japanese/data/catalog-source.json)
- [FE/src/features/japanese/data/catalog-translations.json](../../FE/src/features/japanese/data/catalog-translations.json)
- [FE/src/features/japanese/data/n5-study-groups.json](../../FE/src/features/japanese/data/n5-study-groups.json)
- [FE/src/features/japanese/catalog.ts](../../FE/src/features/japanese/catalog.ts)
- [FE/src/features/japanese/japanese-catalog.tsx](../../FE/src/features/japanese/japanese-catalog.tsx)
- [FE/src/features/japanese/japanese-catalog.module.css](../../FE/src/features/japanese/japanese-catalog.module.css)
- [FE/tests/unit/japanese-catalog.test.ts](../../FE/tests/unit/japanese-catalog.test.ts)
- [FE/tests/unit/japanese-source-alignment.test.ts](../../FE/tests/unit/japanese-source-alignment.test.ts)
- [FE/tests/e2e/japanese.spec.ts](../../FE/tests/e2e/japanese.spec.ts)

## Screenshot matrix

- 375px light S — [catalog](../../FE/test-results/japanese-Japanese-sample-375-light-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-light-S-desktop/examples.png)
- 375px light M — [catalog](../../FE/test-results/japanese-Japanese-sample-375-light-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-light-M-desktop/examples.png)
- 375px light L — [catalog](../../FE/test-results/japanese-Japanese-sample-375-light-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-light-L-desktop/examples.png)
- 375px dark S — [catalog](../../FE/test-results/japanese-Japanese-sample-375-dark-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-dark-S-desktop/examples.png)
- 375px dark M — [catalog](../../FE/test-results/japanese-Japanese-sample-375-dark-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-dark-M-desktop/examples.png)
- 375px dark L — [catalog](../../FE/test-results/japanese-Japanese-sample-375-dark-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-375-dark-L-desktop/examples.png)
- 768px light S — [catalog](../../FE/test-results/japanese-Japanese-sample-768-light-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-light-S-desktop/examples.png)
- 768px light M — [catalog](../../FE/test-results/japanese-Japanese-sample-768-light-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-light-M-desktop/examples.png)
- 768px light L — [catalog](../../FE/test-results/japanese-Japanese-sample-768-light-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-light-L-desktop/examples.png)
- 768px dark S — [catalog](../../FE/test-results/japanese-Japanese-sample-768-dark-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-dark-S-desktop/examples.png)
- 768px dark M — [catalog](../../FE/test-results/japanese-Japanese-sample-768-dark-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-dark-M-desktop/examples.png)
- 768px dark L — [catalog](../../FE/test-results/japanese-Japanese-sample-768-dark-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-768-dark-L-desktop/examples.png)
- 1440px light S — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-light-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-light-S-desktop/examples.png)
- 1440px light M — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-light-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-light-M-desktop/examples.png)
- 1440px light L — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-light-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-light-L-desktop/examples.png)
- 1440px dark S — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-dark-S-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-dark-S-desktop/examples.png)
- 1440px dark M — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-dark-M-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-dark-M-desktop/examples.png)
- 1440px dark L — [catalog](../../FE/test-results/japanese-Japanese-sample-1440-dark-L-desktop/catalog.png), [examples](../../FE/test-results/japanese-Japanese-sample-1440-dark-L-desktop/examples.png)

## Source hashes

| Source file | SHA-256 |
| --- | --- |
| data/json/kanji/n5.json | c81458831e5e2e807ce0bb81a5af971d493ac8a9243701005eb57fe353990fce |
| data/json/kanji/n4.json | a034d51bea0ee6c9ee1cc48b1cc83d9602641b9f5d38d99a55f5136f447a58d8 |
| data/json/kanji/n3.json | c81669777f0ea37f848105babf8177ab36e968900307e5118b57e4156ed05fef |
| data/json/kanji/n2.json | 2e3bd6f9a26d8794aad2dd770b094836bc6c478950202d631e5fb9233e26cc85 |
| data/json/kanji/n1.json | 1814dd4fd4b363854fb861f091c2ca408bac01c96dddb6e9b3a5e2566069a79e |
| data/json/vocab/n5.json | cbb221c9a3a92108fcd02fb088d9afacc70bc8c96570d5730425de0a49dad5f3 |
| data/json/vocab/n4.json | b38512a6dc1e06a3615f377b3e58184c4a85b6f769c2e3f58f2a4ef0e1810927 |
| data/json/meta.json | 9d4cc0f17ed9ad6c3a1a10fdae19472f898f7b2a690c9962049657e49e2b64d2 |
| NOTICE.md | a2e6f45517bb1a1c047628991832244916888a4ced3aa26adeafb89705588557 |
| LICENSE | 28a9529c7d0bb4dc51f4bf5c116a3d16ef247a052f7591466768ddf563fd1cf5 |

## All 97 records requiring review

| Group | Kanji | English source meanings | Vietnamese (AI) | On source readings | Kun source readings | Examples |
| --- | --- | --- | --- | --- | --- | --- |
| 1 · Số 1-5 | 一 | one; one radical (no.1) | một | イチ · イツ | ひと- · ひと.つ | 2 |
| 1 · Số 1-5 | 二 | two; two radical (no. 7) | hai | ニ · ジ | ふた · ふた.つ · ふたたび | 2 |
| 1 · Số 1-5 | 三 | three | ba | サン · ゾウ | み · み.つ · みっ.つ | 1 |
| 1 · Số 1-5 | 四 | four | bốn | シ | よ · よ.つ · よっ.つ · よん | 1 |
| 1 · Số 1-5 | 五 | five | năm | ゴ | いつ · いつ.つ | 2 |
| 2 · Số 6-10 | 六 | six | sáu | ロク · リク | む · む.つ · むっ.つ · むい | 0 |
| 2 · Số 6-10 | 七 | seven | bảy | シチ | なな · なな.つ · なの | 0 |
| 2 · Số 6-10 | 八 | eight; eight radical (no. 12) | tám | ハチ · ハツ | や · や.つ · やっ.つ · よう | 1 |
| 2 · Số 6-10 | 九 | nine | chín | キュウ · ク | ここの · ここの.つ | 0 |
| 2 · Số 6-10 | 十 | ten | mười | ジュウ · ジッ · ジュッ | とお · と · そ | 0 |
| 3 · Số lớn, tiền, năm | 百 | hundred | trăm | ヒャク · ビャク | もも | 0 |
| 3 · Số lớn, tiền, năm | 千 | thousand | nghìn | セン | ち | 0 |
| 3 · Số lớn, tiền, năm | 万 | ten thousand; 10,000 | vạn; mười nghìn | マン · バン | よろず | 0 |
| 3 · Số lớn, tiền, năm | 円 | circle; yen; round | yên; hình tròn | エン | まる.い · まる · まど · まど.か · まろ.やか | 0 |
| 3 · Số lớn, tiền, năm | 年 | year; counter for years | năm | ネン | とし | 1 |
| 4 · Ngày, ngũ hành | 日 | day; sun; Japan; counter for days | ngày; mặt trời | ニチ · ジツ | ひ · -び · -か | 1 |
| 4 · Ngày, ngũ hành | 月 | month; moon | tháng; mặt trăng | ゲツ · ガツ | つき | 0 |
| 4 · Ngày, ngũ hành | 火 | fire | lửa | カ | ひ · -び · ほ- | 1 |
| 4 · Ngày, ngũ hành | 水 | water | nước | スイ | みず · みず- | 1 |
| 4 · Ngày, ngũ hành | 木 | tree; wood | cây; gỗ | ボク · モク | き · こ- | 1 |
| 5 · Thứ, giờ, phút | 金 | gold | vàng | キン · コン · ゴン | かね · かな- · -がね | 1 |
| 5 · Thứ, giờ, phút | 土 | soil; earth; ground; Turkey | đất | ド · ト | つち | 0 |
| 5 · Thứ, giờ, phút | 曜 | weekday | ngày trong tuần | ヨウ | None | 0 |
| 5 · Thứ, giờ, phút | 時 | time; hour | thời gian; giờ | ジ | とき · -どき | 0 |
| 5 · Thứ, giờ, phút | 分 | part; minute of time; segment; share; degree; one's lot; duty; understand; know; rate; 1%; chances; shaku/100 | phần; phút; hiểu | ブン · フン · ブ | わ.ける · わ.け · わ.かれる · わ.かる · わ.かつ | 0 |
| 6 · Thời gian | 半 | half; middle; odd number; semi-; part- | một nửa | ハン | なか.ば | 1 |
| 6 · Thời gian | 今 | now | bây giờ | コン · キン | いま | 1 |
| 6 · Thời gian | 毎 | every | mỗi | マイ | ごと · -ごと.に | 0 |
| 6 · Thời gian | 前 | in front; before | phía trước; trước | ゼン | まえ · -まえ | 0 |
| 6 · Thời gian | 後 | behind; back; later | phía sau; sau | ゴ · コウ | のち · うし.ろ · うしろ · あと · おく.れる | 2 |
| 7 · Thời gian, hỏi | 午 | noon; sign of the horse; 11AM-1PM; seventh sign of Chinese zodiac | buổi trưa | ゴ | うま | 0 |
| 7 · Thời gian, hỏi | 週 | week | tuần | シュウ | None | 0 |
| 7 · Thời gian, hỏi | 何 | what | cái gì | カ | なに · なん · なに- · なん- | 1 |
| 7 · Thời gian, hỏi | 来 | come; due; next; cause; become | đến; sắp tới | ライ · タイ | く.る · きた.る · きた.す · き.たす · き.たる · き · こ | 0 |
| 7 · Thời gian, hỏi | 先 | before; ahead; previous; future; precedence | trước; phía trước | セン | さき · ま.ず | 1 |
| 8 · Vị trí, kích thước | 上 | above; up | trên; lên | ジョウ · ショウ · シャン | うえ · -うえ · うわ- · かみ · あ.げる · -あ.げる · あ.がる · -あ.がる · あ.がり · -あ.がり · のぼ.る · のぼ.り · のぼ.せる · のぼ.す · たてまつ.る | 2 |
| 8 · Vị trí, kích thước | 下 | below; down; descend; give; low; inferior | dưới; xuống | カ · ゲ | した · しも · もと · さ.げる · さ.がる · くだ.る · くだ.り · くだ.す · -くだ.す · くだ.さる · お.ろす · お.りる | 1 |
| 8 · Vị trí, kích thước | 中 | in; inside; middle; mean; center | trong; giữa | チュウ | なか · うち · あた.る | 1 |
| 8 · Vị trí, kích thước | 大 | large; big | lớn | ダイ · タイ | おお- · おお.きい · -おお.いに | 1 |
| 8 · Vị trí, kích thước | 小 | little; small | nhỏ | ショウ | ちい.さい · こ- · お- · さ- | 1 |
| 9 · Thiên nhiên | 山 | mountain | núi | サン · セン | やま | 1 |
| 9 · Thiên nhiên | 川 | stream; river; river or three-stroke river radical (no. 47) | sông; suối | セン | かわ | 1 |
| 9 · Thiên nhiên | 田 | rice field; rice paddy | ruộng lúa | デン | た | 0 |
| 9 · Thiên nhiên | 天 | heavens; sky; imperial | trời | テン | あまつ · あめ · あま- | 0 |
| 9 · Thiên nhiên | 気 | spirit; mind; air; atmosphere; mood | tinh thần; không khí; tâm trạng | キ · ケ | いき · き | 2 |
| 10 · Thời tiết, vật quen thuộc | 雨 | rain | mưa | ウ | あめ · あま- · -さめ | 1 |
| 10 · Thời tiết, vật quen thuộc | 花 | flower | hoa | カ · ケ | はな | 1 |
| 10 · Thời tiết, vật quen thuộc | 電 | electricity | điện | デン | None | 0 |
| 10 · Thời tiết, vật quen thuộc | 車 | car | xe | シャ | くるま | 1 |
| 10 · Thời tiết, vật quen thuộc | 白 | white | trắng | ハク · ビャク | しろ · しら- · しろ.い | 2 |
| 11 · Con người | 人 | person | người | ジン · ニン | ひと · -り · -と | 1 |
| 11 · Con người | 男 | male | nam | ダン · ナン | おとこ · お | 1 |
| 11 · Con người | 女 | woman; female | nữ; phụ nữ | ジョ · ニョ · ニョウ | おんな · め | 1 |
| 11 · Con người | 子 | child; sign of the rat; 11PM-1AM; first sign of Chinese zodiac | con; trẻ em | シ · ス · ツ | こ · -こ · ね | 1 |
| 11 · Con người | 友 | friend | bạn | ユウ | とも | 0 |
| 12 · Gia đình, nước, ngôn ngữ | 父 | father | cha | フ | ちち | 0 |
| 12 · Gia đình, nước, ngôn ngữ | 母 | mother | mẹ | ボ | はは · も | 0 |
| 12 · Gia đình, nước, ngôn ngữ | 外 | outside | bên ngoài | ガイ · ゲ | そと · ほか · はず.す · はず.れる · と- | 1 |
| 12 · Gia đình, nước, ngôn ngữ | 国 | country | quốc gia | コク | くに | 1 |
| 12 · Gia đình, nước, ngôn ngữ | 語 | word; speech; language | từ; ngôn ngữ | ゴ | かた.る · かた.らう | 0 |
| 13 · Học tập | 本 | book; present; main; origin; true; real; counter for long cylindrical things | sách; gốc | ホン | もと | 1 |
| 13 · Học tập | 学 | study; learning; science | học; việc học | ガク | まな.ぶ | 0 |
| 13 · Học tập | 校 | exam; school; printing; proof; correction | trường học; hiệu chỉnh | コウ · キョウ | None | 0 |
| 13 · Học tập | 生 | life; genuine; birth | sự sống; sinh ra | セイ · ショウ | い.きる · い.かす · い.ける · う.まれる · うま.れる · う.まれ · うまれ · う.む · お.う · は.える · は.やす · き · なま · なま- · な.る · な.す · む.す · -う | 3 |
| 13 · Học tập | 名 | name; noted; distinguished; reputation | tên; danh tiếng | メイ · ミョウ | な · -な | 0 |
| 14 · Hành động giao tiếp | 見 | see; hopes; chances; idea; opinion; look at; visible | nhìn; thấy | ケン | み.る · み.える · み.せる | 1 |
| 14 · Hành động giao tiếp | 聞 | hear; ask; listen | nghe; hỏi | ブン · モン | き.く · き.こえる | 0 |
| 14 · Hành động giao tiếp | 読 | read | đọc | ドク · トク · トウ | よ.む · -よ.み | 1 |
| 14 · Hành động giao tiếp | 書 | write | viết | ショ | か.く · -が.き · -がき | 0 |
| 14 · Hành động giao tiếp | 話 | tale; talk | câu chuyện; nói chuyện | ワ | はな.す · はなし | 1 |
| 15 · Hành động hằng ngày | 食 | eat; food | ăn; thức ăn | ショク · ジキ | く.う · く.らう · た.べる · は.む | 0 |
| 15 · Hành động hằng ngày | 飲 | drink; smoke; take | uống | イン · オン | の.む · -の.み | 0 |
| 15 · Hành động hằng ngày | 行 | going; journey; carry out; conduct; act; line; row; bank | đi; thực hiện; hàng | コウ · ギョウ · アン | い.く · ゆ.く · -ゆ.き · -ゆき · -い.き · -いき · おこな.う · おこ.なう | 1 |
| 15 · Hành động hằng ngày | 出 | exit; leave; go out; come out; put out; protrude | ra; xuất hiện | シュツ · スイ | で.る · -で · だ.す · -だ.す · い.でる · い.だす | 1 |
| 15 · Hành động hằng ngày | 入 | enter; insert | vào; đưa vào | ニュウ · ジュ | い.る · -い.る · -い.り · い.れる · -い.れ · はい.る | 1 |
| 16 · Phương hướng | 東 | east | đông | トウ | ひがし | 1 |
| 16 · Phương hướng | 西 | west; Spain | tây | セイ · サイ · ス | にし | 1 |
| 16 · Phương hướng | 南 | south | nam | ナン · ナ | みなみ | 1 |
| 16 · Phương hướng | 北 | north | bắc | ホク | きた | 1 |
| 16 · Phương hướng | 右 | right | phải | ウ · ユウ | みぎ | 1 |
| 17 · Cơ thể | 左 | left | trái | サ · シャ | ひだり | 1 |
| 17 · Cơ thể | 口 | mouth | miệng | コウ · ク | くち | 1 |
| 17 · Cơ thể | 目 | eye; class; look; insight; experience; care; favor | mắt | モク · ボク | め · -め · ま- | 1 |
| 17 · Cơ thể | 耳 | ear | tai | ジ | みみ | 1 |
| 17 · Cơ thể | 手 | hand | tay | シュ · ズ | て · て- · -て · た- | 1 |
| 18 · Cơ thể, tính từ | 足 | leg; foot; be sufficient; counter for pairs of footwear | chân; đủ | ソク | あし · た.りる · た.る · た.す | 2 |
| 18 · Cơ thể, tính từ | 高 | tall; high; expensive | cao; đắt | コウ | たか.い · たか · -だか · たか.まる · たか.める | 2 |
| 18 · Cơ thể, tính từ | 長 | long; leader; superior; senior | dài; người đứng đầu | チョウ | なが.い · おさ | 0 |
| 18 · Cơ thể, tính từ | 安 | relax; cheap; low; quiet; rested; contented; peaceful | rẻ; yên ổn | アン | やす.い · やす.まる · やす · やす.らか | 2 |
| 18 · Cơ thể, tính từ | 新 | new | mới | シン | あたら.しい · あら.た · あら- · にい- | 1 |
| 19 · Tính từ, nơi chốn | 古 | old | cũ | コ | ふる.い · ふる- · -ふる.す | 1 |
| 19 · Tính từ, nơi chốn | 少 | few; little | ít | ショウ | すく.ない · すこ.し | 2 |
| 19 · Tính từ, nơi chốn | 多 | many; frequent; much | nhiều | タ | おお.い · まさ.に · まさ.る | 1 |
| 19 · Tính từ, nơi chốn | 休 | rest; day off; retire; sleep | nghỉ | キュウ | やす.む · やす.まる · やす.める | 0 |
| 19 · Tính từ, nơi chốn | 店 | store; shop | cửa hàng | テン | みせ · たな | 1 |
| 20 · Cụm cuối | 間 | interval; space | khoảng; không gian | カン · ケン | あいだ · ま · あい | 2 |
| 20 · Cụm cuối | 会 | meeting; meet; party; association; interview; join | gặp; cuộc họp | カイ · エ | あ.う · あ.わせる · あつ.まる | 0 |

## All 76 reading-example associations requiring review

### 一 — On イチ

- Vocabulary 一 / いち; JMdict 1160790.
- Japanese source これは東京一のインドレストランです。
- Source-derived kana これはとうきょういちのインドレストランです。
- English source This is the best Indian restaurant anywhere in Tokyo.
- Vietnamese, ai-generated Đây là nhà hàng Ấn Độ tốt nhất Tokyo.
- [Tatoeba #218179](https://tatoeba.org/en/sentences/show/218179) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 一 — Kun ひと.つ

- Vocabulary 一つ / ひとつ; JMdict 1160820.
- Japanese source 車にはハンドルが一つある。
- Source-derived kana くるまにはハンドルがひとつある。
- English source A car has one steering wheel.
- Vietnamese, ai-generated Một chiếc xe có một vô lăng.
- [Tatoeba #149093](https://tatoeba.org/en/sentences/show/149093) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 二 — Kun ふた

- Vocabulary 二つ / ふたつ; JMdict 1461160.
- Japanese source 二つのうちでどちらが高いですか。
- Source-derived kana ふたつのうちでどちらがたかいですか。
- English source Which is the more expensive of the two?
- Vietnamese, ai-generated Trong hai cái này, cái nào đắt hơn?
- [Tatoeba #123179](https://tatoeba.org/en/sentences/show/123179) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 二 — Kun ふた.つ

- Vocabulary 二つ / ふたつ; JMdict 1461160.
- Japanese source 二つのうちでどちらが高いですか。
- Source-derived kana ふたつのうちでどちらがたかいですか。
- English source Which is the more expensive of the two?
- Vietnamese, ai-generated Trong hai cái này, cái nào đắt hơn?
- [Tatoeba #123179](https://tatoeba.org/en/sentences/show/123179) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 三 — Kun みっ.つ

- Vocabulary 三つ / みっつ; JMdict 1299740.
- Japanese source コーヒー三つおねがいします。
- Source-derived kana コーヒーみっつおねがいします。
- English source Three coffees, please.
- Vietnamese, ai-generated Cho tôi ba cốc cà phê.
- [Tatoeba #224844](https://tatoeba.org/en/sentences/show/224844) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 四 — Kun よっ.つ

- Vocabulary 四つ / よっつ; JMdict 1307040.
- Japanese source その紙を四つ折りにしなさい。
- Source-derived kana そのかみをよっつおりにしなさい。
- English source Fold the paper in four.
- Vietnamese, ai-generated Hãy gấp tờ giấy đó làm tư.
- [Tatoeba #210071](https://tatoeba.org/en/sentences/show/210071) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 五 — Kun いつ

- Vocabulary 五つ / いつつ; JMdict 1268070.
- Japanese source この箱にはリンゴが五つ入っている。
- Source-derived kana このはこにはリンゴがいつつはいっている。
- English source This box contains five apples.
- Vietnamese, ai-generated Trong chiếc hộp này có năm quả táo.
- [Tatoeba #220200](https://tatoeba.org/en/sentences/show/220200) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 五 — Kun いつ.つ

- Vocabulary 五つ / いつつ; JMdict 1268070.
- Japanese source この箱にはリンゴが五つ入っている。
- Source-derived kana このはこにはリンゴがいつつはいっている。
- English source This box contains five apples.
- Vietnamese, ai-generated Trong chiếc hộp này có năm quả táo.
- [Tatoeba #220200](https://tatoeba.org/en/sentences/show/220200) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 八 — Kun やっ.つ

- Vocabulary 八つ / やっつ; JMdict 1583095.
- Japanese source そこに八つの小石があった。
- Source-derived kana そこにやっつのこいしがあった。
- English source There were eight pebbles there.
- Vietnamese, ai-generated Ở đó có tám viên sỏi.
- [Tatoeba #519714](https://tatoeba.org/en/sentences/show/519714) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 年 — Kun とし

- Vocabulary 年 / とし; JMdict 1468060.
- Japanese source 今年もよい年でありますように。
- Source-derived kana ことしもよいとしでありますように。
- English source May the new year bring you happiness!
- Vietnamese, ai-generated Chúc năm nay cũng là một năm tốt đẹp.
- [Tatoeba #171289](https://tatoeba.org/en/sentences/show/171289) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 日 — Kun ひ

- Vocabulary 日 / ひ; JMdict 1463770.
- Japanese source 冬が近づくにつれて日が短くなる。
- Source-derived kana ふゆがちかづくにつれてひがみじかくなる。
- English source The days grow shorter as winter approaches.
- Vietnamese, ai-generated Ngày ngắn dần khi mùa đông đến gần.
- [Tatoeba #124386](https://tatoeba.org/en/sentences/show/124386) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 火 — Kun ひ

- Vocabulary 火 / ひ; JMdict 1193610.
- Japanese source いすをもっと火の近くに寄せなさい。
- Source-derived kana いすをもっとひのちかくによせなさい。
- English source Draw your chair closer to the fire.
- Vietnamese, ai-generated Hãy kéo ghế của bạn lại gần ngọn lửa hơn.
- [Tatoeba #229095](https://tatoeba.org/en/sentences/show/229095) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 水 — Kun みず

- Vocabulary 水 / みず; JMdict 1371260.
- Japanese source ひざに水がたまっているようです。
- Source-derived kana ひざにみずがたまっているようです。
- English source I'm afraid I have water in my knee joint.
- Vietnamese, ai-generated Có vẻ đầu gối của tôi bị tràn dịch.
- [Tatoeba #197613](https://tatoeba.org/en/sentences/show/197613) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 木 — Kun き

- Vocabulary 木 / き; JMdict 1534520.
- Japanese source その木には実がたわわになっていた。
- Source-derived kana そのきにはみがたわわになっていた。
- English source The tree was heavy with fruit.
- Vietnamese, ai-generated Cây đó trĩu quả.
- [Tatoeba #206562](https://tatoeba.org/en/sentences/show/206562) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 金 — Kun かね

- Vocabulary お金 / おかね; JMdict 1001820.
- Japanese source どうやってそのお金を手に入れたんですか。
- Source-derived kana どうやってそのおかねをてにいれたんですか。
- English source How did you come by the money?
- Vietnamese, ai-generated Bạn đã có được số tiền đó bằng cách nào?
- [Tatoeba #232498](https://tatoeba.org/en/sentences/show/232498) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 半 — On ハン

- Vocabulary 半 / はん; JMdict 1478750.
- Japanese source 半時間したら彼はここに来るでしょう。
- Source-derived kana はんじかんしたらかれはここにくるでしょう。
- English source He will be here in half an hour.
- Vietnamese, ai-generated Anh ấy có lẽ sẽ đến đây sau nửa giờ.
- [Tatoeba #121264](https://tatoeba.org/en/sentences/show/121264) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 今 — Kun いま

- Vocabulary 今 / いま; JMdict 1288850.
- Japanese source 今のアナウンスは何だったのですか。
- Source-derived kana いまのアナウンスはなにだったのですか。
- English source What did the announcement just say?
- Vietnamese, ai-generated Thông báo vừa rồi nói gì vậy?
- [Tatoeba #172752](https://tatoeba.org/en/sentences/show/172752) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 後 — Kun うし.ろ

- Vocabulary 後ろ / うしろ; JMdict 1269410.
- Japanese source 校長が先生の後ろから入ってきた。
- Source-derived kana こうちょうがせんせいのうしろからはいってきた。
- English source The principal came in after the teacher.
- Vietnamese, ai-generated Hiệu trưởng bước vào từ phía sau giáo viên.
- [Tatoeba #173570](https://tatoeba.org/en/sentences/show/173570) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 後 — Kun あと

- Vocabulary 後 / あと; JMdict 1269320.
- Japanese source 雨天の後には晴天が来る。
- Source-derived kana うてんのあとにはせいてんがくる。
- English source After rain comes fair weather.
- Vietnamese, ai-generated Sau trời mưa sẽ có trời quang.
- [Tatoeba #189518](https://tatoeba.org/en/sentences/show/189518) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 何 — Kun なん

- Vocabulary 何 / なん; JMdict 1577100.
- Japanese source 「ユリ」を英語で何といいますか。
- Source-derived kana 「ユリ」をえいごでなんといいますか。
- English source What do you call "yuri" in English?
- Vietnamese, ai-generated Trong tiếng Anh, hoa yuri được gọi là gì?
- [Tatoeba #236417](https://tatoeba.org/en/sentences/show/236417) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 先 — Kun さき

- Vocabulary 先 / さき; JMdict 1387210.
- Japanese source もうちょっと先までいってください。
- Source-derived kana もうちょっとさきまでいってください。
- English source It's just a little further.
- Vietnamese, ai-generated Xin hãy đi xa hơn một chút nữa.
- [Tatoeba #194388](https://tatoeba.org/en/sentences/show/194388) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 上 — Kun うえ

- Vocabulary 上 / うえ; JMdict 1352130.
- Japanese source テーブルの上にリンゴがあります。
- Source-derived kana テーブルのうえにリンゴがあります。
- English source There is an apple on the table.
- Vietnamese, ai-generated Có một quả táo trên bàn.
- [Tatoeba #202398](https://tatoeba.org/en/sentences/show/202398) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 上 — Kun あ.がる

- Vocabulary 上がる / あがる; JMdict 1352290.
- Japanese source やがて雨は上がると思う。
- Source-derived kana やがてあめはあがるとおもう。
- English source I hope it will clear up soon.
- Vietnamese, ai-generated Tôi nghĩ mưa sẽ sớm tạnh.
- [Tatoeba #193129](https://tatoeba.org/en/sentences/show/193129) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 下 — Kun した

- Vocabulary 下 / した; JMdict 1184140.
- Japanese source クッキーはテーブルの下にいる。
- Source-derived kana クッキーはテーブルのしたにいる。
- English source Cookie is under the table.
- Vietnamese, ai-generated Cookie đang ở dưới bàn.
- [Tatoeba #225669](https://tatoeba.org/en/sentences/show/225669) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 中 — Kun なか

- Vocabulary 中 / なか; JMdict 1423310.
- Japanese source テントの中ではなくて外で食べよう。
- Source-derived kana テントのなかではなくてそとでたべよう。
- English source Let's eat outside instead of in our tents.
- Vietnamese, ai-generated Hãy ăn bên ngoài thay vì trong lều.
- [Tatoeba #201917](https://tatoeba.org/en/sentences/show/201917) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 大 — Kun おお.きい

- Vocabulary 大きい / おおきい; JMdict 1588880.
- Japanese source もっと大きいサイズはありますか。
- Source-derived kana もっとおおきいサイズはありますか。
- English source Do you have a larger size?
- Vietnamese, ai-generated Bạn có cỡ lớn hơn không?
- [Tatoeba #193236](https://tatoeba.org/en/sentences/show/193236) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 小 — Kun ちい.さい

- Vocabulary 小さい / ちいさい; JMdict 1347750.
- Japanese source もっと小さいサイズがありますか。
- Source-derived kana もっとちいさいサイズがありますか。
- English source Do you have a smaller size?
- Vietnamese, ai-generated Bạn có cỡ nhỏ hơn không?
- [Tatoeba #193270](https://tatoeba.org/en/sentences/show/193270) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 山 — Kun やま

- Vocabulary 山 / やま; JMdict 1302680.
- Japanese source その山はどれくらいの高さですか。
- Source-derived kana そのやまはどれくらいのたかさですか。
- English source How high is the mountain?
- Vietnamese, ai-generated Ngọn núi đó cao bao nhiêu?
- [Tatoeba #210451](https://tatoeba.org/en/sentences/show/210451) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 川 — Kun かわ

- Vocabulary 川 / かわ; JMdict 1390020.
- Japanese source その川はあまりきれいではなかった。
- Source-derived kana そのかわはあまりきれいではなかった。
- English source The river was not so clean.
- Vietnamese, ai-generated Con sông đó không sạch lắm.
- [Tatoeba #208510](https://tatoeba.org/en/sentences/show/208510) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 気 — On キ

- Vocabulary 気 / き; JMdict 1221520.
- Japanese source 彼は親切というよりむしろ気がやさしい。
- Source-derived kana かれはしんせつというよりむしろきがやさしい。
- English source He is more gentle than kind.
- Vietnamese, ai-generated Anh ấy có tính tình hiền hòa hơn là tốt bụng.
- [Tatoeba #103674](https://tatoeba.org/en/sentences/show/103674) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 気 — Kun き

- Vocabulary 気 / き; JMdict 1221520.
- Japanese source 彼は親切というよりむしろ気がやさしい。
- Source-derived kana かれはしんせつというよりむしろきがやさしい。
- English source He is more gentle than kind.
- Vietnamese, ai-generated Anh ấy có tính tình hiền hòa hơn là tốt bụng.
- [Tatoeba #103674](https://tatoeba.org/en/sentences/show/103674) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 雨 — Kun あめ

- Vocabulary 雨 / あめ; JMdict 1171900.
- Japanese source 木のおかげで雨にぬれずにすんだ。
- Source-derived kana きのおかげであめにぬれずにすんだ。
- English source The trees kept me out of the rain.
- Vietnamese, ai-generated Nhờ những cái cây mà tôi tránh được mưa.
- [Tatoeba #80133](https://tatoeba.org/en/sentences/show/80133) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 花 — Kun はな

- Vocabulary 花 / はな; JMdict 1194500.
- Japanese source テーブルの上に花が一本あります。
- Source-derived kana テーブルのうえにはながいっぽんあります。
- English source There is a flower on the table.
- Vietnamese, ai-generated Có một bông hoa trên bàn.
- [Tatoeba #202395](https://tatoeba.org/en/sentences/show/202395) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 車 — Kun くるま

- Vocabulary 車 / くるま; JMdict 1323080.
- Japanese source 車のわきの男の子をごらんなさい。
- Source-derived kana くるまのわきのおとこのこをごらんなさい。
- English source Look at the boy beside the car.
- Vietnamese, ai-generated Hãy nhìn cậu bé bên cạnh chiếc xe.
- [Tatoeba #149061](https://tatoeba.org/en/sentences/show/149061) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 白 — Kun しろ

- Vocabulary 白 / しろ; JMdict 1474900.
- Japanese source 黒に黒をたしても白にはならぬ。
- Source-derived kana くろにくろをたしてもしろにはならぬ。
- English source Two blacks do not make a white.
- Vietnamese, ai-generated Thêm đen vào đen cũng không thành trắng.
- [Tatoeba #172985](https://tatoeba.org/en/sentences/show/172985) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 白 — Kun しろ.い

- Vocabulary 白い / しろい; JMdict 1474910.
- Japanese source 白いベルトがついてるのがいいな。
- Source-derived kana しろいベルトがついてるのがいいな。
- English source I like the one with a white belt.
- Vietnamese, ai-generated Tôi thích cái có thắt lưng màu trắng.
- [Tatoeba #121433](https://tatoeba.org/en/sentences/show/121433) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 人 — Kun ひと

- Vocabulary 人 / ひと; JMdict 1580640.
- Japanese source どんな人でもいないよりはましだ。
- Source-derived kana どんなひとでもいないよりはましだ。
- English source Anybody would be better than nobody.
- Vietnamese, ai-generated Có bất kỳ ai vẫn tốt hơn là không có ai.
- [Tatoeba #199395](https://tatoeba.org/en/sentences/show/199395) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 男 — Kun おとこ

- Vocabulary 男 / おとこ; JMdict 1419990.
- Japanese source その男とつきあってはいけないよ。
- Source-derived kana そのおとことつきあってはいけないよ。
- English source You must have nothing to do with the man.
- Vietnamese, ai-generated Bạn không được giao du với người đàn ông đó.
- [Tatoeba #208173](https://tatoeba.org/en/sentences/show/208173) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 女 — Kun おんな

- Vocabulary 女 / おんな; JMdict 1344930.
- Japanese source 人は男か女のどちらかである。
- Source-derived kana ひとはおとこかおんなのどちらかである。
- English source A person is either male or female.
- Vietnamese, ai-generated Một người thuộc một trong hai giới, nam hoặc nữ.
- [Tatoeba #144456](https://tatoeba.org/en/sentences/show/144456) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 子 — Kun こ

- Vocabulary 男の子 / おとこのこ; JMdict 1420010.
- Japanese source あのハンサムな男の子を見て。
- Source-derived kana あのハンサムなおとこのこをみて。
- English source Look at that good-looking boy.
- Vietnamese, ai-generated Hãy nhìn cậu bé đẹp trai kia.
- [Tatoeba #231277](https://tatoeba.org/en/sentences/show/231277) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 外 — Kun そと

- Vocabulary 外 / そと; JMdict 1203250.
- Japanese source 外に出してやってくれませんか。
- Source-derived kana そとにだしてやってくれませんか。
- English source Could you let him out?
- Vietnamese, ai-generated Bạn có thể cho anh ấy ra ngoài được không?
- [Tatoeba #184892](https://tatoeba.org/en/sentences/show/184892) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 国 — Kun くに

- Vocabulary 国 / くに; JMdict 1592250.
- Japanese source あなたの国では何語を話しますか。
- Source-derived kana あなたのくにではなにごをはなしますか。
- English source What language do you speak in your country?
- Vietnamese, ai-generated Ở đất nước của bạn, người ta nói ngôn ngữ nào?
- [Tatoeba #233291](https://tatoeba.org/en/sentences/show/233291) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 本 — On ホン

- Vocabulary 本 / ほん; JMdict 1522150.
- Japanese source 本をさかさまに入れないで下さい。
- Source-derived kana ほんをさかさまにいれないでください。
- English source Don't put the books in the shelf upside down.
- Vietnamese, ai-generated Xin đừng đặt sách ngược.
- [Tatoeba #81634](https://tatoeba.org/en/sentences/show/81634) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 生 — Kun い.きる

- Vocabulary 生きる / いきる; JMdict 1378520.
- Japanese source 生きるものはすべていつかは死ぬ。
- Source-derived kana いきるものはすべていつかはしぬ。
- English source All living things die some day.
- Vietnamese, ai-generated Mọi sinh vật sống rồi cũng sẽ chết vào một ngày nào đó.
- [Tatoeba #142836](https://tatoeba.org/en/sentences/show/142836) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 生 — Kun う.まれる

- Vocabulary 生まれる / うまれる; JMdict 1378690.
- Japanese source どんぐりからオークが生まれる。
- Source-derived kana どんぐりからオークがうまれる。
- English source From acorns come oaks.
- Vietnamese, ai-generated Từ những quả sồi mọc lên những cây sồi.
- [Tatoeba #199613](https://tatoeba.org/en/sentences/show/199613) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 生 — Kun う.まれ

- Vocabulary 生まれる / うまれる; JMdict 1378690.
- Japanese source どんぐりからオークが生まれる。
- Source-derived kana どんぐりからオークがうまれる。
- English source From acorns come oaks.
- Vietnamese, ai-generated Từ những quả sồi mọc lên những cây sồi.
- [Tatoeba #199613](https://tatoeba.org/en/sentences/show/199613) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 見 — Kun み.える

- Vocabulary 見える / みえる; JMdict 1259140.
- Japanese source あそこに赤い家が見えるでしょう。
- Source-derived kana あそこにあかいいえがみえるでしょう。
- English source You will see a red house over there.
- Vietnamese, ai-generated Bạn có thể thấy một ngôi nhà màu đỏ ở đằng kia.
- [Tatoeba #234410](https://tatoeba.org/en/sentences/show/234410) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 読 — Kun よ.む

- Vocabulary 読む / よむ; JMdict 1456360.
- Japanese source 本を読む時間がほとんどないんだ。
- Source-derived kana ほんをよむじかんがほとんどないんだ。
- English source I have little time to read.
- Vietnamese, ai-generated Tôi hầu như không có thời gian đọc sách.
- [Tatoeba #152798](https://tatoeba.org/en/sentences/show/152798) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 話 — Kun はなし

- Vocabulary 話 / はなし; JMdict 1600900.
- Japanese source 話を聞かせてくれ。
- Source-derived kana はなしをきかせてくれ。
- English source I want a full report though.
- Vietnamese, ai-generated Hãy kể cho tôi nghe câu chuyện.
- [Tatoeba #77142](https://tatoeba.org/en/sentences/show/77142) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 行 — Kun おこな.う

- Vocabulary 行う / おこなう; JMdict 1589060.
- Japanese source いう事と行う事はまったく別だ。
- Source-derived kana いうこととおこなうことはまったくべつだ。
- English source To say is one thing, and to do quite another.
- Vietnamese, ai-generated Nói và làm là hai việc hoàn toàn khác nhau.
- [Tatoeba #229318](https://tatoeba.org/en/sentences/show/229318) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 出 — Kun だ.す

- Vocabulary 引き出す / ひきだす; JMdict 1601660.
- Japanese source 彼のいいところを引き出すようにしなさい。
- Source-derived kana かれのいいところをひきだすようにしなさい。
- English source Try to bring out the best in him.
- Vietnamese, ai-generated Hãy cố gắng phát huy những điểm tốt của anh ấy.
- [Tatoeba #118424](https://tatoeba.org/en/sentences/show/118424) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 入 — Kun はい.る

- Vocabulary 入る / はいる; JMdict 1465590.
- Japanese source 入る前にドアをノックして下さい。
- Source-derived kana はいる#1392580にドアをノックしてください。
- English source Please knock on the door before you enter.
- Vietnamese, ai-generated Xin hãy gõ cửa trước khi vào.
- [Tatoeba #122091](https://tatoeba.org/en/sentences/show/122091) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 東 — Kun ひがし

- Vocabulary 東 / ひがし; JMdict 1447440.
- Japanese source その市はロンドンの東にある。
- Source-derived kana そのしはロンドンのひがしにある。
- English source The city lies east of London.
- Vietnamese, ai-generated Thành phố đó nằm ở phía đông London.
- [Tatoeba #210091](https://tatoeba.org/en/sentences/show/210091) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 西 — Kun にし

- Vocabulary 西 / にし; JMdict 1380840.
- Japanese source 列車は西へ走っていた。
- Source-derived kana れっしゃはにしへはしっていた。
- English source The train was hurrying west.
- Vietnamese, ai-generated Đoàn tàu đang chạy về phía tây.
- [Tatoeba #77480](https://tatoeba.org/en/sentences/show/77480) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 南 — Kun みなみ

- Vocabulary 南 / みなみ; JMdict 1459870.
- Japanese source フランスは英国の南にある。
- Source-derived kana フランスはえいこくのみなみにある。
- English source France is to the south of England.
- Vietnamese, ai-generated Pháp nằm ở phía nam nước Anh.
- [Tatoeba #196997](https://tatoeba.org/en/sentences/show/196997) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 北 — Kun きた

- Vocabulary 北 / きた; JMdict 1520670.
- Japanese source その町はロンドンのすぐ北にある。
- Source-derived kana そのまちはロンドンのすぐきたにある。
- English source The town lies just above London.
- Vietnamese, ai-generated Thị trấn đó nằm ngay phía bắc London.
- [Tatoeba #207801](https://tatoeba.org/en/sentences/show/207801) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 右 — Kun みぎ

- Vocabulary 右 / みぎ; JMdict 1171010.
- Japanese source アラビア語は右から左へ書きます。
- Source-derived kana アラビアごはみぎからひだりへかきます。
- English source Arabic is written from right to left.
- Vietnamese, ai-generated Tiếng Ả Rập được viết từ phải sang trái.
- [Tatoeba #230059](https://tatoeba.org/en/sentences/show/230059) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 左 — Kun ひだり

- Vocabulary 左 / ひだり; JMdict 1290800.
- Japanese source アラビア語は右から左へ書きます。
- Source-derived kana アラビアごはみぎからひだりへかきます。
- English source Arabic is written from right to left.
- Vietnamese, ai-generated Tiếng Ả Rập được viết từ phải sang trái.
- [Tatoeba #230059](https://tatoeba.org/en/sentences/show/230059) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 口 — Kun くち

- Vocabulary 口 / くち; JMdict 1275640.
- Japanese source 口にものをほおばってしゃべるな。
- Source-derived kana くちにものをほおばってしゃべるな。
- English source Don't speak with your mouth full.
- Vietnamese, ai-generated Đừng nói khi miệng đang đầy thức ăn.
- [Tatoeba #173943](https://tatoeba.org/en/sentences/show/173943) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 目 — Kun め

- Vocabulary 目 / め; JMdict 1604890.
- Japanese source 彼女はきれいな目をしている。
- Source-derived kana かのじょはきれいなめをしている。
- English source She has beautiful eyes.
- Vietnamese, ai-generated Cô ấy có đôi mắt đẹp.
- [Tatoeba #92969](https://tatoeba.org/en/sentences/show/92969) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 耳 — Kun みみ

- Vocabulary 耳 / みみ; JMdict 1317170.
- Japanese source なぜ、あなたの耳はそんなに大きいの？
- Source-derived kana なぜ、あなたのみみはそんなにおおきいの？
- English source Why are your ears so big?
- Vietnamese, ai-generated Tại sao tai của bạn lại to như vậy?
- [Tatoeba #199295](https://tatoeba.org/en/sentences/show/199295) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 手 — Kun て

- Vocabulary 手 / て; JMdict 1327190.
- Japanese source ここに手のないナベがある。
- Source-derived kana ここにてのないナベがある。
- English source Here is a pan without handles.
- Vietnamese, ai-generated Ở đây có một cái nồi không có quai.
- [Tatoeba #224417](https://tatoeba.org/en/sentences/show/224417) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 足 — Kun あし

- Vocabulary 足 / あし; JMdict 1404630.
- Japanese source また足がしびれた。
- Source-derived kana またあしがしびれた。
- English source My foot's asleep again!
- Vietnamese, ai-generated Chân tôi lại bị tê rồi.
- [Tatoeba #195414](https://tatoeba.org/en/sentences/show/195414) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 足 — Kun た.す

- Vocabulary 足す / たす; JMdict 1404700.
- Japanese source ６と４を足すと１０になる。
- Source-derived kana ６と４をたすと１０になる。
- English source Add six and four and you have ten.
- Vietnamese, ai-generated Cộng sáu với bốn thì được mười.
- [Tatoeba #235078](https://tatoeba.org/en/sentences/show/235078) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 高 — Kun たか.い

- Vocabulary 高い / たかい; JMdict 1283190.
- Japanese source 二つのうちでどちらが高いですか。
- Source-derived kana ふたつのうちでどちらがたかいですか。
- English source Which is the more expensive of the two?
- Vietnamese, ai-generated Trong hai cái này, cái nào đắt hơn?
- [Tatoeba #123179](https://tatoeba.org/en/sentences/show/123179) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 高 — Kun たか

- Vocabulary 高い / たかい; JMdict 1283190.
- Japanese source 二つのうちでどちらが高いですか。
- Source-derived kana ふたつのうちでどちらがたかいですか。
- English source Which is the more expensive of the two?
- Vietnamese, ai-generated Trong hai cái này, cái nào đắt hơn?
- [Tatoeba #123179](https://tatoeba.org/en/sentences/show/123179) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 安 — Kun やす.い

- Vocabulary 安い / やすい; JMdict 1153670.
- Japanese source もっと安いものを見せてください。
- Source-derived kana もっとやすいものをみせてください。
- English source Show me a cheaper one, please.
- Vietnamese, ai-generated Xin hãy cho tôi xem món rẻ hơn.
- [Tatoeba #193311](https://tatoeba.org/en/sentences/show/193311) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 安 — Kun やす

- Vocabulary 安い / やすい; JMdict 1153670.
- Japanese source もっと安いものを見せてください。
- Source-derived kana もっとやすいものをみせてください。
- English source Show me a cheaper one, please.
- Vietnamese, ai-generated Xin hãy cho tôi xem món rẻ hơn.
- [Tatoeba #193311](https://tatoeba.org/en/sentences/show/193311) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 新 — Kun あたら.しい

- Vocabulary 新しい / あたらしい; JMdict 1361490.
- Japanese source 先生は新しい車が気に入っている。
- Source-derived kana せんせいはあたらしいくるまがきにいっている。
- English source Our teacher likes his new car.
- Vietnamese, ai-generated Giáo viên thích chiếc xe mới của mình.
- [Tatoeba #141560](https://tatoeba.org/en/sentences/show/141560) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 古 — Kun ふる.い

- Vocabulary 古い / ふるい; JMdict 1265070.
- Japanese source 時は金なりと古いことわざにもある。
- Source-derived kana ときはかねなりとふるいことわざにもある。
- English source An old proverb says that time is money.
- Vietnamese, ai-generated Có câu tục ngữ xưa rằng thời gian là tiền bạc.
- [Tatoeba #150654](https://tatoeba.org/en/sentences/show/150654) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 少 — Kun すく.ない

- Vocabulary 少ない / すくない; JMdict 1348910.
- Japanese source たとえそんな人はいるとしてもごく少ない。
- Source-derived kana たとえそんなひとはいるとしてもごくすくない。
- English source There are few, if any, such men.
- Vietnamese, ai-generated Nếu có những người như vậy thì cũng rất ít.
- [Tatoeba #203555](https://tatoeba.org/en/sentences/show/203555) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 少 — Kun すこ.し

- Vocabulary 少し / すこし; JMdict 1348870.
- Japanese source 少しテレビを見てもいいですか。
- Source-derived kana すこしテレビをみてもいいですか。
- English source Do you mind if I watch TV for a while?
- Vietnamese, ai-generated Tôi có thể xem tivi một chút được không?
- [Tatoeba #146856](https://tatoeba.org/en/sentences/show/146856) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 多 — Kun おお.い

- Vocabulary 多い / おおい; JMdict 1407460.
- Japanese source この学校は男子よりも女子が多い。
- Source-derived kana このがっこうはだんしよりもじょしがおおい。
- English source There are more girls than boys in this school.
- Vietnamese, ai-generated Trường này có nhiều học sinh nữ hơn học sinh nam.
- [Tatoeba #222596](https://tatoeba.org/en/sentences/show/222596) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 店 — Kun みせ

- Vocabulary 店 / みせ; JMdict 1582120.
- Japanese source 店はたたまれ、それっきりだった。
- Source-derived kana みせはたたまれ、それっきりだった。
- English source The store closed down for good.
- Vietnamese, ai-generated Cửa hàng đã đóng cửa hẳn.
- [Tatoeba #124989](https://tatoeba.org/en/sentences/show/124989) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n5.json).

### 間 — Kun あいだ

- Vocabulary 間 / あいだ; JMdict 1215230.
- Japanese source 二人の間がしっくり行かない。
- Source-derived kana ふたりのあいだがしっくりいかない。
- English source They don't get along together.
- Vietnamese, ai-generated Hai người đó không hòa thuận với nhau.
- [Tatoeba #75828](https://tatoeba.org/en/sentences/show/75828) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

### 間 — Kun ま

- Vocabulary 間に合う / まにあう; JMdict 1215260.
- Japanese source 急げば何とか間に合うと思います。
- Source-derived kana いそげばなんとかまにあうとおもいます。
- English source I think we'll make it if we hurry.
- Vietnamese, ai-generated Tôi nghĩ nếu nhanh lên thì chúng ta sẽ kịp.
- [Tatoeba #182483](https://tatoeba.org/en/sentences/show/182483) · [Pinned vocabulary source](https://github.com/evanclan/OpenJLPT/blob/0d1d3410bec90bd4098a7c72de820543cb4f707c/data/json/vocab/n4.json).

