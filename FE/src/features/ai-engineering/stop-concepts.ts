import type { Concept } from "./concept-note";
export const stopConcepts: Concept[] = [
  {
    term: "Max iterations",
    definition: "Trần số lượt model của một run; đây là hard limit do controller/harness duy trì.",
    mechanism: "Ví dụ max_turns = 10: tăng counter trước mỗi model invocation, kể cả lượt đề xuất nhiều tool hay chỉ đề xuất kết thúc. Nếu lượt 10 đạt final gate thì vẫn completed; nếu cần lượt 11, dừng incomplete. Tool count, thời gian, token và chi phí cần giới hạn riêng.",
    example: "Đang tìm nguyên nhân HTTP 500, sau lượt 10 vẫn thiếu config thực tế: lưu evidence, stop_reason=max_iterations và không gọi lượt 11.",
    source: {title:"OpenAI Agents SDK · Runner và max_turns",url:"https://openai.github.io/openai-agents-python/ref/run/"}
  },
  {
    term: "No progress",
    definition: "Dừng sớm khi các lượt liên tiếp không làm nhiệm vụ tiến gần tiêu chí hoàn thành, dù còn lượt.",
    mechanism: "Harness so sánh state có ý nghĩa: evidence mới xác minh, tiêu chí đã đạt, trạng thái nghiệp vụ, giả thuyết đã loại trừ. Fingerprint action + args + outcome chuẩn hóa giúp phát hiện lặp; đếm consecutive stalls và reset khi tiến triển thật. Ngưỡng 3 chỉ là ví dụ tùy task; polling có trạng thái thay đổi không phải kẹt.",
    example: "Lượt 1 đọc log có L01 (tiến triển); lượt 2–4 cùng log không cung cấp bằng chứng mới, stall=3. Trả incomplete/no_progress ở lượt 4, không chờ đủ 10.",
    source: {title:"Anthropic · Quan sát kết quả môi trường và điều kiện dừng",url:"https://www.anthropic.com/research/building-effective-agents"}
  }
];
