# CONTENT-015 changes for review (V2): A1 step-by-step grammar theory

2026-12-05. Static content only (`FE/src/features/grammar/theory/a1.ts`, shown by `theory-view.tsx`); no database, nothing to import.

## What changed

- Each of the 13 A1 grammar points now opens with **Học từng bước / Learn step by step**: *Hiểu ý trước* (the idea first), 4–5 numbered steps with examples, wrong → right pairs (✗ Sai / ✓ Đúng), and *Mẹo nhớ* (a memory tip).
- The old short rule and form table stay, at the end, under the heading **Tóm tắt** (Summary). Examples, common mistakes and all 8 exercises per point are unchanged.
- Vietnamese learners read Vietnamese, with every example translated. English, Spanish and Japanese learners read the English text, without translations (Spanish dropped by your decision).
- A2, B1 and B2 still show the old layout until their batches are written.
- Checks: LanguageTool on all 247 English strings (7 lines reworded; the remaining hits are quoted forms, lowercase list lines, names and British comma style), unit tests, lint, typecheck, grammar e2e on phone/tablet/desktop with accessibility checks in light and dark at the largest text size.

## The text (Vietnamese, as learners see it)

### Động từ to be (The verb to be)

**Hiểu ý trước.** Trong tiếng Việt ta nói “Tớ là Lan”, “Con mèo ở trong hộp”, “Chúng tớ vui”. Tiếng Anh dùng **một động từ nhỏ** cho cả nghĩa “là”, nghĩa “ở” và để tả cảm xúc: đó là **to be**.

**Bước 1. Ba dạng: am, is, are** Chọn dạng đi với **chủ ngữ**, tức là người hay vật đứng đầu câu.
  - I → **am**
  - he, she, it, hoặc **một** người, một con vật → **is**
  - you, we, they, hoặc **nhiều** người, nhiều con vật → **are**

- **I am** Lan. · *Tớ là Lan.*
- My cat **is** black. · *Con mèo của tớ màu đen.*
- We **are** friends. · *Chúng tớ là bạn.*

**Bước 2. Đừng quên nó!** Tiếng Việt hay bỏ chữ “là”, nhưng câu tiếng Anh luôn cần **am**, **is** hoặc **are**.

- ✗ ~~I happy.~~ → ✓ I **am** happy. · *Tớ vui.*
- ✗ ~~My sister ten years old.~~ → ✓ My sister **is** ten years old. · *Em gái tớ mười tuổi.*

**Bước 3. Nói “không”** Thêm **not** ngay sau am, is, are. Ta hay viết gọn: is not → **isn't**, are not → **aren't**. Riêng am not thì nói **I'm not**.

- She **isn't** sad. · *Bạn ấy không buồn.*
- They **aren't** at school. · *Họ không ở trường.*
- **I'm not** hungry. · *Tớ không đói.*

**Bước 4. Đặt câu hỏi** Đưa am, is, are **lên đầu câu**. Trả lời ngắn: Yes, I am. / No, I'm not.

- **Are** you tired? — Yes, I am. · *Bạn mệt không? — Có, tớ mệt.*
- **Is** your dog big? — No, it isn't. · *Con chó của bạn có to không? — Không, nó không to.*

**Mẹo nhớ.** **I** đi với **am**, **một** người đi với **is**, **nhiều** người đi với **are**. Riêng **you** luôn đi với **are**.

### Đại từ và tính từ sở hữu (Pronouns and possessive adjectives)

**Hiểu ý trước.** Thay vì nhắc tên mãi, ta dùng từ ngắn như **he** (cậu ấy), **she** (cô ấy). Để nói đồ vật là của ai, ta dùng từ như **my** (của tớ), **his** (của cậu ấy): my bag, his ball.

**Bước 1. Từ thay cho người và vật** Những từ này chỉ người hay vật làm việc, đứng ở đầu câu.
  - I = tớ, tôi (người đang nói)
  - you = bạn, các bạn
  - he = cậu ấy, anh ấy (con trai, đàn ông) · she = bạn ấy, cô ấy (con gái, phụ nữ)
  - it = nó (đồ vật, con vật)
  - we = chúng tớ, chúng ta · they = họ, chúng nó

- Tom is my friend. **He** is nine. · *Tom là bạn tớ. Cậu ấy chín tuổi.*
- This is Mai. **She** likes cats. · *Đây là Mai. Bạn ấy thích mèo.*

**Bước 2. Của ai? my, your, his, her…** Đặt các từ này **trước** danh từ (từ chỉ đồ vật, con vật, người) để nói nó là của ai.
  - I → my · you → your
  - he → his · she → her · it → its
  - we → our · they → their

- This is **my** pencil. · *Đây là bút chì của tớ.*
- **Our** teacher is kind. · *Cô giáo của chúng tớ rất hiền.*

**Bước 3. his hay her?** Nhìn vào **người sở hữu**, không nhìn vào đồ vật. Đồ của con trai dùng **his**, đồ của con gái dùng **her**.

- Nam has a cat. It's **his** cat. · *Nam có một con mèo. Đó là mèo của cậu ấy.*
- ✗ ~~Lan loves his mum.~~ → ✓ Lan loves **her** mum. · *Lan rất thương mẹ của bạn ấy.*

**Bước 4. Người sở hữu đứng trước** Tiếng Việt nói “cặp của tớ”: đồ vật đứng trước. Tiếng Anh thì ngược lại, từ chỉ người sở hữu đứng **trước**: my bag.

- ✗ ~~This is bag my.~~ → ✓ This is **my** bag. · *Đây là cặp của tớ.*

**Mẹo nhớ.** Hỏi “của ai?”. Từ trả lời (my, your, his, her, its, our, their) đứng ngay **trước** đồ vật.

### Thì hiện tại đơn (Present simple)

**Hiểu ý trước.** Thì **hiện tại đơn** dùng cho việc lặp đi lặp lại (thói quen) và điều luôn đúng: Ngày nào tớ cũng đi bộ đến trường. Mèo thích cá. Tiếng Việt không đổi động từ, nhưng tiếng Anh đôi khi phải thêm **-s**.

**Bước 1. Dạng cơ bản** Với I, you, we, they: giữ nguyên động từ như trong từ điển.

- I **play** football on Sundays. · *Chủ nhật nào tớ cũng đá bóng.*
- We **eat** rice every day. · *Ngày nào chúng tớ cũng ăn cơm.*

**Bước 2. he, she, it: thêm -s** Với he, she, it, hoặc **một** người, một vật: thêm **-s** vào động từ.
  - Đa số động từ: play → plays, like → likes
  - Sau -ch, -sh, -s, -x, -o: thêm -es (watch → watches, go → goes)
  - Phụ âm + y: đổi y thành -ies (study → studies)
  - Trường hợp đặc biệt: have → has

- My dad **works** in a shop. · *Bố tớ làm việc ở một cửa hàng.*
- She **watches** cartoons. · *Bạn ấy xem phim hoạt hình.*
- ✗ ~~He like dogs.~~ → ✓ He **likes** dogs. · *Cậu ấy thích chó.*

**Bước 3. Nói “không”: don't / doesn't** Đặt **don't** (do not) hoặc **doesn't** (does not) trước động từ. Dùng doesn't với he, she, it. Sau doesn't, động từ **không thêm -s**.

- I **don't like** milk. · *Tớ không thích sữa.*
- Tom **doesn't play** tennis. · *Tom không chơi quần vợt.*
- ✗ ~~She doesn't likes fish.~~ → ✓ She doesn't **like** fish. · *Bạn ấy không thích cá.*

**Bước 4. Câu hỏi: Do / Does** Đặt **Do** hoặc **Does** lên đầu câu. Dùng Does với he, she, it. Động từ cũng **không thêm -s**. Trả lời ngắn: Yes, I do. / No, she doesn't.

- **Do** you **like** pizza? — Yes, I do. · *Bạn có thích pizza không? — Có.*
- **Does** your cat **sleep** a lot? — Yes, it does. · *Mèo nhà bạn có ngủ nhiều không? — Có.*

**Mẹo nhớ.** **-s** chỉ xuất hiện ở một chỗ: ở động từ (she plays) hoặc ở **does** (does she play?), không bao giờ ở cả hai.

### There is / there are (There is / there are)

**Hiểu ý trước.** Khi muốn nói “ở đâu đó **có** cái gì”, tiếng Anh dùng **there is** / **there are**: There is a cat on the bed. (Có một con mèo trên giường.)

**Bước 1. Một thứ: there is** Dùng **there is** (viết gọn: there's) cho **một** thứ. Cũng dùng cho thứ không đếm được, như milk (sữa), water (nước).

- **There is** a park near my house. · *Gần nhà tớ có một công viên.*
- **There's** some milk in the fridge. · *Trong tủ lạnh có ít sữa.*

**Bước 2. Hai thứ trở lên: there are** Dùng **there are** khi có từ hai thứ trở lên.

- **There are** three apples on the table. · *Trên bàn có ba quả táo.*
- **There are** 30 children in my class. · *Lớp tớ có 30 bạn.*

**Bước 3. Nói “không có”: isn't / aren't** Thêm **not**: there isn't, there aren't. Với nhiều thứ, ta hay thêm **any**.

- **There isn't** a pool at my school. · *Trường tớ không có bể bơi.*
- **There aren't any** cookies left. · *Không còn cái bánh quy nào.*

**Bước 4. Hỏi: Is there…? Are there…?** Đưa **is** hoặc **are** lên trước. Trả lời ngắn: Yes, there is. / No, there aren't.

- **Is there** a toilet here? — Yes, there is. · *Ở đây có nhà vệ sinh không? — Có.*
- **Are there any** dogs in the park? — No, there aren't. · *Trong công viên có con chó nào không? — Không có.*

**Bước 5. Đừng dùng “have” cho nghĩa này** Tiếng Việt dùng chữ “có”, nhưng khi nói “ở đâu đó có cái gì” thì đừng dịch thành have. Hãy dùng **there is / there are**.

- ✗ ~~In my room have a bed.~~ → ✓ **There is** a bed in my room. · *Trong phòng tớ có một cái giường.*

**Mẹo nhớ.** Đếm trước: một → there **is**, nhiều → there **are**.

### Can / can't (khả năng) (Can / can't for ability)

**Hiểu ý trước.** **Can** nói ai đó **làm được** việc gì: I can swim. (Tớ biết bơi.) **Can't** là **không làm được**: I can't fly! (Tớ không bay được!)

**Bước 1. can + động từ** Đặt động từ ngay sau **can**. Động từ giữ nguyên: không có **to**, không thêm **-s**.

- I **can ride** a bike. · *Tớ biết đi xe đạp.*
- ✗ ~~She can to swim.~~ → ✓ She **can swim**. · *Bạn ấy biết bơi.*

**Bước 2. Giống nhau với mọi người** Can không bao giờ đổi dạng: I can, he can, they can.

- My brother **can cook**. · *Anh tớ biết nấu ăn.*
- ✗ ~~He can sings well.~~ → ✓ He **can sing** well. · *Cậu ấy hát hay.*

**Bước 3. Nói “không”: can't** **Can't** là dạng viết gọn của cannot (viết liền một từ).

- Penguins **can't** fly. · *Chim cánh cụt không bay được.*
- I **can't** whistle. · *Tớ không huýt sáo được.*

**Bước 4. Câu hỏi** Đưa **Can** lên đầu câu. Trả lời ngắn: Yes, I can. / No, I can't.

- **Can** you swim? — Yes, I can. · *Bạn biết bơi không? — Có.*
- **Can** your dog jump high? — No, it can't. · *Chó của bạn có nhảy cao được không? — Không.*

**Mẹo nhớ.** **Can** rất “lười”: không bao giờ đổi dạng, không bao giờ đi với **to**.

### A / an / the và danh từ số nhiều (A / an / the and plural nouns)

**Hiểu ý trước.** Tiếng Anh thường đặt một từ nhỏ trước **danh từ** (từ chỉ đồ vật, con vật, người): **a**, **an** hoặc **the**. Khi có từ hai trở lên, danh từ thường thêm **-s**. Tiếng Việt không có những từ này, nên cần để ý.

**Bước 1. a hay an?** Dùng **a** hoặc **an** cho **một** thứ. Nghe **âm đầu** của từ: âm phụ âm thì dùng a (a dog); âm nguyên âm như a, e, i, o, u thì dùng an (an apple).

- I have **a** dog and **an** orange cat. · *Tớ có một con chó và một con mèo màu cam.*
- She eats **an** egg every morning. · *Sáng nào bạn ấy cũng ăn một quả trứng.*

**Bước 2. Nghe âm, không nhìn chữ** Điều quan trọng là âm, không phải chữ cái: **an** hour (chữ h câm), **a** university (bắt đầu bằng âm “diu”).

- We waited for **an** hour. · *Chúng tớ đợi một tiếng.*
- My sister studies at **a** university. · *Chị tớ học ở một trường đại học.*

**Bước 3. the: cái mà cả hai đều biết** Dùng **the** khi người nghe biết đang nói tới cái nào: vừa nhắc tới rồi, hoặc chỉ có một cái.

- I have a cat. **The** cat is grey. · *Tớ có một con mèo. Con mèo đó màu xám.*
- Look at **the** moon! · *Nhìn mặt trăng kìa!*

**Bước 4. Hai trở lên: thêm -s** Đa số danh từ thêm **-s**, và không đi với a, an.
  - Đa số: book → books
  - Sau -s, -sh, -ch, -x: thêm -es (box → boxes)
  - Phụ âm + y: đổi y thành -ies (city → cities)
  - Trường hợp đặc biệt: man → men, child → children, foot → feet

- I have two **brothers**. · *Tớ có hai anh em trai.*
- ✗ ~~There are three child in the park.~~ → ✓ There are three **children** in the park. · *Trong công viên có ba đứa trẻ.*

**Mẹo nhớ.** Một cái bất kỳ → **a/an**. Cái đã biết → **the**. Nhiều cái → thêm **-s**.

### Giới từ chỉ nơi chốn (Prepositions of place)

**Hiểu ý trước.** Các từ nhỏ như **in**, **on**, **at** cho biết vật ở đâu. Hãy nghĩ tới một cái hộp: quả bóng có thể ở trong hộp, trên hộp hoặc dưới hộp.

**Bước 1. in = bên trong** Dùng **in** khi ở bên trong một chỗ: cái hộp, căn phòng, thành phố, đất nước.

- The ball is **in** the box. · *Quả bóng ở trong hộp.*
- I live **in** Da Nang. · *Tớ sống ở Đà Nẵng.*

**Bước 2. on = trên bề mặt** Dùng **on** khi vật chạm vào một bề mặt: mặt bàn, bức tường, sàn nhà. Ta cũng nói **on** + tên đường (người Anh đôi khi nói **in**).

- Your book is **on** the table. · *Sách của bạn ở trên bàn.*
- There is a picture **on** the wall. · *Trên tường có một bức tranh.*
- My school is **on** Le Loi Street. · *Trường tớ ở trên đường Lê Lợi.*

**Bước 3. at = tại một điểm** Dùng **at** cho một điểm (at the door: ở cửa, at the bus stop: ở bến xe buýt) và cho nơi ta làm việc gì đó (at school, at home, at work).

- Mum is waiting **at** the door. · *Mẹ đang đợi ở cửa.*
- We are **at** school now. · *Bây giờ chúng tớ đang ở trường.*

**Bước 4. Thêm từ chỉ vị trí** under = ở dưới
  - next to = bên cạnh
  - between = ở giữa hai thứ
  - behind = ở phía sau
  - opposite = ở đối diện

- The cat is **under** the bed. · *Con mèo ở dưới gầm giường.*
- I sit **between** Mai and Nam. · *Tớ ngồi giữa Mai và Nam.*
- The bank is **opposite** the park. · *Ngân hàng ở đối diện công viên.*

**Mẹo nhớ.** **in** = bên trong, **on** = trên bề mặt, **at** = tại một điểm.

### In / on / at chỉ thời gian (In / on / at for time)

**Hiểu ý trước.** Ba từ **in**, **on**, **at** cũng dùng để nói **khi nào**. Hãy nghĩ từ nhỏ đến lớn: **at** cho giờ, **on** cho ngày, **in** cho khoảng thời gian dài hơn.

**Bước 1. at + giờ** Dùng **at** với giờ trên đồng hồ, và với noon (buổi trưa), night (ban đêm).

- School starts **at** seven o'clock. · *Trường bắt đầu học lúc bảy giờ.*
- Owls hunt **at** night. · *Cú đi săn vào ban đêm.*

**Bước 2. on + ngày** Dùng **on** với các thứ trong tuần, ngày tháng và những ngày đặc biệt.

- I have swimming lessons **on** Monday. · *Thứ Hai tớ học bơi.*
- **On** 1 June we have Children's Day. · *Ngày 1 tháng 6 là Ngày Quốc tế Thiếu nhi.*

**Bước 3. in + tháng, năm, mùa, buổi** Dùng **in** với khoảng thời gian dài hơn: tháng, năm, mùa, và buổi sáng, buổi chiều, buổi tối.

- My birthday is **in** May. · *Sinh nhật tớ vào tháng Năm.*
- We go to the beach **in** the summer. · *Mùa hè chúng tớ đi biển.*
- I do my homework **in** the evening. · *Tớ làm bài tập vào buổi tối.*

**Bước 4. Cẩn thận!** Ta nói **in** the morning, **in** the evening, nhưng **at** night. Trước next, last, every, this thì không dùng in, on, at.

- ✗ ~~I play football in Sunday.~~ → ✓ I play football **on** Sunday. · *Chủ nhật tớ đá bóng.*
- ✗ ~~See you on next Monday.~~ → ✓ See you **next Monday**. · *Hẹn gặp bạn thứ Hai tuần sau.*

**Mẹo nhớ.** Từ nhỏ đến lớn: **at** 7 o'clock → **on** Monday → **in** May → **in** 2026.

### Thì hiện tại tiếp diễn (Present continuous)

**Hiểu ý trước.** Thì **hiện tại tiếp diễn** dùng cho việc **đang** xảy ra ngay lúc nói, giống chữ “đang” trong tiếng Việt: Look! The baby is sleeping. (Nhìn kìa! Em bé đang ngủ.)

**Bước 1. am / is / are + động từ-ing** Cần đủ hai phần: am, is hoặc are (chọn giống như với **to be**), rồi đến động từ thêm **-ing**.

- I **am reading** a book. · *Tớ đang đọc sách.*
- They **are playing** in the garden. · *Họ đang chơi trong vườn.*
- ✗ ~~She reading now.~~ → ✓ She **is reading** now. · *Bây giờ bạn ấy đang đọc.*

**Bước 2. Cách thêm -ing** Đa số động từ: play → playing
  - Tận cùng bằng -e: bỏ e (make → making, write → writing)
  - Động từ ngắn, tận cùng bằng một nguyên âm + một phụ âm: gấp đôi chữ cuối (run → running, swim → swimming)

- The children **are swimming**. · *Bọn trẻ đang bơi.*
- Dad **is making** dinner. · *Bố đang nấu bữa tối.*

**Bước 3. Câu phủ định và câu hỏi** Giống như với **to be**: thêm **not** (isn't, aren't), hoặc đưa am, is, are lên đầu câu.

- He **isn't sleeping**. He's reading. · *Cậu ấy không ngủ. Cậu ấy đang đọc.*
- **Are** you **listening**? — Yes, I am. · *Bạn có đang nghe không? — Có.*

**Bước 4. Đang làm, hay làm hằng ngày?** Every day, always → **hiện tại đơn** (I walk to school). Now, at the moment, Look! → **hiện tại tiếp diễn** (I'm walking). Một số động từ như **like**, **know**, **want** thường không thêm -ing.

- I **walk** to school every day, but today I**'m going** by bus. · *Ngày nào tớ cũng đi bộ đến trường, nhưng hôm nay tớ đi xe buýt.*
- ✗ ~~I am liking ice cream.~~ → ✓ I **like** ice cream. · *Tớ thích kem.*

**Mẹo nhớ.** Luôn có hai phần: **am/is/are** + **-ing**. Thiếu một phần là sai.

### Trạng từ chỉ tần suất (Adverbs of frequency)

**Hiểu ý trước.** Các từ như **always** (luôn luôn), **often** (hay), **never** (không bao giờ) cho biết ta làm việc gì **thường xuyên đến mức nào**. Hãy tưởng tượng một cái thang từ 100% xuống 0%.

**Bước 1. Cái thang** Từ nhiều nhất đến ít nhất:
  - always = luôn luôn (100%)
  - usually = thường thường
  - often = hay, thường
  - sometimes = thỉnh thoảng
  - rarely = hiếm khi
  - never = không bao giờ (0%)

- I **always** brush my teeth before bed. · *Tớ luôn đánh răng trước khi đi ngủ.*
- We **sometimes** eat pizza. · *Thỉnh thoảng chúng tớ ăn pizza.*

**Bước 2. Đứng trước động từ chỉ hành động** Đặt từ chỉ tần suất **trước** động từ chỉ hành động.

- She **often reads** comics. · *Bạn ấy hay đọc truyện tranh.*
- ✗ ~~I go always to bed at nine.~~ → ✓ I **always go** to bed at nine. · *Tớ luôn đi ngủ lúc chín giờ.*

**Bước 3. Đứng sau am, is, are** Với **to be**, đặt từ chỉ tần suất **sau** nó.

- He **is never** late. · *Cậu ấy không bao giờ đi muộn.*
- I **am usually** happy on Fridays. · *Thứ Sáu tớ thường rất vui.*

**Bước 4. never đã mang nghĩa “không”** Đừng dùng thêm **not** với never. Muốn hỏi thì dùng **How often…?**

- ✗ ~~I don't never eat meat.~~ → ✓ I **never** eat meat. · *Tớ không bao giờ ăn thịt.*
- **How often** do you play games? — Sometimes. · *Bạn có hay chơi game không? — Thỉnh thoảng.*

**Mẹo nhớ.** Động từ chỉ hành động → từ tần suất đứng **trước**. **am/is/are** → từ tần suất đứng **sau**.

### Like / love / hate + -ing (Like / love / hate + -ing)

**Hiểu ý trước.** Khi nói về **hoạt động** mình thích hay ghét, dùng động từ thêm **-ing** sau like, love, enjoy, hate: I love drawing. (Tớ rất thích vẽ.)

**Bước 1. Thích đến mức nào?** love = rất thích
  - like, enjoy = thích
  - don't like = không thích
  - hate = rất ghét

- I **love dancing**. · *Tớ rất thích nhảy.*
- My brother **hates waking** up early. · *Anh tớ rất ghét dậy sớm.*

**Bước 2. Hoạt động thì thêm -ing** Sau like, love, enjoy, hate, động từ chỉ hoạt động thêm **-ing**. (Đôi khi bạn cũng nghe like **to** swim; dùng -ing là dễ nhất, và sau enjoy thì chỉ dùng -ing.)

- We **enjoy playing** chess. · *Chúng tớ thích chơi cờ.*
- ✗ ~~I like swim.~~ → ✓ I like **swimming**. · *Tớ thích bơi.*

**Bước 3. Câu hỏi và câu phủ định** Dùng do, does giống như ở thì **hiện tại đơn**.

- **Do** you **like reading**? — Yes, I do. · *Bạn có thích đọc sách không? — Có.*
- She **doesn't like cooking**. · *Bạn ấy không thích nấu ăn.*

**Bước 4. I'd like thì khác** **I'd like** (I would like) là cách nói lịch sự của **I want** (tớ muốn). Sau nó là **to** + động từ.

- **I'd like to** go home. · *Tớ muốn về nhà.*
- I **like swimming**, and today **I'd like to swim** in the sea. · *Tớ thích bơi, và hôm nay tớ muốn bơi ở biển.*

**Mẹo nhớ.** **like** + -ing = thích (nói chung). **I'd like** + to = muốn (lúc này).

### Câu mệnh lệnh (Imperatives)

**Hiểu ý trước.** Khi bảo ai đó làm gì (ra lệnh, hướng dẫn), câu tiếng Anh **bắt đầu bằng động từ**, không cần **you**: Sit down. (Ngồi xuống.)

**Bước 1. Bắt đầu bằng động từ** Dùng động từ nguyên dạng ở đầu câu.

- **Open** your books. · *Mở sách ra.*
- **Wash** your hands. · *Rửa tay đi.*
- **Turn** left at the shop. · *Rẽ trái ở cửa hàng.*

**Bước 2. Don't: bảo ai đó đừng làm** Đặt **Don't** trước động từ.

- **Don't run** in the classroom! · *Đừng chạy trong lớp!*
- **Don't touch** the stove. · *Đừng chạm vào bếp.*
- ✗ ~~Not run!~~ → ✓ **Don't** run! · *Đừng chạy!*

**Bước 3. Lịch sự: please** Thêm **please** ở đầu hoặc cuối câu cho lịch sự.

- **Please** sit down. · *Mời bạn ngồi.*
- Close the door, **please**. · *Bạn đóng cửa giúp nhé.*

**Bước 4. Let's: rủ cùng làm** Muốn rủ bạn bè **cùng** làm gì, dùng **Let's** + động từ.

- **Let's play** outside! · *Chúng mình ra ngoài chơi đi!*
- **Let's go**! · *Đi thôi!*

**Mẹo nhớ.** Động từ đứng đầu = hãy làm. **Don't** đứng đầu = đừng làm. **Let's** đứng đầu = cùng làm nhé.

### Was / were (quá khứ của to be) (Was / were)

**Hiểu ý trước.** **Was** và **were** là **am, is, are** của quá khứ. Dùng khi nói về hôm qua, tuần trước, hồi còn nhỏ…

**Bước 1. was hay were?** I, he, she, it, hoặc **một** người, một vật → **was**
  - you, we, they, hoặc **nhiều** người, nhiều vật → **were**

- I **was** at home yesterday. · *Hôm qua tớ ở nhà.*
- We **were** happy at the party. · *Chúng tớ rất vui ở bữa tiệc.*
- ✗ ~~I tired yesterday.~~ → ✓ I **was** tired yesterday. · *Hôm qua tớ mệt.*

**Bước 2. Bây giờ và trước đây** am, is → **was** · are → **were**

- Today I **am** ten. Last year I **was** nine. · *Năm nay tớ mười tuổi. Năm ngoái tớ chín tuổi.*
- The shops **are** open now. Yesterday they **were** closed. · *Bây giờ các cửa hàng mở cửa. Hôm qua chúng đóng cửa.*

**Bước 3. Nói “không”: wasn't / weren't** Thêm **not**: was not → **wasn't**, were not → **weren't**.

- It **wasn't** cold. · *Trời không lạnh.*
- They **weren't** at school. · *Họ không ở trường.*

**Bước 4. Câu hỏi** Đưa **Was** hoặc **Were** lên đầu câu. Trả lời ngắn: Yes, it was. / No, I wasn't.

- **Was** the film good? — Yes, it was. · *Phim có hay không? — Có.*
- **Were** you tired? — No, I wasn't. · *Lúc đó bạn có mệt không? — Không.*

**Mẹo nhớ.** **is** → **was**, **are** → **were**, còn **I am** → **I was**.
