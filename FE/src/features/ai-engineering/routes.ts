export const aiEngineeringPath = "/ai-engineering";

export function guideHref(module?: string, topic = 1) {
  return module ? `${aiEngineeringPath}?module=${encodeURIComponent(module)}&topic=${topic}` : aiEngineeringPath;
}
