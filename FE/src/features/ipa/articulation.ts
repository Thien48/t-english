// Original schematic profiles, following IPA place/height/rounding categories.
// Reference: https://www.seeingspeech.ac.uk/ipa-charts/ . These are teaching
// diagrams, not MRI tracings or an exact model of every English accent.
export type TonguePose = "highFront" | "nearFront" | "midFront" | "lowFront" | "central" | "lowBack" | "midBack" | "highBack" | "nearBack" | "relaxed" | "dental" | "alveolar" | "alveolarGap" | "postalveolar" | "velar" | "curled" | "palatal";
export type LipPose = "spread" | "neutral" | "open" | "round" | "closed" | "bite";
export type MouthPosition = { tongue: TonguePose; lips: LipPose; label: string };
export type Articulation = { start: MouthPosition; end?: MouthPosition; voiced: boolean; airflow: "oral" | "nasal" | "lateral" | "release" | "friction" };

const position = (tongue: TonguePose, lips: LipPose, label: string): MouthPosition => ({ tongue, lips, label });
const positions = {
  i: position("highFront", "spread", "/iː/"), ih: position("nearFront", "neutral", "/ɪ/"),
  e: position("midFront", "neutral", "/e/"), ae: position("lowFront", "open", "/æ/"),
  uh: position("central", "neutral", "/ʌ/"), a: position("lowBack", "open", "/ɑː/"),
  o: position("lowBack", "round", "/ɒ/"), aw: position("midBack", "round", "/ɔː/"),
  uu: position("nearBack", "round", "/ʊ/"), u: position("highBack", "round", "/uː/"),
  er: position("central", "neutral", "/ɜː/"), schwa: position("relaxed", "neutral", "/ə/"),
  diphthongA: position("lowFront", "open", "/a/"),
};
const vowel = (start: MouthPosition, end?: MouthPosition): Articulation => ({ start, end, voiced: true, airflow: "oral" });
const consonant = (tongue: TonguePose, lips: LipPose, voiced: boolean, airflow: Articulation["airflow"]): Articulation => ({ start: position(tongue, lips, ""), voiced, airflow });

export const ipaArticulation: Record<string, Articulation> = {
  "/iː/": vowel(positions.i), "/ɪ/": vowel(positions.ih), "/e/ or /ɛ/": vowel(positions.e),
  "/æ/": vowel(positions.ae), "/ʌ/": vowel(positions.uh), "/ɑː/": vowel(positions.a),
  "/ɒ/": vowel(positions.o), "/ɔː/": vowel(positions.aw), "/ʊ/": vowel(positions.uu),
  "/uː/": vowel(positions.u), "/ɜː/": vowel(positions.er), "/ə/": vowel(positions.schwa),
  "/eɪ/": vowel(positions.e, positions.ih), "/aɪ/": vowel(positions.diphthongA, positions.ih),
  "/ɔɪ/": vowel(positions.aw, positions.ih), "/əʊ/": vowel(positions.schwa, positions.uu),
  "/aʊ/": vowel(positions.diphthongA, positions.uu), "/ɪə/": vowel(positions.ih, positions.schwa),
  "/eə/": vowel(positions.e, positions.schwa), "/ʊə/": vowel(positions.uu, positions.schwa),
  "/f/": consonant("relaxed", "bite", false, "friction"), "/v/": consonant("relaxed", "bite", true, "friction"),
  "/θ/": consonant("dental", "neutral", false, "friction"), "/ð/": consonant("dental", "neutral", true, "friction"),
  "/s/": consonant("alveolarGap", "neutral", false, "friction"), "/z/": consonant("alveolarGap", "neutral", true, "friction"),
  "/ʃ/": consonant("postalveolar", "round", false, "friction"), "/ʒ/": consonant("postalveolar", "round", true, "friction"),
  "/h/": consonant("relaxed", "neutral", false, "oral"),
  "/p/": consonant("relaxed", "closed", false, "release"), "/b/": consonant("relaxed", "closed", true, "release"),
  "/t/": consonant("alveolar", "neutral", false, "release"), "/d/": consonant("alveolar", "neutral", true, "release"),
  "/k/": consonant("velar", "neutral", false, "release"), "/g/": consonant("velar", "neutral", true, "release"),
  "/tʃ/": consonant("postalveolar", "round", false, "release"), "/dʒ/": consonant("postalveolar", "round", true, "release"),
  "/r/": consonant("curled", "neutral", true, "oral"), "/j/": consonant("palatal", "spread", true, "oral"),
  "/w/": consonant("highBack", "round", true, "oral"),
  "/l/": consonant("alveolar", "neutral", true, "lateral"),
  "/m/": consonant("relaxed", "closed", true, "nasal"), "/n/": consonant("alveolar", "neutral", true, "nasal"),
  "/ŋ/": consonant("velar", "neutral", true, "nasal"),
};

export const tongueShapes: Record<TonguePose, { path: string; description: string }> = {
  highFront: { path: "M90 190 Q115 150 165 104 Q208 76 234 114 Q250 156 258 179 L258 204 L90 204Z", description: "Nâng phần trước lưỡi cao, gần vòm cứng; đầu lưỡi gần răng dưới." },
  nearFront: { path: "M90 190 Q130 153 175 123 Q214 101 236 135 Q248 163 258 179 L258 204 L90 204Z", description: "Phần trước lưỡi nâng vừa, thấp hơn /iː/ và thả lỏng." },
  midFront: { path: "M90 190 Q140 157 182 142 Q221 128 244 157 L258 181 L258 204 L90 204Z", description: "Đưa phần trước lưỡi lên khoảng giữa khoang miệng." },
  lowFront: { path: "M90 190 Q155 180 200 166 Q234 157 258 182 L258 204 L90 204Z", description: "Hạ lưỡi, đưa phần trước lưỡi về trước và mở hàm." },
  central: { path: "M90 190 Q110 154 163 145 Q207 140 235 166 L258 182 L258 204 L90 204Z", description: "Giữ thân lưỡi ở giữa khoang miệng; môi thả lỏng." },
  lowBack: { path: "M90 190 Q106 161 145 161 Q192 171 258 183 L258 204 L90 204Z", description: "Hạ lưỡi thấp, phần thân lưỡi lùi về phía sau." },
  midBack: { path: "M90 190 Q94 139 135 120 Q174 121 195 150 Q220 177 258 182 L258 204 L90 204Z", description: "Nâng phần sau của lưỡi lên khoảng giữa; tròn môi." },
  highBack: { path: "M90 190 Q82 135 112 104 Q140 77 163 117 Q180 164 258 182 L258 204 L90 204Z", description: "Nâng phần sau lưỡi cao về vòm mềm; tròn môi." },
  nearBack: { path: "M90 190 Q90 148 125 126 Q161 104 182 143 Q211 174 258 182 L258 204 L90 204Z", description: "Nâng phần sau lưỡi nhưng thả lỏng hơn /uː/." },
  relaxed: { path: "M90 190 Q128 165 168 165 Q216 167 258 183 L258 204 L90 204Z", description: "Lưỡi thả lỏng; với âm dùng môi, lưỡi không tạo điểm chặn chính." },
  dental: { path: "M90 190 Q140 160 209 150 Q251 145 278 139 L278 149 Q257 159 258 184 L258 204 L90 204Z", description: "Đưa đầu lưỡi nhẹ tới giữa hai hàm răng, để hở khe cho hơi đi qua." },
  alveolar: { path: "M90 190 Q145 159 202 156 Q230 149 240 106 Q253 102 249 129 Q245 163 258 184 L258 204 L90 204Z", description: "Đầu lưỡi chạm gờ lợi ngay sau răng trên." },
  alveolarGap: { path: "M90 190 Q141 160 202 152 Q229 142 239 118 Q248 115 249 133 Q246 164 258 184 L258 204 L90 204Z", description: "Đưa đầu/lá lưỡi gần gờ lợi, chừa khe hẹp cho luồng hơi ma sát." },
  postalveolar: { path: "M90 190 Q128 157 178 139 Q204 123 218 104 Q229 103 234 128 Q240 162 258 184 L258 204 L90 204Z", description: "Nâng phần trước lưỡi tới vùng sau gờ lợi; /tʃ, dʒ/ chặn rồi nhả thành âm xát." },
  velar: { path: "M90 190 Q72 144 100 112 Q111 94 126 101 Q145 146 184 163 Q223 178 258 184 L258 204 L90 204Z", description: "Phần sau lưỡi chạm vòm mềm, tạo điểm chặn ở phía sau miệng." },
  curled: { path: "M90 190 Q137 157 194 153 Q224 148 224 126 Q218 117 228 119 Q244 128 239 149 Q244 172 258 184 L258 204 L90 204Z", description: "Đầu lưỡi nâng hoặc cong nhẹ, không chạm vòm; không rung đầu lưỡi. Có nhiều cách tạo /r/." },
  palatal: { path: "M90 190 Q124 139 168 97 Q188 85 203 115 Q220 158 258 184 L258 204 L90 204Z", description: "Nâng phần giữa lưỡi gần vòm cứng, rồi lướt sang nguyên âm tiếp theo." },
};
export const lipDescriptions: Record<LipPose, string> = {
  spread: "Môi hơi kéo ngang, không tròn.", neutral: "Môi tự nhiên, hé vừa và không gồng.", open: "Hạ hàm và mở miệng rộng.",
  round: "Môi tròn; mức độ mở thay đổi theo âm.", closed: "Khép hai môi để chặn đường hơi qua miệng.", bite: "Răng trên chạm nhẹ môi dưới; không cắn chặt.",
};
export const airflowDescriptions: Record<Articulation["airflow"], string> = {
  oral: "Hơi đi qua miệng, không tạo điểm chặn kín.", nasal: "Đường miệng bị chặn; hơi thoát qua mũi.",
  lateral: "Đầu lưỡi chạm lợi; hơi đi qua hai bên lưỡi.", release: "Chặn hơi rồi nhả ra; âm tắc xát nhả thành tiếng ma sát.",
  friction: "Cho hơi đi qua khe hẹp để tạo tiếng ma sát.",
};
