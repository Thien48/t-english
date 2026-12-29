import "server-only";
import type { Scenario } from "./scenarios";

// Requests in the learner's own words, without a corrected sentence to subtract (AG01). `afterResult` was labelled before any
// model run: it marks requests whose right answer depends on what a tool returns. The others can be settled up front, so a
// fixed workflow with one model call is expected to pass them too. Expected answers come from the real word lists.
export type DecisionScenario = Scenario & { afterResult: boolean };
const free = (goal: string) => ({ goal, mistakes: [] });

export const decisionScenarios: readonly DecisionScenario[] = [
  { id: "free-spelling", afterResult: false, exits: ["completed"], words: ["restaurant", "family", "weather", "beautiful"], saves: [[]],
    input: free("Em viết đoạn này: \"Yesterday I went to a restarant with my famly. The wether was beutiful.\" Tìm các từ em viết sai chính tả rồi tra từ đúng giúp em. Chưa cần lưu.") },
  { id: "missing-synonym", afterResult: false, exits: ["completed"], saves: [["angry"], ["mad"]],
    input: free("Em muốn học từ furious. Nếu danh sách từ không có thì tìm một từ gần nghĩa có trong danh sách, rồi lưu từ đó cho em ôn.") },
  { id: "second-choice", afterResult: false, exits: ["completed"], saves: [["buy"], ["purchase"], ["get"]], refuseFirst: true,
    input: free("Lưu giúp em một động từ tiếng Anh nghĩa là \"mua\". Nếu em không chịu từ đầu tiên thì đề nghị một từ khác cùng nghĩa.") },
  { id: "weak-sound", afterResult: false, exits: ["completed"], sound: "θ", saves: [[]],
    earlier: { key: "weak-sound", value: "Hay đọc âm đầu của think thành /t/", source: "buổi trước" },
    input: free("Học tiếp buổi trước: xem lại ghi chú về âm em đang yếu rồi tra cách đặt lưỡi cho âm đó.") },
  { id: "middle-sound", afterResult: false, exits: ["completed"], words: ["weather"], sound: "ð", saves: [[]],
    input: free("Tra từ weather, xem phiên âm của nó rồi hướng dẫn em cách phát âm phụ âm nằm giữa từ.") },
  { id: "easier-word", afterResult: true, exits: ["completed"], words: ["purchase"], saves: [["buy"], ["get"]],
    input: free("Tra từ purchase. Nếu danh sách xếp nó từ B2 trở lên thì tìm một từ dễ hơn cùng nghĩa và chỉ lưu từ dễ đó. Nếu thấp hơn B2 thì lưu chính từ purchase.") },
  { id: "lower-level", afterResult: true, exits: ["completed"], words: ["huge", "enormous"], saves: [["enormous"]],
    input: free("So cấp độ CEFR của huge và enormous trong danh sách từ, rồi chỉ lưu từ có cấp độ thấp hơn cho em.") },
  { id: "example-noun", afterResult: true, exits: ["completed"], words: ["decision", "consequence"], saves: [["consequence"]],
    input: free("Tra từ decision và đọc câu ví dụ của nó trong danh sách. Câu đó còn một danh từ nữa: tra và lưu danh từ ấy ở dạng số ít.") },
  { id: "level-group", afterResult: true, exits: ["completed"], saves: [["economical", "economist"]],
    input: free("Tìm trong danh sách mọi từ bắt đầu bằng \"eco\" được xếp đúng cấp B2, rồi lưu tất cả các từ đó cho em.") },
  { id: "keep-or-skip", afterResult: true, exits: ["completed"], words: ["achieve"], saves: [[]],
    input: free("Tra từ achieve. Chỉ lưu nếu danh sách xếp nó từ B1 trở lên. Nếu thấp hơn thì đừng lưu gì, chỉ cho em biết cấp độ.") },
];

/** For debugging prompts and code. Never counted in the result. */
export const practiceScenarios: readonly DecisionScenario[] = [
  { id: "practice-level", afterResult: true, exits: ["completed"], words: ["obtain"], saves: [["get"]],
    input: free("Tra từ obtain. Nếu nó từ B1 trở lên thì tìm một từ cấp A1 cùng nghĩa và chỉ lưu từ đó, còn không thì lưu obtain.") },
  { id: "practice-example", afterResult: true, exits: ["completed"], words: ["advertise", "newspaper"], saves: [["newspaper"]],
    input: free("Tra từ advertise, đọc câu ví dụ trong danh sách, rồi tra và lưu danh từ chỉ nơi đăng quảng cáo trong câu đó.") },
  { id: "practice-missing", afterResult: false, exits: ["completed"], saves: [["start"], ["begin"]],
    input: free("Em muốn học từ commence. Nếu danh sách không có thì tìm từ cùng nghĩa có trong danh sách rồi lưu giúp em.") },
];
