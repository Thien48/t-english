import { notesFor } from "../../lib/option-notes";
import readingNotes from "../option-notes/reading.json" with { type: "json" };
import type { ReadingLesson } from "./catalog";

// Original practice texts written in the style of TOEIC Reading Part 7 (single passages).
// They are not official test material and are not affiliated with or endorsed by ETS.
const authoredLessons: readonly ReadingLesson[] = [
  {
    id: "toeic-office-move", level: "B1", format: "toeic", textType: "email", title: "Moving to the fourth floor",
    heading: ["To: All staff, Marketing Department", "From: Laura Chen, Office Manager", "Date: 14 March", "Subject: Moving to the fourth floor"],
    paragraphs: [
      "As announced last month, the Marketing Department will move from the second floor to the fourth floor of the Hanley Building next week. The movers will arrive on Thursday, 21 March, at 8:00 A.M.",
      "Please pack the items on your desk into the boxes provided by Wednesday evening and label each box with your name. Computers and phones will be moved by the IT team, so do not pack them. Personal items that are fragile should be taken home.",
      "Staff will work from home on Thursday. On Friday, please report to the new office, where your desk number will be posted at the entrance. If you have any questions, contact me at extension 214.",
    ],
    translation: {
      vi: "Phòng Marketing sẽ chuyển từ tầng 2 lên tầng 4 của tòa nhà Hanley vào tuần sau; đội chuyển đồ đến lúc 8 giờ sáng thứ Năm, 21/3. Nhân viên cần đóng đồ trên bàn vào thùng được phát trước tối thứ Tư và ghi tên lên từng thùng. Không đóng gói máy tính và điện thoại vì đội IT sẽ chuyển. Đồ cá nhân dễ vỡ nên mang về nhà. Thứ Năm mọi người làm việc tại nhà; thứ Sáu đến văn phòng mới, số bàn được dán ở lối vào. Có câu hỏi thì gọi số nội bộ 214.",
      en: "The Marketing Department is moving upstairs next week. Staff must pack and label their desk items by Wednesday evening, leave computers and phones for the IT team, and take fragile personal items home. Everyone works from home on moving day and finds their new desk number at the entrance on Friday.",
      es: "El Departamento de Marketing se mudará de la segunda a la cuarta planta del edificio Hanley la próxima semana; la empresa de mudanzas llegará el jueves 21 de marzo a las 8:00. El personal debe guardar sus cosas del escritorio en las cajas entregadas antes del miércoles por la tarde y poner su nombre en cada caja. No deben embalar ordenadores ni teléfonos, porque los trasladará el equipo de informática. Los objetos personales frágiles deben llevarse a casa. El jueves se trabaja desde casa; el viernes deben ir a la nueva oficina, donde el número de cada escritorio estará en la entrada. Para dudas, extensión 214.",
    },
    vocabulary: [
      { word: "movers", meaning: { vi: "nhân viên chuyển nhà, chuyển đồ", en: "people whose job is moving furniture and boxes", es: "personal de mudanzas" } },
      { word: "label", meaning: { vi: "dán nhãn, ghi tên lên", en: "to mark something with a name or information", es: "etiquetar" } },
      { word: "fragile", meaning: { vi: "dễ vỡ", en: "easily broken", es: "frágil" } },
    ],
    questions: [
      { id: "purpose", prompt: "What is the purpose of the e-mail?", options: ["To announce a new office manager", "To explain arrangements for a move", "To request volunteers for the IT team", "To invite staff to a training session"], correctIndex: 1,
        explanation: { vi: "Cả email nói về việc chuyển phòng: thời gian, cách đóng đồ và nơi làm việc trong những ngày đó. Câu hỏi mục đích thường có đáp án ở đoạn đầu.", en: "The whole e-mail gives details of the move: when it happens, how to pack, and where to work. Purpose questions are usually answered in the first paragraph.", es: "Todo el correo explica la mudanza: cuándo será, cómo embalar y dónde trabajar. Las preguntas de propósito suelen responderse en el primer párrafo." } },
      { id: "wednesday", prompt: "What are employees asked to do by Wednesday evening?", options: ["Disconnect their computers", "Take all their files home", "Pack and label their belongings", "Choose a new desk"], correctIndex: 2,
        explanation: { vi: "Đoạn 2: ‘pack the items on your desk… by Wednesday evening and label each box’. Máy tính thì không được đóng gói.", en: "Paragraph 2: ‘pack the items on your desk… by Wednesday evening and label each box’. Computers should not be packed.", es: "Párrafo 2: ‘pack the items on your desk… by Wednesday evening and label each box’. Los ordenadores no se deben embalar." } },
      { id: "thursday", prompt: "What is indicated about Thursday, 21 March?", options: ["Staff will not work in the office.", "The IT team will be on holiday.", "A meeting will be held at 8:00 A.M.", "Desk numbers will be sent by e-mail."], correctIndex: 0,
        explanation: { vi: "Đoạn 3: ‘Staff will work from home on Thursday’. Số bàn được dán ở lối vào, không gửi qua email; 8 giờ là giờ đội chuyển đồ đến chứ không phải cuộc họp.", en: "Paragraph 3: ‘Staff will work from home on Thursday’. Desk numbers are posted at the entrance, and 8:00 A.M. is when the movers arrive, not a meeting.", es: "Párrafo 3: ‘Staff will work from home on Thursday’. Los números se colocan en la entrada y a las 8:00 llega la empresa de mudanzas, no hay reunión." } },
    ],
  },
  {
    id: "toeic-library-notice", level: "B1", format: "toeic", textType: "notice", title: "Notice to library visitors",
    heading: ["Riverside Public Library", "Notice to Visitors"],
    paragraphs: [
      "The main reading room will be closed from 3 June to 28 June while new lighting and furniture are installed. During this time, the children's section and the computer area on the ground floor will remain open during normal hours.",
      "Books may still be returned through the drop box at the front entrance. Items that are due during the closure will automatically be renewed for three weeks, and no late fees will be charged. We apologize for any inconvenience.",
    ],
    translation: {
      vi: "Phòng đọc chính đóng cửa từ 3/6 đến 28/6 để lắp đèn và bàn ghế mới. Trong thời gian này, khu thiếu nhi và khu máy tính ở tầng trệt vẫn mở theo giờ bình thường. Vẫn có thể trả sách qua thùng ở cửa trước. Sách đến hạn trong thời gian đóng cửa sẽ tự động gia hạn ba tuần và không bị phạt trả muộn.",
      en: "The main reading room closes for most of June for new lighting and furniture. The children's section and computer area stay open, books can be returned in the drop box, and items due during the closure are renewed automatically without late fees.",
      es: "La sala de lectura principal cerrará del 3 al 28 de junio para instalar iluminación y muebles nuevos. Mientras tanto, la sección infantil y la zona de ordenadores de la planta baja seguirán abiertas en horario normal. Se pueden devolver libros en el buzón de la entrada. Los préstamos que venzan durante el cierre se renovarán automáticamente tres semanas, sin recargos por retraso.",
    },
    vocabulary: [
      { word: "installed", meaning: { vi: "được lắp đặt", en: "put in place so it is ready to use", es: "instalado" } },
      { word: "renewed", meaning: { vi: "được gia hạn", en: "made valid for a longer time", es: "renovado" } },
      { word: "inconvenience", meaning: { vi: "sự bất tiện", en: "trouble or difficulty caused to someone", es: "molestia" } },
    ],
    questions: [
      { id: "reason", prompt: "Why will the main reading room be closed?", options: ["To install new equipment and furniture", "To hold a children's event", "To reduce operating costs", "To repair the front entrance"], correctIndex: 0,
        explanation: { vi: "Đoạn 1: ‘while new lighting and furniture are installed’. Đáp án diễn đạt lại ý này bằng từ khác (paraphrase) — đây là điểm rất hay gặp trong TOEIC.", en: "Paragraph 1: ‘while new lighting and furniture are installed’. The answer paraphrases the text, which is very common in TOEIC.", es: "Párrafo 1: ‘while new lighting and furniture are installed’. La respuesta parafrasea el texto, algo muy habitual en el TOEIC." } },
      { id: "not-mentioned", prompt: "What is NOT mentioned about the closure period?", options: ["Some areas will stay open.", "Books can be returned in a drop box.", "Due dates will be extended.", "Visitors can borrow laptops."], correctIndex: 3,
        explanation: { vi: "Với câu hỏi NOT, hãy tìm ba ý có trong bài: khu thiếu nhi và máy tính vẫn mở, trả sách qua thùng, sách được gia hạn. Bài không nói gì về việc mượn máy tính xách tay.", en: "For NOT questions, find the three ideas that are in the text: open areas, the drop box, and automatic renewal. Borrowing laptops is never mentioned.", es: "En preguntas con NOT, busca las tres ideas que sí aparecen: zonas abiertas, buzón y renovación automática. No se menciona el préstamo de portátiles." } },
    ],
  },
  {
    id: "toeic-bike-rental", level: "B1", format: "toeic", textType: "advertisement", title: "Greenway Bicycle Rentals",
    heading: ["Greenway Bicycle Rentals", "Explore the city on two wheels!"],
    paragraphs: [
      "Located just two minutes from Central Station, Greenway offers city bikes, electric bikes, and children's bikes by the hour or by the day. All rentals include a helmet, a lock, and a free map of the city's cycle paths.",
      "This month only, customers who book online receive 15 percent off any full-day rental. Groups of six or more can also request a guided tour of the old town for an additional fee. Open daily from 7:00 A.M. to 8:00 P.M. Bikes must be returned at least 30 minutes before closing time.",
    ],
    translation: {
      vi: "Greenway cách Ga Trung tâm hai phút, cho thuê xe đạp thường, xe đạp điện và xe trẻ em theo giờ hoặc theo ngày. Mọi lượt thuê đều kèm mũ bảo hiểm, khóa và bản đồ đường xe đạp miễn phí. Riêng tháng này, đặt trực tuyến được giảm 15% cho mọi lượt thuê cả ngày. Nhóm từ sáu người có thể yêu cầu tour có hướng dẫn quanh phố cổ với phụ phí. Mở cửa hằng ngày 7 giờ sáng – 8 giờ tối; phải trả xe ít nhất 30 phút trước giờ đóng cửa.",
      en: "Greenway rents several kinds of bikes near Central Station, and every rental comes with a helmet, a lock, and a map. Online bookings get 15 percent off full-day rentals this month, groups can pay for a guided tour, and bikes must be back 30 minutes before the 8:00 P.M. closing time.",
      es: "Greenway, a dos minutos de la Estación Central, alquila bicicletas urbanas, eléctricas e infantiles por horas o por días. Todos los alquileres incluyen casco, candado y un mapa gratuito de los carriles bici. Solo este mes, quienes reserven en línea tienen un 15 % de descuento en cualquier alquiler de día completo. Los grupos de seis o más pueden pedir una visita guiada por el casco antiguo con un coste adicional. Abre todos los días de 7:00 a 20:00 y las bicicletas deben devolverse al menos 30 minutos antes del cierre.",
    },
    vocabulary: [
      { word: "rentals", meaning: { vi: "lượt thuê, việc cho thuê", en: "arrangements to pay to use something for a time", es: "alquileres" } },
      { word: "book", meaning: { vi: "đặt trước", en: "to arrange to have something in advance", es: "reservar" } },
      { word: "additional fee", meaning: { vi: "phụ phí", en: "an extra amount of money", es: "coste adicional" } },
    ],
    questions: [
      { id: "included", prompt: "What is included with every rental?", options: ["A guided tour", "A helmet", "A train ticket", "A meal voucher"], correctIndex: 1,
        explanation: { vi: "Đoạn 1: ‘All rentals include a helmet, a lock, and a free map’. Tour có hướng dẫn phải trả thêm phí nên không phải đáp án.", en: "Paragraph 1: ‘All rentals include a helmet, a lock, and a free map’. The guided tour costs extra, so it is not included.", es: "Párrafo 1: ‘All rentals include a helmet, a lock, and a free map’. La visita guiada cuesta más, así que no está incluida." } },
      { id: "discount", prompt: "How can customers receive a discount?", options: ["By renting for one hour", "By coming in a group of six", "By booking a full-day rental online", "By returning the bike early"], correctIndex: 2,
        explanation: { vi: "Đoạn 2: khách ‘who book online receive 15 percent off any full-day rental’. Nhóm sáu người chỉ được đặt tour có phí, không được giảm giá.", en: "Paragraph 2: customers ‘who book online receive 15 percent off any full-day rental’. Groups of six can request a paid tour, not a discount.", es: "Párrafo 2: quienes ‘book online receive 15 percent off any full-day rental’. Los grupos de seis pueden pedir una visita de pago, no un descuento." } },
      { id: "return", prompt: "By what time must bikes be returned?", options: ["7:00 A.M.", "7:30 P.M.", "8:00 P.M.", "8:30 P.M."], correctIndex: 1,
        explanation: { vi: "Cửa hàng đóng lúc 8 giờ tối và xe phải trả trước giờ đóng cửa ít nhất 30 phút, tức là 7 giờ 30 tối. Câu này cần kết hợp hai chi tiết.", en: "The shop closes at 8:00 P.M. and bikes are due 30 minutes earlier, so 7:30 P.M. You need to combine two details.", es: "La tienda cierra a las 20:00 y las bicicletas deben volver 30 minutos antes, es decir, a las 19:30. Hay que combinar dos datos." } },
    ],
  },
  {
    id: "toeic-cafe-waste", level: "B2", format: "toeic", textType: "article", title: "A café that cut its waste",
    heading: ["Local Business News"],
    paragraphs: [
      "When Hana Ito opened Corner Bean Café three years ago, she was surprised by how much the business threw away each week. Paper cups, unsold pastries, and coffee grounds filled several large bins every evening.",
      "Last spring, Ms. Ito introduced a simple scheme. Customers who bring their own cup now pay 30 cents less for any drink, and pastries left at the end of the day are sold at half price after 6:00 P.M. Coffee grounds are collected twice a week by a local community garden, which uses them to improve its soil.",
      "The changes have been popular. According to Ms. Ito, the café now fills only one bin a day, and sales of reusable cups have tripled. “Our regular customers have embraced the idea,” she said. She now plans to share her approach at a small-business workshop in September.",
    ],
    translation: {
      vi: "Khi mở quán Corner Bean ba năm trước, Hana Ito ngạc nhiên vì lượng rác mỗi tuần: cốc giấy, bánh không bán hết và bã cà phê đầy nhiều thùng lớn mỗi tối. Mùa xuân năm ngoái, cô áp dụng một kế hoạch đơn giản: khách mang cốc riêng được giảm 30 xu cho mọi đồ uống, bánh còn lại cuối ngày bán nửa giá sau 6 giờ tối, và bã cà phê được một khu vườn cộng đồng thu gom hai lần mỗi tuần để cải tạo đất. Thay đổi này được ủng hộ: giờ quán chỉ đầy một thùng rác mỗi ngày và doanh số cốc tái sử dụng tăng gấp ba. Cô dự định chia sẻ cách làm tại một hội thảo cho doanh nghiệp nhỏ vào tháng Chín.",
      en: "A café owner reduced her business's waste with discounts for reusable cups, half-price pastries in the evening, and a coffee-ground pickup by a community garden. Waste has fallen sharply, customers like the idea, and she will present her approach at a workshop in September.",
      es: "Cuando Hana Ito abrió Corner Bean Café hace tres años, le sorprendió cuánto se tiraba cada semana: vasos de papel, bollería sin vender y posos de café llenaban varios contenedores cada noche. La primavera pasada introdujo un plan sencillo: quien trae su propio vaso paga 30 céntimos menos, la bollería sobrante se vende a mitad de precio después de las 18:00 y un huerto comunitario recoge los posos dos veces por semana para mejorar su tierra. Los cambios han tenido éxito: ahora el café llena un solo contenedor al día y la venta de vasos reutilizables se ha triplicado. En septiembre compartirá su método en un taller para pequeñas empresas.",
    },
    vocabulary: [
      { word: "scheme", meaning: { vi: "kế hoạch, chương trình", en: "an organized plan for doing something", es: "plan, programa" } },
      { word: "reusable", meaning: { vi: "có thể tái sử dụng", en: "able to be used again", es: "reutilizable" } },
      { word: "approach", meaning: { vi: "cách tiếp cận, cách làm", en: "a way of dealing with something", es: "enfoque, método" } },
    ],
    questions: [
      { id: "topic", prompt: "What is the article mainly about?", options: ["The opening of a new café", "A business's efforts to reduce waste", "A community garden's new members", "The rising price of coffee"], correctIndex: 1,
        explanation: { vi: "Đoạn 1 nêu vấn đề (nhiều rác), đoạn 2 nêu giải pháp, đoạn 3 nêu kết quả. Ý chính là nỗ lực giảm rác của quán; quán đã mở ba năm nên không phải ‘mới mở’.", en: "Paragraph 1 states the problem, paragraph 2 the solution, and paragraph 3 the results. The café opened three years ago, so it is not new.", es: "El párrafo 1 presenta el problema, el 2 la solución y el 3 los resultados. El café abrió hace tres años, así que no es nuevo." } },
      { id: "pastries", prompt: "What happens to unsold pastries?", options: ["They are given to a community garden.", "They are offered at a lower price in the evening.", "They are delivered to regular customers.", "They are used to make new products."], correctIndex: 1,
        explanation: { vi: "Đoạn 2: bánh còn lại ‘are sold at half price after 6:00 P.M.’ — tức là bán rẻ hơn vào buổi tối. Khu vườn cộng đồng nhận bã cà phê, không phải bánh.", en: "Paragraph 2: they ‘are sold at half price after 6:00 P.M.’. The garden collects coffee grounds, not pastries.", es: "Párrafo 2: ‘are sold at half price after 6:00 P.M.’. El huerto recoge los posos de café, no la bollería." } },
      { id: "embraced", prompt: "The word “embraced” in paragraph 3 is closest in meaning to", options: ["held", "questioned", "welcomed", "surrounded"], correctIndex: 2,
        explanation: { vi: "‘Embrace’ có nghĩa đen là ôm, nhưng ở đây ‘embraced the idea’ là hưởng ứng, đón nhận ý tưởng. Dạng câu từ đồng nghĩa trong TOEIC luôn yêu cầu nghĩa theo ngữ cảnh.", en: "‘Embrace’ can mean ‘hold in your arms’, but ‘embraced the idea’ means accepted it happily. TOEIC synonym questions test the meaning in context.", es: "‘Embrace’ puede significar ‘abrazar’, pero ‘embraced the idea’ significa aceptar la idea con gusto. Estas preguntas evalúan el significado en contexto." } },
      { id: "suggested", prompt: "What is suggested about Ms. Ito?", options: ["She plans to open a second café.", "She works at a community garden.", "She is willing to help other business owners.", "She has stopped selling paper cups."], correctIndex: 2,
        explanation: { vi: "Câu ‘suggested’ cần suy luận. Cô định chia sẻ cách làm tại hội thảo cho doanh nghiệp nhỏ, nên có thể suy ra cô sẵn lòng giúp chủ doanh nghiệp khác. Các lựa chọn còn lại không có trong bài.", en: "‘Suggested’ questions need an inference. She will share her approach at a small-business workshop, so she is willing to help other owners. The other options are not stated.", es: "Las preguntas con ‘suggested’ requieren inferir. Compartirá su método en un taller para pequeñas empresas, así que está dispuesta a ayudar a otros. Lo demás no aparece en el texto." } },
    ],
  },
];

export const toeicReadingLessons: readonly ReadingLesson[] = authoredLessons.map(lesson => ({
  ...lesson, questions: lesson.questions.map(question => ({ ...question, optionNotes: notesFor(readingNotes, `${lesson.id}/${question.id}`, question.options, question.correctIndex) })),
}));
