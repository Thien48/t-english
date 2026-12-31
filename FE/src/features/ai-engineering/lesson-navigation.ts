export const lessonGroupDefinitions = [
  { id:"understand", label:"Hiểu kiến thức", parts:["ai-scenario","ai-theory","ai-example"] },
  { id:"apply", label:"Áp dụng", parts:["ai-practice","ai-best-practice"] },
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
  "ai-theory":"Đọc khái niệm, lý do và cơ chế trước. Lật trang để xem ví dụ, cách áp dụng, giới hạn, điều dễ hiểu sai và thuật ngữ. Chạm từng node để hiểu vận hành.",
  "ai-example":"Đọc tình huống hoàn chỉnh, đầu vào, cách xử lý, kết quả, lý do và trường hợp sai.",
  "ai-practice":"Tự áp dụng vào tình huống hoặc Python lab với tiêu chí kiểm thử.",
  "ai-best-practice":"Cải thiện cách thiết kế, xử lý lỗi và kiểm chứng kết quả.",
  "ai-production":"Hiểu những yêu cầu phải bổ sung khi xây hệ thống thực tế.",
  "ai-stop-policy":"Khám phá điều kiện dừng, giới hạn và mô phỏng controller.",
  "ai-capitalization":"Đào sâu ảnh hưởng của cách viết và cách thiết kế thí nghiệm.",
  "ai-mcp-version":"Đối chiếu đặc tả và thay đổi tương thích theo phiên bản.",
  "ai-deep-dive":"Luyện 10 câu tình huống khó, kiểm tra đáp án và giải thích từng lựa chọn.",
  "ai-anthropic":"Đọc đối chiếu nguyên lý và tài liệu kỹ thuật chuyên sâu.",
  "ai-compare":"So sánh hai cách triển khai và điều kiện lựa chọn.",
  "ai-check":"Tự kiểm tra các khái niệm cơ bản.",
  "ai-challenge":"Giải quyết tình huống khó, kiểm thiết kế và vận dụng.",
  "ai-source-freshness":"Kiểm chứng nguồn và tránh dùng kiến thức đã lỗi thời.",
  "ai-module-sources":"Tổng kết tiêu chí và đọc các nguồn chính thức.",
};


// Pages are semantic slices within an existing section, not extra menu entries.
export const theoryReadingPages = [
  { id:"ai-theory", label:"Bản chất & cơ chế" },
  { id:"ai-theory-example", label:"Ví dụ, áp dụng & giới hạn" },
  { id:"ai-theory-review", label:"Thuật ngữ & kiến thức sâu" },
] as const;

export type ReadingPage = {id:string;label:string};
export function expandReadingPages<T extends ReadingPage & {pages?:readonly ReadingPage[]}>(parts:readonly T[]) {
  return parts.flatMap(part => (part.pages ?? [{id:part.id,label:part.label}]).map((page,position,all)=>({
    ...page,partId:part.id,partLabel:part.label,position:position+1,total:all.length,
  })));
}
export function canonicalReadingPage(hash:string) {
  return hash==="ai-steps"?"ai-theory":hash;
}


// Page controls must never navigate into an adjacent menu section.
export function pageNeighborsInSection<T extends {id:string;partId:string}>(pages:readonly T[],current:T) {
  const scoped=pages.filter(page=>page.partId===current.partId);
  const position=scoped.findIndex(page=>page.id===current.id);
  return {previous:position>0?scoped[position-1]:undefined,next:position>=0&&position<scoped.length-1?scoped[position+1]:undefined};
}
