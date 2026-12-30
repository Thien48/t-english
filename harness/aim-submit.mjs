// Prepares AIM roadmap submissions, so an agent does not reread the page or rebuild links each time.
//   node harness/aim-submit.mjs todo             snippet: list items marked "Cần sửa" with the mentor's comment
//   node harness/aim-submit.mjs fill A04 [A08]   snippet: fill the forms from docs/aim-submissions/<CODE>.md
//   node harness/aim-submit.mjs status A04 [A08] snippet: show the state after submitting
// Run a snippet in the signed-in roadmap tab. It never submits and needs no credentials: a person, or an agent they told to
// submit, presses the button. Submission file: "link: <path>", "checks: 1,2", "---", then the note, where {{path}}
// becomes a GitHub link pinned to HEAD and {{commit:<sha>}} a link to the commit that did the work.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function parseSubmission(text, toUrl) {
  const match = /^link: *(\S+)\r?\nchecks: *([\d, ]*)\r?\n---\r?\n([\s\S]+)$/.exec(text);
  if (!match) throw new Error('Expected "link:", "checks:", "---" and a note');
  const note = match[3].trim().replace(/\{\{([^}]+)\}\}/g, (_, target) => toUrl(target.trim()));
  if (note.length > 4000) throw new Error(`Note has ${note.length} characters; the form allows 4000`);
  return { link: toUrl(match[1]), checks: match[2].split(",").map(Number).filter(Boolean), note };
}

const findItem = `const item = code => [...document.querySelectorAll('li[id^="item-"]')].find(li => li.textContent.trim().startsWith(code));`;
export const snippets = {
  todo: () => `(() => [...document.querySelectorAll('li[id^="item-"]')].map(li => li.textContent.trim() && li.innerText)
  .filter(text => text && /Cần sửa/.test(text)).map(text => text.split(/Link bài làm/)[0].replace(/\\n+/g, "\\n")).join("\\n=====\\n") || "Không có mục cần sửa")()`,
  fill: items => `(() => { ${findItem}
  const set = (el, value) => { Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, value); el.dispatchEvent(new Event("input", { bubbles: true })); };
  return ${JSON.stringify(items)}.map(({ code, link, checks, note }) => {
    const form = item(code)?.querySelector("form");
    if (!form) return code + ": không thấy form";
    set(form.elements.evidenceUrl, link); set(form.elements.note, note);
    const boxes = [...form.querySelectorAll('input[type="checkbox"]')];
    boxes.forEach((box, i) => { if (box.checked !== checks.includes(i + 1)) box.click(); });
    return { code, link: form.elements.evidenceUrl.value === link, note: form.elements.note.value === note, checks: boxes.map(box => box.checked) };
  }); })()`,
  status: codes => `(() => { ${findItem}
  return ${JSON.stringify(codes)}.map(code => item(code)?.innerText.replace(/\\n+/g, " | ").slice(0, 160) ?? code + ": không thấy"); })()`,
};

function links() {
  const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
  const pushed = ref => {
    const sha = git("rev-parse", "--short=10", ref + "^{commit}");
    if (!git("branch", "-r", "--contains", sha)) throw new Error(ref + " is not on GitHub yet: push the branch first");
    return sha;
  };
  const sha = pushed("HEAD");
  const repo = /github\.com[:/](.+?)(?:\.git)?$/.exec(git("remote", "get-url", "origin"))?.[1];
  if (!repo) throw new Error("origin is not a GitHub repository");
  return target => {
    if (target.startsWith("commit:")) return `https://github.com/${repo}/commit/${pushed(target.slice(7))}`;
    git("cat-file", "-e", `${sha}:${target}`); // Throws for a path the reader could not open.
    return `https://github.com/${repo}/blob/${sha}/${target}`;
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [command, ...codes] = process.argv.slice(2);
  try {
    if (!Object.hasOwn(snippets, command ?? "")) throw new Error("Use todo, fill CODE... or status CODE...");
    if (command !== "todo" && (!codes.length || codes.some(code => !/^[A-Z]+\d+$/.test(code)))) throw new Error("Name at least one code, such as A04");
    let input = codes;
    if (command === "fill") {
      const toUrl = links();
      input = codes.map(code => {
        const file = path.join(root, "docs/aim-submissions", code + ".md");
        if (!existsSync(file)) throw new Error("Missing " + path.relative(root, file));
        return { code, ...parseSubmission(readFileSync(file, "utf8"), toUrl) };
      });
    }
    console.log(snippets[command](input));
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}
