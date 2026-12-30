export const lessonGroupDefinitions = [
  { id:"understand", label:"Hiểu kiến thức", parts:["ai-scenario","ai-theory","ai-example"] },
  { id:"apply", label:"Áp dụng", parts:["ai-steps","ai-practice","ai-best-practice"] },
  { id:"deep", label:"Đào sâu", parts:["ai-production","ai-stop-policy","ai-capitalization","ai-mcp-version","ai-deep-dive","ai-anthropic","ai-compare"] },
  { id:"evaluate", label:"Đánh giá và tổng kết", parts:["ai-check","ai-challenge","ai-source-freshness","ai-module-sources"] },
] as const;

// Keep every part, including any new section not yet assigned a group.
// Unknown sections appear in Đào sâu instead of silently disappearing.
export function groupLessonParts<T extends {id:string}>(parts:readonly T[]){
  const byId=new Map(parts.map(part=>[part.id,part]));
  const known=new Set<string>(lessonGroupDefinitions.flatMap(group=>[...group.parts]));
  return lessonGroupDefinitions.map(group=>({
    id:group.id,label:group.label,
    parts:[...group.parts.flatMap(id=>{const item=byId.get(id);return item?[item]:[]}),
      ...(group.id==="deep"?parts.filter(part=>!known.has(part.id)):[])],
  })).filter(group=>group.parts.length>0);
}

export const lessonPartPurposes:Record<string,string> = {
  "ai-scenario":"Hiểu vấn đề thực tế và lý do cần kiến thức này.",
  "ai-theory":"Nắm bản chất, đối chiếu cơ chế với sơ đồ, đọc ví dụ và những điều dễ hiểu sai.",
  "ai-example":"Đọc tình huống hoàn chỉnh, đầu vào, cách xử lý, kết quả, lý do và trường hợp sai.",
  "ai-steps":"Theo dõi luồng xử lý từng bước và sơ đồ vận hành.",
  "ai-practice":"Tự áp dụng vào tình huống hoặc Python lab với tiêu chí kiểm thử.",
  "ai-best-practice":"Cải thiện cách thiết kế, xử lý lỗi và kiểm chứng kết quả.",
  "ai-production":"Hiểu những yêu cầu phải bổ sung khi xây hệ thống thực tế.",
  "ai-stop-policy":"Khám phá điều kiện dừng, giới hạn và mô phỏng controller.",
  "ai-capitalization":"Đào sâu ảnh hưởng của cách viết và cách thiết kế thí nghiệm.",
  "ai-mcp-version":"Đối chiếu đặc tả và thay đổi tương thích theo phiên bản.",
  "ai-deep-dive":"Giải thích vì sao, đối chiếu trade-off và hiểu sâu bản chất.",
  "ai-anthropic":"Đọc đối chiếu nguyên lý và tài liệu kỹ thuật chuyên sâu.",
  "ai-compare":"So sánh hai cách triển khai và điều kiện lựa chọn.",
  "ai-check":"Tự kiểm tra các khái niệm cơ bản.",
  "ai-challenge":"Giải quyết tình huống khó, kiểm thiết kế và vận dụng.",
  "ai-source-freshness":"Kiểm chứng nguồn và tránh dùng kiến thức đã lỗi thời.",
  "ai-module-sources":"Tổng kết tiêu chí và đọc các nguồn chính thức.",
};
