import type { Locale } from "./messages";
const en = {
  eyebrow: "READ ALOUD", title: "Find your reading rhythm", intro: "Read along with a moving script. Start slowly, pause when you need to, and practice at your own pace.",
  notice: "Your text stays in this page for the current visit. Reloading or leaving clears your custom text and reading position. Nothing is uploaded, recorded or added to learning progress.",
  edit: "Edit the script", settings: "Prepare your script", source: "Choose a script", custom: "Your own English text", editor: "English script", limit: "characters", font: "Text size", speed: "Scroll speed", speedUnit: "px/second",
  reader: "Reading window", play: "Start scrolling", pause: "Pause", restart: "Back to start", again: "Read again", progress: "Scroll progress",
  ready: "Ready. Press Start when you want the text to move.", playing: "Scrolling… Read at your own pace.", paused: "Paused. Continue whenever you are ready.", ended: "You reached the end of the script. You can read it again.",
  empty: "Choose a sample or enter some text to begin.", fits: "The whole script fits in the window. Read it without automatic scrolling, or use a larger text size.",
  hint: "Scroll by hand or use the arrow keys in the reading window to pause. Switching tabs pauses scrolling too. Changing the script or text size returns to the start.",
  manual: "Automatic scrolling is optional. You can read and scroll manually at any time.",
};
type Copy = { [K in keyof typeof en]: string };
export const teleprompterCopy: Record<Locale, Copy> = {
  en,
  vi: {
    eyebrow: "ĐỌC THÀNH TIẾNG", title: "Tìm nhịp đọc của bạn", intro: "Đọc theo văn bản chạy. Bắt đầu chậm, tạm dừng khi cần và luyện theo nhịp của riêng bạn.",
    notice: "Văn bản chỉ giữ trong trang ở lượt dùng này. Tải lại hoặc rời trang sẽ xóa văn bản tự nhập và vị trí đọc. Không tải lên, ghi âm hay cập nhật tiến độ học.",
    edit: "Chỉnh sửa văn bản", settings: "Chuẩn bị văn bản", source: "Chọn văn bản", custom: "Văn bản tiếng Anh của bạn", editor: "Văn bản tiếng Anh", limit: "ký tự", font: "Cỡ chữ", speed: "Tốc độ cuộn", speedUnit: "px/giây",
    reader: "Khung đọc", play: "Bắt đầu cuộn", pause: "Tạm dừng", restart: "Về đầu bài", again: "Đọc lại", progress: "Tiến độ cuộn",
    ready: "Sẵn sàng. Nhấn Bắt đầu khi bạn muốn văn bản di chuyển.", playing: "Đang cuộn… Hãy đọc theo nhịp của bạn.", paused: "Đã tạm dừng. Tiếp tục khi bạn sẵn sàng.", ended: "Bạn đã đến cuối văn bản. Bạn có thể đọc lại.",
    empty: "Chọn bài mẫu hoặc nhập văn bản để bắt đầu.", fits: "Toàn bộ văn bản đã vừa khung đọc. Bạn có thể đọc không cần tự cuộn hoặc tăng cỡ chữ.",
    hint: "Cuộn tay hoặc dùng phím mũi tên trong khung đọc để tạm dừng. Chuyển tab cũng sẽ dừng cuộn. Đổi văn bản hoặc cỡ chữ sẽ đưa về đầu bài.",
    manual: "Tự cuộn là tùy chọn. Bạn luôn có thể đọc và cuộn bằng tay.",
  },
  es: {
    eyebrow: "LECTURA EN VOZ ALTA", title: "Encuentra tu ritmo de lectura", intro: "Lee un texto que se desplaza. Empieza despacio, pausa cuando lo necesites y practica a tu ritmo.",
    notice: "El texto solo dura esta visita a la página. Recargar o salir borra el texto personalizado y la posición. No se sube, graba ni añade al progreso de aprendizaje.",
    edit: "Editar el texto", settings: "Prepara el texto", source: "Elige un texto", custom: "Tu propio texto en inglés", editor: "Texto en inglés", limit: "caracteres", font: "Tamaño del texto", speed: "Velocidad de desplazamiento", speedUnit: "px/segundo",
    reader: "Ventana de lectura", play: "Iniciar desplazamiento", pause: "Pausar", restart: "Volver al inicio", again: "Leer de nuevo", progress: "Progreso del desplazamiento",
    ready: "Listo. Pulsa Iniciar cuando quieras que se mueva el texto.", playing: "Desplazando… Lee a tu ritmo.", paused: "En pausa. Continúa cuando quieras.", ended: "Has llegado al final del texto. Puedes leerlo de nuevo.",
    empty: "Elige una muestra o escribe un texto para empezar.", fits: "Todo el texto cabe en la ventana. Puedes leerlo sin desplazamiento automático o aumentar el tamaño.",
    hint: "Desplázate manualmente o usa las flechas en la ventana para pausar. Cambiar de pestaña también pausa. Cambiar el texto o su tamaño vuelve al inicio.",
    manual: "El desplazamiento automático es opcional. Puedes leer y desplazarte manualmente cuando quieras.",
  },
  ja: {
    eyebrow: "音読", title: "自分の読書リズムを見つける", intro: "流れる文章に合わせて読みます。ゆっくり始め、必要に応じて止め、自分のペースで練習しましょう。",
    notice: "文章は現在の訪問中のみ保持されます。再読み込みや移動で入力した文章と読書位置が消去されます。アップロード、録音、学習進捗への追加はありません。",
    edit: "文章を編集", settings: "文章を準備", source: "文章を選択", custom: "自分の英文", editor: "英文", limit: "文字", font: "文字サイズ", speed: "スクロール速度", speedUnit: "px/秒",
    reader: "読書ウィンドウ", play: "スクロール開始", pause: "一時停止", restart: "最初に戻る", again: "もう一度読む", progress: "スクロール進捗",
    ready: "準備完了です。文章を動かすときに開始を押してください。", playing: "スクロール中…自分のペースで読んでください。", paused: "一時停止中です。準備ができたら続けてください。", ended: "文章の最後まで読みました。もう一度読むことができます。",
    empty: "サンプルを選ぶか、文章を入力して始めてください。", fits: "文章全体がウィンドウに収まります。自動スクロールなしで読むか、文字を大きくしてください。",
    hint: "手動でスクロールするか、読書ウィンドウの矢印キーで一時停止できます。タブを切り替えても停止します。文章や文字サイズを変更すると最初に戻ります。",
    manual: "自動スクロールは任意です。いつでも手動で読んだりスクロールしたりできます。",
  },
};
