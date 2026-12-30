export const lessonGroupDefinitions = [
  { id:"understand", label:"Hiểu kiến thức", parts:["ai-scenario","ai-theory","ai-example"] },
  { id:"apply", label:"Áp dụng", parts:["ai-steps","ai-best-practice","ai-practice"] },
  { id:"deep", label:"Chuyên sâu", parts:["ai-production","ai-stop-policy","ai-capitalization","ai-mcp-version","ai-deep-dive","ai-anthropic","ai-compare"] },
  { id:"evaluate", label:"Đánh giá", parts:["ai-check","ai-challenge"] },
  { id:"reference", label:"Tham khảo", parts:["ai-source-freshness","ai-module-sources"] },
] as const;

// Keep every part, including any new section not yet assigned a group.
// Unknown sections appear in Chuyên sâu instead of silently disappearing.
export function groupLessonParts<T extends {id:string}>(parts:readonly T[]){
  const byId=new Map(parts.map(part=>[part.id,part]));
  const known=new Set<string>(lessonGroupDefinitions.flatMap(group=>[...group.parts]));
  return lessonGroupDefinitions.map(group=>({
    id:group.id,label:group.label,
    parts:[...group.parts.flatMap(id=>{const item=byId.get(id);return item?[item]:[]}),
      ...(group.id==="deep"?parts.filter(part=>!known.has(part.id)):[])],
  })).filter(group=>group.parts.length>0);
}
