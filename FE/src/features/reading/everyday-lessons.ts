import type { ReadingLesson } from "./catalog";

// CONTENT-017: ten original graded stories and articles (A1–B2). Each sentence is written together with its
// Vietnamese and Spanish translation, so the passage, its sentence translations and the translated vocabulary
// examples all come from this one source and cannot drift apart.
type Level = "A1" | "A2" | "B1" | "B2";
type Sentence = [en: string, vi: string, es: string];
type Word = [word: string, ipa: string, en: string, vi: string, es: string];
export type EverydayQuestion = { id: string; prompt: string; options: string[]; correctIndex: number; /** Exact passage text that supports the answer. */ evidence: string; why: { en: string; vi: string; es: string }; optionNotes?: ({ en: string; vi: string; es: string } | null)[] };
export type EverydayReading = { id: string; level: Level; title: string; summary: string; text: Sentence[][]; words: Word[]; questions: EverydayQuestion[] };

export const everydayReadings: readonly EverydayReading[] = [
  {
    id: "leos-new-room", level: "A1", title: "Leo's new room",
    summary: "Leo has a small, bright new room, but it has no wardrobe. A green wardrobe is too wide, so his sister finds a cheap clothes rail that fits behind the door.",
    text: [
      [
        ["Leo has a new room in his family's flat.", "Leo có một căn phòng mới trong căn hộ của gia đình.", "Leo tiene una habitación nueva en el piso de su familia."],
        ["It is small, but it is very bright.", "Phòng nhỏ nhưng rất sáng.", "Es pequeña, pero muy luminosa."],
        ["There is a big window next to the bed.", "Có một cửa sổ lớn cạnh giường.", "Hay una ventana grande al lado de la cama."],
        ["His desk is under the window, and his books are on a white shelf.", "Bàn học của cậu ở dưới cửa sổ, còn sách thì ở trên một chiếc kệ trắng.", "Su escritorio está debajo de la ventana y sus libros están en un estante blanco."],
      ],
      [
        ["The room has one problem.", "Căn phòng có một vấn đề.", "La habitación tiene un problema."],
        ["There is no wardrobe, so his clothes are in three boxes on the floor.", "Không có tủ quần áo, nên quần áo của cậu nằm trong ba chiếc hộp trên sàn.", "No hay armario, así que su ropa está en tres cajas en el suelo."],
        ["On Saturday, Leo and his sister Nina go to a furniture shop.", "Thứ Bảy, Leo và chị gái Nina đến một cửa hàng nội thất.", "El sábado, Leo y su hermana Nina van a una tienda de muebles."],
        ["They find a green wardrobe, but it is too wide for the room.", "Họ tìm thấy một chiếc tủ màu xanh lá, nhưng nó quá rộng so với căn phòng.", "Encuentran un armario verde, pero es demasiado ancho para la habitación."],
        ["Then Nina sees a clothes rail.", "Rồi Nina nhìn thấy một thanh treo quần áo.", "Entonces Nina ve un perchero de barra."],
        ["It is cheap, and it fits behind the door.", "Nó rẻ và đặt vừa phía sau cánh cửa.", "Es barato y cabe detrás de la puerta."],
      ],
      [
        ["Now Leo's shirts are on the rail.", "Bây giờ áo của Leo đã ở trên thanh treo.", "Ahora las camisas de Leo están en el perchero."],
        ["The three boxes are empty, and his cat sleeps in one of them.", "Ba chiếc hộp trống không, và con mèo của cậu ngủ trong một chiếc.", "Las tres cajas están vacías y su gato duerme en una de ellas."],
      ],
    ],
    words: [
      ["bright", "/braɪt/", "full of light", "sáng sủa", "luminoso"],
      ["wardrobe", "/ˈwɔːdrəʊb/", "a tall piece of furniture for clothes", "tủ quần áo", "armario"],
      ["furniture", "/ˈfɜːnɪtʃə/", "things such as beds, tables and chairs", "đồ nội thất", "muebles"],
      ["wide", "/waɪd/", "large from one side to the other", "rộng", "ancho"],
      ["fits", "/fɪts/", "is the right size for a place", "vừa, đặt vừa", "cabe"],
    ],
    questions: [
      { id: "desk", prompt: "Where is Leo's desk?", options: ["Behind the door", "Next to the shelf", "Under the window"], correctIndex: 2, evidence: "His desk is under the window",
        why: { en: "The first paragraph gives the place of the desk.", vi: "Đoạn đầu cho biết vị trí của bàn học.", es: "El primer párrafo dice dónde está el escritorio." } },
      { id: "problem", prompt: "What is the problem with the room?", options: ["It has no wardrobe", "It is too dark", "It has no bed"], correctIndex: 0, evidence: "There is no wardrobe, so his clothes are in three boxes on the floor.",
        why: { en: "Leo has no place for his clothes.", vi: "Leo không có chỗ để quần áo.", es: "Leo no tiene dónde poner su ropa." } },
      { id: "rail", prompt: "Why don't they buy the green wardrobe?", options: ["It costs too much", "It is too big for the room", "Nina doesn't like the colour"], correctIndex: 1, evidence: "it is too wide for the room",
        why: { en: "‘Too wide’ means the wardrobe does not fit.", vi: "‘Too wide’ nghĩa là quá rộng, tủ không đặt vừa phòng.", es: "‘Too wide’ significa que es demasiado ancho y no cabe." } },
    ],
  },
  {
    id: "sunday-at-the-market", level: "A1", title: "Sunday at the market",
    summary: "Amina and her father go to the market early on Sunday. She cannot pay for the yellow flowers, but she buys small white ones, and her grandmother loves them.",
    text: [
      [
        ["Every Sunday, Amina goes to the market with her father.", "Chủ nhật nào Amina cũng đi chợ cùng bố.", "Todos los domingos, Amina va al mercado con su padre."],
        ["They leave home at seven because the market is quiet in the early morning.", "Họ ra khỏi nhà lúc bảy giờ vì sáng sớm chợ vắng.", "Salen de casa a las siete porque el mercado está tranquilo a primera hora de la mañana."],
        ["Her father carries two big bags.", "Bố cô bé mang hai chiếc túi lớn.", "Su padre lleva dos bolsas grandes."],
      ],
      [
        ["First, they buy tomatoes, onions and eggs.", "Đầu tiên, họ mua cà chua, hành tây và trứng.", "Primero compran tomates, cebollas y huevos."],
        ["The eggs come from a small farm near the town.", "Trứng đến từ một nông trại nhỏ gần thị trấn.", "Los huevos vienen de una pequeña granja cerca del pueblo."],
        ["Then Amina stops at a flower stall.", "Sau đó Amina dừng lại ở một quầy hoa.", "Después Amina se detiene en un puesto de flores."],
        ["She wants some yellow flowers for her grandmother, but they cost six euros.", "Cô bé muốn mua hoa màu vàng tặng bà, nhưng hoa giá sáu euro.", "Quiere unas flores amarillas para su abuela, pero cuestan seis euros."],
        ["Amina has only four euros.", "Amina chỉ có bốn euro.", "Amina solo tiene cuatro euros."],
      ],
      [
        ["The seller smiles and shows her some small white flowers.", "Người bán mỉm cười và cho cô bé xem những bông hoa trắng nhỏ.", "La vendedora sonríe y le enseña unas florecitas blancas."],
        ["They cost three euros, so Amina buys them.", "Hoa này giá ba euro, nên Amina mua.", "Cuestan tres euros, así que Amina las compra."],
        ["At nine o'clock, she gives the flowers to her grandmother.", "Lúc chín giờ, cô bé tặng hoa cho bà.", "A las nueve, le da las flores a su abuela."],
        ["“White is my favourite colour,” her grandmother says.", "“Màu trắng là màu bà thích nhất,” bà nói.", "“El blanco es mi color favorito”, dice su abuela."],
      ],
    ],
    words: [
      ["quiet", "/ˈkwaɪət/", "without many people or much noise", "yên tĩnh, vắng", "tranquilo"],
      ["carries", "/ˈkæriz/", "holds something and takes it to another place", "mang, xách", "lleva"],
      ["stall", "/stɔːl/", "a table or small open shop in a market", "quầy hàng", "puesto"],
      ["seller", "/ˈselə/", "a person who sells things", "người bán", "vendedor o vendedora"],
    ],
    questions: [
      { id: "early", prompt: "Why do they go to the market early?", options: ["The food is cheaper", "There are not many people", "Her father works at nine"], correctIndex: 1, evidence: "the market is quiet in the early morning",
        why: { en: "‘Quiet’ tells us that the market is not busy.", vi: "‘Quiet’ cho biết chợ chưa đông người.", es: "‘Quiet’ indica que no hay mucha gente." } },
      { id: "yellow", prompt: "Why doesn't Amina buy the yellow flowers?", options: ["They are too expensive for her", "Her grandmother doesn't like yellow", "They are too small"], correctIndex: 0, evidence: "they cost six euros",
        why: { en: "Amina has four euros, and the flowers cost more than that.", vi: "Amina có bốn euro, còn hoa giá cao hơn số tiền đó.", es: "Amina tiene cuatro euros y las flores cuestan más." } },
      { id: "grandmother", prompt: "How does her grandmother feel about the white flowers?", options: ["She wants yellow ones", "She thinks they are too small", "She likes them"], correctIndex: 2, evidence: "White is my favourite colour",
        why: { en: "The flowers are in the colour she likes best.", vi: "Hoa có đúng màu bà thích nhất.", es: "Las flores son del color que más le gusta." } },
    ],
  },
  {
    id: "the-last-train", level: "A2", title: "The last train home",
    summary: "Tom stays too long at dinner and misses the last train. A station worker tells him about a night bus, and the slow trip becomes a nice memory.",
    text: [
      [
        ["Last Friday, Tom had dinner with some old friends in the city centre.", "Thứ Sáu tuần trước, Tom ăn tối với vài người bạn cũ ở trung tâm thành phố.", "El viernes pasado, Tom cenó con unos viejos amigos en el centro de la ciudad."],
        ["He wanted to catch the last train home at 11:40.", "Anh định bắt chuyến tàu cuối về nhà lúc 11 giờ 40.", "Quería tomar el último tren a casa a las 11:40."],
        ["They were having a great time, so nobody looked at the clock.", "Mọi người đang rất vui nên không ai nhìn đồng hồ.", "Lo estaban pasando muy bien, así que nadie miró el reloj."],
        ["When Tom finally checked his phone, it was already 11:35.", "Khi Tom xem điện thoại thì đã 11 giờ 35.", "Cuando Tom por fin miró el móvil, ya eran las 11:35."],
      ],
      [
        ["He ran to the station, but the train was just leaving the platform.", "Anh chạy đến ga, nhưng tàu vừa rời sân ga.", "Corrió a la estación, pero el tren justo estaba saliendo del andén."],
        ["A taxi home cost sixty pounds, and he only had twenty.", "Đi taxi về nhà mất sáu mươi bảng, mà anh chỉ có hai mươi.", "Un taxi a casa costaba sesenta libras y él solo tenía veinte."],
        ["While he was thinking about what to do, a station worker came over.", "Trong lúc anh đang nghĩ xem phải làm gì, một nhân viên nhà ga bước tới.", "Mientras pensaba qué hacer, se acercó una empleada de la estación."],
        ["She told him about a night bus that stopped behind the station.", "Cô cho anh biết có một chuyến xe buýt đêm dừng phía sau nhà ga.", "Le habló de un autobús nocturno que paraba detrás de la estación."],
      ],
      [
        ["The bus left at half past twelve and took two hours because it stopped in every village.", "Xe rời bến lúc mười hai rưỡi đêm và chạy mất hai tiếng vì dừng ở mọi ngôi làng.", "El autobús salió a las doce y media y tardó dos horas porque paraba en todos los pueblos."],
        ["Tom sat next to a nurse who was going home after work.", "Tom ngồi cạnh một cô y tá đang về nhà sau giờ làm.", "Tom se sentó al lado de una enfermera que volvía a casa después del trabajo."],
        ["They talked about music all the way, and the journey felt short.", "Họ nói chuyện về âm nhạc suốt chặng đường, và chuyến đi dường như ngắn lại.", "Hablaron de música todo el camino y el viaje se le hizo corto."],
        ["He got home very late, tired but happy.", "Anh về đến nhà rất khuya, mệt nhưng vui.", "Llegó a casa muy tarde, cansado pero contento."],
        ["Now he sets an alarm on his phone every time he goes out in the evening.", "Giờ đây, mỗi lần đi chơi tối anh đều đặt báo thức trên điện thoại.", "Ahora pone una alarma en el móvil cada vez que sale por la noche."],
      ],
    ],
    words: [
      ["catch", "/kætʃ/", "to get on a train or bus in time", "bắt kịp (tàu, xe)", "tomar, alcanzar"],
      ["platform", "/ˈplætfɔːm/", "the place in a station where you get on a train", "sân ga", "andén"],
      ["village", "/ˈvɪlɪdʒ/", "a very small town in the country", "ngôi làng", "pueblo"],
      ["sets an alarm", "/sets ən əˈlɑːm/", "makes a clock or phone ring at a chosen time", "đặt báo thức", "pone una alarma"],
    ],
    questions: [
      { id: "missed", prompt: "Why did Tom miss the train?", options: ["The train left early", "He forgot the time", "He went to the wrong platform"], correctIndex: 1, evidence: "nobody looked at the clock",
        why: { en: "Tom and his friends did not notice how late it was.", vi: "Tom và các bạn không để ý là đã muộn.", es: "Tom y sus amigos no se dieron cuenta de la hora." } },
      { id: "bus", prompt: "How did he learn about the night bus?", options: ["A nurse told him", "He saw it on his phone", "Someone at the station told him"], correctIndex: 2, evidence: "She told him about a night bus that stopped behind the station.",
        why: { en: "‘She’ is the station worker who came over to him.", vi: "‘She’ là nhân viên nhà ga đã bước tới chỗ anh.", es: "‘She’ es la empleada de la estación que se le acercó." } },
      { id: "now", prompt: "What does Tom do differently now?", options: ["He uses an alarm when he goes out", "He takes the night bus", "He comes home before dinner"], correctIndex: 0, evidence: "he sets an alarm on his phone every time he goes out in the evening",
        why: { en: "The last sentence describes his new habit.", vi: "Câu cuối nói về thói quen mới của anh.", es: "La última frase describe su nueva costumbre." } },
    ],
  },
  {
    id: "grandmothers-soup", level: "A2", title: "Grandmother's soup",
    summary: "Linh, a student far from home, tries to cook her grandmother's sour fish soup by video call. The first pot is too salty, but the second one is a success, and she writes the recipe down.",
    text: [
      [
        ["Linh moved to Manchester last September to study.", "Tháng Chín năm ngoái, Linh chuyển đến Manchester để học.", "Linh se mudó a Mánchester en septiembre del año pasado para estudiar."],
        ["She liked her new life, but she missed her grandmother's sour fish soup.", "Cô thích cuộc sống mới, nhưng nhớ món canh chua cá của bà.", "Le gustaba su nueva vida, pero echaba de menos la sopa agria de pescado de su abuela."],
        ["One rainy Sunday, she decided to make it and called her grandmother on video.", "Một Chủ nhật mưa, cô quyết định tự nấu và gọi video cho bà.", "Un domingo lluvioso decidió prepararla y llamó a su abuela por vídeo."],
      ],
      [
        ["There was one problem: her grandmother never measured anything.", "Có một vấn đề: bà chưa bao giờ đong đếm thứ gì.", "Había un problema: su abuela nunca medía nada."],
        ["“Add some sugar, but not too much,” she said.", "“Cho thêm ít đường, nhưng đừng nhiều quá,” bà nói.", "“Añade un poco de azúcar, pero no demasiado”, le dijo."],
        ["Linh also couldn't find tamarind at the supermarket, so she used lemon juice instead.", "Linh cũng không tìm được me ở siêu thị, nên cô dùng nước cốt chanh thay thế.", "Linh tampoco encontró tamarindo en el supermercado, así que usó zumo de limón."],
        ["The first soup was much too salty, and nobody could eat it.", "Nồi canh đầu tiên mặn quá, không ai ăn nổi.", "La primera sopa quedó demasiado salada y nadie pudo comerla."],
      ],
      [
        ["Linh didn't give up.", "Linh không bỏ cuộc.", "Linh no se rindió."],
        ["The next weekend, she used less fish sauce and tasted the soup every few minutes.", "Cuối tuần sau, cô cho ít nước mắm hơn và cứ vài phút lại nếm canh một lần.", "El fin de semana siguiente puso menos salsa de pescado y probó la sopa cada pocos minutos."],
        ["It was not exactly the same as her grandmother's, but it was delicious.", "Canh không giống hệt canh bà nấu, nhưng rất ngon.", "No era exactamente igual que la de su abuela, pero estaba deliciosa."],
        ["Her three flatmates finished the whole pot.", "Ba người bạn cùng nhà ăn hết sạch cả nồi.", "Sus tres compañeros de piso se acabaron toda la olla."],
        ["Now she is writing down the recipe, with real numbers, to send to her cousins.", "Giờ cô đang chép lại công thức, có số lượng hẳn hoi, để gửi cho các anh chị em họ.", "Ahora está escribiendo la receta, con cantidades de verdad, para enviársela a sus primos."],
      ],
    ],
    words: [
      ["sour", "/ˈsaʊə/", "with a sharp taste, like a lemon", "chua", "agrio, ácido"],
      ["measured", "/ˈmeʒəd/", "found the exact amount of something", "đong, đo", "medía"],
      ["give up", "/ɡɪv ʌp/", "to stop trying", "bỏ cuộc", "rendirse"],
      ["flatmates", "/ˈflætmeɪts/", "people who share a flat with you", "bạn cùng nhà", "compañeros de piso"],
      ["recipe", "/ˈresəpi/", "instructions for cooking something", "công thức nấu ăn", "receta"],
    ],
    questions: [
      { id: "difficult", prompt: "Why was it difficult to follow her grandmother's instructions?", options: ["She didn't give exact amounts", "She spoke too fast", "She couldn't remember the dish"], correctIndex: 0, evidence: "her grandmother never measured anything",
        why: { en: "Words such as ‘some sugar’ do not tell Linh how much to use.", vi: "Những lời như ‘some sugar’ không cho Linh biết phải dùng bao nhiêu.", es: "Expresiones como ‘some sugar’ no dicen cuánto hay que usar." } },
      { id: "first", prompt: "What was wrong with the first soup?", options: ["It was too sour", "It had no fish", "It had too much salt"], correctIndex: 2, evidence: "The first soup was much too salty",
        why: { en: "‘Salty’ describes food with a lot of salt.", vi: "‘Salty’ tả món ăn có nhiều muối.", es: "‘Salty’ describe una comida con mucha sal." } },
      { id: "flatmates", prompt: "How do we know that the second soup was good?", options: ["Her grandmother tasted it", "Her flatmates ate all of it", "It was the same as her grandmother's"], correctIndex: 1, evidence: "Her three flatmates finished the whole pot.",
        why: { en: "There was no soup left, so they enjoyed it.", vi: "Canh hết sạch, nghĩa là họ thấy ngon.", es: "No quedó nada de sopa, así que les gustó." } },
    ],
  },
  {
    id: "noises-upstairs", level: "A2", title: "Noises upstairs",
    summary: "Rosa hears strange noises from her new neighbour's flat and writes a complaint. When she talks to him first, she finds out that he makes toys for children in hospital.",
    text: [
      [
        ["In March, a new neighbour moved into the flat above Rosa's.", "Tháng Ba, một người hàng xóm mới chuyển đến căn hộ ngay trên nhà Rosa.", "En marzo, un vecino nuevo se mudó al piso de encima del de Rosa."],
        ["His name was Mr Hale, and he almost never spoke to anyone.", "Ông tên là Hale và hầu như không nói chuyện với ai.", "Se llamaba señor Hale y casi nunca hablaba con nadie."],
        ["Every night at about ten, Rosa heard strange noises through the ceiling.", "Tối nào khoảng mười giờ, Rosa cũng nghe tiếng động lạ vọng qua trần nhà.", "Cada noche, sobre las diez, Rosa oía ruidos extraños a través del techo."],
        ["First something heavy rolled across the floor, and then there were several soft knocks.", "Đầu tiên là một vật nặng lăn qua sàn, rồi đến vài tiếng gõ nhẹ.", "Primero algo pesado rodaba por el suelo y luego se oían varios golpes suaves."],
      ],
      [
        ["After two weeks, Rosa was tired and a little angry.", "Sau hai tuần, Rosa mệt mỏi và hơi bực.", "Después de dos semanas, Rosa estaba cansada y un poco enfadada."],
        ["She wrote a letter of complaint, but she decided to talk to him first.", "Cô viết một lá thư phàn nàn, nhưng quyết định nói chuyện với ông trước.", "Escribió una carta de queja, pero decidió hablar con él primero."],
        ["When he opened the door, she saw a wooden table covered with small toys.", "Khi ông mở cửa, cô thấy một chiếc bàn gỗ phủ đầy đồ chơi nhỏ.", "Cuando él abrió la puerta, ella vio una mesa de madera cubierta de pequeños juguetes."],
        ["Mr Hale worked in a hospital, and in the evenings he made toys for the children there.", "Ông Hale làm việc ở bệnh viện, và buổi tối ông làm đồ chơi cho bọn trẻ ở đó.", "El señor Hale trabajaba en un hospital y por las noches hacía juguetes para los niños de allí."],
        ["The heavy thing was his toolbox, which had wheels.", "Vật nặng kia là hộp dụng cụ có bánh xe của ông.", "La cosa pesada era su caja de herramientas, que tenía ruedas."],
      ],
      [
        ["He was very sorry about the noise.", "Ông rất áy náy về tiếng ồn.", "Él sintió mucho lo del ruido."],
        ["He put a thick carpet on the floor and promised to stop work by nine.", "Ông trải một tấm thảm dày lên sàn và hứa sẽ ngừng làm trước chín giờ.", "Puso una alfombra gruesa en el suelo y prometió dejar de trabajar antes de las nueve."],
        ["Rosa never gave him the letter.", "Rosa không bao giờ đưa lá thư cho ông.", "Rosa nunca le dio la carta."],
        ["Instead, she now helps him to paint the toys on Thursday evenings.", "Thay vào đó, giờ cô giúp ông sơn đồ chơi vào các tối thứ Năm.", "En cambio, ahora lo ayuda a pintar los juguetes los jueves por la noche."],
      ],
    ],
    words: [
      ["ceiling", "/ˈsiːlɪŋ/", "the top part of a room, above your head", "trần nhà", "techo"],
      ["complaint", "/kəmˈpleɪnt/", "something you say or write when you are not happy about a problem", "lời phàn nàn", "queja"],
      ["toolbox", "/ˈtuːlbɒks/", "a box for tools", "hộp dụng cụ", "caja de herramientas"],
      ["carpet", "/ˈkɑːpɪt/", "a thick soft cover for a floor", "tấm thảm", "alfombra"],
      ["promised", "/ˈprɒmɪst/", "said that he would certainly do something", "hứa", "prometió"],
    ],
    questions: [
      { id: "before", prompt: "What did Rosa do before she went upstairs?", options: ["She called the hospital", "She bought a carpet", "She wrote a letter"], correctIndex: 2, evidence: "She wrote a letter of complaint",
        why: { en: "The letter came before the visit.", vi: "Cô viết thư trước khi lên gặp ông.", es: "La carta fue antes de la visita." } },
      { id: "why-noise", prompt: "What was Mr Hale doing in the evenings?", options: ["Making toys", "Moving his furniture", "Repairing the floor"], correctIndex: 0, evidence: "in the evenings he made toys for the children there",
        why: { en: "He was making presents for children in the hospital.", vi: "Ông làm quà cho trẻ em trong bệnh viện.", es: "Hacía regalos para los niños del hospital." } },
      { id: "end", prompt: "What is the situation at the end of the story?", options: ["Rosa still hears the noises at ten", "Rosa and Mr Hale work together", "Mr Hale has moved out"], correctIndex: 1, evidence: "she now helps him to paint the toys on Thursday evenings",
        why: { en: "They have become friendly and share the work.", vi: "Hai người trở nên thân thiện và cùng làm việc với nhau.", es: "Se han hecho amigos y comparten el trabajo." } },
    ],
  },
  {
    id: "first-week-at-home", level: "B1", title: "First week at home",
    summary: "Priya is happy to start working from home, but soon she works all the time and feels lonely. A colleague's simple advice helps her to separate work from the rest of her day.",
    text: [
      [
        ["When Priya's company closed its office in the city, she was delighted.", "Khi công ty đóng cửa văn phòng trong thành phố, Priya rất vui.", "Cuando la empresa de Priya cerró su oficina en la ciudad, ella se alegró mucho."],
        ["Working from home would save her two hours of travelling every day, and she imagined long, peaceful mornings with a cup of coffee.", "Làm việc ở nhà sẽ giúp cô đỡ mất hai tiếng đi lại mỗi ngày, và cô hình dung những buổi sáng dài yên ả bên tách cà phê.", "Trabajar desde casa le ahorraría dos horas de viaje al día, y se imaginaba mañanas largas y tranquilas con una taza de café."],
        ["The first day went exactly as she had hoped.", "Ngày đầu tiên diễn ra đúng như cô mong đợi.", "El primer día fue exactamente como ella esperaba."],
      ],
      [
        ["By Wednesday, things looked different.", "Đến thứ Tư, mọi chuyện đã khác.", "El miércoles las cosas ya se veían de otra manera."],
        ["She was answering messages at breakfast and again after dinner, because her laptop was always on the kitchen table.", "Cô trả lời tin nhắn lúc ăn sáng rồi lại tiếp tục sau bữa tối, vì máy tính lúc nào cũng nằm trên bàn bếp.", "Contestaba mensajes en el desayuno y otra vez después de cenar, porque su portátil siempre estaba en la mesa de la cocina."],
        ["Although she was working longer hours, she felt that she was getting less done.", "Dù làm nhiều giờ hơn, cô lại thấy mình làm được ít việc hơn.", "Aunque trabajaba más horas, sentía que avanzaba menos."],
        ["She also realised that she hadn't spoken to anybody face to face for three days.", "Cô cũng nhận ra mình đã ba ngày không nói chuyện trực tiếp với ai.", "También se dio cuenta de que llevaba tres días sin hablar con nadie cara a cara."],
      ],
      [
        ["On Thursday, she called Marco, a colleague who had worked remotely for years.", "Thứ Năm, cô gọi cho Marco, một đồng nghiệp đã làm việc từ xa nhiều năm.", "El jueves llamó a Marco, un compañero que llevaba años trabajando a distancia."],
        ["His advice was surprisingly simple: start and finish the working day with a short walk, as if you were travelling to the office.", "Lời khuyên của anh đơn giản đến bất ngờ: bắt đầu và kết thúc ngày làm việc bằng một cuộc đi bộ ngắn, như thể bạn đang đi đến văn phòng.", "Su consejo fue sorprendentemente sencillo: empezar y terminar la jornada con un paseo corto, como si fueras a la oficina."],
        ["He also suggested putting the laptop in a drawer at six o'clock.", "Anh cũng gợi ý cất máy tính vào ngăn kéo lúc sáu giờ.", "También le sugirió guardar el portátil en un cajón a las seis."],
        ["“If you can see it, you'll open it,” he said.", "“Nếu còn nhìn thấy nó, bạn sẽ mở nó ra,” anh nói.", "“Si lo ves, lo abrirás”, dijo."],
      ],
      [
        ["Priya tried both ideas the next day.", "Hôm sau, Priya thử cả hai cách.", "Priya probó las dos ideas al día siguiente."],
        ["She felt a little silly walking in a circle back to her own front door, but it worked.", "Cô thấy hơi ngớ ngẩn khi đi một vòng rồi quay về đúng cửa nhà mình, nhưng cách đó có hiệu quả.", "Se sintió un poco tonta al dar una vuelta y volver a su propia puerta, pero funcionó."],
        ["That evening, the laptop was in the drawer and she was having dinner with a friend.", "Tối hôm đó, máy tính nằm trong ngăn kéo, còn cô thì đang ăn tối với một người bạn.", "Esa noche, el portátil estaba en el cajón y ella cenaba con una amiga."],
        ["She still misses chatting with her colleagues, so she has arranged to meet two of them every other week.", "Cô vẫn nhớ những lúc trò chuyện với đồng nghiệp, nên đã hẹn gặp hai người trong số họ hai tuần một lần.", "Todavía echa de menos charlar con sus compañeros, así que ha quedado en verse con dos de ellos cada dos semanas."],
      ],
    ],
    words: [
      ["delighted", "/dɪˈlaɪtɪd/", "very pleased", "rất vui mừng", "encantada"],
      ["face to face", "/ˌfeɪs tə ˈfeɪs/", "together in the same place, not by phone or online", "trực tiếp, mặt đối mặt", "cara a cara"],
      ["remotely", "/rɪˈməʊtli/", "from home or another place, not from the office", "từ xa", "a distancia"],
      ["drawer", "/drɔː/", "a part of a desk or cupboard that slides out", "ngăn kéo", "cajón"],
      ["every other week", "/ˈevri ˈʌðə wiːk/", "once in two weeks", "hai tuần một lần", "cada dos semanas"],
    ],
    questions: [
      { id: "happy", prompt: "Why was Priya happy at first?", options: ["She would earn more money", "She would not have to travel to work", "She would have a new office"], correctIndex: 1, evidence: "Working from home would save her two hours of travelling every day",
        why: { en: "She was looking forward to the time she would save.", vi: "Cô mong có thêm thời gian vì không phải đi lại.", es: "Le hacía ilusión el tiempo que iba a ahorrar." } },
      { id: "wednesday", prompt: "What was the problem by Wednesday?", options: ["She worked more but achieved less", "Her laptop had stopped working", "She had too little work to do"], correctIndex: 0, evidence: "Although she was working longer hours, she felt that she was getting less done.",
        why: { en: "‘Although’ contrasts the long hours with the poor result.", vi: "‘Although’ đối lập số giờ làm nhiều với kết quả kém.", es: "‘Although’ contrasta las muchas horas con el poco resultado." } },
      { id: "drawer", prompt: "Why should the laptop go in a drawer?", options: ["To keep it safe from thieves", "To make room on the kitchen table", "To stop her from working in the evening"], correctIndex: 2, evidence: "If you can see it, you'll open it",
        why: { en: "Marco means that a laptop in sight leads to more work.", vi: "Ý Marco là hễ thấy máy tính thì sẽ lại làm việc.", es: "Marco quiere decir que tener el portátil a la vista lleva a seguir trabajando." } },
      { id: "colleagues", prompt: "What does Priya do about missing her colleagues?", options: ["She sees two of them regularly", "She calls Marco every evening", "She goes back to the office"], correctIndex: 0, evidence: "she has arranged to meet two of them every other week",
        why: { en: "She has made a regular plan to see them.", vi: "Cô đã lên lịch gặp họ đều đặn.", es: "Ha organizado encuentros periódicos con ellos." } },
    ],
  },
  {
    id: "the-race-she-did-not-finish", level: "B1", title: "The race she did not finish",
    summary: "After six months of training, Sofia stops during her first half marathon to help a sick runner. She does not finish, but a week later she learns how important her help was.",
    text: [
      [
        ["Sofia had been preparing for her first half marathon for six months.", "Sofia đã chuẩn bị cho cuộc chạy bán marathon đầu tiên của mình suốt sáu tháng.", "Sofía llevaba seis meses preparándose para su primera media maratón."],
        ["She had followed her training plan carefully, even in the rain, and she was sure she could finish in under two hours.", "Cô theo sát kế hoạch tập luyện, kể cả khi trời mưa, và tin chắc mình có thể về đích trong chưa đầy hai tiếng.", "Había seguido su plan con cuidado, incluso bajo la lluvia, y estaba segura de poder terminar en menos de dos horas."],
      ],
      [
        ["For the first fourteen kilometres, everything went well.", "Trong mười bốn cây số đầu, mọi thứ đều suôn sẻ.", "Durante los primeros catorce kilómetros todo fue bien."],
        ["Then she noticed a runner in a blue shirt who was moving from side to side.", "Rồi cô để ý thấy một người chạy mặc áo xanh đang lảo đảo từ bên này sang bên kia.", "Entonces se fijó en un corredor de camiseta azul que iba de un lado a otro."],
        ["A moment later, he sat down at the edge of the road.", "Một lát sau, anh ngồi xuống bên lề đường.", "Un momento después, se sentó al borde de la carretera."],
        ["Most people ran past, probably because they thought he was just resting.", "Phần lớn mọi người chạy qua, có lẽ vì nghĩ anh chỉ đang nghỉ.", "La mayoría pasó de largo, probablemente porque pensaban que solo estaba descansando."],
        ["Sofia looked at her watch, slowed down, and stopped.", "Sofia nhìn đồng hồ, chạy chậm lại rồi dừng hẳn.", "Sofía miró el reloj, redujo el paso y se detuvo."],
      ],
      [
        ["The man was confused and couldn't tell her his name.", "Người đàn ông lơ mơ và không nói được tên mình.", "El hombre estaba confundido y no podía decirle su nombre."],
        ["Sofia asked a spectator to call for help, moved him into the shade and stayed with him until the medical team arrived.", "Sofia nhờ một khán giả gọi cấp cứu, đưa anh vào bóng râm và ở lại với anh cho đến khi đội y tế tới.", "Sofía pidió a una espectadora que llamara para pedir ayuda, lo llevó a la sombra y se quedó con él hasta que llegó el equipo médico."],
        ["By then, almost half an hour had passed and her legs were stiff.", "Lúc đó đã gần nửa tiếng trôi qua và chân cô cứng đờ.", "Para entonces había pasado casi media hora y tenía las piernas rígidas."],
        ["She tried to run again, but after another kilometre she had to give up.", "Cô cố chạy tiếp, nhưng thêm một cây số nữa thì phải bỏ cuộc.", "Intentó volver a correr, pero después de otro kilómetro tuvo que abandonar."],
      ],
      [
        ["At first, she felt disappointed every time a friend asked about her result.", "Ban đầu, mỗi lần bạn bè hỏi về kết quả, cô đều thấy thất vọng.", "Al principio se sentía decepcionada cada vez que un amigo le preguntaba por su resultado."],
        ["A week later, however, she received a message from the man, whose name was Peter.", "Tuy nhiên, một tuần sau, cô nhận được tin nhắn của người đàn ông ấy, tên là Peter.", "Sin embargo, una semana después recibió un mensaje del hombre, que se llamaba Peter."],
        ["He had become seriously ill because of the heat, and the doctors said that quick help had made a real difference.", "Anh đã bị ốm nặng vì nắng nóng, và các bác sĩ nói rằng việc được giúp đỡ kịp thời đã tạo ra khác biệt thật sự.", "Se había puesto muy enfermo por el calor, y los médicos dijeron que la ayuda rápida había sido decisiva."],
        ["He also had a question: would she run with him the following year?", "Anh còn có một câu hỏi: năm sau cô có muốn chạy cùng anh không?", "También tenía una pregunta: ¿correría con él el año siguiente?"],
        ["Sofia has already signed up.", "Sofia đã đăng ký rồi.", "Sofía ya se ha inscrito."],
      ],
    ],
    words: [
      ["edge", "/edʒ/", "the outside part of something, where it ends", "mép, lề", "borde"],
      ["spectator", "/spekˈteɪtə/", "a person who watches a sports event", "khán giả", "espectador"],
      ["shade", "/ʃeɪd/", "a place where the sun does not reach", "bóng râm", "sombra"],
      ["stiff", "/stɪf/", "difficult to bend or move", "cứng đờ", "rígido"],
      ["signed up", "/saɪnd ʌp/", "put your name on a list to take part", "đăng ký tham gia", "inscrito"],
    ],
    questions: [
      { id: "others", prompt: "Why did most runners not stop?", options: ["They thought the man was only having a rest", "They wanted to call a doctor first", "They didn't see him"], correctIndex: 0, evidence: "they thought he was just resting",
        why: { en: "To them, the situation did not look serious.", vi: "Họ không nghĩ tình hình nghiêm trọng.", es: "No les pareció una situación grave." } },
      { id: "help", prompt: "What did Sofia do for the man?", options: ["She drove him to hospital", "She gave him her water", "She waited with him until help came"], correctIndex: 2, evidence: "stayed with him until the medical team arrived",
        why: { en: "She did not leave him alone.", vi: "Cô không để anh lại một mình.", es: "No lo dejó solo." } },
      { id: "stop", prompt: "Why didn't Sofia finish the race?", options: ["The race was stopped because of the heat", "Her body was no longer able to run", "She went home with the man"], correctIndex: 1, evidence: "after another kilometre she had to give up",
        why: { en: "Her legs had become stiff during the long wait.", vi: "Chân cô đã cứng đờ sau lúc chờ lâu.", es: "Se le habían puesto rígidas las piernas durante la larga espera." } },
      { id: "feeling", prompt: "How does Sofia probably feel about that day now?", options: ["Angry that nobody helped her", "Glad that she stopped", "Sorry that she ever started running"], correctIndex: 1, evidence: "quick help had made a real difference",
        why: { en: "She has learned that stopping helped Peter, and she is going to run with him.", vi: "Cô đã biết việc dừng lại giúp được Peter, và sẽ chạy cùng anh.", es: "Ahora sabe que detenerse ayudó a Peter, y va a correr con él." } },
    ],
  },
  {
    id: "a-bookshop-changes-its-mind", level: "B1", title: "A bookshop changes its mind",
    summary: "A second-hand bookshop is about to close because of higher rent. A student asks customers what they value, and the owner turns the shop into a warm place to sit, meet and learn.",
    text: [
      [
        ["Green's Books had stood on the corner of Mill Street for forty-two years.", "Hiệu sách Green's Books đã nằm ở góc phố Mill suốt bốn mươi hai năm.", "Green's Books llevaba cuarenta y dos años en la esquina de Mill Street."],
        ["When the rent went up last spring, its owner, Helen Green, put a notice in the window: the shop would close at the end of June.", "Khi tiền thuê tăng vào mùa xuân năm ngoái, bà chủ Helen Green dán thông báo lên cửa kính: hiệu sách sẽ đóng cửa vào cuối tháng Sáu.", "Cuando subió el alquiler la primavera pasada, su dueña, Helen Green, puso un aviso en el escaparate: la tienda cerraría a finales de junio."],
        ["Fewer people were buying second-hand books, and she could no longer cover her costs.", "Ngày càng ít người mua sách cũ, và bà không còn đủ tiền trang trải chi phí.", "Cada vez menos gente compraba libros de segunda mano y ella ya no podía cubrir los gastos."],
      ],
      [
        ["The notice surprised Omar, a student who had spent many afternoons reading there.", "Thông báo ấy làm Omar bất ngờ; cậu sinh viên này đã ngồi đọc ở đó nhiều buổi chiều.", "El aviso sorprendió a Omar, un estudiante que había pasado muchas tardes leyendo allí."],
        ["Instead of collecting money, he asked customers what they would miss most.", "Thay vì quyên tiền, cậu hỏi khách hàng xem họ sẽ nhớ điều gì nhất.", "En lugar de recaudar dinero, preguntó a los clientes qué echarían más de menos."],
        ["Hardly anyone mentioned cheap books.", "Hầu như không ai nhắc đến sách rẻ.", "Casi nadie mencionó los libros baratos."],
        ["They talked about having a quiet, warm place where nobody asked them to hurry.", "Họ nói về một nơi yên tĩnh, ấm áp, nơi không ai giục họ phải nhanh lên.", "Hablaban de tener un lugar tranquilo y cálido donde nadie les metía prisa."],
      ],
      [
        ["That answer gave Helen an idea.", "Câu trả lời đó gợi cho Helen một ý tưởng.", "Esa respuesta le dio una idea a Helen."],
        ["She moved some of the shelves, bought a few old armchairs and began to serve tea.", "Bà dời bớt vài kệ sách, mua mấy chiếc ghế bành cũ và bắt đầu phục vụ trà.", "Movió algunas estanterías, compró unos sillones viejos y empezó a servir té."],
        ["In the evenings, she rented the back room to local groups, including a chess club and a Spanish class.", "Buổi tối, bà cho các nhóm trong vùng thuê căn phòng phía sau, trong đó có một câu lạc bộ cờ vua và một lớp tiếng Tây Ban Nha.", "Por las noches alquilaba la sala del fondo a grupos del barrio, como un club de ajedrez y una clase de español."],
        ["Omar looked after the shop's web page, where people could reserve books and tables.", "Omar phụ trách trang web của tiệm, nơi mọi người có thể đặt trước sách và bàn.", "Omar se ocupaba de la página web de la tienda, donde se podían reservar libros y mesas."],
      ],
      [
        ["The shop still isn't making anyone rich.", "Hiệu sách vẫn chưa làm ai giàu lên.", "La tienda sigue sin hacer rico a nadie."],
        ["However, the income from the back room now pays most of the rent, and the notice in the window has changed.", "Tuy vậy, thu nhập từ căn phòng phía sau giờ trả được phần lớn tiền thuê, và tấm thông báo trên cửa kính đã thay đổi.", "Sin embargo, los ingresos de la sala del fondo pagan ahora la mayor parte del alquiler, y el aviso del escaparate ha cambiado."],
        ["It says: “We nearly closed, until you told us why you came.”", "Trên đó viết: “Chúng tôi suýt đóng cửa, cho đến khi các bạn cho chúng tôi biết vì sao các bạn đến đây.”", "Dice: “Casi cerramos, hasta que nos contasteis por qué veníais”."],
      ],
    ],
    words: [
      ["rent", "/rent/", "money paid regularly to use a building", "tiền thuê", "alquiler"],
      ["second-hand", "/ˌsekənd ˈhænd/", "not new; owned by someone else before", "đã qua sử dụng, cũ", "de segunda mano"],
      ["cover her costs", "/ˈkʌvə hə kɒsts/", "to have enough money to pay for everything", "trang trải chi phí", "cubrir sus gastos"],
      ["hardly anyone", "/ˈhɑːdli ˈeniwʌn/", "almost nobody", "hầu như không ai", "casi nadie"],
      ["income", "/ˈɪnkʌm/", "money that a person or business receives", "thu nhập", "ingresos"],
    ],
    questions: [
      { id: "closing", prompt: "Why was the shop going to close?", options: ["Helen wanted to retire", "It was not earning enough money", "The building was being sold"], correctIndex: 1, evidence: "she could no longer cover her costs",
        why: { en: "The rent was higher and fewer books were being sold.", vi: "Tiền thuê tăng trong khi sách bán được ít hơn.", es: "El alquiler subió y se vendían menos libros." } },
      { id: "value", prompt: "What did customers value most about the shop?", options: ["The low prices", "The choice of books", "The relaxed atmosphere"], correctIndex: 2, evidence: "a quiet, warm place where nobody asked them to hurry",
        why: { en: "They described how the place felt, not what it sold.", vi: "Họ tả cảm giác ở nơi đó chứ không nói về hàng bán.", es: "Describieron cómo se sentían allí, no lo que se vendía." } },
      { id: "rent", prompt: "Where does most of the rent money come from now?", options: ["Evening groups that use the back room", "The sale of tea", "Orders on the web page"], correctIndex: 0, evidence: "the income from the back room now pays most of the rent",
        why: { en: "Local groups pay to use that room in the evenings.", vi: "Các nhóm trong vùng trả tiền để dùng căn phòng đó vào buổi tối.", es: "Los grupos del barrio pagan por usar esa sala por las noches." } },
      { id: "main", prompt: "What is the main idea of the article?", options: ["Students are better at business than shop owners", "Second-hand books are becoming popular again", "Listening to customers helped a shop to survive"], correctIndex: 2, evidence: "That answer gave Helen an idea.",
        why: { en: "Every change began with what customers said.", vi: "Mọi thay đổi đều bắt đầu từ điều khách hàng nói.", es: "Todos los cambios empezaron con lo que dijeron los clientes." } },
    ],
  },
  {
    id: "why-we-misremember", level: "B2", title: "Why we misremember",
    summary: "Memory does not work like a video: we rebuild events each time we recall them, so details can change. This flexibility is useful, but it means that feeling certain does not prove that a memory is correct.",
    text: [
      [
        ["Most of us think of memory as a kind of video recording.", "Phần lớn chúng ta xem trí nhớ như một dạng băng ghi hình.", "La mayoría pensamos en la memoria como una especie de grabación de vídeo."],
        ["We assume that the events of our lives are stored somewhere in the brain and that remembering simply means pressing play.", "Ta cho rằng các sự kiện trong đời được lưu ở đâu đó trong não và nhớ lại chỉ đơn giản là bấm nút phát.", "Damos por hecho que los hechos de nuestra vida están guardados en algún lugar del cerebro y que recordar es simplemente darle al botón de reproducir."],
        ["Psychologists, however, describe something very different.", "Thế nhưng các nhà tâm lý học lại mô tả một điều rất khác.", "Los psicólogos, sin embargo, describen algo muy distinto."],
        ["Each time we recall an event, we rebuild it from fragments, and we fill the gaps with what we know, expect or have heard since.", "Mỗi lần nhớ lại một sự kiện, ta dựng lại nó từ những mảnh rời và lấp chỗ trống bằng những gì ta biết, ta mong đợi hoặc nghe được về sau.", "Cada vez que recordamos un hecho, lo reconstruimos a partir de fragmentos y rellenamos los huecos con lo que sabemos, esperamos o hemos oído después."],
      ],
      [
        ["A well-known experiment from the 1970s shows how easily this happens.", "Một thí nghiệm nổi tiếng từ thập niên 1970 cho thấy điều này xảy ra dễ dàng thế nào.", "Un conocido experimento de los años setenta muestra con qué facilidad ocurre esto."],
        ["Participants watched a short film of a car accident and were then asked how fast the cars had been going.", "Người tham gia xem một đoạn phim ngắn về một vụ tai nạn ô tô, rồi được hỏi các xe đã chạy nhanh đến mức nào.", "Los participantes vieron una película corta de un accidente de coche y luego les preguntaron a qué velocidad iban los coches."],
        ["When the question used the word “smashed” rather than “hit”, people gave higher speeds.", "Khi câu hỏi dùng từ “smashed” (đâm sầm) thay vì “hit” (va), người ta đưa ra tốc độ cao hơn.", "Cuando la pregunta usaba la palabra “smashed” (se estrellaron) en vez de “hit” (chocaron), la gente daba velocidades más altas."],
        ["A week later, those who had heard “smashed” were also more likely to say that they had seen broken glass, although there had been none.", "Một tuần sau, những người đã nghe từ “smashed” cũng dễ nói rằng họ thấy kính vỡ hơn, dù thực tế không hề có.", "Una semana después, quienes habían oído “smashed” también eran más propensos a decir que habían visto cristales rotos, aunque no había ninguno."],
      ],
      [
        ["This does not mean that our memories are useless.", "Điều này không có nghĩa là trí nhớ của ta vô dụng.", "Esto no significa que nuestros recuerdos sean inútiles."],
        ["The same flexibility that lets errors in also allows us to combine past experiences and imagine what might happen next.", "Chính sự linh hoạt khiến sai sót lọt vào cũng cho phép ta kết hợp các trải nghiệm cũ và hình dung điều có thể xảy ra tiếp theo.", "La misma flexibilidad que deja entrar los errores nos permite también combinar experiencias pasadas e imaginar lo que podría ocurrir después."],
        ["A system that stored every detail perfectly might actually be less helpful, because we would struggle to see what different situations have in common.", "Một hệ thống lưu hoàn hảo mọi chi tiết có khi lại kém hữu ích hơn, vì ta sẽ khó nhận ra điểm chung giữa các tình huống khác nhau.", "Un sistema que guardara a la perfección cada detalle podría ser en realidad menos útil, porque nos costaría ver qué tienen en común situaciones distintas."],
      ],
      [
        ["What it does mean is that feeling certain is not proof of being right.", "Điều nó thật sự cho thấy là cảm thấy chắc chắn không chứng minh rằng ta đúng.", "Lo que sí significa es que sentirse seguro no demuestra que uno tenga razón."],
        ["A vivid memory, told many times, can feel completely reliable and still be wrong, partly because each retelling may change it slightly.", "Một ký ức sống động, được kể nhiều lần, có thể tạo cảm giác hoàn toàn đáng tin mà vẫn sai, một phần vì mỗi lần kể lại có thể làm nó thay đổi đôi chút.", "Un recuerdo vívido, contado muchas veces, puede parecer totalmente fiable y aun así ser erróneo, en parte porque cada vez que lo contamos puede cambiar un poco."],
        ["This matters most in places such as courtrooms, where a witness's words can decide someone's future.", "Điều này quan trọng nhất ở những nơi như tòa án, nơi lời của một nhân chứng có thể quyết định tương lai của một người.", "Esto importa sobre todo en lugares como los tribunales, donde las palabras de un testigo pueden decidir el futuro de alguien."],
        ["For everyday life, the lesson is gentler: when a friend remembers your holiday differently, it is possible that neither of you is lying.", "Với đời sống hằng ngày, bài học nhẹ nhàng hơn: khi một người bạn nhớ về chuyến đi chơi của hai người khác với bạn, có thể không ai trong hai người nói dối.", "Para la vida cotidiana, la lección es más amable: cuando un amigo recuerda vuestras vacaciones de otra manera, es posible que ninguno de los dos mienta."],
      ],
    ],
    words: [
      ["recall", "/rɪˈkɔːl/", "to bring something back into your mind", "nhớ lại", "recordar"],
      ["fragments", "/ˈfræɡmənts/", "small pieces of something larger", "những mảnh nhỏ", "fragmentos"],
      ["flexibility", "/ˌfleksəˈbɪləti/", "the ability to change easily", "sự linh hoạt", "flexibilidad"],
      ["vivid", "/ˈvɪvɪd/", "very clear and full of detail in your mind", "sống động, rõ nét", "vívido"],
      ["reliable", "/rɪˈlaɪəbəl/", "able to be trusted", "đáng tin cậy", "fiable"],
      ["witness", "/ˈwɪtnəs/", "a person who saw an event and can describe it", "nhân chứng", "testigo"],
    ],
    questions: [
      { id: "rebuild", prompt: "How do psychologists describe remembering?", options: ["As building an event again from pieces", "As playing a stored recording", "As forgetting everything that is not useful"], correctIndex: 0, evidence: "we rebuild it from fragments",
        why: { en: "The first paragraph replaces the idea of a recording with the idea of rebuilding.", vi: "Đoạn đầu thay hình ảnh băng ghi hình bằng hình ảnh dựng lại.", es: "El primer párrafo sustituye la idea de una grabación por la de una reconstrucción." } },
      { id: "experiment", prompt: "What did the experiment show?", options: ["People cannot judge the speed of cars on film", "Accidents are remembered better than other events", "The wording of a question can change what people remember"], correctIndex: 2, evidence: "those who had heard “smashed” were also more likely to say that they had seen broken glass",
        why: { en: "One stronger word led people to remember something that was not in the film.", vi: "Chỉ một từ mạnh hơn đã khiến người ta nhớ ra thứ không có trong phim.", es: "Una sola palabra más fuerte hizo que recordaran algo que no estaba en la película." } },
      { id: "perfect", prompt: "Why might a perfect memory be less helpful?", options: ["It would take too long to describe events", "It would be harder to see connections between situations", "It would make people too confident"], correctIndex: 1, evidence: "we would struggle to see what different situations have in common",
        why: { en: "Too many exact details would hide what situations share.", vi: "Quá nhiều chi tiết chính xác sẽ che mất điểm chung giữa các tình huống.", es: "Demasiados detalles exactos ocultarían lo que las situaciones comparten." } },
      { id: "conclusion", prompt: "What would the writer most likely agree with?", options: ["Friends who disagree about the past are usually dishonest", "A clear memory should still be checked when it matters", "Witnesses should never be allowed to speak in court"], correctIndex: 1, evidence: "feeling certain is not proof of being right",
        why: { en: "The writer says that even a vivid memory can be wrong and that this matters most in court.", vi: "Tác giả nói ngay cả ký ức sống động cũng có thể sai, và điều này quan trọng nhất ở tòa án.", es: "El autor dice que incluso un recuerdo vívido puede ser erróneo y que esto importa sobre todo en un tribunal." } },
    ],
  },
  {
    id: "the-price-of-fifteen-minutes", level: "B2", title: "The price of fifteen minutes",
    summary: "Ultra-fast delivery is convenient, but neighbours and riders pay part of the cost. The writer accepts that it helps some people and suggests that not every order needs to be fast.",
    text: [
      [
        ["It is nine in the evening, you have run out of toothpaste, and an app promises to bring some to your door within fifteen minutes.", "Chín giờ tối, bạn hết kem đánh răng, và một ứng dụng hứa sẽ mang đến tận cửa trong vòng mười lăm phút.", "Son las nueve de la noche, te has quedado sin pasta de dientes y una aplicación promete llevártela a la puerta en menos de quince minutos."],
        ["The service feels almost magical, and it may cost less than a cup of coffee.", "Dịch vụ ấy gần như phép màu, và có khi còn rẻ hơn một tách cà phê.", "El servicio parece casi mágico y puede costar menos que una taza de café."],
        ["Yet the speed has to come from somewhere, and the full price is rarely shown on the screen.", "Thế nhưng tốc độ đó phải từ đâu mà có, và cái giá đầy đủ hiếm khi hiện trên màn hình.", "Sin embargo, esa velocidad tiene que salir de algún sitio, y el precio completo rara vez aparece en la pantalla."],
      ],
      [
        ["To keep such promises, companies need small warehouses in the middle of residential areas.", "Để giữ lời hứa như vậy, các công ty cần những nhà kho nhỏ ngay giữa khu dân cư.", "Para cumplir esas promesas, las empresas necesitan pequeños almacenes en plenas zonas residenciales."],
        ["Neighbours may have to put up with vans arriving before dawn and riders gathering on the pavement.", "Hàng xóm có thể phải chịu cảnh xe tải đến trước lúc trời sáng và người giao hàng tụ tập trên vỉa hè.", "Los vecinos pueden tener que aguantar furgonetas que llegan antes del amanecer y repartidores reunidos en la acera."],
        ["Then there are the riders themselves.", "Rồi còn chính những người giao hàng.", "Y luego están los propios repartidores."],
        ["Many are paid per delivery rather than per hour, which means that a quiet evening brings in little money and a busy one encourages them to take risks in traffic.", "Nhiều người được trả theo từng đơn chứ không theo giờ, nghĩa là tối vắng thì kiếm được ít tiền, còn tối đông thì họ dễ liều lĩnh khi chạy ngoài đường.", "A muchos les pagan por entrega y no por hora, lo que significa que una noche tranquila deja poco dinero y una ajetreada los anima a correr riesgos en el tráfico."],
      ],
      [
        ["Supporters of these services make some reasonable points.", "Những người ủng hộ dịch vụ này đưa ra vài lý lẽ hợp lý.", "Los defensores de estos servicios plantean argumentos razonables."],
        ["For a parent alone with a sick child, or for someone who cannot easily leave home, quick delivery is far more than a luxury.", "Với một người cha hoặc mẹ ở nhà một mình với con ốm, hay với người khó ra khỏi nhà, giao hàng nhanh không chỉ là thứ xa xỉ.", "Para un padre o una madre a solas con un hijo enfermo, o para alguien que no puede salir de casa fácilmente, la entrega rápida es mucho más que un lujo."],
        ["The work can also suit people who need flexible hours.", "Công việc này cũng có thể hợp với người cần giờ giấc linh hoạt.", "El trabajo también puede convenir a quienes necesitan horarios flexibles."],
        ["Moreover, a bicycle carrying three orders may cause less pollution than three separate car journeys to a supermarket.", "Hơn nữa, một chiếc xe đạp chở ba đơn hàng có thể gây ít ô nhiễm hơn ba chuyến ô tô riêng lẻ đến siêu thị.", "Además, una bicicleta con tres pedidos puede contaminar menos que tres viajes en coche por separado al supermercado."],
      ],
      [
        ["The question, then, is not whether fast delivery should exist but whether everything needs to be fast.", "Vậy thì câu hỏi không phải là có nên có giao hàng nhanh hay không, mà là có phải thứ gì cũng cần nhanh hay không.", "La cuestión, entonces, no es si la entrega rápida debe existir, sino si todo tiene que ser rápido."],
        ["A shop could offer a slower option, for example, and group orders from the same street into a single trip.", "Chẳng hạn, cửa hàng có thể đưa ra một lựa chọn chậm hơn và gộp các đơn cùng một con phố vào một chuyến.", "Una tienda podría ofrecer, por ejemplo, una opción más lenta y agrupar en un solo viaje los pedidos de la misma calle."],
        ["Many customers might well choose it if the difference were clearly explained.", "Nhiều khách hàng rất có thể sẽ chọn cách đó nếu sự khác biệt được giải thích rõ ràng.", "Es muy posible que muchos clientes la eligieran si se explicara con claridad la diferencia."],
        ["Perhaps the most useful button on the screen would be one that simply says “tomorrow is fine”.", "Có lẽ nút hữu ích nhất trên màn hình sẽ là nút chỉ ghi đơn giản: “ngày mai cũng được”.", "Quizá el botón más útil de la pantalla sería uno que dijera simplemente “mañana está bien”."],
      ],
    ],
    words: [
      ["run out of", "/rʌn aʊt əv/", "to have none of something left", "hết, dùng hết", "quedarse sin"],
      ["warehouses", "/ˈweəhaʊzɪz/", "large buildings where goods are stored", "nhà kho", "almacenes"],
      ["residential", "/ˌrezɪˈdenʃəl/", "with homes rather than offices or factories", "thuộc khu dân cư", "residencial"],
      ["put up with", "/pʊt ʌp wɪð/", "to accept something unpleasant without stopping it", "chịu đựng", "aguantar"],
      ["pavement", "/ˈpeɪvmənt/", "the path for walking beside a road", "vỉa hè", "acera"],
      ["luxury", "/ˈlʌkʃəri/", "something pleasant that you do not really need", "thứ xa xỉ", "lujo"],
    ],
    questions: [
      { id: "cost", prompt: "What does the writer mean by “the full price is rarely shown on the screen”?", options: ["Apps add secret fees at the end", "Other people are affected in ways customers don't see", "Prices change from one evening to the next"], correctIndex: 1, evidence: "the speed has to come from somewhere",
        why: { en: "The next paragraph explains this price through the neighbours and the riders.", vi: "Đoạn tiếp theo giải thích cái giá này qua hàng xóm và người giao hàng.", es: "El párrafo siguiente explica ese precio a través de los vecinos y los repartidores." } },
      { id: "riders", prompt: "Why might riders take risks on busy evenings?", options: ["They earn more if they deliver more", "They are paid by the hour", "They want to go home early"], correctIndex: 0, evidence: "Many are paid per delivery rather than per hour",
        why: { en: "Every extra order means extra money, so going fast pays.", vi: "Thêm một đơn là thêm tiền, nên chạy nhanh có lợi.", es: "Cada pedido más es más dinero, así que ir rápido compensa." } },
      { id: "supporters", prompt: "Why does the writer mention a parent with a sick child?", options: ["To show that apps are used mainly by families", "To criticise people who stay at home", "To show that fast delivery can meet a real need"], correctIndex: 2, evidence: "quick delivery is far more than a luxury",
        why: { en: "It is an example of someone for whom speed truly matters.", vi: "Đây là ví dụ về người thật sự cần tốc độ.", es: "Es un ejemplo de alguien para quien la rapidez importa de verdad." } },
      { id: "opinion", prompt: "What is the writer's overall opinion?", options: ["Fast delivery should be used only when it is needed", "Fast delivery should be banned in cities", "Fast delivery will soon disappear"], correctIndex: 0, evidence: "not whether fast delivery should exist but whether everything needs to be fast",
        why: { en: "The writer accepts the service but questions using it for everything.", vi: "Tác giả chấp nhận dịch vụ này nhưng đặt câu hỏi về việc dùng nó cho mọi thứ.", es: "El autor acepta el servicio, pero cuestiona que se use para todo." } },
    ],
  },
];

const locales = ["en", "vi", "es"] as const;
const joined = (lesson: EverydayReading, language: 1 | 2) => lesson.text.map(paragraph => paragraph.map(sentence => sentence[language]).join(" ")).join(" ");

export const everydayReadingLessons: readonly ReadingLesson[] = everydayReadings.map(lesson => ({
  id: lesson.id, level: lesson.level, title: lesson.title,
  paragraphs: lesson.text.map(paragraph => paragraph.map(sentence => sentence[0]).join(" ")),
  translation: { en: lesson.summary, vi: joined(lesson, 1), es: joined(lesson, 2) },
  vocabulary: lesson.words.map(([word, , en, vi, es]) => ({ word, meaning: { en, vi, es } })),
  questions: lesson.questions.map(({ evidence, why, ...question }) => ({
    ...question, explanation: Object.fromEntries(locales.map(locale => [locale, `${why[locale]} ‘${evidence}’`])) as Record<(typeof locales)[number], string>,
  })),
}));
export const everydaySentenceTranslations: Record<string, { vi: string[][]; es: string[][] }> = Object.fromEntries(everydayReadings.map(lesson => [lesson.id, {
  vi: lesson.text.map(paragraph => paragraph.map(sentence => sentence[1])), es: lesson.text.map(paragraph => paragraph.map(sentence => sentence[2])),
}]));
export const everydayExampleTranslations: Record<string, { vi: string; es: string }> = Object.fromEntries(everydayReadings.flatMap(lesson => lesson.text.flat().map(([en, vi, es]) => [en, { vi, es }])));
export const everydayPhonetics: Record<string, string> = Object.fromEntries(everydayReadings.flatMap(lesson => lesson.words.map(([word, ipa]) => [word, ipa])));
