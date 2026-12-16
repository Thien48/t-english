import { everydaySentenceTranslations } from "./everyday-lessons";

// Sentence-by-sentence translations of every reading passage, aligned with splitSentences(paragraph):
// one array per paragraph, one string per sentence. Authored for this app (not machine translation).
// The aligned shape is checked by tests/unit/reading-sentence-translations.test.ts.
export type SentenceTranslations = { vi: string[][]; es: string[][] };

export const sentenceTranslations: Record<string, SentenceTranslations> = {
  ...everydaySentenceTranslations,
  "morning-at-the-cafe": {
    vi: [
      ["Thứ Bảy nào Mia cũng đi bộ tới một quán cà phê nhỏ gần nhà.", "Cô đến lúc chín giờ và gọi một tách trà.", "Bạn cô, Ben, thường đến muộn hơn mười phút."],
      ["Hôm nay, Ben mang theo một cuốn sách về các loài chim.", "Họ cùng đọc sách bên cửa sổ.", "Lúc mười giờ, họ rời quán và đến công viên để tìm chim.", "Mia mang theo máy ảnh, còn Ben để điện thoại trong túi."],
    ],
    es: [
      ["Todos los sábados, Mia camina hasta una pequeña cafetería cerca de su casa.", "Llega a las nueve y pide una taza de té.", "Su amigo Ben suele llegar diez minutos después."],
      ["Hoy, Ben trae un libro sobre aves.", "Leen el libro juntos junto a la ventana.", "A las diez, salen de la cafetería y van al parque a buscar aves.", "Mia lleva su cámara, pero Ben deja el teléfono en la mochila."],
    ],
  },
  "a-different-way-to-travel": {
    vi: [
      ["Tháng trước, Daniel bắt đầu đạp xe đi làm thay vì đi xe buýt.", "Trạm xe buýt ở gần căn hộ, nhưng giao thông buổi sáng thường khiến chuyến đi chậm.", "Khi đạp xe, anh có thể đi theo một lối yên tĩnh bên bờ sông."],
      ["Chuyến đi đầu tiên mất bốn mươi phút vì anh dừng lại hai lần để xem bản đồ.", "Giờ chỉ còn hai mươi lăm phút.", "Anh để sẵn một chiếc áo sạch ở văn phòng và xem thời tiết trước khi ra khỏi nhà.", "Khi dự báo có mưa lớn, anh vẫn đi xe buýt.", "Daniel thích không khí trong lành, nhưng anh nói điều tuyệt nhất là biết mình sẽ đến nơi lúc nào."],
    ],
    es: [
      ["El mes pasado, Daniel empezó a ir al trabajo en bicicleta en vez de tomar el autobús.", "La parada está cerca de su piso, pero el tráfico de la mañana suele hacer lento el trayecto.", "En bicicleta puede ir por un camino tranquilo junto al río."],
      ["Su primer trayecto duró cuarenta minutos porque paró dos veces para mirar el mapa.", "Ahora solo tarda veinticinco minutos.", "Deja una camisa limpia en la oficina y mira el tiempo antes de salir de casa.", "Cuando se prevén lluvias fuertes, sigue tomando el autobús.", "A Daniel le gusta el aire fresco, pero dice que lo mejor es saber cuándo va a llegar."],
    ],
  },
  "library-bag": {
    vi: [
      ["Chiều thứ Ba, Sara đến thư viện sau giờ học.", "Cô muốn tìm một cuốn sách về biển.", "Một thủ thư giúp cô tìm thấy một cuốn trên kệ thấp.", "Sara bỏ sách vào chiếc túi màu xanh và ngồi gần cửa."],
      ["Khi đứng dậy để về, cô thấy một chiếc túi đỏ dưới ghế.", "Đó không phải túi của cô.", "Cô đưa nó cho thủ thư thay vì mở ra.", "Vài phút sau, một cậu bé quay lại hỏi về chiếc túi bị thất lạc của mình.", "Cậu mỉm cười khi thủ thư trả lại túi."],
    ],
    es: [
      ["El martes por la tarde, Sara va a la biblioteca después de clase.", "Quiere un libro sobre el mar.", "Una bibliotecaria la ayuda a encontrar uno en un estante bajo.", "Sara mete el libro en su bolsa azul y se sienta cerca de la puerta."],
      ["Cuando se levanta para irse, ve una bolsa roja debajo de su silla.", "No es suya.", "Se la da a la bibliotecaria en vez de abrirla.", "Unos minutos después, un chico vuelve a preguntar por su bolsa perdida.", "Sonríe cuando la bibliotecaria se la devuelve."],
    ],
  },
  "repair-cafe": {
    vi: [
      ["Khi chiếc đèn bàn của Elena hỏng, cô định mua một chiếc khác.", "Rồi một người hàng xóm kể cho cô về một buổi sửa đồ ở thư viện gần nhà.", "Các tình nguyện viên gặp nhau ở đó mỗi tháng một lần để giúp mọi người sửa những đồ nhỏ trong nhà.", "Elena quyết định mang chiếc đèn đến."],
      ["Một tình nguyện viên kiểm tra chiếc đèn và tìm thấy một chỗ nối bị lỏng.", "Việc sửa chỉ mất mười lăm phút.", "Trong lúc chờ, Elena xem một người sửa chiếc áo khoác bị rách.", "Khách không phải trả tiền công cho tình nguyện viên, dù họ có thể để lại một khoản quyên góp để mua dụng cụ mới.", "Elena về nhà với chiếc đèn đã chạy lại và dự định tự học vài cách sửa đồ cơ bản."],
    ],
    es: [
      ["Cuando la lámpara de escritorio de Elena dejó de funcionar, pensó en comprar otra.", "Entonces una vecina le habló de un taller de reparación en la biblioteca del barrio.", "Allí se reunían voluntarios una vez al mes para ayudar a arreglar cosas pequeñas de casa.", "Elena decidió llevar su lámpara."],
      ["Un voluntario revisó la lámpara y encontró una conexión suelta.", "La reparación duró solo quince minutos.", "Mientras esperaba, Elena vio a alguien arreglar una chaqueta rota.", "Los visitantes no pagaban el tiempo de los voluntarios, aunque podían dejar una donación para herramientas nuevas.", "Elena volvió a casa con la lámpara funcionando y la idea de aprender algunas reparaciones básicas por sí misma."],
    ],
  },
  "garden-experiment": {
    vi: [
      ["Một nhóm cư dân muốn biến một bãi đỗ xe bỏ trống thành vườn cộng đồng.", "Phương án đầu tiên của họ chia khu đất thành các ô riêng.", "Tuy nhiên, trước khi mua vật liệu, họ tổ chức một buổi họp mở và hỏi mọi người sẽ dùng khu vườn thế nào."],
      ["Vài cư dân lớn tuổi nói họ không cúi xuống dễ dàng, còn các gia đình muốn có chỗ để trẻ em cùng học.", "Nhóm sửa kế hoạch, thêm các luống trồng cao và một khu trồng chung.", "Một thợ xây địa phương tặng gỗ thừa, giúp giảm chi phí."],
      ["Dự án kéo dài hơn dự kiến vì nhóm phải thống nhất lịch tưới cây.", "Dù vậy, những người tổ chức thấy các cuộc thảo luận thêm là đáng công.", "Nhờ lắng nghe trước khi xây bất cứ thứ gì, họ đã tạo ra một khu vườn mà nhiều người thật sự dùng được hơn."],
    ],
    es: [
      ["Un grupo de vecinos quería convertir un aparcamiento vacío en un jardín comunitario.", "Su primera propuesta dividía el espacio en parcelas individuales.", "Sin embargo, antes de comprar materiales, organizaron una reunión abierta y preguntaron a la gente cómo usaría el jardín."],
      ["Varios vecinos mayores dijeron que no podían agacharse con facilidad, mientras que las familias querían un lugar donde los niños aprendieran juntos.", "El grupo revisó su plan para incluir bancales elevados y una zona de cultivo compartida.", "Un constructor local donó madera sobrante, lo que redujo el coste."],
      ["El proyecto tardó más de lo previsto porque el grupo tuvo que ponerse de acuerdo en los turnos de riego.", "Aun así, los organizadores sintieron que las conversaciones extra merecieron la pena.", "Al escuchar antes de construir nada, crearon un jardín que más personas podían usar de verdad."],
    ],
  },
  "phone-free-hour": {
    vi: [
      ["Sau khi nhận ra mình kiểm tra điện thoại trong gần như mọi việc, Amir thử một thí nghiệm nhỏ.", "Mỗi tối trong một giờ, anh để điện thoại ở phòng khác và làm một dự án cá nhân.", "Anh không xóa ứng dụng nào và cũng không hứa từ bỏ hoàn toàn mạng xã hội."],
      ["Trong vài buổi tối đầu, Amir thường vô thức với tay lấy điện thoại.", "Anh để một cuốn sổ bên cạnh và ghi lại bất cứ điều gì muốn tra cứu sau.", "Việc này giúp anh tách những câu hỏi hữu ích khỏi sự thôi thúc kiểm tra tin nhắn mới."],
      ["Sau hai tuần, anh không bỗng dưng làm việc hiệu quả hơn ở mọi mặt của cuộc sống.", "Tuy nhiên, anh đã viết xong chương đầu của một câu chuyện mà anh trì hoãn suốt nhiều tháng.", "Amir quyết định giữ thí nghiệm này vì giờ yên tĩnh giúp anh bắt đầu dễ hơn, chứ không phải vì nó giải quyết mọi sự xao nhãng."],
    ],
    es: [
      ["Después de notar que miraba el teléfono en casi todas sus tareas, Amir probó un pequeño experimento.", "Durante una hora cada noche, dejaba el teléfono en otra habitación y trabajaba en un proyecto personal.", "No borró ninguna aplicación ni prometió dejar las redes sociales por completo."],
      ["Las primeras noches, Amir buscaba el teléfono a menudo sin pensar.", "Tenía una libreta cerca y apuntaba todo lo que quería consultar más tarde.", "Esto le ayudó a separar las preguntas útiles del impulso de mirar si había mensajes nuevos."],
      ["Dos semanas después, no se había vuelto de repente más productivo en todos los aspectos de su vida.", "Sin embargo, había terminado el primer capítulo de una historia que llevaba meses posponiendo.", "Amir decidió mantener el experimento porque la hora tranquila le facilitaba empezar, no porque eliminara todas las distracciones."],
    ],
  },
  "lost-art-of-doing-nothing": {
    vi: [
      ["Với tôi, có sự khác biệt giữa suy ngẫm lành mạnh và bị mắc kẹt trong chính suy nghĩ của mình.", "Khi thật sự suy ngẫm, tôi cố nhìn bản thân gần như một người đứng ngoài quan sát.", "Tôi xem xét điều đã xảy ra, hiểu vấn đề bắt nguồn từ đâu và cân nhắc điều mình thật sự có thể làm.", "Nhưng khi cùng những suy nghĩ đó cứ lặp lại mà không dẫn tới đâu, suy ngẫm đã biến thành nghĩ quá nhiều."],
      ["Có lẽ đây là một lý do khiến sự buồn chán quan trọng.", "Nếu không bao giờ cho phép mình trải qua những khoảnh khắc yên tĩnh, ta sẽ không bao giờ có cơ hội nhận ra mình đang thật sự suy ngẫm hay chỉ đang trốn chạy khỏi suy nghĩ của mình."],
      ["III.", "Khi nghỉ ngơi trở thành một nhiệm vụ khác.", "Điều này dẫn tới một nghịch lý kỳ lạ trong xã hội hiện đại.", "Công nghệ cho ta nhiều cách giải trí hơn bao giờ hết, nhưng có lẽ cũng khiến ta khó trải qua những khoảnh khắc đơn giản không làm gì cả."],
      ["Ở các thế hệ trước, con người thường có nhiều khoảnh khắc không bị kích thích bởi thiết bị số hơn.", "Họ có thể ra ngoài, ngắm bầu trời, bơi ở biển, trò chuyện với người khác, hoặc đơn giản là để thời gian trôi qua.", "Ngày nay, chỉ vài phút chờ đợi cũng có thể thấy khó chịu, vì lúc nào cũng có thứ gì đó trên màn hình."],
      ["Ngay cả việc nghỉ ngơi của chúng ta cũng có thể thành một nhiệm vụ khác.", "Ta thiền vì nó tốt cho ta.", "Ta viết nhật ký vì nó giúp ta hiểu bản thân.", "Ta tập thể dục vì nó giúp cơ thể khỏe hơn.", "Ta nghe podcast vì muốn học điều gì đó."],
      ["Những hoạt động này có thể có ý nghĩa, nhưng có lẽ ta cũng nên cho phép mình nghỉ ngơi mà không mong nhận lại điều gì.", "Một người có thể ngồi yên mà không học được gì.", "Một người có thể ngắm bầu trời mà không trở nên năng suất hơn.", "Một người có thể ngủ mà không giải quyết được vấn đề nào."],
      ["Và điều đó không có nghĩa là thời gian đã bị lãng phí.", "Có lẽ vấn đề không phải là ta đã quên cách buồn chán.", "Có lẽ ta đã quên cách nghỉ ngơi."],
      ["V.", "Những thuật toán ta tự tạo cho mình.", "Điều này cũng thay đổi cách ta nghĩ về công nghệ.", "Tôi không tin con người ngày nay đã mất khả năng lựa chọn.", "Có lẽ ta chỉ đơn giản là không còn thoải mái khi tự đưa ra lựa chọn cho mình."],
      ["Thuật toán khiến việc quyết định dễ dàng hơn.", "Chúng cho ta biết nên xem video nào tiếp theo, ta có thể thích nội dung gì, và điều gì có thể giữ sự chú ý của ta thêm vài phút.", "Khi mệt, điều này thấy tiện lợi vì ta không phải quyết định gì cả."],
      ["Tuy nhiên, theo thời gian, ta có thể bắt đầu tạo ra những thuật toán của riêng mình.", "Thời gian rảnh trở thành thời gian cầm điện thoại.", "Buồn chán trở thành lướt mạng.", "Mệt mỏi trở thành giải trí thụ động.", "Ta lặp lại cùng những khuôn mẫu cho đến khi chúng thành tự động."],
      ["Khi tưởng tượng có trọn một ngày không có công nghệ, tôi biết lúc đầu có lẽ mình sẽ thấy chán.", "Tôi có thể nằm trên giường và tự hỏi mình phải làm gì.", "Tôi thậm chí có thể muốn lấy lại điện thoại.", "Nhưng rồi cuối cùng, có lẽ tôi sẽ bắt đầu tìm những thứ khác.", "Tôi có thể đọc sách, viết nhật ký, đi dạo một vòng, ra quán cà phê, gặp bạn bè, hoặc đơn giản là ngắm bầu trời."],
      ["Điều thú vị là nhiều việc trong số đó là những thứ tôi vẫn nghĩ đến khi tưởng tượng mình có thời gian rảnh.", "Vậy mà khi thật sự rảnh, tôi lại thường dành thời gian cho việc khác.", "Có lẽ vấn đề không phải là thiếu thời gian.", "Có lẽ chúng ta đã quá quen với sự kích thích tức thì đến mức không còn cho mình đủ khoảng trống để khám phá điều mình thật sự muốn."],
      ["VI.", "Khoảng giữa kích thích và chủ đích.", "Có lẽ đây là nơi toàn bộ câu chuyện kết nối với nhau.", "Vấn đề có thể không nằm ở bản thân sự buồn chán.", "Nó có thể là việc ta không thể ở lại trong khoảng giữa kích thích và chủ đích."],
      ["Khi luôn có thứ gì đó chiếm lấy sự chú ý, ta có ít khoảng trống hơn để suy ngẫm.", "Ta đi từ thông tin này sang thông tin khác mà không cho mình đủ thời gian để đặt những câu hỏi sâu hơn: Vì sao mình lúc nào cũng bận?", "Mình thật sự đang cố đạt được điều gì?", "Mình thật sự muốn gì?", "Và có lẽ quan trọng nhất: Mình có thật sự cần phải làm gì đó ngay lúc này không?"],
      ["Đôi khi, câu trả lời là không.", "Đôi khi ta có thể chỉ cần ngồi xuống, ngắm bầu trời và để suy nghĩ trôi tự do.", "Ta không cần phải giải quyết mọi thứ.", "Ta không cần phải năng suất hơn.", "Ta không cần phải theo kịp tất cả mọi người.", "Ta có thể chỉ đơn giản là tồn tại một lúc."],
      ["Có lẽ buồn chán không phải là sự thiếu vắng một điều gì đó.", "Có lẽ nó là khoảng trống nơi điều mới có thể bắt đầu.", "Và có lẽ đó là điều sự buồn chán vẫn luôn cố dạy chúng ta: không phải cách không làm gì, mà là cách thấy thoải mái khi không có gì xảy ra."],
      ["Trong một thế giới liên tục bảo ta phải tiêu thụ, cải thiện, đạt được và tiếp tục tiến lên, khả năng dừng lại một chút có lẽ không phải là lãng phí thời gian.", "Có lẽ đó là một dạng tự do."],
    ],
    es: [
      ["Para mí, hay una diferencia entre la reflexión sana y quedar atrapada en mis propios pensamientos.", "Cuando reflexiono de verdad, intento mirarme casi como un espectador.", "Examino lo que pasó, entiendo de dónde vino el problema y pienso en lo que de verdad puedo hacer.", "Pero cuando los mismos pensamientos se repiten sin llevar a ninguna parte, la reflexión se ha convertido en darle demasiadas vueltas a todo."],
      ["Quizá esta sea una razón por la que el aburrimiento importa.", "Si nunca nos permitimos vivir momentos de calma, nunca nos damos la oportunidad de notar si de verdad estamos reflexionando o simplemente huyendo de nuestros pensamientos."],
      ["III.", "Cuando descansar se convierte en otra tarea.", "Esto lleva a una extraña paradoja en la sociedad moderna.", "La tecnología nos ha dado más formas de entretenernos que nunca, pero quizá también ha hecho más difícil vivir momentos sencillos sin hacer nada."],
      ["En generaciones anteriores, la gente solía tener más momentos sin estimulación digital.", "Podían pasar tiempo fuera, mirar el cielo, nadar en el mar, hablar con otras personas o simplemente dejar pasar el tiempo.", "Hoy, incluso unos minutos de espera pueden resultar incómodos porque siempre hay algo disponible en una pantalla."],
      ["Incluso nuestro descanso puede convertirse en otra tarea.", "Meditamos porque es bueno para nosotros.", "Escribimos un diario porque nos ayuda a entendernos.", "Hacemos ejercicio porque mejora nuestro cuerpo.", "Escuchamos pódcasts porque queremos aprender algo."],
      ["Estas actividades pueden tener sentido, pero quizá también deberíamos permitirnos descansar sin esperar nada a cambio.", "Una persona puede sentarse en silencio sin aprender nada.", "Una persona puede mirar el cielo sin volverse más productiva.", "Una persona puede dormir sin resolver un solo problema."],
      ["Y eso no significa que el tiempo se haya perdido.", "Quizá el problema no sea que hemos olvidado cómo aburrirnos.", "Quizá hemos olvidado cómo descansar."],
      ["V.", "Los algoritmos que creamos para nosotros mismos.", "Esto también cambia nuestra forma de pensar sobre la tecnología.", "No creo que la gente de hoy haya perdido la capacidad de elegir.", "Quizá simplemente nos sentimos menos cómodos tomando decisiones por nosotros mismos."],
      ["Los algoritmos facilitan las decisiones.", "Nos dicen qué vídeo ver después, qué contenido nos podría gustar y qué podría mantener nuestra atención unos minutos más.", "Cuando estamos cansados, esto resulta cómodo porque no tenemos que decidir nada."],
      ["Con el tiempo, sin embargo, podemos empezar a crear nuestros propios algoritmos internos.", "El tiempo libre se convierte en tiempo con el móvil.", "El aburrimiento se convierte en deslizar la pantalla.", "El cansancio se convierte en entretenimiento pasivo.", "Repetimos los mismos patrones hasta que se vuelven automáticos."],
      ["Cuando imagino un día entero sin tecnología, sé que al principio probablemente me aburriría.", "Podría quedarme en la cama preguntándome qué se supone que debo hacer.", "Incluso podría querer recuperar el móvil.", "Pero al final, probablemente empezaría a buscar otras cosas.", "Podría leer, escribir en mi diario, dar una vuelta, ir a una cafetería, ver a mis amigos o simplemente mirar el cielo."],
      ["Curiosamente, muchas de estas son cosas en las que ya pienso cuando imagino tener tiempo libre.", "Sin embargo, cuando de verdad tengo tiempo libre, a menudo lo dedico a otra cosa.", "Quizá el problema no sea la falta de tiempo.", "Quizá nos hemos acostumbrado tanto a la estimulación inmediata que ya no nos damos suficiente espacio vacío para descubrir lo que de verdad queremos."],
      ["VI.", "El espacio entre el estímulo y la intención.", "Quizá aquí es donde toda la reflexión se une.", "El problema quizá no sea el aburrimiento en sí.", "Quizá sea nuestra incapacidad de quedarnos en el espacio entre el estímulo y la intención."],
      ["Cuando algo ocupa siempre nuestra atención, tenemos menos espacio para reflexionar.", "Pasamos de una información a otra sin darnos tiempo suficiente para hacernos preguntas más profundas: ¿Por qué estoy siempre ocupado?", "¿Qué intento conseguir de verdad?", "¿Qué quiero realmente?", "Y quizá lo más importante: ¿De verdad necesito estar haciendo algo ahora mismo?"],
      ["A veces, la respuesta es no.", "A veces podemos simplemente sentarnos, mirar el cielo y dejar que los pensamientos fluyan libremente.", "No tenemos que resolverlo todo.", "No tenemos que ser más productivos.", "No tenemos que seguir el ritmo de todos los demás.", "Podemos simplemente existir durante un rato."],
      ["Quizá el aburrimiento no sea la ausencia de algo.", "Quizá sea el espacio donde algo nuevo puede empezar.", "Y quizá eso es lo que el aburrimiento ha intentado enseñarnos todo este tiempo: no cómo no hacer nada, sino cómo estar cómodos cuando no pasa nada."],
      ["En un mundo que nos dice constantemente que consumamos, mejoremos, logremos cosas y sigamos avanzando, la capacidad de parar un momento quizá no sea una pérdida de tiempo.", "Quizá sea una forma de libertad."],
    ],
  },
  "toeic-office-move": {
    vi: [
      ["Như đã thông báo tháng trước, tuần sau Phòng Marketing sẽ chuyển từ tầng hai lên tầng bốn của tòa nhà Hanley.", "Đơn vị chuyển đồ sẽ đến vào thứ Năm, ngày 21 tháng 3, lúc 8 giờ sáng."],
      ["Vui lòng xếp đồ trên bàn vào các thùng được cấp trước tối thứ Tư và dán tên mình lên từng thùng.", "Máy tính và điện thoại sẽ do nhóm IT chuyển, nên đừng đóng gói chúng.", "Đồ cá nhân dễ vỡ nên được mang về nhà."],
      ["Nhân viên sẽ làm việc tại nhà vào thứ Năm.", "Thứ Sáu, vui lòng đến văn phòng mới, nơi số bàn của bạn sẽ được dán ở lối vào.", "Nếu có câu hỏi, hãy liên hệ tôi qua số máy lẻ 214."],
    ],
    es: [
      ["Como se anunció el mes pasado, el Departamento de Marketing se trasladará la próxima semana de la segunda a la cuarta planta del edificio Hanley.", "La empresa de mudanzas llegará el jueves 21 de marzo a las 8:00 de la mañana."],
      ["Por favor, guarden lo que tengan en el escritorio en las cajas proporcionadas antes del miércoles por la tarde y etiqueten cada caja con su nombre.", "El equipo de informática trasladará los ordenadores y teléfonos, así que no los empaqueten.", "Los objetos personales frágiles deben llevarse a casa."],
      ["El jueves, el personal trabajará desde casa.", "El viernes, preséntense en la nueva oficina, donde su número de mesa estará publicado en la entrada.", "Si tienen alguna pregunta, contacten conmigo en la extensión 214."],
    ],
  },
  "toeic-library-notice": {
    vi: [
      ["Phòng đọc chính sẽ đóng cửa từ ngày 3 đến ngày 28 tháng 6 để lắp đặt hệ thống đèn và nội thất mới.", "Trong thời gian này, khu thiếu nhi và khu máy tính ở tầng trệt vẫn mở cửa theo giờ bình thường."],
      ["Sách vẫn có thể được trả qua hộp trả sách ở cửa trước.", "Tài liệu đến hạn trả trong thời gian đóng cửa sẽ được tự động gia hạn ba tuần và không bị tính phí trả muộn.", "Chúng tôi xin lỗi vì sự bất tiện này."],
    ],
    es: [
      ["La sala de lectura principal estará cerrada del 3 al 28 de junio mientras se instalan una iluminación y unos muebles nuevos.", "Durante este tiempo, la sección infantil y la zona de ordenadores de la planta baja seguirán abiertas en horario normal."],
      ["Los libros pueden seguir devolviéndose en el buzón de la entrada principal.", "Los préstamos que venzan durante el cierre se renovarán automáticamente por tres semanas y no se cobrarán recargos por retraso.", "Disculpen las molestias."],
    ],
  },
  "toeic-bike-rental": {
    vi: [
      ["Chỉ cách Ga Trung tâm hai phút, Greenway cho thuê xe đạp thành phố, xe đạp điện và xe đạp trẻ em theo giờ hoặc theo ngày.", "Mọi lượt thuê đều kèm mũ bảo hiểm, khóa xe và bản đồ miễn phí các tuyến đường xe đạp của thành phố."],
      ["Chỉ trong tháng này, khách đặt trực tuyến được giảm 15% cho mọi lượt thuê cả ngày.", "Nhóm từ sáu người trở lên cũng có thể yêu cầu tour có hướng dẫn quanh phố cổ với một khoản phí bổ sung.", "Mở cửa hằng ngày từ 7 giờ sáng đến 8 giờ tối.", "Xe phải được trả ít nhất 30 phút trước giờ đóng cửa."],
    ],
    es: [
      ["A solo dos minutos de la Estación Central, Greenway ofrece bicicletas urbanas, eléctricas e infantiles por horas o por días.", "Todos los alquileres incluyen casco, candado y un mapa gratuito de los carriles bici de la ciudad."],
      ["Solo este mes, quienes reserven en línea obtienen un 15 % de descuento en cualquier alquiler de día completo.", "Los grupos de seis o más personas también pueden pedir una visita guiada por el casco antiguo con un cargo adicional.", "Abierto todos los días de 7:00 a 20:00.", "Las bicicletas deben devolverse al menos 30 minutos antes del cierre."],
    ],
  },
  "toeic-cafe-waste": {
    vi: [
      ["Khi Hana Ito mở quán Corner Bean Café ba năm trước, cô bất ngờ về lượng đồ quán thải ra mỗi tuần.", "Cốc giấy, bánh ngọt không bán hết và bã cà phê lấp đầy nhiều thùng rác lớn mỗi tối."],
      ["Mùa xuân năm ngoái, cô Ito áp dụng một chương trình đơn giản.", "Khách mang cốc riêng giờ được giảm 30 xu cho mọi đồ uống, và bánh còn lại cuối ngày được bán nửa giá sau 6 giờ tối.", "Bã cà phê được một khu vườn cộng đồng địa phương đến lấy hai lần mỗi tuần để cải tạo đất."],
      ["Những thay đổi này được đón nhận nhiệt tình.", "Theo cô Ito, giờ quán chỉ thải một thùng rác mỗi ngày, và lượng cốc dùng lại bán ra đã tăng gấp ba.", "“Khách quen của chúng tôi đã hưởng ứng ý tưởng này,” cô nói.", "Cô dự định chia sẻ cách làm của mình tại một hội thảo dành cho doanh nghiệp nhỏ vào tháng Chín."],
    ],
    es: [
      ["Cuando Hana Ito abrió Corner Bean Café hace tres años, le sorprendió cuánto tiraba el negocio cada semana.", "Vasos de papel, bollos sin vender y posos de café llenaban varios contenedores grandes cada noche."],
      ["La primavera pasada, la Sra. Ito puso en marcha un plan sencillo.", "Los clientes que traen su propio vaso pagan ahora 30 céntimos menos por cualquier bebida, y los bollos que quedan al final del día se venden a mitad de precio después de las 18:00.", "Un huerto comunitario local recoge los posos de café dos veces por semana y los usa para mejorar su tierra."],
      ["Los cambios han tenido éxito.", "Según la Sra. Ito, la cafetería ahora llena solo un contenedor al día y las ventas de vasos reutilizables se han triplicado.", "«Nuestros clientes habituales han acogido la idea», dijo.", "Ahora planea compartir su método en un taller para pequeñas empresas en septiembre."],
    ],
  },
  "ielts-education-inequality": {
    vi: [
      ["Chính phủ và các cơ sở giáo dục đóng vai trò then chốt trong việc giảm bất bình đẳng trong giáo dục.", "Bởi họ có quyền đưa ra chính sách và hỗ trợ tài chính cho học sinh có hoàn cảnh khó khăn.", "Chẳng hạn, Bộ Giáo dục và Đào tạo Việt Nam đã đề xuất bỏ điểm cộng xét tuyển đại học cho chứng chỉ IELTS.", "Chính sách này có thể góp phần tạo ra hệ thống tuyển sinh công bằng hơn, đặc biệt với học sinh xuất thân từ hoàn cảnh khó khăn.", "Khác với học sinh từ gia đình khá giả, thường được tiếp cận tiếng Anh từ sớm và có điều kiện học luyện thi IELTS, học sinh từ gia đình thu nhập thấp ít có cơ hội tương tự để phát triển kỹ năng ngôn ngữ."],
      ["Ngoài ra, chính phủ và nhà trường có thể hỗ trợ tài chính như học bổng và khoản vay sinh viên để giảm gánh nặng tài chính cho học sinh thu nhập thấp.", "Điều này giúp các em theo đuổi bậc học cao hơn và tăng cơ hội thành công trong học tập.", "Về lâu dài, được tiếp cận giáo dục tốt hơn có thể cải thiện triển vọng nghề nghiệp, giúp các em thoát khỏi vòng luẩn quẩn của nghèo đói và cuối cùng nâng cao chất lượng cuộc sống."],
    ],
    es: [
      ["Los gobiernos y las instituciones educativas desempeñan un papel clave en la reducción de la desigualdad educativa.", "Esto se debe a que tienen el poder de introducir políticas y dar apoyo económico a los estudiantes desfavorecidos.", "Por ejemplo, el Ministerio de Educación y Formación de Vietnam ha propuesto eliminar los puntos extra de acceso a la universidad por los certificados IELTS.", "Esta política podría contribuir a un sistema de admisión más justo, sobre todo para los estudiantes de entornos desfavorecidos.", "A diferencia de los estudiantes de familias acomodadas, que suelen acceder antes a la enseñanza del inglés y pueden pagar cursos de preparación del IELTS, los de familias con bajos ingresos tienen menos oportunidades de desarrollar sus habilidades lingüísticas."],
      ["Además, los gobiernos y los centros pueden ofrecer ayudas económicas, como becas y préstamos, para reducir la carga financiera de los estudiantes con bajos ingresos.", "Esto les permite seguir estudios superiores y mejora sus posibilidades de éxito académico.", "A largo plazo, un mayor acceso a la educación puede mejorar sus perspectivas profesionales y ayudarles a salir del ciclo de la pobreza, lo que en última instancia mejora su calidad de vida."],
    ],
  },
  "ielts-confidence-arrogance": {
    vi: [
      ["Ranh giới giữa tự tin và kiêu ngạo thường rất mong manh.", "Vì vậy, nếu là người của công chúng, bạn cần biết tiết chế và giữ sự khiêm tốn, không phải để làm vừa lòng người khác mà để bảo vệ danh tiếng của chính mình.", "Suy cho cùng, nổi tiếng luôn có cái giá của nó: dù muốn hay không, bạn sẽ liên tục bị cộng đồng mạng soi xét và đánh giá."],
    ],
    es: [
      ["La línea entre la seguridad en uno mismo y la arrogancia suele ser muy fina.", "Por eso, si eres una figura pública, es importante contenerte y mantener la humildad, no para agradar a los demás, sino para proteger tu propia reputación.", "Al fin y al cabo, la fama tiene un precio: te guste o no, la comunidad en línea te examinará y juzgará constantemente."],
    ],
  },
  "ielts-loneliness-paradox": {
    vi: [
      ["Trong một thế giới mà con người kết nối với nhau hơn bao giờ hết, cô đơn lại ngày càng trở thành trải nghiệm phổ biến.", "Một chiếc điện thoại thông minh có thể đưa bạn bè, gia đình và người lạ đến gần nhau chỉ trong vài giây, nhưng việc luôn có thể liên lạc với người khác không phải lúc nào cũng tạo ra cảm giác thuộc về.", "Một người có thể nhận hàng trăm tin nhắn mà vẫn cảm thấy không ai thật sự hiểu mình.", "Mạng xã hội đã thay đổi cách con người giao tiếp.", "Nó giúp việc duy trì các mối quan hệ, chia sẻ trải nghiệm và tìm cộng đồng có cùng sở thích trở nên dễ dàng hơn.", "Tuy nhiên, tương tác trực tuyến đôi khi có thể thay thế những hình thức kết nối sâu sắc hơn.", "Việc nhìn thấy cuộc sống đã được chỉnh sửa kỹ lưỡng của người khác cũng có thể tạo ra những kỳ vọng không thực tế và khiến ta cảm thấy như mọi người đều hạnh phúc hơn, thành công hơn hoặc có nhiều mối quan hệ xã hội hơn mình."],
      ["Cuộc sống hiện đại có thể khiến vấn đề này còn phức tạp hơn.", "Con người rời xa quê hương, dành nhiều giờ để làm việc hoặc học tập, và ngày càng giao tiếp qua màn hình.", "Ngay cả khi ở giữa nhiều người, họ có thể không có đủ thời gian hay năng lượng để xây dựng những mối quan hệ ý nghĩa.", "Vì vậy, vấn đề không chỉ là thiếu sự liên lạc, mà là thiếu sự kết nối chân thành."],
      ["Có lẽ giải pháp không phải là ngắt kết nối hoàn toàn với công nghệ, mà là sử dụng nó một cách có chủ đích hơn.", "Một cuộc trò chuyện ngắn, một bữa ăn chung, hay đơn giản là dành thời gian bên ai đó mà không nhìn vào màn hình đôi khi mang lại nhiều an ủi hơn hàng giờ tương tác trực tuyến.", "Suy cho cùng, được kết nối không giống với được thấu hiểu.", "Thử thách thật sự không phải là tìm thêm người để trò chuyện, mà là tìm những mối quan hệ khiến ta cảm thấy mình thật sự được nhìn thấy."],
    ],
    es: [
      ["En un mundo en el que las personas están más conectadas que nunca, la soledad se ha convertido en una experiencia cada vez más común.", "Un teléfono inteligente puede reunir a amigos, familiares y desconocidos en segundos, pero tener acceso constante a otras personas no siempre crea un sentido de pertenencia.", "Alguien puede recibir cientos de mensajes y aun así sentir que nadie le entiende de verdad.", "Las redes sociales han cambiado la forma de comunicarnos.", "Facilitan mantener relaciones, compartir experiencias y encontrar comunidades con intereses similares.", "Sin embargo, la interacción en línea a veces puede sustituir formas de conexión más profundas.", "Ver las vidas cuidadosamente editadas de los demás también puede crear expectativas poco realistas y hacer sentir que todos los demás son más felices, tienen más éxito o están más conectados socialmente."],
      ["La vida moderna puede complicar aún más este problema.", "La gente se muda lejos de su ciudad natal, pasa muchas horas trabajando o estudiando y se comunica cada vez más a través de pantallas.", "Incluso rodeadas de otras personas, puede que no tengan tiempo o energía suficientes para construir relaciones significativas.", "Por tanto, el problema no es simplemente la falta de contacto, sino la falta de una conexión auténtica."],
      ["Quizá la solución no sea desconectarse por completo de la tecnología, sino usarla con más intención.", "Una conversación breve, una comida compartida o simplemente pasar tiempo con alguien sin mirar una pantalla puede a veces reconfortar más que horas de interacción en línea.", "Al final, estar conectado no es lo mismo que ser comprendido.", "El verdadero reto no es encontrar más personas con quienes hablar, sino encontrar relaciones en las que nos sintamos realmente vistos."],
    ],
  },
};
