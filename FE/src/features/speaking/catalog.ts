import type { LearningContentLocale } from "@/i18n/messages";
type Text = Record<LearningContentLocale, string>;
export type SpeakingTopic = { id: string; level: "A1" | "A2"; title: string; prompt: string; guidance: Text[]; sample: string };
// Original examples; learners can invent details instead of sharing personal information.
export const speakingTopics: SpeakingTopic[] = [
  { id: "introduce-yourself", level: "A1", title: "Introduce yourself", prompt: "Introduce yourself to someone in a new class.", guidance: [
    { en: "Say your name and where you are from. You may invent the details.", vi: "Nói tên và nơi bạn đến từ. Bạn có thể dùng thông tin tưởng tượng.", es: "Di tu nombre y de dónde eres. Puedes inventar los datos." },
    { en: "Mention something you enjoy doing.", vi: "Nhắc đến một việc bạn thích làm.", es: "Menciona algo que te guste hacer." },
    { en: "Ask the other person a simple question.", vi: "Đặt một câu hỏi đơn giản cho người đối diện.", es: "Haz una pregunta sencilla a la otra persona." },
  ], sample: "Hi, my name is Mina. I'm from a small town near the coast. I enjoy reading stories and taking photos of the sea. I'm learning English because I want to meet people from different places. What do you like to do in your free time?" },
  { id: "daily-routine", level: "A1", title: "Describe your daily routine", prompt: "Tell a friend about a typical weekday.", guidance: [
    { en: "Describe how your morning starts.", vi: "Kể buổi sáng của bạn bắt đầu như thế nào.", es: "Describe cómo empieza tu mañana." },
    { en: "Explain what you do during the day and in the evening.", vi: "Nói việc bạn làm ban ngày và buổi tối.", es: "Explica qué haces durante el día y por la tarde." },
    { en: "Use time words such as first, then and after that.", vi: "Dùng từ nối thời gian như first, then và after that.", es: "Usa expresiones de tiempo como first, then y after that." },
  ], sample: "On weekdays, I get up at seven. First, I have breakfast and prepare my bag. Then I walk to the bus stop. During the day, I study and take a short break for lunch. After that, I go home and cook dinner. In the evening, I read for a while before going to bed." },
  { id: "weekend-plans", level: "A2", title: "Make weekend plans", prompt: "Invite a friend to do something at the weekend and explain your plan.", guidance: [
    { en: "Suggest an activity and say why you chose it.", vi: "Đề xuất một hoạt động và nói lý do bạn chọn.", es: "Propón una actividad y explica por qué la elegiste." },
    { en: "Give a meeting place and time.", vi: "Nêu địa điểm và thời gian gặp nhau.", es: "Indica un lugar y una hora para quedar." },
    { en: "Offer an alternative if the first plan is not possible.", vi: "Đề xuất phương án khác nếu kế hoạch đầu không thực hiện được.", es: "Ofrece una alternativa si el primer plan no es posible." },
  ], sample: "Hi Sam, would you like to visit the park on Saturday? The weather should be pleasant, and we could take some photos together. Let's meet outside the library at ten in the morning. I'll bring a small snack. If it rains, we can go to the café nearby instead. Does that sound good to you?" },
];
