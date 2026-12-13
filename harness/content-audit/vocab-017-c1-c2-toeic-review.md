# VOCAB-017 review: C1, C2 and TOEIC entries by part of speech

Everything listed here was written by an AI assistant for this project and awaits review (VOCAB-017-V2, levels C1, C2 and TOEIC). The backlog asks for one level per pass, each reviewed before the next; on 2026-12-12 the user asked for C1, C2 and TOEIC to be done together, so they come to one review. Sources: `FE/scripts/word-lists/entries/<level>.txt` (meanings, definitions, examples), `<level>-relations.txt` (synonyms, opposites, phrases, family), `pos-fixes.txt` (row fixes, lines starting `c1|`, `c2|`, `toeic|`). Screens: `docs/reviews/evidence/VOCAB-017/2026-12-12-c1c2toeic` (coordinate, nest and outstanding at 375/768/1280px, light/dark, text M/L).

Totals:

- C1: 286 words, 297 part-of-speech groups, 305 senses; 197 with synonyms, 71 with opposites, 106 with phrases, 36 with a word family.
- C2: 215 words, 229 part-of-speech groups, 244 senses; 123 with synonyms, 29 with opposites, 63 with phrases, 6 with a word family.
- TOEIC: 1250 words, 1293 part-of-speech groups, 1329 senses; 608 with synonyms, 264 with opposites, 382 with phrases, 31 with a word family.

No example sentence was replaced. Where the Vietnamese meaning did not match the definition and the example, the row was changed to fit the example and the other meaning moved to the extended entry (for example TOEIC *plug*: "bịt, lấp" on the row, "phích cắm" as a noun use).

**Script fix found in this pass.** TOEIC rows read their definition from `source/tsl.csv`, but `build-word-entries.mjs --apply-fixes` wrote every definition fix to the first of NGSL, NAWL and TSL that had the word. The first TOEIC run therefore changed the NGSL/NAWL definition of 44 A1–B2 words already approved (for example B1 *plug* would have become "to fill or close a hole") and a few C1/C2 words. Those files were restored, the script now writes TOEIC fixes to TSL only and A1–C2 fixes to NGSL/NAWL only, and a unit test checks that B1 *plug* keeps its definition. After the rebuild no A1–B2 file changed and `--check` is up to date for all seven levels.

## 1. C1 row fixes (70 changes, 55 words)

| Word | Field | Before | After |
|---|---|---|---|
| stimulus | definition | something that makes a change. | something that causes a reaction in a living thing |
| receptor | definition | a device that receives information; in physiology: a nerve ending that changes stimuli into impulses | a nerve ending that reacts to light, heat, pain or other signals |
| membrane | definition | a thin covering of tissue. | a thin layer of tissue that covers or separates parts of the body |
| neuron | definition | a nerve cell; the basic building block of the nervous system. | a nerve cell that sends signals in the body |
| marker | vi | dấu hiệu, bút dạ | cột mốc, vật đánh dấu |
| marker | definition | something that is easy to recognize or identify | an object that shows where something is |
| mortality | definition | the quality or state of being human and being able to die | the number of deaths in a group of people |
| prevalence | definition | widespread, common, general | the fact of being common in a particular place or group |
| adolescent | vi | thanh thiếu niên | thuộc tuổi vị thành niên |
| adolescent | definition | Teenager developing into an adult | relating to young people who are becoming adults |
| chronic | definition | over a long time; serious | lasting for a long time, especially of an illness |
| amino | vi | amin | amino (trong axit amin) |
| amino | definition | a substance that combines to form the structure of proteins | used in "amino acid", one of the substances that build proteins |
| inhibition | vi | sự ức chế | sự e ngại, sự kiềm chế |
| inhibition | definition | the process whereby nerves can retard or prevent the functioning of an organ; the act of blocking or holding back | a feeling of shyness that stops you from acting naturally |
| tract | vi | đường (trong cơ thể) | dải đất, vùng đất rộng |
| phonological | definition | concerning sound | relating to the sound system of a language |
| syntactic | definition | grammatical | relating to the way words are arranged in sentences |
| indicator | definition | an instrument that shows conditions in a machine, such as temperature, speed, pressure; in chemistry: a compound that changes color in the presence of an acid or a base | something that shows the state or level of something |
| arbitrary | vi | tùy ý | tùy tiện, tùy ý |
| arbitrary | definition | unsupported | based on chance or personal choice, not on reason |
| deviation | definition | not standard or normal; in statistics: the difference between one of a set of values and some fixed value, usually the mean of the set. | a difference from what is usual or expected |
| syntax | definition | the study of a system, such as the system of words in a sentence | the rules for arranging words into sentences |
| morphological | definition | the study of form and structure | relating to the form and structure of words or living things |
| longitudinal | vi | theo chiều dọc (thời gian) | dọc, theo chiều dọc |
| longitudinal | definition | going from the top to the bottom of something | running along the length of something; in the same direction |
| specimen | definition | an example of something, especially of a plant or an animal; a small amount of blood or urine | an example of a plant, animal or thing, kept for study |
| transcription | definition | something written | a written copy of spoken words |
| sponsorship | definition | money given to a student to pay for education | financial support given by a sponsor |
| dominant | definition | strongest | more powerful or important than others |
| sin | definition | a bad act; to do something bad | an act that breaks a religious or moral rule |
| allocation | definition | The distribution of items set apart according to a plan or purpose | the act of giving out something for a particular purpose |
| nationalism | definition | The spirit of love of your country, e.g. leading to war | love of and pride in your own country, sometimes too much |
| matrix | definition | a substance, situation, or environment in which something has its origin - in math: an arrangement of numbers in rows and columns | an arrangement of numbers in rows and columns |
| algorithm | definition | a step-by-step problem-solving feature | a set of steps for solving a problem, often used by computers |
| node | definition | an intersection or junction point in a network; a part on a plant where a new leaf grows | a point where lines or parts of a network meet |
| differential | vi | vi phân | sự chênh lệch |
| differential | definition | difference; diversity | a difference between two amounts |
| amplitude | definition | the breadth, width or largeness of something | the size of a wave or vibration |
| integral | vi | tích phân | không thể thiếu |
| integral | definition | part of something | necessary and important as a part of a whole |
| vertical | definition | a line going up/down; not horizontal | going straight up or down |
| aggregate | vi | tổng hợp | tổng thể, tập hợp |
| aggregate | definition | a sum total amount of something | a whole formed by combining several things |
| array | definition | a large group of people or things; a regular order or arrangement; in maths: a series of figures. | a large group or range of things |
| diffusion | definition | the movement of light in many directions | the spreading of a substance through a liquid or gas |
| null | vi | vô hiệu, rỗng | vô hiệu |
| null | definition | having no impact | having no legal force |
| radius | definition | a given area or a range around a certain point; a line from the center of a circle to its edge | a line from the centre of a circle to its edge |
| coordinate | definition | to bring order and organization to something; in maths: any of the magnitudes that serve to define the position of a point or line by reference to a fixed figure or system of lines. | to organize people or activities so that they work well together |
| locus | vi | quỹ tích, vị trí | trung tâm, nơi tập trung |
| locus | definition | a place or location; in genetics: the location of a gene on a chromosome | the central place where something happens |
| activate | definition | To make something start working | to make something start working |
| induction | vi | sự quy nạp, cảm ứng | cảm ứng (điện từ) |
| induction | definition | bringing about, or causing | the production of electricity or magnetism by something nearby |
| substitution | definition | a person or thing acting or serving in place of another; to put (a person or thing) in the place of another. | the act of using one thing instead of another |
| constrain | definition | To make someone do something by strong persuasion or force | to force or limit what someone can do |
| render | vi | làm cho, kết xuất | làm cho, khiến |
| accumulation | definition | The act of getting or becoming bigger or more over time | the act of gathering more and more of something over time |
| elaborate | definition | to be made or done with great care or with much detail | having many carefully arranged parts or details |
| degrade | vi | làm suy thoái | hạ thấp phẩm giá |
| degrade | definition | to treat someone without respect; to reduce in amount or strength | to make someone lose respect or value |
| hence | vi | do đó | kể từ bây giờ, sau đây |
| hence | definition | from now, later than the present time | from this time |
| par | vi | ngang bằng | mức bình thường, tiêu chuẩn |
| par | definition | the usual amount | the usual or expected standard |
| ex | definition | a prefix meaning out of, from, or not | former; used before a word, as in ex-husband |
| locally | definition | Concerning the area around where you are | in or near the area where you are |
| carrier | vi | hãng vận tải, vật mang | hãng vận tải, hãng hàng không |
| obscure | vi | mơ hồ | khó hiểu, mơ hồ |

## 2. C2 row fixes (72 changes, 53 words)

| Word | Field | Before | After |
|---|---|---|---|
| residue | definition | left over after part or most is taken away | a small amount of something that is left after the rest has gone |
| diagnose | definition | to determine the cause of something, e.g. an illness | to find out what illness or problem someone or something has |
| antibiotic | vi | kháng sinh | thuốc kháng sinh |
| antibiotic | definition | concerning medicine that is used to fight certain diseases | a medicine that kills bacteria |
| fracture | definition | the result of breaking a hard material; a crack | a crack or break, especially in a bone |
| bodily | vi | thuộc cơ thể | nhấc bổng cả người |
| bodily | definition | physically, as when lifting someone | by taking hold of the whole body |
| abdominal | definition | Concerned with the abdomen or stomach | relating to the stomach area of the body |
| gut | definition | the parts inside: a human body, animal body or a machine | the tubes in the body that food passes through |
| mole | vi | nốt ruồi, chuột chũi | chuột chũi |
| mole | definition | a small animal with dark fur that lives under the ground; a unit for measuring molecules | a small animal with dark fur that lives under the ground |
| parameter | definition | a characteristic or constant factor, a limit. | a limit or rule that controls how something can be done |
| corpus | definition | a body; in linguistics: a body of words | a large collection of written or spoken texts used for language study |
| primer | vi | sách vỡ lòng | sơn lót |
| primer | definition | a book that covers the basics of a subject; a kind of paint | paint put on a surface before the main colour |
| whereby | definition | by which; by that thing | by which; through which |
| trans | vi | xuyên | chuyển hóa, xuyên |
| trans | definition | a prefix meaning 'across', 'through' or 'changing thoroughly' | used before words to mean "across" or "changed", as in trans fats |
| onwards | definition | forward | from a particular time and after it |
| sub | vi | dưới, phụ | phụ, dưới |
| sub | definition | a prefix meaning 'under' or 'instead of' | used before words to mean "under" or "less important", as in sub-contractor |
| fringe | vi | rìa | tua, diềm |
| fringe | definition | the edge of something; such as the decorative edge on a piece of clothing | a decorative edge of hanging threads on cloth |
| semi | definition | a prefix meaning 'half' | used before words to mean "half", as in semi-final |
| multi | definition | a prefix meaning 'more than one' | used before words to mean "many", as in multi-core |
| neo | definition | a prefix meaning 'recent' or 'new' | used before words to mean "new", as in neo-classical |
| allocate | definition | To distribute or set apart for a plan or purpose | to give something to someone for a particular purpose |
| commodity | definition | Something useful or valuable, usually for sale | a product that can be bought and sold |
| surplus | definition | extra; more than is needed | an amount that is more than is needed |
| directive | definition | formal an order from an authority | an official order or instruction |
| overhead | vi | chi phí chung, trên cao | trên đầu, trên cao |
| overhead | definition | located above your head or in the sky | above your head; in the sky |
| planner | vi | người lập kế hoạch | sổ kế hoạch |
| planner | definition | notebook for recording appointments or things to do | a notebook for recording appointments and things to do |
| auction | definition | To sell to a person offering the highest price | to sell things to the person who offers the most money |
| tech | vi | công nghệ | kỹ thuật, công nghệ |
| tech | definition | short for 'technology' or 'technician' | technology or technical (informal) |
| demonstrator | vi | người biểu tình, người trình bày | người trình diễn (sản phẩm) |
| counsel | vi | lời khuyên, luật sư | tư vấn, khuyên bảo |
| counsel | definition | to listen and give expert advice to someone | to listen to someone and give them expert advice |
| cognitive | definition | the process of knowing and remembering | relating to thinking, learning and remembering |
| realm | vi | vương quốc, lĩnh vực | vương quốc |
| economically | vi | về mặt kinh tế | tiết kiệm |
| artwork | definition | photographs or pictures in a printed publication | a painting, drawing or other work of art |
| wavelength | vi | bước sóng | sự hợp ý (cùng tần số) |
| wavelength | definition | the size of a wave; a shared understanding | a shared way of thinking, as in "on the same wavelength" |
| exponential | definition | a constant e raised to a power equal to a given expression: e.g. e3x is the exponential of 3x. | growing faster and faster; in maths, using an exponent |
| dimensional | definition | having parts that extent in a number of directions | having a certain number of dimensions, as in three-dimensional |
| dilute | definition | to mix; to reduce in strength, concentration, quality or purity | to make a liquid weaker by adding water |
| emit | definition | formal to release or send out (a gas, etc) | to send out gas, heat, light or sound |
| precipitation | vi | lượng mưa, sự kết tủa | lượng mưa |
| precipitate | vi | kết tủa | đẩy nhanh, gây ra |
| precipitate | definition | to cause to happen | to make something bad happen suddenly or sooner |
| watershed | vi | lưu vực, bước ngoặt | bước ngoặt |
| watershed | definition | a period of time during which important, significant changes take place | a time when an important change happens |
| mercury | vi | thủy ngân | sao Thủy |
| mercury | definition | a heavy, silver-white metal that is used in thermometers to measure temperature; a planet | the planet closest to the sun |
| factorial | definition | concerning factors or factorials | the product of a whole number and all the whole numbers below it |
| aerosol | vi | bình xịt, sol khí | bình xịt |
| induce | vi | gây ra | thuyết phục, khiến |
| dictate | vi | ra lệnh | đọc cho chép |
| dictate | definition | to speak while another person (or computer) writes the words down | to say words for someone else to write down |
| incline | vi | nghiêng | con dốc |
| gauge | vi | đánh giá, đo | đồng hồ đo |
| gauge | definition | a tool used to measure things | an instrument that measures an amount, such as fuel |
| splice | definition | act of connecting two pieces of rope or wire into one | to join two pieces of rope, film or wire end to end |
| scroll | vi | cuộn | cuộn (màn hình) |
| scroll | definition | a long rolled piece of paper with writing on it; to move up and down a computer screen | to move text up or down on a screen |
| sophisticate | vi | tinh vi | làm tinh vi, làm phức tạp hơn |
| alien | vi | người ngoài hành tinh, xa lạ | người ngoài hành tinh |
| transparency | vi | sự minh bạch | độ trong suốt |
| transparency | definition | the amount you can see through something | the quality of being clear enough to see through |

## 3. TOEIC row fixes (412 changes, 339 words)

| Word | Field | Before | After |
|---|---|---|---|
| underline | definition | to call attention to | to draw a line under a word or sentence |
| internet | definition | the information highway, the worldwide web | the worldwide network that connects computers |
| receptionist | definition | someone who works at the front desk, e.g. secretary | a person who greets visitors and answers the phone at a front desk |
| download | definition | transfer a file or program onto your computer | to copy a file or program from the internet to your computer |
| fax | vi | máy fax | gửi fax |
| enclose | definition | to put something in an envelope with a letter; to surround fully | to put something in an envelope with a letter |
| reception | definition | the act of greeting people | the desk in a hotel or office where visitors are welcomed |
| urgent | definition | very important, needing attention now | needing attention immediately |
| delete | definition | remove | to remove text or a file from a computer |
| graph | definition | an image that shows data | a picture that shows numbers or data |
| behalf | definition | to speak or do something for someone else, e.g. on behalf of… | used in "on behalf of": as the representative of someone |
| revision | vi | bản sửa đổi | sự sửa đổi, bản sửa đổi |
| revision | definition | to change or rewrite something | a change made to improve something; a changed version |
| graphic | vi | đồ họa | thuộc đồ họa |
| graphic | definition | to do with a picture or image | relating to drawing, images and design |
| clip | vi | kẹp giấy | cắt (rời ra) |
| clip | definition | to cut short, snip | to cut something out of a newspaper or magazine |
| certificate | definition | a piece of paper stating you did something | an official paper that shows you have done or passed something |
| hardware | definition | tools or equipment | the machines and equipment of a computer system |
| statistics | definition | math related to data collection | numbers collected to show information about something |
| duplicate | vi | bản sao | sao chép, làm thêm bản |
| duplicate | definition | make an exact copy | to make an exact copy of something |
| specification | definition | a special detail or necessity for something | a detailed description of how something should be made |
| sincerely | vi | trân trọng | chân thành |
| sincerely | definition | with honesty | in an honest and real way |
| cartridge | definition | a piece of the equipment that is a sealed unit, and that can be taken out and replaced | a small container of ink for a printer |
| stationery | definition | any materials needed for writing and printing | paper, pens and other things for writing |
| courier | definition | Person paid to carry and deliver documents | a person or company paid to deliver documents and parcels |
| memorandum | definition | A written note or message to remind you or someone else to do something | a written note sent between people in an organization |
| flyer | definition | brochure, leaflet | a small sheet of paper that advertises something |
| confidential | definition | something that needs to be kept secret | meant to be kept secret |
| wireless | definition | a means of communication that uses radio waves instead of wires | using radio signals instead of wires |
| login | vi | đăng nhập | lần đăng nhập, thông tin đăng nhập |
| login | definition | to enter a computer website account | the act of signing in to a computer system |
| proofread | definition | read for errors | to read a text to find and correct mistakes |
| clerk | definition | someone who works at a counter | a person who keeps records or serves customers in an office or shop |
| captain | vi | thuyền trưởng, đội trưởng | cơ trưởng, thuyền trưởng |
| painter | vi | thợ sơn, họa sĩ | họa sĩ |
| productive | definition | useful or worthwhile, e.g. a productive meeting | producing or achieving a lot |
| patron | definition | someone who gives support with time, money or effort | a regular customer of a shop or restaurant |
| delegate | vi | đại biểu, ủy quyền | giao việc, ủy quyền |
| delegate | definition | to give others tasks to do | to give part of your work or power to someone else |
| conductor | vi | người soát vé, nhạc trưởng | nhạc trưởng |
| conductor | definition | a person who leads | a person who leads a group of musicians |
| inspector | definition | a high ranking police officer | a person whose job is to check that rules are obeyed |
| mentor | definition | personal advisor or teacher | an experienced person who advises and helps a less experienced one |
| physician | definition | A doctor of medicine | a medical doctor |
| contractor | definition | a builder | a person or company that does work for others under a contract |
| knowledgeable | definition | to know much about a topic | knowing a lot about something |
| provider | vi | nhà cung cấp | trụ cột gia đình |
| provider | definition | someone who takes care of others with money, food, home | a person who supports a family with money |
| developer | vi | nhà phát triển | chủ đầu tư (bất động sản) |
| developer | definition | someone who designs and builds properties | a person or company that builds new houses or buildings |
| productivity | definition | the amount of work done | the amount of work a person or company produces |
| proficiency | definition | skill and experience | a high level of skill in something |
| expertise | definition | excellent knowledge on something | special skill or knowledge in a particular area |
| taker | vi | người nhận, người làm (bài) | người chỉ biết nhận |
| taker | definition | someone who does not give but only takes | a person who takes more than they give |
| inexperience | definition | to not have much practice with something | lack of experience |
| workforce | definition | all the people that a company employs | all the people who work for a company or in a country |
| diner | vi | thực khách | quán ăn bình dân |
| occupation | definition | profession or job | a job or profession |
| bonus | definition | extra, usually in the form of money | extra money added to someone's pay |
| quit | definition | to stop doing something | to leave a job, or stop doing something |
| anniversary | definition | a date to remember | the date when something happened in an earlier year |
| semester | definition | one of two divisions of the school year | one of the two parts of the school or university year |
| polite | definition | being kind to others | having good manners and respect for others |
| dislike | definition | to not like, hate | to not like someone or something |
| workshop | vi | hội thảo | xưởng |
| workshop | definition | a building or room where things are made or repaired | a room or building where things are made or repaired |
| generous | definition | to give willingly and freely | willing to give money, help or time |
| loyal | definition | to stay true or faithful | always supporting a person or organization |
| accustom | definition | to get used to | to make yourself or someone used to something |
| appreciation | definition | to show thanks for something or someone | a feeling of being grateful for something |
| patience | definition | to accept suffering without getting angry | the ability to wait or deal with problems without getting angry |
| enthusiastic | definition | to show excitement for something | showing a lot of interest and excitement |
| eager | definition | to be excited to help or do something | wanting very much to do something |
| institute | definition | like a school or college | an organization for study or research |
| eligible | definition | able to be chosen | having the right to do or get something |
| overtime | definition | work done in addition to regular working hours | beyond the usual working hours |
| prohibit | definition | not allowed | to officially not allow something |
| authorize | definition | to give permission for something | to give official permission for something |
| completion | definition | the end, the finishing point | the act of finishing something |
| instruct | definition | to teach | to tell or teach someone how to do something |
| cooperate | definition | to work together nicely | to work together with others to achieve something |
| resignation | definition | to quit one's job | the act of leaving your job |
| comply | definition | to obey a rule | to obey a rule or request |
| adhere | definition | to stay with or follow , e.g. adhere to rules | to follow a rule or agreement |
| coordinate | definition | to organize or manage | to organize people or activities so that they work well together |
| relocate | vi | chuyển chỗ làm | di dời, chuyển địa điểm |
| relocate | definition | to move to a new location | to move to a new place to live or work |
| verify | definition | confirm the truth of | to check that something is true or correct |
| paycheck | definition | the piece of paper that tells a worker how much they have earned | the money or check paid to a worker for their work |
| frustrate | definition | to upset someone | to make someone feel annoyed because they cannot do what they want |
| orientation | definition | something that makes you familiar with a place | a short course that helps new people learn about a place or job |
| mandatory | definition | something that has to be done | required by a rule |
| appraisal | definition | an evaluation | a judgment of how well someone works or how much something is worth |
| nominate | definition | to suggest someone for to do or be something | to suggest someone for a job, position or prize |
| rehearse | definition | practise so that you get better at doing it | to practise something before performing it |
| turnover | vi | doanh thu, sự thay nhân viên | doanh thu |
| subway | definition | a tunnel under the road for people to walk through | an underground railway in a city |
| airplane | definition | a powered vehicle that flies through the air to its destination | a vehicle with wings and engines that flies |
| suitcase | definition | A large bag like container for carrying clothes when traveling | a large bag or case for carrying clothes when travelling |
| cruise | definition | a long, relaxing holiday on a ship | a holiday on a large ship that visits several places |
| hike | definition | walk a long way | to go for a long walk in the countryside |
| worldwide | definition | Spanning or reaching across the whole earth | in or across the whole world |
| brake | vi | phanh | phanh, thắng (xe) |
| brake | definition | to stop a vehicle by pressing a pedal | to make a vehicle go slower or stop |
| reservation | definition | to put something on hold for use later, e.g. car, hotel room | an arrangement to keep a room, seat or table for you |
| luggage | definition | Bags and cases that you carry your clothes in when you go on a journey | the bags and cases you take with you when you travel |
| overnight | definition | from one day to the next | for or during the night |
| terminal | definition | the place where a transport line ends, like the final train station on the line | a building where passengers start or end a journey |
| cabin | vi | cabin | nhà gỗ nhỏ |
| commute | definition | to travel a long way to work and back | to travel regularly between home and work |
| tunnel | definition | a hole one can travel through | a passage under the ground or through a hill |
| parade | definition | walk or march | a public procession to celebrate something |
| transit | vi | quá cảnh | sự vận chuyển, quá cảnh |
| transit | definition | on the move from one place to another | the process of moving people or goods from one place to another |
| shuttle | definition | travel back and forth between two points | a bus, train or plane that travels often between two places |
| accommodate | definition | to give something that is needed | to have enough space for a number of people |
| escort | vi | hộ tống | hộ tống, đưa đi |
| escort | definition | to go with someone | to go somewhere with someone to guide or protect them |
| bookstore | definition | A place where you go to buy books | a shop that sells books |
| garbage | definition | trash; something that is worthless | food and other things that are thrown away |
| receipt | definition | proof of payment | a piece of paper that shows you have paid for something |
| convenient | definition | to be easy to do | easy to use or suitable for your needs |
| mall | definition | very large building containing lots of stores and restaurants | a large building with many shops and restaurants |
| recycle | definition | to find another use for something that is going to be put in the trash | to treat used things so they can be used again |
| sweater | definition | a warm item of clothing worn over the arms and upper body, made of wool, | a warm knitted piece of clothing for the upper body |
| convenience | definition | the state of being easy | the quality of being easy and useful |
| refund | definition | give back money that has already been paid | to give back money that someone has paid |
| renew | definition | to make something new again | to extend the time that a contract, membership or document is valid |
| exclusive | vi | độc quyền | dành riêng |
| exclusive | definition | only available to a certain group | only for a particular person or group |
| trash | definition | garbage or waste; something worthless | things that are thrown away |
| lease | vi | hợp đồng thuê | thuê (dài hạn) |
| lease | definition | to rent | to rent land, a building or equipment under a contract |
| upgrade | definition | to improve what was old or outdated | to improve something or replace it with a newer version |
| inquire | definition | to ask about | to ask for information |
| leak | definition | to drip water or other liquid | to let liquid or gas escape through a hole |
| economical | definition | of good value | not using much money, fuel or other things |
| assemble | vi | lắp ráp | tập trung, tập hợp |
| assemble | definition | to gather people together | to come together in one place |
| alert | vi | cảnh báo | cảnh giác, tỉnh táo |
| alert | definition | wide awake, aware | watching carefully and ready to act |
| assembly | vi | sự lắp ráp | cuộc họp, hội đồng |
| assembly | definition | when people are gathered together | a group of people gathered together for a purpose |
| expire | definition | Come to an end | to come to an end; to stop being valid |
| inventory | vi | hàng tồn kho | bản kiểm kê, hàng tồn kho |
| inventory | definition | detailed list of everything included | a complete list of the goods in a shop or building |
| cart | definition | a wagon or truck used to for transport | a small vehicle with wheels for carrying things, as in a supermarket |
| conditioner | vi | máy điều hòa, dầu xả | dầu xả |
| pant | vi | quần dài | thở hổn hển |
| pant | definition | take short sharp breaths through your mouth, noisily | to breathe quickly and loudly with your mouth open |
| vacuum | vi | máy hút bụi | chân không |
| vacuum | definition | a completely empty space | a space with no air or other gas in it |
| deduct | definition | to minus or take away | to take away an amount from a total |
| delicious | definition | to taste good | having a very good taste |
| ice cream | definition | Frozen food made of cream, very sweet and good to eat | a sweet frozen food made from milk or cream |
| snack | definition | Small amount of food eaten between meals | a small amount of food eaten between meals |
| jam | vi | mứt, kẹt xe | nhét, nhồi |
| jam | definition | push down hard | to push something hard into a small space |
| lunchtime | definition | The usual time for eating the midday meal | the usual time for eating lunch |
| dine | definition | have supper; eat dinner | to eat dinner |
| cater | definition | to make and deliver food | to provide food and drinks for an event |
| harmful | definition | damaging, hurtful | causing harm or damage |
| outstanding | vi | nổi bật, chưa thanh toán | chưa thanh toán, còn tồn |
| outstanding | definition | not yet completed | not yet paid or done |
| thorough | definition | to be carefully and completely done, e.g. a thorough search | done carefully and completely |
| protective | vi | bảo vệ | bảo hộ, bảo vệ |
| protective | definition | to want to keep safe | designed to protect someone from harm |
| casual | vi | bình thường, giản dị | giản dị, thường ngày |
| casual | definition | relaxed and informal; not planned | relaxed and informal |
| definite | definition | for certain, exact | fixed and certain |
| residential | definition | an area where people live | relating to an area where people live rather than work |
| irregular | definition | occurring at unexpected times | not happening at regular times |
| remainder | definition | what is left over | the part that is left after the rest has gone |
| unexpected | definition | to be a surprise | surprising because you did not expect it |
| informative | definition | tells you a lot of useful facts about something | giving a lot of useful information |
| merger | definition | when one company buys another company to create one big company | the joining of two companies into one |
| innovative | definition | to be creative and come up with new ideas | using new methods or ideas |
| audit | vi | kiểm toán | cuộc kiểm toán |
| audit | definition | to check something is correct, usually related to accounts in business | an official check of financial records |
| utility | vi | tiện ích | tính hữu dụng |
| utility | definition | usefulness | the quality of being useful |
| incur | definition | lay yourself open to something as a result of your actions | to have to pay a cost or suffer something because of your actions |
| bankrupt | definition | to have no more money | unable to pay your debts |
| satisfactory | definition | acceptable | good enough to be accepted |
| accordingly | definition | therefore, so | in a way that suits the situation |
| elegant | definition | fine or beautiful | attractive and stylish |
| tactic | definition | like a plan or scheme | a method used to achieve something |
| automate | definition | To make a process that does a task over and over again by machine | to make a process work by machine instead of people |
| mini | vi | nhỏ | nhỏ, mini |
| mini | definition | smaller than is usual for a particular type of thing | smaller than the usual size |
| cumulative | definition | gets bigger by more and more being added to it | increasing by one addition after another |
| franchise | definition | one of many branches of a business you buy, e.g.KFC | a right to sell a company's products or run one of its branches |
| finalize | definition | to make final | to complete the last details of something |
| dividend | definition | money received as a bonus | a part of a company's profit paid to shareholders |
| exemption | definition | an exception to the rule | permission not to do or pay something |
| promotional | definition | to do with encouraging sales | used to advertise a product or service |
| takeover | definition | the buying out of one company by another | the act of one company buying control of another |
| premium | vi | phí bảo hiểm, cao cấp | phí bảo hiểm |
| premium | definition | an extra payment added to the cost | the amount paid regularly for insurance |
| applicable | definition | relating to | affecting or relevant to a person or situation |
| downturn | definition | a drop in the success of a business or the economy | a fall in business or economic activity |
| generic | vi | chung chung | không nhãn hiệu, thông dụng |
| generic | definition | general | not having a brand name |
| surf | vi | lướt sóng | lướt (web) |
| surf | definition | move from one website to another on the internet | to look at one website after another |
| leisure | definition | something for fun or relaxing | free time for relaxing |
| pill | definition | medicine in the form of a capsule that you swallow | a small piece of medicine that you swallow |
| skate | definition | glide over the surface as if you are sliding on ice | to move on ice or ground wearing skates |
| fitness | definition | the state of being healthy | the state of being healthy and strong |
| jog | definition | a gentle run | to run slowly for exercise |
| enjoyable | definition | not boring, fun | giving pleasure |
| dive | definition | jump in or swim under water | to jump head first into water |
| teen | vi | thiếu niên | dành cho thiếu niên |
| teen | definition | someone aged between the ages of thirteen and nineteen | relating to people aged 13 to 19 |
| pottery | definition | earthenware, stoneware, ceramics | pots and dishes made from baked clay |
| cage | definition | a box-like crate usually made of steel | a box made of bars or wire for keeping animals or birds |
| artistic | definition | to be creative, good at art | relating to art; good at art |
| spectator | definition | a person who watches something happening | a person who watches an event, such as a sports game |
| circus | definition | a showy or noisy performance | a show with acrobats, clowns and sometimes animals |
| medication | definition | a substance used to make an illness or condition get better | medicine that you take to treat an illness |
| massage | vi | xoa bóp | sự xoa bóp, mát-xa |
| massage | definition | rub the body in a special way that makes it feel better | the rubbing of the body to relax muscles |
| amuse | definition | to entertain | to make someone smile or laugh |
| recreation | definition | leisure | activities done for fun in your free time |
| relieve | definition | to take something away from someone | to make pain or a problem less bad |
| prescribe | definition | to formally tell someone what to do | to say what medicine a patient should take |
| getaway | definition | escape or leave very quickly | a short holiday |
| amateur | definition | a beginner, not a professional, done for pleasure not for pay | doing something for pleasure, not as a job |
| diagnostic | definition | how you solve problems by working out what is wrong | used to find out what is wrong |
| wellness | definition | State of being healthy; not ill | the state of being healthy |
| contestant | definition | someone who is part of a contest | a person who takes part in a competition |
| chronic | definition | for a long time | lasting a long time |
| rainy | definition | water from the clouds, wet or showery | having a lot of rain |
| weekday | definition | All the working days in a week, usually Monday to Friday | any day except Saturday and Sunday |
| balcony | definition | a small floor area with a wall or fence round it that is joined to the outside of a building | a platform on the outside wall of a building, with a rail around it |
| campus | definition | place where university buildings are | the land and buildings of a university or college |
| scenery | definition | the view of natural surroundings | the natural features of an area, such as hills and trees |
| bulb | definition | the shape of a teardrop, e.g. light bulb | the glass part of an electric lamp that gives light |
| nail | vi | đinh, móng tay | cái đinh |
| basement | definition | the level under the ground floor | a room or floor of a building below ground level |
| mild | definition | soft, gentle, not strong in nature | not too hot or cold; not strong |
| lighter | vi | bật lửa | nhẹ hơn |
| lighter | definition | not as heavy as | weighing less; comparative of light |
| rainfall | definition | Water that falls from the clouds in the sky, in little drops | the amount of rain that falls in an area |
| railway | definition | transport system of tracks ,stations and trains | a track for trains, or a system of trains |
| icy | definition | made of ice | very cold, or covered with ice |
| ceiling | definition | the thing that covers the room up high | the inside surface of the top of a room |
| ton | definition | a measurement equalling 2000 pounds | a unit of weight equal to 2,000 pounds |
| fleet | definition | a group of ships travelling together | a group of vehicles or ships owned by one company |
| chilly | definition | when the weather is cold and causing you to shiver | cold enough to be unpleasant |
| tow | definition | pull something along | to pull a vehicle behind another vehicle |
| plow | vi | máy cày | lao qua, rẽ qua |
| plow | definition | to force your way through something | to move through something with force |
| sedan | definition | a type of car that has seats for four people | a car with four doors and a separate trunk |
| bean | definition | a long thin green vegetable | a seed or pod eaten as a vegetable |
| tidy | vi | gọn gàng | dọn dẹp |
| tidy | definition | put things in their correct place | to make a place neat |
| steak | definition | a big piece of meat or fish | a thick slice of beef or fish |
| comb | vi | cái lược | chải |
| comb | definition | make smooth by getting the knots out of | to make your hair neat with a comb |
| thirsty | definition | in need of water | needing to drink |
| plug | vi | phích cắm | bịt, lấp |
| plug | definition | to fill in a hole | to fill or close a hole |
| checkout | vi | quầy thanh toán | giờ trả phòng |
| checkout | definition | the latest time that you must vacate a hotel room | the time by which you must leave a hotel room |
| tablet | vi | máy tính bảng, viên thuốc | viên thuốc |
| tablet | definition | a small flat solid cake of some substance | a small solid piece of medicine |
| handy | definition | useful | useful and easy to use |
| tasty | definition | delicious | having a good flavour |
| compatible | definition | to go well with | able to work together with something |
| gum | definition | substance that can be used to stick things together | a sweet that you chew but do not swallow |
| tailor | vi | thợ may | điều chỉnh cho phù hợp |
| tailor | definition | adjust something to fit a specific need or market | to make or change something for a particular need |
| payable | definition | an amount of money due | that must be paid |
| cosmetic | vi | mỹ phẩm | thẩm mỹ |
| cosmetic | definition | makes something look better without changing it too much | improving only the appearance of something |
| lightweight | definition | someone or something that is not heavy | not heavy |
| contrary | definition | opposite to | completely different; opposite |
| enthusiasm | definition | the act of being excited about something | a strong feeling of interest and excitement |
| gossip | definition | to talk about someone behind his/her back | talk about other people's private lives |
| media | definition | related to different forms of communication, e.g. radio, TV, newspapers etc. | newspapers, television, radio and the internet |
| skim | definition | to move quickly above the surface without touching it | to read something quickly to get the main idea |
| dedication | definition | the act of being faithful to someone or something | hard work and loyalty to a task or purpose |
| clap | definition | hitting your hands together to make a noise to show you enjoyed something | to hit your hands together to show you enjoyed something |
| publicize | definition | make known generally | to make something known to the public |
| signify | definition | shows a sign that it has an important meaning | to mean or show something |
| query | vi | truy vấn | câu hỏi, truy vấn |
| query | definition | question, inquire | a question, especially one asking for information |
| reassure | definition | to make someone feel certain of something | to make someone feel less worried |
| documentation | definition | the act of showing proof in writing | official papers that prove or explain something |
| dissatisfy | definition | to make someone not pleased with what you have done | to make someone not pleased |
| paraphrase | definition | saying it again but putting the same meaning into different words | to say something again using different words |
| affirmative | vi | khẳng định | phe khẳng định |
| affirmative | definition | positive, meaning 'yes' | the side that argues for something in a debate |
| archive | vi | lưu trữ | kho lưu trữ |
| archive | definition | a place where documents are kept for a long time | a collection of stored records or documents |
| intently | definition | concentrate closely | with close attention |
| workbook | definition | a file containing information about a particular subject, and related problems to be solved by the student | a book with exercises for students |
| bug | vi | lỗi phần mềm, con bọ | con bọ |
| bug | definition | an insect | a small insect |
| mislead | definition | to lead someone in the wrong direction or give someone wrong directions | to make someone believe something that is not true |
| excellence | definition | the state of being very, very good | the quality of being extremely good |
| ward | vi | khu (bệnh viện) | phường, khu |
| ward | definition | an electoral district, a small area within which the people can all vote for the same thing | an area of a city that elects its own representative |
| devastate | vi | tàn phá | làm suy sụp |
| devastate | definition | to destroy completely | to make someone extremely sad or shocked |
| consent | definition | to give permission | permission to do something |
| detach | definition | to remove from something | to separate something from something else |
| overlook | definition | to ignore, to not notice | to fail to notice or consider something |
| compile | definition | to collect or gather data | to collect information and put it together |
| faculty | vi | giảng viên, khoa | đội ngũ giảng viên |
| faculty | definition | an instructor or professor at university | all the teachers of a university or department |
| disrupt | definition | to interrupt and cause chaos | to stop something from continuing normally |
| inflate | vi | thổi phồng | bơm, thổi phồng |
| inflate | definition | to make bigger | to fill something with air |
| refresh | definition | to put new life or energy into | to make someone feel less tired |
| fiscal | definition | to do with money | relating to government or company money |
| nomination | definition | the state of being suggested for something | the act of officially suggesting someone for a prize or job |
| needy | definition | people who are poor and do not have enough to live on | poor and without enough to live on |
| suspicious | definition | the feeling that something is not right | making you feel that something is wrong |
| engagement | vi | sự tham gia, đính hôn | sự gắn kết, tham gia |
| engagement | definition | the act of participating in something | the act of taking part in something |
| retreat | vi | rút lui, khu nghỉ dưỡng | sự rút lui |
| retreat | definition | to move back or withdraw from a place | a move back away from danger or an enemy |
| soar | vi | tăng vọt | bay vút lên |
| soar | definition | fly quickly up into the air | to fly high into the air |
| renown | definition | the state of being well known | the state of being famous |
| oblige | definition | to make someone have to do something | to make someone do something by law or duty |
| merit | vi | công lao | đáng được |
| merit | definition | to deserve praise | to deserve something |
| headquarter | vi | đặt trụ sở | trụ sở chính |
| fundraise | definition | to get money from people for a particular project | to collect money for a cause |
| underway | definition | happening now | already started and happening |
| unpaid | definition | working for no money | not paid |
| operational | definition | in working order | working and ready to use |
| abide | vi | tuân theo | chịu đựng |
| abide | definition | put up with | to accept or bear someone or something |
| umbrella | definition | a device that keeps rain off you; something that covers a group of similar things | a device that you hold over your head to keep the rain off |
| drill | vi | máy khoan, diễn tập | khoan |
| drill | definition | to bore a hole into something | to make a hole with a drill |
| junior | definition | younger, lower in rank | younger or lower in rank |
| admission | vi | sự nhận vào, phí vào cửa | phí vào cửa |
| admission | definition | entrance into something | the price you pay to enter a place |
| exit | vi | lối ra | ra khỏi |
| exit | definition | to leave | to leave a place |
| authority | vi | chính quyền | quyền hạn |
| minimize | definition | to make less important or smaller | to make something as small as possible |
| realistic | definition | to be reasonable or be close to real life | sensible and possible to achieve |
| accessible | definition | available, easy to reach | easy to reach or use |
| calculation | definition | to add, subtract, multiply, divide etc. | the act of working out an amount using numbers |
| superior | vi | cấp trên, vượt trội | cấp trên |
| superior | definition | the leader, someone higher than you in rank | a person of higher rank at work |
| consumption | definition | the act of eating | the amount of something that is used |
| favorable | definition | to be seen as good or positive | good, or likely to lead to success |
| puzzle | definition | something you do not understand | a game or problem that you have to solve |
| timely | definition | to happen at the right time or good time | happening at the right time |
| reproduce | vi | tái tạo | sao chép |
| reproduce | definition | to make one or more copies of something | to make a copy of something |
| stripe | definition | a line or band of a different color | a long, narrow band of colour |
| tempt | definition | to try to get someone to do something they should not | to make someone want to do something, often something wrong |
| delicate | vi | tinh tế, mỏng manh | mỏng manh, dễ vỡ |
| delicate | definition | need to handle with care | easily damaged or broken |
| evident | definition | to be clear or obvious | clear and obvious |
| tremendous | definition | extraordinary or excellent | very great in amount or level |
| prominent | definition | important, significant | important and well known |
| terrific | definition | very great or wonderful | very good; excellent |
| anyhow | definition | anyway, besides | despite that; anyway |
| bound | vi | chắc chắn | được buộc lại |
| bound | definition | wrap around with something, so as to cover or enclose | tied or fastened together |
| valid | definition | just, fair, right | legally acceptable; not out of date |
| spite | vi | bất chấp | sự ác ý |
| spite | definition | the desire to direct bad feeling towards someone | a wish to hurt or upset someone |
| alternate | vi | xen kẽ | thay thế |
| alternate | definition | another option | used instead of another |
| compensate | definition | to give money for a service | to pay someone for loss or damage |
| specialty | vi | đặc sản, chuyên môn | món đặc sản |
| specialty | definition | something you are very good at | a food or product that a place is famous for |
| deck | vi | boong tàu | sàn gỗ ngoài trời |
| deck | definition | like a patio or terrace | a wooden floor built outside a house |
| exotic | definition | from another country | unusual and from a faraway country |
| outlook | definition | a view point | what is likely to happen in the future |
| approximate | definition | to give a general number as a guess | close to the exact number but not exact |
| spray | definition | to send tiny drops of liquid into the air | to send tiny drops of liquid onto something |
| circuit | definition | a set path you move along | the path that electricity flows around |
| imperative | definition | very important and urgent | extremely important and urgent |
| interactive | definition | to engage with others | involving people acting with each other or with a computer |
| sharply | definition | suddenly and by a large amount; harshly | suddenly and by a large amount |
| serial | vi | nối tiếp | nhiều kỳ |
| serial | definition | ongoing, happening more than once in a particular order | broadcast or published in parts |
| carrier | vi | hãng vận chuyển | vật mang, người mang |
| circulation | vi | sự lưu thông | số lượng phát hành |
| circulation | definition | to distribute in a wide area, e.g. newspaper | the number of copies of a newspaper sold |
| conform | definition | to be like others | to follow rules or do what others do |
| circulate | definition | to move around in a circle | to move around freely |
| induction | vi | sự nhập môn | sự định hướng nhân viên mới |
| induction | definition | the act of being introduced into | a training period for new staff |
| overhead | definition | the fixed cost of a business, e.g. rent | the regular costs of running a business |
| tech | definition | short form of the word 'technology' | technology |
| opt | definition | to make a choice | to choose |
| foster | definition | to promote or bring about | to help something develop |
| overcrowd | definition | too many people in too small a space | to put too many people or things in a place |
| stimulus | definition | the reason or prompt that causes something to happen | something that causes a reaction or activity |
| complication | definition | the act of making something more difficult | something that makes a situation more difficult |
| drastically | definition | very seriously | in a severe or extreme way |
| hereby | definition | a formal way of saying 'as a result of this' | by means of this statement (formal) |
| ethics | definition | morals or belief system | moral rules about what is right and wrong |
| acclaim | vi | ca ngợi | sự ca ngợi |
| acclaim | definition | approval and great praise | great praise and approval |

## 4. Unit and track words (81)

No unit word and no IELTS track word changed. The TOEIC track now takes each word's meaning from the TOEIC entry (before, the A1–C2 data); workshop, turnover, utility and diner take sense 2 (track line 6th cell) to match their examples.

| Word | POS | Vietnamese before | after | Definition after | Example |
|---|---|---|---|---|---|
| fax | noun | máy fax | bản fax, máy fax | a document sent by a fax machine | Please send the signed form by fax today. |
| enclose | verb | gửi kèm | gửi kèm | to put something in an envelope with a letter | Please enclose a copy of your passport with the form. |
| photocopy | verb | bản photo | photo, sao chụp | to make a copy of a document with a machine | Could you photocopy this report for the meeting? |
| cartridge | noun | hộp mực | hộp mực | a small container of ink for a printer | The printer needs a new ink cartridge. |
| stationery | noun | văn phòng phẩm | văn phòng phẩm | paper, pens and other things for writing | We order stationery for the whole office each month. |
| flyer | noun | tờ rơi | tờ rơi | a small sheet of paper that advertises something | They handed out flyers for the opening sale. |
| certificate | noun | giấy chứng nhận | giấy chứng nhận | an official paper that shows you have done or passed something | Every participant will receive a certificate of completion. |
| confidential | adjective | bảo mật | bảo mật | meant to be kept secret | The salary information is strictly confidential. |
| urgent | adjective | khẩn cấp | khẩn cấp | needing attention immediately | I have an urgent request from our client. |
| download | verb | tải xuống | tải xuống | to copy a file or program from the internet to your computer | You can download the form from our website. |
| clerk | noun | nhân viên văn phòng | nhân viên văn phòng | a person who keeps records or serves customers in an office or shop | The clerk at the front desk was very helpful. |
| contractor | noun | nhà thầu | nhà thầu | a person or company that does work for others under a contract | We hired a contractor to repair the roof. |
| mentor | noun | người cố vấn | người cố vấn | an experienced person who advises and helps a less experienced one | A senior manager became her mentor. |
| receptionist | noun | lễ tân | lễ tân | a person who greets visitors and answers the phone at a front desk | Please leave your name with the receptionist. |
| workforce | noun | lực lượng lao động | lực lượng lao động | all the people who work for a company or in a country | The company has a workforce of about two hundred. |
| workshop | noun | hội thảo | hội thảo, buổi tập huấn | a meeting where people learn about a subject by doing it | I attended a workshop on time management. |
| eligible | adjective | đủ điều kiện | đủ điều kiện | having the right to do or get something | You are eligible for a bonus after one year. |
| overtime | noun | làm thêm giờ | giờ làm thêm | extra time worked beyond normal hours | Staff are paid extra when they work overtime. |
| bonus | noun | tiền thưởng | tiền thưởng | extra money added to someone's pay | Everyone received a bonus at the end of the year. |
| authorize | verb | ủy quyền | ủy quyền | to give official permission for something | Only the director can authorize this payment. |
| coordinate | verb | phối hợp | phối hợp | to organize people or activities so that they work well together | She coordinates the work of three teams. |
| relocate | verb | chuyển chỗ làm | di dời, chuyển địa điểm | to move to a new place to live or work | The company will relocate its office next spring. |
| verify | verb | xác minh | xác minh | to check that something is true or correct | Please verify your address before you pay. |
| orientation | noun | buổi định hướng | buổi định hướng | a short course that helps new people learn about a place or job | New employees attend orientation on their first day. |
| mandatory | adjective | bắt buộc | bắt buộc | required by a rule | Safety training is mandatory for all staff. |
| resignation | noun | sự từ chức | sự từ chức | the act of leaving your job | He submitted his resignation by email. |
| comply | verb | tuân thủ | tuân thủ | to obey a rule or request | All visitors must comply with the safety rules. |
| nominate | verb | đề cử | đề cử | to suggest someone for a job, position or prize | Her team nominated her for the annual award. |
| turnover | noun | doanh thu, sự thay nhân viên | tỷ lệ nghỉ việc | the rate at which workers leave and are replaced | High turnover makes training expensive. |
| appraisal | noun | sự đánh giá | sự đánh giá | a judgment of how well someone works or how much something is worth | My appraisal is scheduled for next week. |
| tactic | noun | chiến thuật | chiến thuật | a method used to achieve something | A new tactic helped them win more customers. |
| merger | noun | sự sáp nhập | sự sáp nhập | the joining of two companies into one | The merger of the two banks was announced yesterday. |
| audit | noun | kiểm toán | cuộc kiểm toán | an official check of financial records | The auditors will begin the audit on Monday. |
| franchise | noun | nhượng quyền | nhượng quyền | a right to sell a company's products or run one of its branches | She owns a coffee franchise downtown. |
| automate | verb | tự động hóa | tự động hóa | to make a process work by machine instead of people | They plan to automate the ordering process. |
| finalize | verb | hoàn tất | hoàn tất | to complete the last details of something | We will finalize the budget next week. |
| dividend | noun | cổ tức | cổ tức | a part of a company's profit paid to shareholders | The company will pay a dividend to its shareholders. |
| takeover | noun | sự tiếp quản | sự tiếp quản | the act of one company buying control of another | The takeover will create more than one thousand jobs. |
| premium | noun | phí bảo hiểm, cao cấp | phí bảo hiểm | the amount paid regularly for insurance | The insurance premium goes up each year. |
| bankrupt | adjective | phá sản | phá sản | unable to pay your debts | The shop went bankrupt after the road closed. |
| downturn | noun | sự suy thoái | sự suy thoái | a fall in business or economic activity | The downturn forced the firm to cut costs. |
| utility | noun | tiện ích | dịch vụ điện nước | a service such as gas, water or electricity | Utility bills are included in the rent. |
| promotional | adjective | khuyến mãi | khuyến mãi | used to advertise a product or service | The promotional offer ends on Sunday. |
| cumulative | adjective | tích lũy | tích lũy | increasing by one addition after another | Cumulative sales passed one million this month. |
| headquarter | verb | đặt trụ sở | đặt trụ sở | to have the main office in a particular place | The firm is headquartered in Singapore. |
| consent | noun | sự đồng ý | sự đồng ý | permission to do something | We cannot share your data without your consent. |
| compile | verb | biên soạn | biên soạn | to collect information and put it together | She compiled a report from the survey results. |
| fiscal | adjective | thuộc tài chính | thuộc tài chính | relating to government or company money | The fiscal year ends on the thirty-first of March. |
| reservation | noun | sự đặt chỗ | sự đặt chỗ | an arrangement to keep a room, seat or table for you | I made a reservation for two at seven o'clock. |
| luggage | noun | hành lý | hành lý | the bags and cases you take with you when you travel | Please keep your luggage with you at all times. |
| terminal | noun | nhà ga | nhà ga | a building where passengers start or end a journey | The shuttle bus stops outside Terminal Two. |
| shuttle | noun | xe đưa đón | xe đưa đón | a bus, train or plane that travels often between two places | A free shuttle takes guests to the airport. |
| accommodate | verb | cung cấp chỗ ở | cung cấp chỗ ở | to have enough space for a number of people | The hotel can accommodate two hundred guests. |
| commute | verb | đi làm | đi làm | to travel regularly between home and work | Many people commute to work by train. |
| cruise | noun | du thuyền | du thuyền | a holiday on a large ship that visits several places | They went on a cruise around the islands. |
| tunnel | noun | đường hầm | đường hầm | a passage under the ground or through a hill | The new tunnel shortens the trip by twenty minutes. |
| refund | noun | hoàn tiền | khoản hoàn tiền | money that is paid back to you | You can get a full refund within seven days. |
| receipt | noun | biên lai | biên lai | a piece of paper that shows you have paid for something | Please keep the receipt as proof of purchase. |
| lease | noun | hợp đồng thuê | hợp đồng thuê | a legal agreement to rent property for a period | They signed a two-year lease for the office. |
| convenient | adjective | tiện lợi | tiện lợi | easy to use or suitable for your needs | The store has a convenient location near the station. |
| inventory | noun | hàng tồn kho | bản kiểm kê, hàng tồn kho | a complete list of the goods in a shop or building | We check the inventory at the end of every month. |
| expire | verb | hết hạn | hết hạn | to come to an end; to stop being valid | My membership expires next month. |
| inquire | verb | hỏi thăm | hỏi thăm | to ask for information | Please inquire at the front desk about rooms. |
| cater | verb | cung cấp đồ ăn | cung cấp đồ ăn | to provide food and drinks for an event | A local firm will cater the party. |
| vegetarian | adjective | người ăn chay | chay | without meat or fish | Please tell us if you need a vegetarian meal. |
| snack | noun | đồ ăn vặt | đồ ăn vặt | a small amount of food eaten between meals | I eat a healthy snack in the afternoon. |
| delicious | adjective | ngon | ngon | having a very good taste | The meal was delicious and not expensive. |
| diner | noun | thực khách | thực khách | a person eating in a restaurant | Each diner received a small gift. |
| tasty | adjective | ngon | ngon | having a good flavour | The staff cooked a tasty dish for the guests. |
| tidy | adjective | gọn gàng | gọn gàng | neat and in order | Please keep the kitchen tidy after lunch. |
| documentation | noun | tài liệu | tài liệu | official papers that prove or explain something | The documentation explains how to install the software. |
| archive | noun | lưu trữ | kho lưu trữ | a collection of stored records or documents | You can find old issues in our online archive. |
| query | noun | truy vấn | câu hỏi, truy vấn | a question, especially one asking for information | Our staff will answer your query within a day. |
| paraphrase | verb | diễn đạt lại | diễn đạt lại | to say something again using different words | Try to paraphrase the question in your own words. |
| ceiling | noun | trần nhà | trần nhà | the inside surface of the top of a room | A leak in the ceiling damaged the carpet. |
| balcony | noun | ban công | ban công | a platform on the outside wall of a building, with a rail around it | Our room has a small balcony with a view of the sea. |
| basement | noun | tầng hầm | tầng hầm | a room or floor of a building below ground level | The old files are stored in the basement. |
| campus | noun | khuôn viên | khuôn viên | the land and buildings of a university or college | The training center is on the main campus. |
| fitness | noun | sự khỏe mạnh | sự khỏe mạnh | the state of being healthy and strong | A fitness class is held every Tuesday. |
| medication | noun | thuốc | thuốc | medicine that you take to treat an illness | Take this medication after meals. |
| wellness | noun | sức khỏe tốt | sức khỏe tốt | the state of being healthy | The company runs a wellness program for employees. |

## 5. Sample entries

Main group = the row sense (its definition and example are on the row).

### coordinate (C1)
- **verb** (row): phối hợp · synonyms: organize
- **noun**: tọa độ — one of the numbers that show the position of a point; Enter the coordinates on the map. / Nhập tọa độ vào bản đồ.

### calcium (C1)
- **noun** (row): canxi · phrases: rich in calcium

### gradient (C1)
- **noun** (row): độ dốc · synonyms: slope · phrases: steep gradient

### nest (C2)
- **noun** (row): tổ · phrases: build a nest
- **verb**: làm tổ — to build or live in a nest; Birds nest in this tree every spring. / Chim làm tổ trên cây này mỗi mùa xuân.

### overhead (C2)
- **adv** (row): trên đầu, trên cao · synonyms: above · opposites: below
- **noun**: chi phí chung — the regular costs of running a business; The company cut its overheads. / Công ty cắt giảm chi phí chung.

### drift (C2)
- **verb** (row): trôi dạt · synonyms: float · phrases: drift away
- **noun**: sự trôi dạt, xu hướng — a slow movement or change; There is a drift of people to the cities. / Có xu hướng người dân dồn về thành phố.

### bundle (C2)
- **noun** (row): bó, gói · synonyms: bunch
- **verb**: bó lại, gói lại — to tie or wrap things together; She bundled the old letters with string. / Cô ấy bó những lá thư cũ bằng dây.

### outstanding (TOEIC)
- **adj** (row): chưa thanh toán, còn tồn · nổi bật, xuất sắc — extremely good; She did an outstanding job. / Cô ấy đã làm việc xuất sắc. · synonyms: unpaid · opposites: paid · phrases: outstanding balance; outstanding invoice

### plug (TOEIC)
- **verb** (row): bịt, lấp
- **noun**: phích cắm — a device that connects a machine to the electricity supply; Pull out the plug. / Hãy rút phích cắm ra.

### workshop (TOEIC)
- **noun** (row): xưởng · hội thảo, buổi tập huấn — a meeting where people learn about a subject by doing it; We attended a sales workshop. / Chúng tôi tham dự một buổi tập huấn bán hàng.

### superior (TOEIC)
- **noun** (row): cấp trên · synonyms: boss, manager · opposites: subordinate
- **adj**: vượt trội — better than others; This model is superior to the old one. / Mẫu này vượt trội hơn mẫu cũ.

### bound (TOEIC)
- **adj** (row): được buộc lại · chắc chắn — certain to happen; It is bound to rain later. / Chắc chắn lát nữa trời sẽ mưa.

### tidy (TOEIC)
- **verb** (row): dọn dẹp · synonyms: clean up · phrases: tidy up
- **adj**: gọn gàng — neat and in order; Her room is always tidy. / Phòng cô ấy luôn gọn gàng.

## What to check

- Row fixes and track words: every change; sample entries and a few sets on screen: meanings natural, parts of speech right, synonyms/opposites fit the sense, phrases common at the level.
- TOEIC: business meanings first where the example is about work (outstanding = "chưa thanh toán", premium = "phí bảo hiểm").
- After approval VOCAB-017 is complete.

Record here: reviewer, items checked, issues found.

## Review record

Reviewed 2026-12-12 by the project owner (the user): C1, C2 and TOEIC approved as a whole.
