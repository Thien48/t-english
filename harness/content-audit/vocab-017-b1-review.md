# VOCAB-017 review: B1 entries by part of speech

Everything listed here was written by an AI assistant for this project and awaits review (VOCAB-017-V2, level B1). Sources: `FE/scripts/word-lists/entries/b1.txt` (meanings, definitions, examples), `b1-relations.txt` (synonyms, opposites, phrases, family), `pos-fixes.txt` (row fixes, lines starting `b1|`). Screens: `docs/reviews/evidence/VOCAB-017/2026-12-12-b1` (relative and treat at 375/768/1280px, light/dark, text M/L).

Totals: 1054 B1 words, 1175 part-of-speech groups, 1238 senses; 781 words with synonyms, 314 with opposites, 792 with phrases, 410 with a word family.

No example sentence was replaced in B1: where the Vietnamese meaning did not match the definition and the example, the meaning was changed to fit them and the other meaning moved to the extended entry (for example *platform*: "sân ga" on the row, "nền tảng" as a second sense).

## Changes outside the data

- **Further senses of the row part of speech are now shown.** The expanded row listed only the other parts of speech, so a second sense of the same part of speech (B1 *treat* "điều trị" after "đối xử"; also 25 A1/A2 words such as A2 *lie* "nằm") was in the data but not on screen. It is now the first block under "Các cách dùng khác" (`word-entry.tsx`, test in `word-entries.test.tsx`).
- **IELTS track words take the meaning of their own part of speech and sense**, like units 1–28 (`build-track-word-sets.mjs` with the shared `word-senses-lib.mjs`; optional 6th cell picks the sense). Before, a track word always took the row meaning, so the B1 fixes would have given *online platform* the meaning "sân ga".

## 1. Row fixes (224 changes, 190 words)

A row whose Vietnamese meaning and definition (or example) were different parts of speech or senses, whose meaning listed two uses, or whose definition was wrong or unclear for a learner. The row keeps one sense; another use moved to the extended entry.

| Word | Field | Before | After |
|---|---|---|---|
| relative | vi | họ hàng | tương đối |
| fellow | vi | bạn đồng hành | anh chàng, gã |
| fellow | definition | someone in the same group or situation; a boy or man | a man or boy |
| pupil | definition | 1. a child or young person who is being taught; a student; 2. the black round part in the center of the eye that lets in light | a child or young person who is being taught; a student |
| sponsor | vi | nhà tài trợ | tài trợ |
| twin | vi | sinh đôi | anh/chị/em sinh đôi |
| twin | definition | two children born from the same mother at the same time | one of two children born to the same mother at the same time |
| champion | vi | nhà vô địch | người bênh vực, người đấu tranh cho |
| treat | vi | điều trị, đối xử | đối xử |
| treatment | vi | sự điều trị | sự đối xử |
| stress | vi | căng thẳng | căng thẳng, lo lắng |
| mental | vi | tinh thần | thuộc tinh thần, tâm thần |
| anger | vi | sự tức giận | làm tức giận |
| pregnant | definition | when women carry a child inside them that is not yet born | having a baby developing inside the body |
| tissue | vi | mô, khăn giấy | khăn giấy |
| organ | vi | cơ quan | đàn organ |
| reproduce | vi | sinh sản | tái tạo, sao chép |
| cure | vi | chữa khỏi | cách chữa, thuốc chữa |
| genetically | definition | caused or controlled, or by genes | in a way that is related to genes |
| hip | definition | the upper part of the leg | the part on each side of the body between the waist and the top of the leg |
| taste | vi | nếm, vị | vị |
| sheet | vi | tờ giấy, ga trải giường | ga trải giường |
| electricity | definition | energy generated positive and negative charges | a form of energy used for light, heat and machines |
| tank | vi | bể, xe tăng | bể, bình chứa |
| iron | vi | sắt, bàn là | sắt |
| pipe | definition | tube a round, hollow piece of metal, plastic, or wood | a tube that carries water, gas or oil |
| tire | vi | lốp xe, mệt mỏi | làm mệt |
| tire | definition | lose energy and feel that you need to rest | to become tired or make someone tired |
| crash | vi | va chạm | đâm, va chạm |
| rail | vi | đường sắt | thanh chắn, tay vịn |
| rail | definition | long, thin piece of metal | a bar fixed along something to hold or to stop people falling |
| vessel | vi | tàu | bình, vật chứa |
| score | vi | điểm số | ghi (điểm, bàn) |
| observe | definition | to watch carefully; to make a comment | to watch someone or something carefully |
| vision | vi | tầm nhìn | thị lực |
| vision | definition | ability to see things with your eyes | the ability to see |
| academic | definition | related to education or school; (n) educator who works at a college or university | related to education, schools and universities |
| observation | definition | careful watching and listening; remark or comment on something you have noticed | the careful watching of someone or something |
| highlight | vi | làm nổi bật | điểm nổi bật |
| obtain | definition | To be given or to earn something through efforts | to get something, often through effort |
| classify | definition | To arrange things into groups of similar items | to arrange things into groups of similar items |
| consonant | definition | a speech sound; any letter in the alphabet that is not a vowel. | a speech sound that is not a vowel, such as b, d or s |
| tense | vi | thì, căng thẳng | căng |
| meaningful | definition | Having importance; showing someone's intention | having a clear meaning or importance |
| service | vi | dịch vụ | bảo dưỡng |
| fund | vi | quỹ | cấp vốn, tài trợ |
| total | vi | tổng cộng | tổng số |
| firm | vi | công ty | chắc, cứng |
| management | vi | sự quản lý | ban quản lý |
| worth | definition | how much something is worth; the value of something | having a particular value |
| operation | vi | hoạt động, ca mổ | sự hoạt động, sự vận hành |
| application | vi | đơn, ứng dụng | đơn (xin) |
| responsibility | definition | state of being dependable or reliable | a duty to deal with or take care of something |
| pound | vi | bảng Anh | pao (đơn vị cân) |
| estimate | vi | ước tính | bản ước tính, sự ước tính |
| responsible | definition | having the duty of dealing with something; being the cause or creator of something; behaving in a mature and reasonable manner | having the duty of dealing with something or taking care of someone |
| launch | vi | ra mắt | phóng |
| chief | vi | người đứng đầu | chính, chủ yếu |
| chief | definition | most important one | most important; main |
| commercial | vi | thương mại | quảng cáo (truyền hình, radio) |
| monitor | vi | màn hình, giám sát | màn hình |
| switch | vi | công tắc, chuyển | chuyển, bật/tắt |
| switch | definition | to change from one thing to another; a thing you move to change from one thing to another | to change from one thing to another; to turn a machine on or off |
| representative | vi | người đại diện | tiêu biểu, đại diện |
| capacity | vi | sức chứa, năng lực | sức chứa |
| signal | definition | An action, change, or process that gives information about something | an action or sound that gives information or a message |
| channel | definition | 1. a narrow, deep body of water used by ships; 2. a system used for sending something from one place or person to another | a television station |
| guarantee | vi | bảo đảm | bảo đảm, bảo hành |
| permit | vi | cho phép, giấy phép | cho phép |
| foundation | vi | nền móng, quỹ | nền móng |
| deposit | vi | tiền gửi, đặt cọc | tiền đặt cọc |
| deposit | definition | money that is given for a special purpose such as proof that you will buy something, or as savings in a bank | money you pay first when you agree to buy or rent something |
| establishment | vi | cơ sở, sự thành lập | cơ sở (kinh doanh) |
| promotion | vi | khuyến mãi, thăng chức | sự thăng chức |
| boom | vi | sự bùng nổ | nổ vang, vang dội |
| slot | vi | khe, vị trí | khe |
| plug | definition | an electrical connector; to fill or close tightly so liquid or air cannot pass | an object that connects a machine to the electricity supply |
| athletic | vi | thuộc điền kinh | khỏe mạnh, cường tráng |
| process | vi | quá trình | xử lý |
| press | vi | báo chí, nhấn | nhấn, ấn |
| medium | vi | phương tiện, trung bình | trung bình, vừa |
| medium | definition | middle size, something between other things | of middle size or amount |
| link | vi | liên kết | nối, liên kết |
| access | vi | truy cập | lối vào, quyền tiếp cận |
| movement | vi | phong trào, chuyển động | chương (bản nhạc) |
| status | vi | địa vị, tình trạng | địa vị |
| struggle | vi | đấu tranh | vật lộn, chật vật |
| conflict | vi | xung đột | mâu thuẫn, trái ngược |
| equal | vi | bình đẳng | bằng nhau |
| aid | vi | viện trợ | giúp đỡ, hỗ trợ |
| deny | definition | to refuse to allow or accept something | to say that something is not true |
| suspect | vi | nghi phạm, nghi ngờ | nghi ngờ |
| secure | vi | an toàn, bảo đảm | giữ chặt, bảo vệ |
| poll | vi | cuộc thăm dò | thăm dò ý kiến |
| protest | vi | biểu tình | phản đối, biểu tình |
| command | vi | mệnh lệnh | ra lệnh |
| criminal | definition | related to illegal activity; (n) a person who has done a crime | a person who has committed a crime |
| settlement | vi | khu định cư, sự giải quyết | sự dàn xếp, thỏa thuận |
| trace | vi | dấu vết | truy tìm, lần ra |
| authority | vi | chính quyền, thẩm quyền | chính quyền, nhà chức trách |
| assignment | definition | A duty that you are give to do (especially in the armed forces) | a piece of work given to a student or worker |
| discrimination | definition | the ability to recognize the difference between things; treating different groups of people unfairly | treating a person or group unfairly because of who they are |
| admission | vi | sự nhận vào | sự thừa nhận |
| socially | definition | being with other people | in a way that involves meeting and spending time with other people |
| traditionally | definition | something done in a customary or traditional manner | in a way that has been done for a long time |
| slavery | definition | (n,) the state of being a slave | the system of owning people as slaves |
| artistic | definition | Being able to paint, write music, etc.; creative | showing skill and imagination in art |
| goodness | vi | lòng tốt | chất bổ |
| platform | vi | nền tảng | sân ga |
| platform | definition | a raised area for people to stand on | a raised area next to the track where people get on and off trains |
| journal | vi | tạp chí | nhật ký |
| craft | vi | nghề thủ công | làm thủ công, chế tác |
| luxury | vi | xa xỉ | sự xa xỉ, đồ xa xỉ |
| server | vi | máy chủ | người phục vụ |
| breed | vi | giống, sinh sản | nuôi, gây giống |
| stem | vi | thân cây, bắt nguồn | thân cây, cuống |
| log | vi | nhật ký, khúc gỗ | khúc gỗ |
| strip | vi | dải, tước bỏ | tước bỏ |
| strip | definition | to take something away from (someone) | to take something away from someone |
| mount | vi | gắn, leo lên | gắn, treo lên |
| mount | definition | to organize and begin an action; to attach to a support | to fix something onto a wall or support |
| flash | vi | tia sáng | lóe sáng, nhấp nháy |
| flash | definition | sudden bright light | to shine brightly for a moment |
| terminal | vi | đầu cuối, nhà ga | nhà ga |
| terminal | definition | the end of something | a building where passengers start or end a journey by plane, bus or ship |
| basin | vi | lưu vực, chậu | chậu rửa |
| pole | vi | cực, cột | cột |
| dioxide | definition | an oxide containing two oxides per molecule | a chemical compound with two oxygen atoms, as in carbon dioxide |
| minus | definition | (prep) being less than zero in number | used when one number is taken away from another |
| regard | vi | coi như | nhìn kỹ, quan sát |
| regard | definition | to pay attention to someone or something | to look at someone or something carefully |
| comment | definition | something you say; give an opinion; remark | something that you say or write that gives an opinion |
| appeal | vi | kêu gọi, hấp dẫn | kháng cáo |
| term | vi | thuật ngữ, kỳ hạn | học kỳ |
| term | definition | fixed period of weeks for learning at school | a period of weeks when school or university classes take place |
| approach | vi | tiếp cận | đến gần |
| rest | vi | phần còn lại, nghỉ ngơi | sự nghỉ ngơi |
| risk | vi | rủi ro | liều, mạo hiểm |
| standard | vi | tiêu chuẩn | chuẩn |
| standard | definition | accepted level of quality; an official measurement | normal, usual or accepted as correct |
| demand | vi | nhu cầu, đòi hỏi | đòi hỏi, yêu cầu |
| cell | vi | tế bào, ô | điện thoại di động |
| cell | definition | short for 'cellphone' | a mobile phone |
| relate | vi | liên quan | đồng cảm, thấu hiểu |
| relate | definition | to understand or sympathize with someone or something | to understand someone's feelings or situation |
| aim | vi | nhắm đến | sự nhắm, khả năng ngắm |
| associate | vi | liên kết | cộng sự, đối tác |
| object | vi | vật thể | phản đối |
| extend | vi | mở rộng | duỗi ra |
| stick | vi | dính, cây gậy | cây gậy |
| flow | vi | dòng chảy | chảy |
| progress | vi | tiến bộ | tiến triển |
| decline | vi | suy giảm | từ chối |
| grant | vi | cấp, trợ cấp | cho phép, cấp |
| surface | vi | bề mặt | bề ngoài, trên bề mặt |
| shift | vi | thay đổi, ca làm | dịch chuyển, thay đổi |
| shift | definition | to change in position or direction | to move or change position or direction |
| adopt | vi | nhận nuôi, áp dụng | nhận nuôi |
| adopt | definition | to take on responsibility for something | to take another person's child into your family as your own |
| promote | vi | thúc đẩy, thăng chức | quảng bá, thúc đẩy |
| engage | vi | tham gia | tham gia, tương tác |
| settle | vi | định cư, giải quyết | định cư |
| commit | vi | cam kết | phạm (tội, lỗi) |
| cycle | vi | chu kỳ, đạp xe | chu kỳ, vòng đời |
| cycle | definition | series of regular and repeated actions | a series of events that happen again and again in the same order |
| capture | vi | bắt giữ, ghi lại | bắt giữ |
| reserve | definition | 1. (v) to arrange to use a room or table at a particular time; 2. (n) a store of something | to arrange to use a room, table or seat at a particular time |
| attach | vi | đính kèm | coi trọng, gắn (tầm quan trọng) |
| attach | definition | to be associated or connected with | to think that something has a particular quality or importance |
| reward | vi | phần thưởng | thưởng |
| lean | definition | to bend or move someone's body in a particular direction; (adj) very little fat | to bend your body or rest it against something |
| counter | vi | quầy, phản đối | quầy |
| entertain | vi | giải trí, tiếp đãi | giải trí, mua vui |
| entertain | definition | to take care of guests by helping them enjoy their time | to interest and amuse people |
| revise | vi | ôn tập, sửa lại | ôn tập |
| revise | definition | to make changes to improve something | to study again what you have learned before an exam |
| substitute | vi | thay thế | người thay thế, vật thay thế |
| intermediate | definition | between | between two levels, for example between beginner and advanced |
| interact | definition | an action that is answered by a reaction, verbal or physical | to talk or do things together with other people |
| separation | definition | a line that separates; a point of parting; a gap | the act of separating things or people |
| complement | vi | bổ sung | thứ bổ sung, phần bổ trợ |
| arrow | definition | a symbol to give direction; a long piece of wood shot from a bow | a sign that points in a direction |
| bang | vi | tiếng nổ | đập mạnh, đóng sầm |
| serious | definition | needing thought or concentration; important; in a sober manner | bad or dangerous; needing careful thought |
| positive | definition | good or useful in qualities, constructive, confident | hopeful and confident; thinking about what is good |
| unless | definition | negative of 'if' | if not; except if |
| aware | vi | nhận thức | biết, nhận thức được |
| directly | vi | trực tiếp | thẳng thắn |
| alternative | vi | thay thế | sự lựa chọn khác |
| alternative | definition | other choices | something you can choose instead of something else |
| critical | vi | quan trọng, phê phán | quan trọng, then chốt |
| volume | vi | âm lượng, khối lượng | âm lượng |
| bond | vi | mối liên kết | mối gắn kết |
| bond | definition | something that joins or connects people, groups, or parts; a duty or promise to another; glue | something that joins people together, such as shared feelings or interests |
| atmosphere | definition | The mixture of gases surrounding the Earth; the feeling that a place or situation gives you | the feeling that a place or situation gives you |
| entry | vi | lối vào, mục | sự đi vào, lối vào |
| joint | definition | 1. (n.) place where two things meet; 2. (adj.) done together | done or shared by two or more people |
| closely | vi | chặt chẽ | sát, gần |
| variable | vi | biến số | hay thay đổi |
| personally | vi | cá nhân tôi | về phần mình, theo ý riêng |
| personally | definition | by a specific person, and not by anyone else | used to show that you are giving your own opinion |
| gay | definition | person attracted to someone of the same sex | attracted to people of the same sex |
| routine | vi | thói quen hằng ngày | thông thường, thường lệ |
| routine | definition | happening or done regularly or frequently | done as a normal part of a job or process |
| steady | vi | đều đặn | vững |
| demonstration | vi | sự chứng minh | sự trình diễn, buổi giới thiệu |
| demonstration | definition | explanation of how something works | the act of showing how something works |
| vice | vi | phó, thói xấu | thói xấu |
| vice | definition | type of evildoing | a bad habit or quality |
| dependent | vi | phụ thuộc | người phụ thuộc |
| visual | definition | something to look at with the eyes | relating to seeing |
| rid | definition | to no longer be wanted so you throw it away | to remove something or someone that you do not want |
| impressive | definition | something makes someone admire or respect | making people admire or respect it |
| composition | vi | thành phần, bài sáng tác | thành phần, cơ cấu |
| composition | definition | something that is created from different parts to make something new | the parts or people that make up something |
| attraction | vi | sự thu hút | điểm tham quan |
| attachment | vi | sự gắn bó, tệp đính kèm | sự gắn bó |
| bound | vi | nhất định, bị ràng buộc | nhảy vọt, chạy nhảy |
| bound | definition | to go to a specified place; to jump | to move quickly with long jumping steps |
| outer | definition | on or around something | on the outside of something |
| neutral | definition | not involved; without strong feeling; without electrical charge; not acidic or alkaline | not supporting either side in an argument or war |
| definite | definition | Not likely to change; clearly decided | certain and not likely to change; clearly decided |
| positively | vi | tích cực | chắc chắn, hoàn toàn |
| promote | definition | to try to encourage the popularity and sales of a product | to help something to sell or become popular or successful |

## 2. Unit word sets (27)

Units 1–28 take the meaning of the unit part of speech and sense from the entry. These unit words changed with the B1 fixes; 5 lines now pick sense 2 (pound "bảng Anh", aim "mục đích", treatment and treat "điều trị", launch "ra mắt").

| Unit | Word | Unit POS | Vietnamese before | after | Definition | Unit example |
|---|---|---|---|---|---|---|
| 2 | relative | noun | họ hàng | họ hàng | a member of your family | We visit our relatives at Tet. |
| 14 | guide | noun | hướng dẫn | hướng dẫn viên | a person who shows visitors a place | Our guide spoke good English. |
| 15 | pound | noun | bảng Anh | bảng Anh | the money used in the United Kingdom | The ticket was five pounds. |
| 15 | worth | adjective | đáng giá | đáng giá | having a particular value | This old watch is worth a lot. |
| 15 | total | noun | tổng cộng | tổng số | whole number or amount of something | The total is 250,000 dong. |
| 16 | positive | adjective | tích cực | tích cực | hopeful and confident; thinking about what is good | Try to stay positive. |
| 16 | serious | adjective | nghiêm trọng | nghiêm trọng | bad or dangerous; needing careful thought | This is a serious problem. |
| 16 | stress | noun | căng thẳng | sự căng thẳng | worry and tension caused by problems or too much work | Exams cause a lot of stress. |
| 17 | aim | noun | nhắm đến | mục đích, mục tiêu | something you hope to achieve | Our aim is to finish by Friday. |
| 19 | treatment | noun | sự điều trị | sự điều trị | medical care for an illness or injury | The treatment takes two weeks. |
| 19 | treat | verb | điều trị, đối xử | điều trị, chữa | to give medical care to someone who is ill or hurt | Doctors treat many patients every day. |
| 20 | link | noun | liên kết | mối liên hệ, đường liên kết | a connection between two things or people | Click the link in the email. |
| 20 | access | noun | truy cập | lối vào, quyền tiếp cận | an entrance to a place; a way in | We have internet access in every room. |
| 21 | responsible | adjective | chịu trách nhiệm | chịu trách nhiệm | having the duty of dealing with something or taking care of someone | Who is responsible for this project? |
| 21 | responsibility | noun | trách nhiệm | trách nhiệm | a duty to deal with or take care of something | Safety is everyone's responsibility. |
| 21 | application | noun | đơn, ứng dụng | đơn (xin) | formal request for a job, building permission, etc. | I sent my job application yesterday. |
| 23 | press | noun | báo chí, nhấn | báo chí | newspapers, magazines and the people who write for them | The press asked many questions. |
| 23 | conflict | noun | xung đột | xung đột | a serious disagreement or fight | The conflict lasted for years. |
| 25 | progress | noun | tiến bộ | sự tiến bộ | the process of getting better | You are making good progress. |
| 26 | unless | conjunction | trừ khi | trừ khi | if not; except if | We will be late unless we leave now. |
| 26 | risk | noun | rủi ro | rủi ro, nguy cơ | the chance that something bad will happen | There is a risk of flooding. |
| 26 | balance | noun | cân bằng | sự cân bằng | a state in which things are equal or in the right amounts | Nature needs balance. |
| 27 | score | noun | điểm số | điểm số, tỉ số | the number of points someone gets in a game or test | Her score was 90 out of 100. |
| 28 | service | noun | dịch vụ | dịch vụ, sự phục vụ | work done for customers, such as in a shop or hotel | The service in this hotel is excellent. |
| 28 | management | noun | sự quản lý | ban quản lý | people who are in control of a business or group | The management decided to open a new office. |
| 28 | firm | noun | công ty | công ty | a business or company | He works for a law firm. |
| 28 | launch | verb | ra mắt | ra mắt, khởi động | to start selling a new product or start a new activity | They will launch a new phone in May. |

## 3. IELTS track words (16)

Now taken from the entry by part of speech (see above); 5 lines pick sense 2 (platform, server, equal, journal, adopt). TOEIC track words are unchanged until the TOEIC pass.

| Unit | Word | POS | Vietnamese before | after | Definition | Collocation |
|---|---|---|---|---|---|---|
| 29 | academic | adjective | học thuật | học thuật | related to education, schools and universities | academic writing |
| 29 | observation | noun | sự quan sát | sự quan sát | the careful watching of someone or something | careful observation |
| 31 | platform | noun | nền tảng | nền tảng | a computer system or website that people use to do something | an online platform |
| 31 | server | noun | máy chủ | máy chủ | a computer that stores information for other computers | a network server |
| 32 | mental | adjective | tinh thần | thuộc tinh thần, tâm thần | concerning the mind | mental health |
| 33 | criminal | noun | tội phạm | tội phạm | a person who has committed a crime | catch a criminal |
| 33 | equal | adjective | bình đẳng | bình đẳng | having the same rights as other people | equal rights |
| 33 | protest | noun | biểu tình | cuộc biểu tình, sự phản đối | a public event where people show they disagree with something | a peaceful protest |
| 34 | retail | noun | bán lẻ | ngành bán lẻ | the business of selling goods to the public | the retail industry |
| 35 | transport | noun | vận chuyển | giao thông, phương tiện đi lại | a way of moving people or goods from place to place | public transport |
| 36 | broadcast | noun | phát sóng | chương trình phát sóng | a programme on radio or television | a live broadcast |
| 36 | journal | noun | tạp chí | tạp chí (chuyên ngành) | a serious magazine about a particular subject | a scientific journal |
| 37 | regret | noun | hối tiếc | sự hối tiếc | a sad feeling about something you did or did not do | a deep regret |
| 37 | anger | noun | sự tức giận | sự tức giận | a strong feeling of being upset and annoyed | express anger |
| 38 | adopt | verb | nhận nuôi, áp dụng | áp dụng | to start to use a new method or idea | adopt a policy |
| 38 | promote | verb | thúc đẩy, thăng chức | quảng bá, thúc đẩy | to help something to sell or become popular or successful | promote health |

## 4. Sample entries

Main group = the row sense (its definition and example are on the row).

### relative
- **adj** (row): tương đối · synonyms: comparative · opposites: absolute · phrases: relative calm; relative ease
- **noun**: họ hàng — a member of your family; We visited our relatives at New Year. / Chúng tôi đi thăm họ hàng dịp năm mới. · synonyms: relation, family member · phrases: close relative; distant relative
- family: relatively, relation, relate

### treat
- **verb** (row): đối xử · điều trị, chữa — to give medical care to someone who is ill or hurt; Doctors treated him for a broken leg. / Các bác sĩ đã điều trị chân gãy cho anh ấy. · synonyms: handle, deal with · phrases: treat badly; treat someone like; treat with respect
- **noun**: món quà, sự chiêu đãi — something special that gives someone pleasure; Lunch is my treat today. / Hôm nay bữa trưa tôi mời.
- family: treatment

### stress
- **verb** (row): căng thẳng, lo lắng · nhấn mạnh — to say clearly that something is important; The teacher stressed the need to practise. / Giáo viên nhấn mạnh sự cần thiết của việc luyện tập. · synonyms: worry · phrases: stress out; stress about
- **noun**: sự căng thẳng — worry and tension caused by problems or too much work; Exercise helps me deal with stress. / Tập thể dục giúp tôi đối phó với căng thẳng.
- family: stressful, stressed

### platform
- **noun** (row): sân ga · nền tảng — a computer system or website that people use to do something; The platform has millions of users. / Nền tảng này có hàng triệu người dùng. · phrases: on platform 3

### tense
- **adj** (row): căng · căng thẳng, lo lắng — nervous and not able to relax; Everyone was tense before the results. / Ai cũng căng thẳng trước khi có kết quả. · synonyms: tight · opposites: loose, relaxed
- **noun**: thì (ngữ pháp) — a verb form that shows the time of an action; "Went" is the past tense of "go". / "Went" là thì quá khứ của "go".
- family: tension

### movement
- **noun** (row): chương (bản nhạc) · chuyển động, cử động — the act of moving; She heard a movement in the dark. / Cô ấy nghe thấy có tiếng động đậy trong bóng tối. · phong trào — a group of people working together for a shared aim; He joined the movement for clean air. / Anh ấy tham gia phong trào vì không khí sạch.

### appeal
- **verb** (row): kháng cáo · hấp dẫn, thu hút — to be interesting or attractive to someone; This game appeals to young children. / Trò chơi này thu hút trẻ nhỏ. · phrases: appeal against
- **noun**: lời kêu gọi — a request for help, money or information; The police made an appeal for witnesses. / Cảnh sát kêu gọi nhân chứng.

### aim
- **noun** (row): sự nhắm, khả năng ngắm · mục đích, mục tiêu — something you hope to achieve; My aim is to pass the exam. / Mục tiêu của tôi là thi đỗ. · phrases: take aim at
- **verb**: nhắm, hướng tới — to try or plan to achieve something; We aim to finish by Friday. / Chúng tôi đặt mục tiêu xong trước thứ Sáu.

### bound
- **verb** (row): nhảy vọt, chạy nhảy
- **adj**: chắc chắn sẽ — very likely to happen; It's bound to rain this afternoon. / Chiều nay chắc chắn sẽ mưa.

### firm
- **adj** (row): chắc, cứng · synonyms: hard, solid · opposites: soft · phrases: firm ground; firm decision
- **noun**: công ty — a business or company; She works for a law firm. / Cô ấy làm việc cho một công ty luật.

## What to check

- Sections 1–3: every change; section 4 and a few sets on screen: meanings natural, parts of speech right, synonyms/opposites fit the sense, phrases common at B1–B2.
- The new "further senses" block also appears for 25 A1/A2 words (A2 *lie*, *square*): check one on screen.
- After approval: B2 next (591 words), same way.

Record here: reviewer, items checked, issues found.

## Review record

Reviewed 2026-12-12 by the project owner (the user): B1 approved as a whole.

