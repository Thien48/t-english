# CONTENT-016 changes for review (V2): A2, B1 and B2 step-by-step grammar theory

2026-12-05. Static content only (`FE/src/features/grammar/theory/{a2,b1,b2}.ts`), the same layout you approved for A1 (CONTENT-015). No database, nothing to import.

## What changed

- All 37 remaining grammar points (13 A2, 12 B1, 12 B2) now open with **Học từng bước**: *Hiểu ý trước*, 3–5 numbered steps with examples and Vietnamese translations, ✗ Sai / ✓ Đúng pairs, and *Mẹo nhớ*. The old rule stays at the end as **Tóm tắt**. Exercises, answers and progress are unchanged.
- B1 and B2 grammar is harder by nature; the explanations keep short sentences and explain each term (quá khứ phân từ, bị động, mệnh đề quan hệ…) at first use.
- Two wrong sentences were changed so they don't repeat the lesson's existing “Lỗi thường gặp” word for word.
- Checks: LanguageTool on all 623 English strings (3 lines reworded; the rest are quoted forms, list lines, names, British spelling), 699 unit tests, lint, typecheck, grammar e2e on phone/tablet/desktop with accessibility checks.
- You asked to commit and push before reviewing; this list is for reading afterwards. Anything you want changed goes into a follow-up.

## The text (Vietnamese, as learners see it)

## A2

### Quá khứ đơn: động từ có quy tắc và bất quy tắc (Past simple: regular and irregular verbs)

**Hiểu ý trước.** Thì **quá khứ đơn** kể về việc **đã xong** trong quá khứ: Yesterday I played football. (Hôm qua tớ đá bóng.) Tiếng Việt chỉ cần thêm “hôm qua” hay “đã”, còn tiếng Anh phải **đổi động từ**.

**Bước 1. Động từ có quy tắc: thêm -ed** Đa số động từ thêm **-ed**.
  - play → played, watch → watched
  - Tận cùng bằng -e: chỉ thêm -d (like → liked)
  - Phụ âm + y: đổi y thành -ied (study → studied)
  - Động từ ngắn, một nguyên âm + một phụ âm: gấp đôi chữ cuối (stop → stopped)

- I **played** with my cat yesterday. · *Hôm qua tớ chơi với con mèo.*
- We **watched** a film last night. · *Tối qua chúng tớ xem phim.*

**Bước 2. Động từ bất quy tắc: học thuộc từng từ** Một số động từ thường gặp có dạng quá khứ riêng. Hãy học chúng như học từ mới.
  - go → went · eat → ate · see → saw
  - have → had · buy → bought · make → made

- I **went** to the zoo on Sunday. · *Chủ nhật tớ đi sở thú.*
- She **ate** two bananas. · *Bạn ấy đã ăn hai quả chuối.*
- ✗ ~~I goed to school.~~ → ✓ I **went** to school. · *Tớ đã đi học.*

**Bước 3. Nói “không”: didn't** Đặt **didn't** (did not) trước động từ. Sau didn't, động từ **không thêm -ed**, vì did đã mang nghĩa quá khứ rồi.

- I **didn't watch** TV. · *Tớ đã không xem TV.*
- ✗ ~~She didn't went home.~~ → ✓ She **didn't go** home. · *Bạn ấy đã không về nhà.*

**Bước 4. Câu hỏi: Did…?** Đưa **Did** lên đầu câu. Động từ cũng không thêm -ed. Trả lời ngắn: Yes, I did. / No, I didn't.

- **Did** you **see** the rainbow? — Yes, I did. · *Bạn có thấy cầu vồng không? — Có.*
- **Did** Tom **call** you? — No, he didn't. · *Tom có gọi cho bạn không? — Không.*

**Bước 5. Từ báo hiệu quá khứ** Gặp những từ này thì dùng quá khứ đơn: yesterday (hôm qua), last week (tuần trước), last year (năm ngoái), two days ago (hai ngày trước), in 2020.

- We **moved** here two years **ago**. · *Chúng tớ chuyển đến đây hai năm trước.*

**Mẹo nhớ.** Dấu hiệu quá khứ chỉ ở **một** chỗ: ở động từ (played, went) hoặc ở **did**. Không bao giờ ở cả hai.

### Đếm được và không đếm được: some, any, much, many (Countable and uncountable: some, any, much, many)

**Hiểu ý trước.** Có thứ ta **đếm được**: một quả táo, hai quả táo. Có thứ **không đếm được** từng cái: nước, gạo, tiền (ta không nói “hai nước”). Tiếng Anh dùng từ khác nhau cho hai nhóm này.

**Bước 1. Đếm được: một, hai, ba…** Danh từ đếm được có dạng **số nhiều** thêm **-s**: an apple, three apples.

- I have two **pencils**. · *Tớ có hai cây bút chì.*
- There are five **eggs** in the box. · *Trong hộp có năm quả trứng.*

**Bước 2. Không đếm được: không -s, không a/an** Danh từ **không đếm được** không có số nhiều: water (nước), milk (sữa), rice (gạo, cơm), bread (bánh mì), money (tiền), homework (bài tập về nhà), information (thông tin).

- I drink **water** every day. · *Ngày nào tớ cũng uống nước.*
- ✗ ~~I have many homeworks.~~ → ✓ I have **a lot of homework**. · *Tớ có nhiều bài tập về nhà.*

**Bước 3. many hay much?** **many** + danh từ số nhiều (many books). **much** + danh từ không đếm được (much milk). Hai từ này hay dùng trong câu hỏi và câu có not. Trong câu khẳng định, dùng **a lot of** dễ hơn, vì nó đi được với cả hai.

- How **many** cats do you have? · *Bạn có bao nhiêu con mèo?*
- We don't have **much** time. · *Chúng ta không có nhiều thời gian.*
- She has **a lot of** friends. · *Bạn ấy có nhiều bạn.*

**Bước 4. some hay any?** **some** dùng trong câu khẳng định. **any** dùng trong câu hỏi và câu có not.

- There is **some** bread on the table. · *Trên bàn có ít bánh mì.*
- Do you have **any** brothers? · *Bạn có anh em trai nào không?*
- I don't have **any** money. · *Tớ không có đồng nào.*

**Mẹo nhớ.** Đếm “một, hai, ba” được không? Được → **many**. Không → **much**. Không chắc → **a lot of**.

### And, but, because, so (And, but, because, so)

**Hiểu ý trước.** Các từ nối nhỏ giúp ghép hai ý thành một câu dài hơn: **and**, **but**, **because**, **so**. Mỗi từ có một việc riêng.

**Bước 1. and = và** **and** thêm thông tin.

- I have a dog **and** a cat. · *Tớ có một con chó và một con mèo.*

**Bước 2. but = nhưng** **but** nối hai ý trái ngược hoặc gây bất ngờ.

- The test was hard, **but** I passed. · *Bài kiểm tra khó, nhưng tớ đã làm được.*
- I like cats, **but** my mum doesn't. · *Tớ thích mèo, nhưng mẹ tớ thì không.*

**Bước 3. because = vì** **because** cho biết **lý do**, trả lời câu hỏi “tại sao?”.

- I'm tired **because** I went to bed late. · *Tớ mệt vì tớ đi ngủ muộn.*

**Bước 4. so = nên** **so** cho biết **kết quả**: chuyện gì xảy ra sau đó.

- I went to bed late, **so** I'm tired. · *Tớ đi ngủ muộn nên tớ mệt.*

**Bước 5. Không dùng because và so cùng lúc** Tiếng Việt hay nói “Vì… nên…”, nhưng câu tiếng Anh chỉ dùng **một** trong hai từ.

- ✗ ~~Because I was hungry, so I ate an apple.~~ → ✓ **Because** I was hungry, I ate an apple. · *Vì đói nên tớ đã ăn một quả táo.*
- It rained, **so** we stayed home. · *Trời mưa nên chúng tớ ở nhà.*

**Mẹo nhớ.** **because** trả lời “Tại sao?”. **so** trả lời “Rồi sao?”. Chỉ chọn một.

### Going to cho dự định (Going to for plans)

**Hiểu ý trước.** Dùng **going to** để nói về **dự định đã có sẵn** trong đầu: Tomorrow I'm going to visit my grandma. (Ngày mai tớ sẽ đi thăm bà.)

**Bước 1. am / is / are + going to + động từ** Gồm ba phần: am, is hoặc are (chọn giống như với **to be**), rồi **going to**, rồi đến động từ.

- I**'m going to** read this book. · *Tớ định đọc cuốn sách này.*
- We**'re going to** have a party. · *Chúng tớ sắp tổ chức một bữa tiệc.*
- ✗ ~~She going to swim.~~ → ✓ She **is going to** swim. · *Bạn ấy định đi bơi.*

**Bước 2. Câu phủ định và câu hỏi** Thêm **not** sau am, is, are; hoặc đưa am, is, are lên đầu câu để hỏi.

- He **isn't going to** come. · *Cậu ấy sẽ không đến.*
- **Are** you **going to** play football? — Yes, I am. · *Bạn có định đi đá bóng không? — Có.*

**Bước 3. Đoán từ điều đang thấy** Ta cũng dùng going to khi **nhìn thấy** dấu hiệu là việc gì sắp xảy ra.

- Look at those black clouds! It**'s going to** rain. · *Nhìn mấy đám mây đen kìa! Trời sắp mưa rồi.*
- Careful! You**'re going to** fall! · *Cẩn thận! Bạn sắp ngã đấy!*

**Bước 4. Sau going to: động từ nguyên dạng** Động từ sau going to không thêm -s, -ed hay -ing.

- ✗ ~~I'm going to buys a kite.~~ → ✓ I'm going to **buy** a kite. · *Tớ định mua một con diều.*

**Mẹo nhớ.** Dự định có sẵn trong đầu, hoặc mây đen trên trời → **going to**.

### So sánh hơn (Comparative adjectives)

**Hiểu ý trước.** Khi so sánh **hai** thứ, ta đổi **tính từ** (từ chỉ đặc điểm như big: to, fast: nhanh) và thêm **than** (hơn): An elephant is bigger than a cat. (Con voi to hơn con mèo.)

**Bước 1. Từ ngắn: thêm -er** Tính từ ngắn thêm **-er**.
  - tall → taller, fast → faster
  - Tận cùng bằng -e: chỉ thêm -r (nice → nicer)
  - Một nguyên âm + một phụ âm: gấp đôi chữ cuối (big → bigger, hot → hotter)
  - Tận cùng bằng -y: đổi y thành -ier (happy → happier, easy → easier)

- My brother is **taller than** me. · *Anh tớ cao hơn tớ.*
- Today is **hotter than** yesterday. · *Hôm nay nóng hơn hôm qua.*

**Bước 2. Từ dài: more** Tính từ dài thì giữ nguyên, chỉ thêm **more** phía trước.

- This book is **more interesting than** that one. · *Cuốn sách này hay hơn cuốn kia.*
- ✗ ~~This box is more bigger.~~ → ✓ This box is **bigger**. · *Cái hộp này to hơn.*

**Bước 3. Từ đặc biệt** good → **better** · bad → **worse** · far → **further**

- Your drawing is **better than** mine. · *Tranh của bạn đẹp hơn tranh của tớ.*
- My cold is **worse** today. · *Hôm nay tớ bị cảm nặng hơn.*

**Bước 4. than, không phải that** Sau dạng so sánh hơn, dùng **than** (hơn).

- ✗ ~~A car is faster that a bike.~~ → ✓ A car is faster **than** a bike. · *Ô tô nhanh hơn xe đạp.*

**Mẹo nhớ.** Hai thứ → **-er** hoặc **more**, rồi **than**. Không bao giờ dùng cả -er lẫn more.

### So sánh nhất (Superlative adjectives)

**Hiểu ý trước.** Để nói một thứ **đứng số 1** trong cả nhóm, dùng **the** + **-est** hoặc **the most** (nhất): The cheetah is the fastest animal. (Báo săn là con vật nhanh nhất.)

**Bước 1. Từ ngắn: the + -est** Cách đổi chính tả giống như với -er.
  - tall → the tallest
  - nice → the nicest
  - big → the biggest
  - happy → the happiest

- Nam is **the tallest** in our class. · *Nam cao nhất lớp tớ.*

**Bước 2. Từ dài: the most** Tính từ dài giữ nguyên, thêm **the most** phía trước.

- This is **the most beautiful** beach in Vietnam. · *Đây là bãi biển đẹp nhất Việt Nam.*

**Bước 3. Từ đặc biệt** good → **the best** · bad → **the worst** · far → **the furthest**

- You are **the best** friend! · *Bạn là người bạn tốt nhất!*
- Monday is **the worst** day of the week! · *Thứ Hai là ngày tệ nhất trong tuần!*

**Bước 4. Đừng quên the** So sánh nhất hầu như luôn cần **the**. Sau đó ta hay nói **in** + nơi chốn, nhóm, hoặc **of** + tất cả.

- ✗ ~~She is tallest girl in my class.~~ → ✓ She is **the tallest** girl in my class. · *Bạn ấy là bạn gái cao nhất lớp tớ.*
- He is the youngest **of** all my cousins. · *Cậu ấy nhỏ tuổi nhất trong các anh chị em họ của tớ.*

**Mẹo nhớ.** Hai thứ → **-er** (so sánh hơn). Cả nhóm → **the -est** (so sánh nhất).

### Sở hữu cách 's và s' (Possessive 's and s')

**Hiểu ý trước.** Để nói đồ vật **của ai**, thêm **'s** vào sau người hoặc con vật: Lan's bag (cặp của Lan), the dog's ball (quả bóng của con chó).

**Bước 1. Người sở hữu + 's + đồ vật** Tiếng Việt nói “cặp của Lan”; tiếng Anh đảo lại: **người sở hữu** + 's + đồ vật.

- This is **Minh's** phone. · *Đây là điện thoại của Minh.*
- My **sister's** room is pink. · *Phòng của em gái tớ màu hồng.*
- ✗ ~~This is the bag of Lan.~~ → ✓ This is **Lan's** bag. · *Đây là cặp của Lan.*

**Bước 2. Số nhiều có sẵn -s: chỉ thêm '** Nếu người sở hữu ở số nhiều và đã có -s, chỉ thêm dấu phẩy trên ( ' ).

- This is my **parents'** house. · *Đây là nhà của bố mẹ tớ.*
- The **girls'** toilets are on the left. · *Nhà vệ sinh nữ ở bên trái.*

**Bước 3. Số nhiều đặc biệt: thêm 's** Số nhiều không có -s (children, men, women, people) thì thêm **'s**.

- The **children's** toys are everywhere. · *Đồ chơi của bọn trẻ ở khắp nơi.*

**Bước 4. Cẩn thận: 's có thể là is** **'s** cũng có thể là dạng viết gọn của **is**. Hãy nhìn từ phía sau: nếu là đồ vật thì 's chỉ sở hữu.

- **Lan's** cat is white. (the cat of Lan) · *Con mèo của Lan màu trắng.*
- **Lan's** nine. (Lan is nine) · *Lan chín tuổi.*

**Mẹo nhớ.** Của ai? Viết người đó trước, thêm 's, rồi đến đồ vật: Mum's bike (xe đạp của mẹ).

### Have to / don't have to / must (Have to / don't have to / must)

**Hiểu ý trước.** Có việc **bắt buộc** hoặc **cần phải** làm. Có việc **không cần** làm, mình tự chọn. Tiếng Anh dùng **have to**, **must** và **don't have to** để nói những điều này.

**Bước 1. have to / has to = cần phải** Dùng **have to** + động từ. Với he, she, it thì nói **has to**. Hỏi bằng **Do… have to…?**

- I **have to** do my homework. · *Tớ phải làm bài tập về nhà.*
- She **has to** wear a uniform. · *Bạn ấy phải mặc đồng phục.*
- **Do** you **have to** walk to school? — Yes, I do. · *Bạn có phải đi bộ đến trường không? — Có.*

**Bước 2. must = quy định bắt buộc** **must** + động từ là quy định bắt buộc, hoặc điều người nói thấy rất quan trọng. Must không đổi dạng: I must, she must.

- You **must** wear a helmet on a motorbike. · *Đi xe máy thì phải đội mũ bảo hiểm.*
- I **must** call Grandma today. · *Hôm nay tớ phải gọi điện cho bà.*

**Bước 3. mustn't = không được phép** **mustn't** (must not) nghĩa là: cấm làm!

- You **mustn't** run in the corridor. · *Không được chạy ngoài hành lang.*
- We **mustn't** feed the animals at the zoo. · *Ở sở thú, chúng ta không được cho thú ăn.*

**Bước 4. don't have to = không cần** Cẩn thận! **don't have to** **không** giống mustn't. Nó nghĩa là không cần, tùy bạn chọn.

- It's Sunday. I **don't have to** get up early. · *Hôm nay Chủ nhật. Tớ không cần dậy sớm.*
- You **don't have to** pay. It's free! · *Bạn không cần trả tiền. Miễn phí mà!*

**Mẹo nhớ.** **mustn't** = cấm làm! **don't have to** = không cần, tùy bạn.

### Should (lời khuyên) (Should for advice)

**Hiểu ý trước.** Dùng **should** để **khuyên** ai đó, tức là nói điều gì là ý hay: Bạn mệt à? You should go to bed. (Bạn nên đi ngủ.)

**Bước 1. should + động từ** Đặt động từ nguyên dạng sau **should**. Should không đổi dạng và không đi với to.

- You **should drink** more water. · *Bạn nên uống nhiều nước hơn.*
- ✗ ~~He should to see a doctor.~~ → ✓ He **should see** a doctor. · *Cậu ấy nên đi khám bác sĩ.*

**Bước 2. shouldn't = không nên** **shouldn't** (should not) nói rằng việc gì đó không phải ý hay.

- You **shouldn't eat** so many sweets. · *Bạn không nên ăn nhiều kẹo như vậy.*

**Bước 3. Xin lời khuyên** Hỏi bằng **Should I…?** Ta cũng hay nói **I think you should…** (Tớ nghĩ bạn nên…) cho nhẹ nhàng.

- **Should I** bring an umbrella? — Yes, you should. · *Tớ có nên mang ô không? — Có, bạn nên mang.*
- **I think you should** say sorry. · *Tớ nghĩ bạn nên xin lỗi.*

**Bước 4. should hay must?** **should** = lời khuyên, bạn có thể chọn. **must** = quy định bắt buộc.

- You **should** read every day. (a good idea) · *Bạn nên đọc sách mỗi ngày. (lời khuyên)*
- You **must** stop at a red light. (a rule) · *Phải dừng lại khi gặp đèn đỏ. (luật)*

**Mẹo nhớ.** **should** là lời khuyên nhẹ nhàng; **must** là quy định bắt buộc.

### Will và going to (Will and going to)

**Hiểu ý trước.** Cả **will** và **going to** đều nói về tương lai. **going to**: dự định đã có từ **trước**. **will**: quyết định **ngay lúc nói**, lời đề nghị, lời hứa và dự đoán.

**Bước 1. will + động từ** Dùng **will** + động từ nguyên dạng với mọi chủ ngữ. Viết gọn: I'll, she'll. Phủ định là **won't** (will not).

- I**'ll** be ten next year. · *Năm sau tớ mười tuổi.*
- It **won't** rain tomorrow. · *Ngày mai trời sẽ không mưa.*

**Bước 2. Quyết định ngay, đề nghị, hứa** Dùng **will** khi vừa quyết định lúc đang nói, khi đề nghị giúp đỡ và khi hứa.

- The phone is ringing. — I**'ll** get it! · *Điện thoại reo kìa. — Để tớ nghe!*
- I**'ll** carry your bag. · *Để tớ xách cặp giúp bạn.*
- I **will** be careful. I promise! · *Tớ sẽ cẩn thận. Tớ hứa!*

**Bước 3. Dự định có từ trước: going to** So sánh hai câu: một câu vừa quyết định, một câu đã định từ trước.

- We have no milk. — I**'ll** buy some. (I decide now.) · *Hết sữa rồi. — Để tớ đi mua. (vừa quyết định)*
- I**'m going to** buy milk after school. (It's my plan.) · *Tan học tớ sẽ đi mua sữa. (đã định từ trước)*

**Bước 4. Đoán tương lai** Khi đoán chung chung, ta hay dùng **will**, thường kèm I think. Khi thấy dấu hiệu ngay trước mắt, ta hay dùng going to.

- I think you**'ll** like this film. · *Tớ nghĩ bạn sẽ thích bộ phim này.*
- People **will** live on Mars one day. · *Một ngày nào đó con người sẽ sống trên sao Hỏa.*

**Mẹo nhớ.** Quyết định **ngay bây giờ** → **will**. Đã quyết định **từ trước** → **going to**.

### Quá khứ tiếp diễn (Past continuous)

**Hiểu ý trước.** Thì **quá khứ tiếp diễn** cho biết một việc **đang diễn ra** tại một lúc trong quá khứ, giống như bấm dừng một đoạn video: At 8 o'clock last night I was watching TV. (Lúc 8 giờ tối qua tớ đang xem TV.)

**Bước 1. was / were + động từ-ing** Chọn was hoặc were giống như quá khứ của **to be**.
  - I, he, she, it → **was** + -ing
  - you, we, they → **were** + -ing

- I **was reading** at nine o'clock. · *Lúc chín giờ tớ đang đọc sách.*
- The children **were playing** in the park. · *Bọn trẻ đang chơi trong công viên.*

**Bước 2. Việc dài bị việc ngắn chen ngang** Việc dài, đang diễn ra (quá khứ tiếp diễn) thường bị một việc ngắn (**quá khứ đơn**) chen vào, nối bằng **when**.

- I **was cooking when** the phone **rang**. · *Tớ đang nấu ăn thì điện thoại reo.*
- We **were walking** home **when** it **started** to rain. · *Chúng tớ đang đi bộ về nhà thì trời bắt đầu mưa.*

**Bước 3. while = trong khi** **while** + quá khứ tiếp diễn: cho việc dài, hoặc cho hai việc diễn ra cùng lúc.

- **While** Mum **was sleeping**, we **made** a cake. · *Trong lúc mẹ đang ngủ, chúng tớ làm một cái bánh.*
- I **was doing** my homework **while** my brother **was playing** games. · *Tớ đang làm bài tập trong khi anh tớ đang chơi game.*

**Bước 4. Câu phủ định và câu hỏi** Thêm **not** (wasn't, weren't), hoặc đưa was, were lên đầu câu.

- She **wasn't listening**. · *Lúc đó bạn ấy không chú ý nghe.*
- What **were** you **doing** at 7 pm? — I **was having** dinner. · *Lúc 7 giờ tối bạn đang làm gì? — Tớ đang ăn tối.*

**Mẹo nhớ.** Việc dài đang diễn ra → **was/were + -ing**. Việc ngắn chen vào → **quá khứ đơn**.

### Thì hiện tại hoàn thành (Present perfect)

**Hiểu ý trước.** Thì **hiện tại hoàn thành** nối quá khứ với **bây giờ**. Dùng để nói những việc **đã từng** làm trong đời (tính đến nay), và việc đã xảy ra mà **kết quả vẫn còn** đến bây giờ.

**Bước 1. have / has + quá khứ phân từ** Cấu trúc: **have** hoặc **has** + **quá khứ phân từ** (dạng thứ ba của động từ: visited, seen, eaten).
  - I, you, we, they → have ('ve)
  - he, she, it → has ('s)
  - Động từ có quy tắc giống dạng quá khứ: visited
  - Động từ bất quy tắc phải học thuộc (go → gone, see → seen, eat → eaten)

- I**'ve visited** Hue. · *Tớ đã từng đến Huế.*
- She **has seen** a whale. · *Bạn ấy đã từng thấy cá voi.*

**Bước 2. Trải nghiệm: ever và never** Hỏi về trải nghiệm bằng **Have you ever…?** (Bạn đã bao giờ… chưa?). Trả lời phủ định bằng never, hoặc haven't / hasn't.

- **Have** you **ever** ridden a horse? — Yes, I have. · *Bạn đã bao giờ cưỡi ngựa chưa? — Rồi.*
- I**'ve never** eaten sushi. · *Tớ chưa bao giờ ăn sushi.*

**Bước 3. Việc đã xảy ra, kết quả còn đến bây giờ** Dùng khi việc gì đó đã xảy ra và ta thấy kết quả **ngay bây giờ**.

- I**'ve lost** my key. (I can't open the door now.) · *Tớ làm mất chìa khóa rồi. (Bây giờ tớ không mở cửa được.)*
- Mum **has made** a cake. (Look, it's on the table!) · *Mẹ đã làm bánh. (Nhìn kìa, bánh ở trên bàn!)*

**Bước 4. Không dùng với thời gian đã kết thúc** Khi nói rõ việc xảy ra **lúc nào** (yesterday, last week, in 2020), hãy dùng **quá khứ đơn**.

- ✗ ~~I have visited Hue last year.~~ → ✓ I **visited** Hue last year. · *Năm ngoái tớ đã đi Huế.*

**Mẹo nhớ.** Có thời gian đã kết thúc (yesterday, last year) không? Có → **quá khứ đơn**. Không, chỉ nói tính đến bây giờ → **have/has + quá khứ phân từ**.

### Câu điều kiện loại 0 và loại 1 (Zero and first conditional)

**Hiểu ý trước.** Câu có **if** (nếu) gồm hai phần: điều kiện (if…) và kết quả. Câu điều kiện loại 0 dùng cho điều **luôn luôn đúng**. Loại 1 dùng cho điều **có thể thật sự xảy ra** trong tương lai.

**Bước 1. Loại 0: luôn luôn đúng** **If** + hiện tại đơn, hiện tại đơn.

- **If** you **heat** ice, it **melts**. · *Nếu làm nóng đá, đá sẽ tan.*
- **If** I **eat** too much, I **feel** sick. · *Nếu ăn quá nhiều, tớ sẽ thấy khó chịu.*

**Bước 2. Loại 1: có thể xảy ra trong tương lai** **If** + hiện tại đơn, **will** + động từ.

- **If** it **rains**, we**'ll stay** at home. · *Nếu trời mưa, chúng tớ sẽ ở nhà.*
- **If** you **study**, you**'ll pass** the test. · *Nếu học bài, bạn sẽ làm được bài kiểm tra.*

**Bước 3. Không dùng will sau if** Dù nói về tương lai, phần **if** vẫn dùng **hiện tại đơn**.

- ✗ ~~If it will rain, we'll stay home.~~ → ✓ If it **rains**, we'll stay home. · *Nếu trời mưa, chúng tớ sẽ ở nhà.*

**Bước 4. Phần nào đứng trước cũng được** Khi **if** đứng đầu, đặt dấu phẩy sau phần đó. Khi kết quả đứng đầu thì không cần dấu phẩy.

- We**'ll be** late **if** we **don't hurry**. · *Chúng ta sẽ muộn nếu không nhanh lên.*

**Bước 5. unless = nếu không** **unless** có nghĩa là **if… not** (nếu không).

- You won't pass **unless** you study. · *Bạn sẽ không làm được bài nếu không học.*

**Mẹo nhớ.** Luôn đúng → if + hiện tại, hiện tại. Có thể xảy ra → if + hiện tại, **will**.

## B1

### Hiện tại hoàn thành hay quá khứ đơn (Present perfect or past simple)

**Hiểu ý trước.** Cả hai thì đều nói về quá khứ. Hãy tự hỏi: câu có nói rõ **lúc nào** không? Có thời gian đã kết thúc → **quá khứ đơn**. Không nói lúc nào, hoặc còn liên quan đến bây giờ → **hiện tại hoàn thành**.

**Bước 1. Quá khứ đơn: thời gian đã kết thúc** Dùng quá khứ đơn với yesterday, last week, in 2020, two days ago, hoặc khi cả hai người đều biết thời điểm.

- I **visited** Da Lat **last summer**. · *Hè năm ngoái tớ đi Đà Lạt.*
- She **lost** her phone **yesterday**. · *Hôm qua bạn ấy làm mất điện thoại.*

**Bước 2. Hiện tại hoàn thành: không nói lúc nào, hoặc liên quan đến bây giờ** Dùng have/has + **quá khứ phân từ** cho trải nghiệm (ever, never), tin mới và kết quả (just, already, yet), và khoảng thời gian chưa kết thúc (this week, since, for).

- I**'ve been** to Da Lat **twice**. · *Tớ đã đến Đà Lạt hai lần.*
- She**'s just lost** her phone! · *Bạn ấy vừa làm mất điện thoại!*
- I**'ve read** three books **this week**. · *Tuần này tớ đã đọc ba cuốn sách.*

**Bước 3. since và for** **for** + một khoảng thời gian (for two years: được hai năm). **since** + mốc bắt đầu (since 2020, since Monday: từ thứ Hai).

- We**'ve lived** here **for** five years. · *Chúng tớ sống ở đây được năm năm rồi.*
- I**'ve known** Mai **since** grade 1. · *Tớ quen Mai từ hồi lớp 1.*

**Bước 4. Câu chuyện thường chuyển từ thì này sang thì kia** Mở đầu bằng hiện tại hoàn thành (tin mới), rồi kể chi tiết bằng quá khứ đơn (lúc nào, ở đâu, thế nào).

- I**'ve broken** my arm. I **fell** off my bike on Saturday. · *Tớ bị gãy tay rồi. Tớ ngã xe đạp hôm thứ Bảy.*
- ✗ ~~I have finished my homework an hour ago.~~ → ✓ I **finished** my homework an hour ago. · *Tớ làm xong bài tập một tiếng trước.*

**Mẹo nhớ.** Câu có giờ giấc, ngày tháng đã qua → **quá khứ đơn**. Không có thời gian, hoặc “tính đến giờ” → **hiện tại hoàn thành**.

### Hiện tại hoàn thành tiếp diễn (Present perfect continuous)

**Hiểu ý trước.** Thì **hiện tại hoàn thành tiếp diễn** dùng cho một hoạt động **bắt đầu trong quá khứ và vẫn đang tiếp diễn**, hoặc vừa dừng và còn thấy kết quả. Nó trả lời câu hỏi “bao lâu rồi?”.

**Bước 1. have / has been + động từ-ing** I, you, we, they → **have been** + -ing
  - he, she, it → **has been** + -ing

- I**'ve been waiting** for 20 minutes. · *Tớ đợi được 20 phút rồi (và vẫn đang đợi).*
- It**'s been raining** all day. · *Trời mưa suốt cả ngày rồi.*

**Bước 2. Bao lâu rồi? for và since** Hỏi bằng **How long have you been…?** Trả lời bằng for (một khoảng thời gian) hoặc since (mốc bắt đầu).

- **How long have** you **been learning** English? — **Since** I was seven. · *Bạn học tiếng Anh bao lâu rồi? — Từ năm tớ bảy tuổi.*
- She**'s been playing** the piano **for** three years. · *Bạn ấy học đàn piano được ba năm rồi.*

**Bước 3. Vừa dừng, nhưng vẫn thấy dấu vết** Ta cũng dùng thì này khi hoạt động vừa dừng và kết quả còn thấy rõ.

- Why are you so hot? — I**'ve been running**. · *Sao bạn nóng thế? — Tớ vừa chạy bộ.*
- Your eyes are red. Have you **been crying**? · *Mắt bạn đỏ quá. Bạn vừa khóc à?*

**Bước 4. Một số động từ không thêm -ing** Động từ chỉ trạng thái như **know**, **like**, **want**, **have** (sở hữu) thường dùng hiện tại hoàn thành thường, không thêm -ing.

- ✗ ~~I've been knowing her for years.~~ → ✓ I**'ve known** her for years. · *Tớ quen bạn ấy nhiều năm rồi.*

**Mẹo nhớ.** Vẫn đang làm, hoặc vừa dừng → **have been + -ing**. Đếm số việc đã xong (ba cuốn sách) → have + quá khứ phân từ.

### Quá khứ hoàn thành (Past perfect)

**Hiểu ý trước.** Khi kể chuyện quá khứ, thì **quá khứ hoàn thành** cho biết việc nào xảy ra **trước nữa**: When I arrived, the film had started. (Khi tớ đến thì phim đã bắt đầu rồi.)

**Bước 1. had + quá khứ phân từ** Dùng **had** với mọi chủ ngữ, rồi đến **quá khứ phân từ**. Viết gọn: I'd, she'd.

- She **had** already **eaten**. · *Bạn ấy đã ăn rồi (trước lúc đó).*
- We**'d finished** our homework. · *Chúng tớ đã làm xong bài tập (trước lúc đó).*

**Bước 2. Hai việc trong quá khứ: việc nào trước?** Việc xảy ra trước → **quá khứ hoàn thành**. Việc xảy ra sau → **quá khứ đơn**.

- When I **got** to the station, the train **had left**. · *Khi tớ đến ga thì tàu đã chạy mất rồi.*
- I **couldn't** get in because I **had lost** my key. · *Tớ không vào được vì tớ đã làm mất chìa khóa.*

**Bước 3. So sánh: had left / left** Đổi thì là đổi cả câu chuyện.

- When I arrived, Tom **had left**. (He wasn't there.) · *Khi tớ đến thì Tom đã đi rồi. (Không gặp được.)*
- When I arrived, Tom **left**. (I came, then he went.) · *Khi tớ đến thì Tom đi. (Tớ đến, rồi cậu ấy mới đi.)*

**Bước 4. Những từ hay đi kèm** Thì này hay đi với **already**, **just**, **never… before**, **by the time** (trước lúc), **after**.

- I **had never seen** snow **before** that trip. · *Trước chuyến đi đó tớ chưa bao giờ thấy tuyết.*
- **By the time** we arrived, the shop **had closed**. · *Lúc chúng tớ đến thì cửa hàng đã đóng cửa.*

**Mẹo nhớ.** Hai việc trong quá khứ? Thêm **had** vào việc xảy ra trước.

### Used to và would cho thói quen trong quá khứ (Used to and would for past habits)

**Hiểu ý trước.** **used to** nói về điều **ngày xưa đúng, bây giờ không còn nữa**: I used to be afraid of the dark. (Hồi trước tớ sợ bóng tối, giờ thì hết rồi.)

**Bước 1. used to + động từ** Dùng **used to** + động từ nguyên dạng cho thói quen cũ hoặc trạng thái cũ. Giống nhau với mọi chủ ngữ.

- I **used to** play with dolls. · *Hồi nhỏ tớ hay chơi búp bê.*
- There **used to** be a cinema here. · *Ngày trước ở đây từng có một rạp chiếu phim.*

**Bước 2. Phủ định và câu hỏi: use to** Sau **didn't** và **Did**, viết **use to** (không có d).

- I **didn't use to** like vegetables. · *Hồi trước tớ không thích ăn rau.*
- **Did** you **use to** live in Hanoi? · *Trước đây bạn có sống ở Hà Nội không?*

**Bước 3. would: chỉ cho hành động lặp lại** **would** cũng kể được thói quen cũ, nhưng chỉ dùng cho hành động lặp đi lặp lại, không dùng cho trạng thái (be, have, like, live).

- Every summer, Grandpa **would take** us fishing. · *Hè nào ông cũng dẫn chúng tớ đi câu cá.*
- ✗ ~~I would be shy when I was little.~~ → ✓ I **used to be** shy when I was little. · *Hồi nhỏ tớ nhút nhát lắm.*

**Bước 4. Khác với be used to** **be used to** + -ing nghĩa là “đã quen với”, và nói về hiện tại.

- I **used to get up** at six. (in the past) · *Trước đây tớ hay dậy lúc sáu giờ. (giờ không còn)*
- I**'m used to getting up** at six. (it's normal for me) · *Tớ đã quen dậy lúc sáu giờ. (bây giờ)*

**Mẹo nhớ.** **used to** = “ngày xưa thế, giờ thì không”. **would** chỉ dùng cho hành động, không dùng cho trạng thái.

### Dự đoán và tương lai tiếp diễn (Predictions and the future continuous)

**Hiểu ý trước.** Có hai cách đoán tương lai: theo ý kiến riêng (**will**) hoặc dựa vào điều đang thấy (**going to**). Thì **tương lai tiếp diễn** cho biết một việc **đang diễn ra** vào một lúc trong tương lai.

**Bước 1. will: ý kiến riêng** Dùng **will** với những từ như I think, I'm sure, probably (có lẽ), maybe.

- I think our team **will** win. · *Tớ nghĩ đội mình sẽ thắng.*
- It **will probably** be cold tomorrow. · *Ngày mai có lẽ trời sẽ lạnh.*

**Bước 2. going to: nhìn thấy dấu hiệu** Dùng **going to** khi điều đang thấy cho biết việc sắp xảy ra.

- Look at the sky! It**'s going to** snow. · *Nhìn trời kìa! Sắp có tuyết rồi.*
- The glass is at the edge. It**'s going to** fall! · *Cái cốc ở sát mép bàn. Nó sắp rơi đấy!*

**Bước 3. will be + động từ-ing: đang làm dở lúc đó** Dùng **will be** + -ing cho việc sẽ đang diễn ra vào một thời điểm trong tương lai.

- This time tomorrow, I**'ll be flying** to Seoul. · *Giờ này ngày mai, tớ sẽ đang bay tới Seoul.*
- Don't call at eight. We**'ll be having** dinner. · *Đừng gọi lúc tám giờ nhé. Lúc đó nhà tớ đang ăn tối.*

**Mẹo nhớ.** Ý kiến riêng → **will**. Thấy dấu hiệu → **going to**. Đang làm dở vào lúc đó → **will be + -ing**.

### Câu điều kiện loại 2 và loại 3 (Second and third conditionals)

**Hiểu ý trước.** Các câu **if** này nói về điều **không có thật**: tưởng tượng ở hiện tại, tương lai (loại 2), hoặc tưởng tượng về quá khứ không thể thay đổi (loại 3).

**Bước 1. Loại 2: tưởng tượng ở hiện tại** **If** + quá khứ đơn, **would** + động từ. Dạng quá khứ ở đây không chỉ thời gian, mà chỉ điều **không có thật**.

- **If** I **had** wings, I **would fly** to school. · *Nếu tớ có cánh, tớ sẽ bay đến trường.*
- **If** I **won** a lot of money, I**'d buy** a horse. · *Nếu tớ trúng nhiều tiền, tớ sẽ mua một con ngựa.*

**Bước 2. If I were you** Trong câu loại 2 có thể dùng **were** với mọi chủ ngữ. **If I were you…** (Nếu tớ là bạn…) dùng để khuyên.

- **If I were you**, I**'d** tell the teacher. · *Nếu tớ là bạn, tớ sẽ nói với cô giáo.*

**Bước 3. Loại 3: tưởng tượng về quá khứ** **If** + had + quá khứ phân từ, **would have** + quá khứ phân từ. Nói về việc đã không xảy ra.

- **If** I **had studied**, I **would have passed**. · *Nếu tớ đã học bài thì tớ đã làm được bài rồi. (Nhưng tớ không học.)*
- **If** we **hadn't missed** the bus, we **wouldn't have been** late. · *Nếu không lỡ xe buýt thì chúng tớ đã không bị muộn.*

**Bước 4. Không dùng would trong phần if** **would** nằm ở phần kết quả, không đứng sau if.

- ✗ ~~If I would have time, I would help you.~~ → ✓ If I **had** time, I would help you. · *Nếu tớ có thời gian, tớ sẽ giúp bạn.*

**Mẹo nhớ.** Tưởng tượng hiện tại → if + quá khứ, **would**. Tưởng tượng quá khứ → if + had done, **would have** done.

### Câu bị động đơn (The simple passive)

**Hiểu ý trước.** Trong câu **bị động**, người hoặc vật **chịu tác động** đứng đầu câu. Dùng khi không biết, hoặc không cần nói, ai làm việc đó: My bike was stolen. (Xe đạp của tớ bị lấy cắp.)

**Bước 1. be + quá khứ phân từ** Hiện tại: **is / are** + quá khứ phân từ
  - Quá khứ: **was / were** + quá khứ phân từ

- English **is spoken** in many countries. · *Tiếng Anh được nói ở nhiều nước.*
- This house **was built** in 1990. · *Ngôi nhà này được xây năm 1990.*

**Bước 2. Câu chủ động → câu bị động** Tân ngữ (người, vật chịu tác động) của câu chủ động trở thành chủ ngữ của câu bị động.

- Someone **cleans** the classroom every day. → The classroom **is cleaned** every day. · *Lớp học được dọn dẹp mỗi ngày.*

**Bước 3. by: chỉ khi cần nói ai làm** Chỉ thêm **by** + người làm khi điều đó có ích hoặc thú vị.

- This picture **was painted by** my grandmother. · *Bức tranh này do bà tớ vẽ.*
- ✗ ~~My bike was stolen by someone.~~ → ✓ My bike **was stolen**. · *Xe đạp của tớ bị lấy cắp.*

**Bước 4. Đừng quên be** Thiếu is, are, was, were thì câu không phải bị động.

- ✗ ~~The letter sent yesterday.~~ → ✓ The letter **was sent** yesterday. · *Lá thư đã được gửi hôm qua.*

**Mẹo nhớ.** **Bị động** = **be** + quá khứ phân từ. Không quan trọng ai làm? Bỏ by đi.

### Câu tường thuật: câu kể và câu hỏi (Reported speech: statements and questions)

**Hiểu ý trước.** **Câu tường thuật** là kể lại lời người khác nói, không dùng ngoặc kép: Lan said, “I'm tired.” → Lan said she was tired. (Lan nói rằng bạn ấy mệt.)

**Bước 1. Lùi thì một bước** Sau said hoặc told, động từ thường **lùi một thì**.
  - am / is → was · are → were
  - work → worked · will → would · can → could
  - have worked → had worked

- “I **like** pizza.” → He said he **liked** pizza. · *Cậu ấy nói rằng cậu ấy thích pizza.*
- “I **will** help you.” → She said she **would** help me. · *Bạn ấy nói sẽ giúp tớ.*

**Bước 2. Đổi người và từ chỉ thời gian** Đổi đại từ cho hợp với người kể, đổi từ chỉ thời gian cho hợp với thời điểm kể.
  - I → he / she · my → his / her
  - now → then · today → that day
  - tomorrow → the next day · yesterday → the day before

- “I'm busy **today**.” → Mai said **she** was busy **that day**. · *Mai nói hôm đó bạn ấy bận.*

**Bước 3. say hay tell?** **tell** phải có người nghe theo sau: told **me**. **say** thì không: said that.

- ✗ ~~He said me he was hungry.~~ → ✓ He **told** me he was hungry. · *Cậu ấy nói với tớ là cậu ấy đói.*

**Bước 4. Tường thuật câu hỏi** Câu hỏi có/không dùng **if** (hoặc whether); câu hỏi có từ để hỏi thì giữ từ đó. Sau đó viết theo **trật tự câu kể**: không có do/does, không có dấu hỏi.

- “Do you like it?” → She asked **if I liked** it. · *Bạn ấy hỏi tớ có thích nó không.*
- ✗ ~~He asked where did I live.~~ → ✓ He asked where **I lived**. · *Cậu ấy hỏi tớ sống ở đâu.*

**Mẹo nhớ.** Tường thuật = lùi một thì, đổi đại từ, đổi từ chỉ thời gian, và câu hỏi viết theo trật tự câu kể.

### Suy đoán: must, can't, might (Deduction: must, can't, might)

**Hiểu ý trước.** Giống thám tử, ta đoán điều gì đúng dựa vào manh mối: He must be tired. (Chắc chắn cậu ấy mệt.) He can't be hungry. (Chắc chắn không đói.) He might be at home. (Có thể cậu ấy ở nhà.)

**Bước 1. must: chắc chắn là đúng** Dùng **must** + động từ khi manh mối khiến bạn chắc chắn.

- You've walked all day. You **must be** tired. · *Bạn đi bộ cả ngày. Chắc chắn bạn mệt lắm.*
- The lights are on. They **must be** at home. · *Đèn đang sáng. Chắc chắn họ có ở nhà.*

**Bước 2. can't: chắc chắn là không đúng** Khi chắc chắn điều gì **không** đúng, dùng **can't**, không dùng mustn't.

- He just ate a big lunch. He **can't be** hungry. · *Cậu ấy vừa ăn trưa no. Không thể nào đói được.*
- ✗ ~~That mustn't be Tom. He's in Da Nang.~~ → ✓ That **can't be** Tom. He's in Da Nang. · *Đó không thể là Tom được. Cậu ấy đang ở Đà Nẵng.*

**Bước 3. might, may, could: có thể** Khi không chắc chắn, dùng **might**, **may** hoặc **could** (có thể).

- Where's Lan? — She **might be** in the library. · *Lan đâu rồi? — Có thể bạn ấy ở thư viện.*
- Take a coat. It **could be** cold later. · *Mang áo khoác đi. Lát nữa có thể trời lạnh.*

**Mẹo nhớ.** Chắc chắn có → **must**. Chắc chắn không → **can't**. Không chắc → **might / may / could**.

### Tiếc nuối và khả năng trong quá khứ: should have, might have, could have (Should have, might have, could have)

**Hiểu ý trước.** Đôi khi ta nhìn lại quá khứ và nghĩ việc gì lẽ ra nên làm, hoặc việc gì có thể đã xảy ra: I should have brought an umbrella! (Lẽ ra tớ nên mang ô!)

**Bước 1. should have + quá khứ phân từ: tiếc nuối** Nghĩa là: lẽ ra nên làm, nhưng đã không làm.

- I **should have studied** more. · *Lẽ ra tớ nên học nhiều hơn.*
- You **should have called** me! · *Lẽ ra bạn nên gọi cho tớ!*

**Bước 2. shouldn't have: đã làm sai** Nghĩa là: đã làm rồi, và đó là việc không nên.

- I **shouldn't have eaten** so much cake. · *Lẽ ra tớ không nên ăn nhiều bánh như vậy.*

**Bước 3. might have / could have: có thể đã xảy ra** Dùng để đoán về quá khứ khi không chắc chắn.

- Tom is late. He **might have missed** the bus. · *Tom đến muộn. Có thể cậu ấy đã lỡ xe buýt.*
- Be careful! You **could have fallen**. · *Cẩn thận chứ! Suýt nữa bạn đã ngã rồi.*

**Bước 4. have, không phải of** Khi nói, should've nghe giống “should of”, nhưng luôn viết là **have**.

- ✗ ~~I should of listened.~~ → ✓ I **should have** listened. · *Lẽ ra tớ nên nghe lời.*

**Mẹo nhớ.** Tiếc nuối → **should have** done. Đoán về quá khứ → **might / could have** done.

### Bắt buộc và lời khuyên: must, have to, ought to, need to (Must, have to, ought to, need to)

**Hiểu ý trước.** Những từ này cho biết một việc cần thiết đến mức nào: quy định mạnh, quy định từ bên ngoài, lời khuyên, hay hoàn toàn không cần.

**Bước 1. must và have to** **must** là bắt buộc mạnh, thường do người nói đặt ra hoặc ghi trên biển báo. **have to** là quy định từ bên ngoài (trường học, công việc, luật lệ).

- I **must** remember Mum's birthday. · *Tớ nhất định phải nhớ sinh nhật mẹ.*
- We **have to** wear a uniform at school. · *Ở trường chúng tớ phải mặc đồng phục.*

**Bước 2. mustn't và don't have to** **mustn't** = không được phép. **don't have to** = không cần thiết.

- You **mustn't** use your phone in the test. · *Không được dùng điện thoại trong giờ kiểm tra.*
- You **don't have to** come. It's up to you. · *Bạn không cần phải đến đâu. Tùy bạn.*

**Bước 3. ought to = should** **ought to** + động từ dùng để khuyên, giống **should**, nhưng trang trọng hơn một chút.

- You **ought to** drink more water. · *Bạn nên uống nhiều nước hơn.*

**Bước 4. need to / don't need to** **need to** = cần phải. **don't need to** = không cần.

- I **need to** charge my phone. · *Tớ cần sạc điện thoại.*
- You **don't need to** bring food. We have lots. · *Bạn không cần mang đồ ăn. Bọn tớ có nhiều rồi.*

**Mẹo nhớ.** **mustn't** = cấm. **don't have to / don't need to** = không cần. **should / ought to** = lời khuyên.

### Câu hỏi đuôi (Question tags)

**Hiểu ý trước.** **Câu hỏi đuôi** là câu hỏi ngắn ở cuối câu, dùng để xác nhận hoặc mời người nghe đồng ý, giống “…, phải không?”: It's cold, isn't it? (Trời lạnh nhỉ?)

**Bước 1. Câu khẳng định → đuôi phủ định** Lặp lại trợ động từ (be, have, can, will…) và đại từ, nhưng **ngược dấu**: khẳng định thì đuôi phủ định.

- You're new here, **aren't you**? · *Bạn mới đến đây, phải không?*
- She can swim, **can't she**? · *Bạn ấy biết bơi, phải không?*

**Bước 2. Câu phủ định → đuôi khẳng định** Câu phủ định thì đuôi khẳng định.

- He isn't here, **is he**? · *Cậu ấy không có ở đây, phải không?*
- You won't tell anyone, **will you**? · *Bạn sẽ không kể với ai chứ?*

**Bước 3. Không có trợ động từ? Dùng do, does, did** Câu ở hiện tại đơn và quá khứ đơn dùng do, does, did ở phần đuôi.

- You like pizza, **don't you**? · *Bạn thích pizza, phải không?*
- They went home, **didn't they**? · *Họ về nhà rồi, phải không?*

**Bước 4. Đuôi đặc biệt** I am → **aren't I?**
  - Let's… → **shall we?**
  - Câu mệnh lệnh (Open the door) → **will you?**

- I'm late, **aren't I**? · *Tớ đến muộn, phải không?*
- Let's go, **shall we**? · *Mình đi nhé?*

**Mẹo nhớ.** Chép trợ động từ, đảo dấu. Xuống giọng → chỉ để xác nhận. Lên giọng → hỏi thật.

## B2

### Câu điều kiện hỗn hợp (Mixed conditionals)

**Hiểu ý trước.** Câu **điều kiện hỗn hợp** trộn hai mốc thời gian: tưởng tượng quá khứ khác đi thì **bây giờ** sẽ khác, hoặc tưởng tượng hiện tại khác đi thì **quá khứ** đã khác.

**Bước 1. Điều kiện quá khứ → kết quả bây giờ** **If** + had + quá khứ phân từ, **would** + động từ (bây giờ).

- **If** I **had gone** to bed early, I **wouldn't be** tired now. · *Nếu tối qua tớ đi ngủ sớm thì bây giờ tớ đã không mệt.*
- **If** she **had taken** the map, we **wouldn't be** lost. · *Nếu bạn ấy mang bản đồ thì giờ chúng ta đã không bị lạc.*

**Bước 2. Điều kiện bây giờ → kết quả trong quá khứ** **If** + quá khứ đơn (điều vẫn đúng đến nay), **would have** + quá khứ phân từ (quá khứ).

- **If** I **were** braver, I **would have said** yes. · *Nếu tớ dũng cảm hơn thì tớ đã đồng ý rồi.*
- **If** he **spoke** French, he **would have understood** the guide. · *Nếu cậu ấy biết tiếng Pháp thì cậu ấy đã hiểu hướng dẫn viên.*

**Bước 3. Tìm từ chỉ thời gian** Các từ như **now**, **today**, **yesterday**, **last year** cho biết mỗi phần thuộc mốc thời gian nào.

- ✗ ~~If I had won the game, I would have been happy now.~~ → ✓ If I had won the game, I **would be** happy now. · *Nếu tớ thắng trận đó thì bây giờ tớ đã vui rồi.*

**Mẹo nhớ.** Hỏi “lúc nào?” cho từng nửa câu. Nửa quá khứ → had done. Nửa bây giờ → would do.

### Wish và if only (Wish and if only)

**Hiểu ý trước.** Dùng **wish** để nói mình mong mọi thứ khác đi. Động từ sau wish **lùi về quá khứ một bước**.

**Bước 1. wish + quá khứ đơn: điều ước ở hiện tại** Không thích tình huống hiện tại, dùng **quá khứ đơn** sau wish.

- I **wish** I **had** a dog. (I don't have one.) · *Ước gì tớ có một con chó. (Nhưng tớ không có.)*
- I **wish** I **were** taller. · *Ước gì tớ cao hơn.*

**Bước 2. wish + quá khứ hoàn thành: tiếc về quá khứ** Tiếc nuối về quá khứ, dùng had + quá khứ phân từ.

- I **wish** I **had studied** harder. · *Giá mà tớ đã học chăm hơn.*
- She **wishes** she **hadn't said** that. · *Bạn ấy ước mình đã không nói câu đó.*

**Bước 3. wish + would: mong ai đó thay đổi** Dùng **would** khi muốn người khác hoặc điều khác thay đổi. Không nói “I wish I would”.

- I **wish** it **would** stop raining. · *Ước gì trời tạnh mưa.*
- I **wish** you **would** listen to me. · *Ước gì bạn chịu nghe tớ.*

**Bước 4. if only: điều ước mạnh hơn** **If only** dùng giống wish, nhưng cảm xúc mạnh hơn (giá mà…).

- **If only** I **knew** the answer! · *Giá mà tớ biết câu trả lời!*
- ✗ ~~I wish I can fly.~~ → ✓ I wish I **could** fly. · *Ước gì tớ bay được.*

**Mẹo nhớ.** Ước về hiện tại → quá khứ đơn. Tiếc về quá khứ → had done. Mong người khác thay đổi → would.

### Bị động ở mọi thì và với động từ khuyết thiếu (Passives in every tense and with modals)

**Hiểu ý trước.** Câu **bị động** dùng được với mọi thì. Bí quyết: chỉ đổi dạng của **be**, còn **quá khứ phân từ** giữ nguyên.

**Bước 1. Tiếp diễn: being** is / are / was / were + **being** + quá khứ phân từ

- A new school **is being built** near my house. · *Một ngôi trường mới đang được xây gần nhà tớ.*
- The road **was being repaired** when we drove past. · *Con đường đang được sửa khi chúng tớ đi qua.*

**Bước 2. Hoàn thành: been** have / has / had + **been** + quá khứ phân từ

- The tickets **have been sold** out. · *Vé đã được bán hết.*
- The cake **had been eaten** before I arrived. · *Bánh đã bị ăn hết trước khi tớ đến.*

**Bước 3. Tương lai và động từ khuyết thiếu: be** will / can / must / should + **be** + quá khứ phân từ

- The results **will be announced** tomorrow. · *Kết quả sẽ được công bố vào ngày mai.*
- This form **must be signed** by a parent. · *Đơn này phải được bố hoặc mẹ ký.*
- ✗ ~~The homework must be finish today.~~ → ✓ The homework must be **finished** today. · *Bài tập phải được làm xong trong hôm nay.*

**Mẹo nhớ.** Xác định thì, chia thì đó cho **be**, rồi thêm quá khứ phân từ.

### Mệnh đề quan hệ xác định và không xác định (Defining and non-defining relative clauses)

**Hiểu ý trước.** **Mệnh đề quan hệ** cho biết thêm về một danh từ. Có loại cho biết **là ai, cái nào** (không có dấu phẩy). Có loại chỉ **thêm thông tin phụ** (có dấu phẩy).

**Bước 1. Các từ nối: who, which, that, whose, where** who = người · which = vật
  - that = người hoặc vật (chỉ khi không có dấu phẩy)
  - whose = của ai · where = nơi chốn

- The girl **who** sits next to me is from Hue. · *Bạn gái ngồi cạnh tớ đến từ Huế.*
- That's the boy **whose** dog bit me. · *Đó là cậu bé có con chó đã cắn tớ.*
- This is the park **where** we met. · *Đây là công viên nơi chúng mình gặp nhau.*

**Bước 2. Cái nào? Không có dấu phẩy** Mệnh đề **xác định** cho biết người hoặc vật nào. Bỏ nó đi thì câu không rõ nghĩa.

- The book **that** I borrowed is very funny. · *Cuốn sách mà tớ mượn rất buồn cười.*

**Bước 3. Thông tin thêm: có dấu phẩy** Mệnh đề **không xác định** thêm thông tin phụ, đặt giữa hai dấu phẩy. Dùng who hoặc which, không bao giờ dùng that.

- My grandma, **who** is 80, still rides a bike. · *Bà tớ, năm nay 80 tuổi, vẫn đi xe đạp.*
- ✗ ~~Hanoi, that is the capital, is very busy.~~ → ✓ Hanoi, **which** is the capital, is very busy. · *Hà Nội, thủ đô của Việt Nam, rất nhộn nhịp.*

**Bước 4. Lược bỏ từ nối** Trong mệnh đề xác định, có thể bỏ who, which, that khi nó là **tân ngữ** (theo sau là một chủ ngữ khác).

- The film (**that**) we watched was great. · *Bộ phim chúng tớ xem rất hay.*

**Mẹo nhớ.** Có dấu phẩy = thông tin phụ = who hoặc which, không dùng that.

### Tương lai hoàn thành và tương lai hoàn thành tiếp diễn (Future perfect and future perfect continuous)

**Hiểu ý trước.** Hãy tưởng tượng bạn đứng ở tương lai và nhìn lại. Thì **tương lai hoàn thành** nói việc gì **sẽ xong** trước lúc đó: By June I will have finished the book. (Trước tháng Sáu tớ sẽ đọc xong cuốn sách.)

**Bước 1. will have + quá khứ phân từ** Dùng cho việc sẽ hoàn thành **trước** một thời điểm trong tương lai.

- I **will have finished** my homework by eight. · *Trước tám giờ tớ sẽ làm xong bài tập.*
- The film **will have started** by the time we arrive. · *Lúc chúng mình đến thì phim đã bắt đầu rồi.*

**Bước 2. by: không muộn hơn** Thì này hay đi với **by** + thời gian, hoặc **by the time** + hiện tại đơn.

- **By** next year, I**'ll have learned** 1,000 words. · *Trước năm sau, tớ sẽ học được 1.000 từ.*
- ✗ ~~By the time you will come, I will have left.~~ → ✓ By the time you **come**, I will have left. · *Lúc bạn đến thì tớ đã đi rồi.*

**Bước 3. will have been + động từ-ing: được bao lâu** Dùng để nói một hoạt động sẽ kéo dài được bao lâu tính đến một thời điểm trong tương lai.

- In May, I **will have been learning** English for five years. · *Đến tháng Năm, tớ sẽ học tiếng Anh được năm năm.*

**Mẹo nhớ.** Nhìn lại từ tương lai: **will have done** = sẽ xong trước lúc đó.

### Các thì dùng để kể chuyện (Narrative tenses)

**Hiểu ý trước.** Một câu chuyện hay dùng các thì quá khứ khác nhau cho từng việc: sự việc chính, bối cảnh, và những gì xảy ra trước đó.

**Bước 1. Quá khứ đơn: sự việc chính** Các sự việc theo thứ tự, việc này nối tiếp việc kia.

- I **opened** the door, **saw** a cat and **laughed**. · *Tớ mở cửa, thấy một con mèo và bật cười.*

**Bước 2. Quá khứ tiếp diễn: bối cảnh** Những gì đang diễn ra xung quanh sự việc chính.

- It **was raining** and the wind **was blowing**. · *Trời đang mưa và gió đang thổi.*

**Bước 3. Quá khứ hoàn thành: trước đó nữa** Việc xảy ra trước thời điểm câu chuyện. Quá khứ hoàn thành tiếp diễn cho một hoạt động kéo dài trước đó.

- The cat **had climbed** in through the window. · *Con mèo đã trèo vào qua cửa sổ (từ trước).*
- Her eyes were red. She **had been crying**. · *Mắt bạn ấy đỏ hoe. Bạn ấy đã khóc (một lúc lâu trước đó).*

**Bước 4. Từ nối cho biết thứ tự** when (khi), while / as (trong khi), after (sau khi), before (trước khi), by the time (trước lúc)

- **While** I **was walking** home, I **found** a wallet. · *Trong lúc đang đi bộ về nhà, tớ nhặt được một cái ví.*
- **By the time** the police **arrived**, the thief **had run** away. · *Lúc cảnh sát đến thì tên trộm đã chạy mất.*

**Mẹo nhớ.** Sự việc → **quá khứ đơn**. Bối cảnh → was -ing. Trước đó → had done.

### Suy đoán về quá khứ: must have, can't have, needn't have (Speculating about the past: must have, can't have, needn't have)

**Hiểu ý trước.** Giống thám tử xem manh mối, ta đoán việc gì đã xảy ra: must have (chắc chắn đã), can't have (chắc chắn không), might have (có thể đã).

**Bước 1. must have: chắc chắn đã xảy ra** **must have** + quá khứ phân từ.

- The ground is wet. It **must have rained**. · *Mặt đất ướt. Chắc chắn trời đã mưa.*

**Bước 2. can't have: chắc chắn không xảy ra** **can't have** (hoặc couldn't have) + quá khứ phân từ.

- She **can't have seen** me. She didn't say hello. · *Chắc chắn bạn ấy không nhìn thấy tớ. Bạn ấy đâu có chào.*
- ✗ ~~He mustn't have heard the bell.~~ → ✓ He **can't have heard** the bell. · *Chắc chắn cậu ấy không nghe thấy chuông.*

**Bước 3. might / may / could have: có thể đã** Dùng khi không chắc chắn.

- Tom isn't here. He **might have gone** home. · *Tom không có ở đây. Có thể cậu ấy đã về nhà.*

**Bước 4. needn't have: đã làm nhưng không cần** **needn't have** + quá khứ phân từ: đã làm rồi, nhưng hóa ra không cần.

- I **needn't have taken** an umbrella. It was sunny all day. · *Lẽ ra tớ không cần mang ô. Trời nắng cả ngày.*

**Mẹo nhớ.** Chắc có → **must have**. Chắc không → **can't have**. Có thể → **might have**. Không cần → **needn't have**.

### Động từ tường thuật (Reporting verbs)

**Hiểu ý trước.** Thay vì lúc nào cũng dùng “said”, ta có thể dùng động từ cho biết **ý** người nói: promise (hứa), refuse (từ chối), warn (cảnh báo), suggest (gợi ý)… Mỗi động từ có một cấu trúc riêng.

**Bước 1. động từ + to + động từ** **promise** (hứa), **refuse** (từ chối), **offer** (đề nghị giúp), **agree** (đồng ý) + to + động từ.

- He **promised to call** me. · *Cậu ấy hứa sẽ gọi cho tớ.*
- She **refused to eat** the soup. · *Bạn ấy không chịu ăn món súp.*

**Bước 2. động từ + người + to + động từ** **tell** (bảo), **ask** (nhờ), **advise** (khuyên), **warn** (cảnh báo), **remind** (nhắc) + người + to + động từ.

- Mum **reminded me to take** my coat. · *Mẹ nhắc tớ mang áo khoác.*
- The teacher **warned us not to be** late. · *Cô giáo cảnh báo chúng tớ không được đến muộn.*

**Bước 3. động từ + -ing** **suggest** (gợi ý), **admit** (thừa nhận), **deny** (phủ nhận) + -ing. **apologise for** + -ing (xin lỗi vì). **accuse** + người + **of** + -ing (buộc tội ai đã…).

- Nam **admitted breaking** the window. · *Nam thừa nhận đã làm vỡ cửa sổ.*
- She **apologised for being** late. · *Bạn ấy xin lỗi vì đến muộn.*
- ✗ ~~He suggested to go to the beach.~~ → ✓ He suggested **going** to the beach. · *Cậu ấy gợi ý đi biển.*

**Mẹo nhớ.** Học mỗi động từ tường thuật kèm cấu trúc của nó, như một cụm: promise **to**, remind someone **to**, suggest **-ing**.

### Danh động từ hay động từ nguyên mẫu có to (Gerund or infinitive)

**Hiểu ý trước.** Khi một động từ đứng sau động từ khác, động từ thứ hai có dạng **-ing** hoặc **to** + động từ. Chọn dạng nào là tùy động từ thứ nhất.

**Bước 1. Động từ + -ing** enjoy (thích), avoid (tránh), finish (làm xong), mind (phiền), keep (cứ, tiếp tục), suggest (gợi ý), practise (luyện tập) + -ing

- I **enjoy reading** comics. · *Tớ thích đọc truyện tranh.*
- She **kept talking** in class. · *Bạn ấy cứ nói chuyện trong lớp.*

**Bước 2. Động từ + to + động từ** decide (quyết định), hope (hy vọng), plan (dự định), want (muốn), refuse (từ chối), manage (xoay xở được), learn (học) + to + động từ

- We **decided to stay** at home. · *Chúng tớ quyết định ở nhà.*
- I **managed to finish** on time. · *Tớ đã kịp làm xong đúng giờ.*

**Bước 3. Cùng động từ, khác nghĩa** stop doing = bỏ hẳn · stop to do = dừng lại để làm việc khác
  - remember to do = nhớ phải làm · remember doing = nhớ là đã làm

- He **stopped eating** sweets. (He quit.) · *Cậu ấy bỏ ăn kẹo rồi.*
- He **stopped to buy** some water. (He paused.) · *Cậu ấy dừng lại để mua nước.*
- **Remember to lock** the door! · *Nhớ khóa cửa nhé!*

**Bước 4. Sau giới từ: luôn dùng -ing** Sau giới từ như **of**, **about**, **for**, **at**, **without**, luôn dùng -ing.

- ✗ ~~I'm good at draw.~~ → ✓ I'm good at **drawing**. · *Tớ vẽ giỏi.*
- Thanks **for helping** me. · *Cảm ơn bạn đã giúp tớ.*

**Mẹo nhớ.** Học mỗi động từ kèm “bạn đồng hành”: enjoy **-ing**, decide **to**. Sau giới từ → luôn **-ing**.

### Nối ý: tương phản, nguyên nhân và kết quả (Linking ideas: contrast, cause and result)

**Hiểu ý trước.** Từ nối giúp ghép ý và cho biết các ý liên quan thế nào: tương phản (nhưng), nguyên nhân (vì) hay kết quả (nên). Văn viết trang trọng có nhiều từ nối hơn.

**Bước 1. Tương phản: although / despite** **although** / even though (mặc dù) + một mệnh đề đầy đủ (chủ ngữ + động từ).
  - **despite** / in spite of (mặc dù) + danh từ hoặc -ing.

- **Although** it was raining, we played football. · *Mặc dù trời mưa, chúng tớ vẫn đá bóng.*
- **Despite** the rain, we played football. · *Bất chấp trời mưa, chúng tớ vẫn đá bóng.*
- ✗ ~~Despite it was raining, we played.~~ → ✓ **Although** it was raining, we played. · *Mặc dù trời mưa, chúng tớ vẫn chơi.*

**Bước 2. Tương phản giữa hai câu: however** **however**, **nevertheless** (tuy nhiên) đứng đầu câu mới (hoặc sau dấu chấm phẩy) và có dấu phẩy theo sau. **whereas**, **while** dùng để so sánh hai điều khác nhau.

- The test was hard. **However**, everyone passed. · *Bài kiểm tra khó. Tuy nhiên, ai cũng qua.*
- I like tea, **whereas** my sister likes coffee. · *Tớ thích trà, còn chị tớ thích cà phê.*

**Bước 3. Nguyên nhân: because / because of** **because** / since / as (vì) + mệnh đề.
  - **because of** / due to (vì, do) + danh từ.

- The match was stopped **because of** the storm. · *Trận đấu bị dừng vì cơn bão.*

**Bước 4. Kết quả: so / therefore** **so** nối hai vế trong một câu. **therefore**, **as a result**, **consequently** (vì vậy, do đó) trang trọng hơn, thường đứng đầu câu mới.

- The bus was late. **As a result**, we missed the start. · *Xe buýt đến muộn. Vì vậy, chúng tớ lỡ phần mở đầu.*

**Mẹo nhớ.** Theo sau là mệnh đề đầy đủ → although / because. Chỉ có danh từ hoặc -ing → despite / because of.

### Mệnh đề phân từ (Participle clauses)

**Hiểu ý trước.** **Mệnh đề phân từ** giúp câu ngắn gọn hơn: bỏ chủ ngữ và dùng dạng -ing hoặc quá khứ phân từ: Walking home, I met Ana. (Trên đường đi bộ về nhà, tớ gặp Ana.)

**Bước 1. -ing: hành động chủ động** Dùng -ing khi chủ ngữ **tự làm** hành động. Hai vế phải có **cùng chủ ngữ**.

- **Walking** home, I met Ana. (= While I was walking home…) · *Trên đường đi bộ về nhà, tớ gặp Ana.*
- **Feeling** tired, she went to bed early. · *Thấy mệt, bạn ấy đi ngủ sớm.*

**Bước 2. Quá khứ phân từ: nghĩa bị động** Dùng quá khứ phân từ khi chủ ngữ **chịu tác động**.

- **Built** in 1900, the hotel is very famous. · *Được xây năm 1900, khách sạn này rất nổi tiếng.*

**Bước 3. Having + quá khứ phân từ: việc trước, việc sau** **Having** + quá khứ phân từ cho biết một việc đã xong rồi mới đến việc kia.

- **Having finished** my homework, I went out to play. · *Làm xong bài tập, tớ ra ngoài chơi.*

**Bước 4. Cẩn thận: phải cùng chủ ngữ** Nếu hai vế khác chủ ngữ, câu sẽ sai nghĩa và nghe rất lạ.

- ✗ ~~Walking to school, the rain started.~~ → ✓ Walking to school, **I** got caught in the rain. · *Đang đi bộ đến trường thì tớ gặp mưa.*

**Mẹo nhớ.** Ai làm hành động? Chủ ngữ tự làm → **-ing**. Chủ ngữ chịu tác động → **quá khứ phân từ**.

### Danh từ hóa trong văn viết trang trọng (Nominalisation for formal writing)

**Hiểu ý trước.** Trong văn viết trang trọng (báo cáo, bài luận), ta hay chuyển động từ và tính từ thành **danh từ**. Cách này giúp câu gọn và trang trọng hơn.

**Bước 1. Động từ, tính từ → danh từ** Nhiều danh từ được tạo bằng các đuôi như -ment, -tion, -ance, -ity.
  - develop → development (sự phát triển)
  - decide → decision (quyết định)
  - important → importance (tầm quan trọng)
  - popular → popularity (sự phổ biến)

- The town **developed** quickly. → The quick **development** of the town… · *Sự phát triển nhanh chóng của thị trấn…*

**Bước 2. Câu ngắn gọn, trang trọng hơn** Danh từ có thể làm chủ ngữ, đi với các động từ như **cause** (gây ra), **lead to** (dẫn đến), **result in** (dẫn tới kết quả).

- Prices rose sharply, which worried shoppers. → **The sharp rise in prices** worried shoppers. · *Việc giá cả tăng mạnh khiến người mua lo lắng.*
- **The closure of** the bridge **led to** long traffic jams. · *Việc đóng cửa cây cầu dẫn đến kẹt xe kéo dài.*

**Bước 3. Chú ý giới từ đi kèm** Mỗi danh từ đi với giới từ riêng: a rise **in**, a decision **to**, the growth **of**, an increase **in**.

- ✗ ~~There was a big increase of prices.~~ → ✓ There was a big increase **in** prices. · *Giá cả đã tăng mạnh.*

**Mẹo nhớ.** Khi viết trang trọng: tìm hành động, đổi thành danh từ, và nhớ giới từ đi kèm.
