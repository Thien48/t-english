import { render, screen, within, waitFor, fireEvent, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@/i18n/locale-provider";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ipaLessonGroups, ipaVideoBySymbol } from "@/features/ipa/lab-catalog";
import { ipaArticulation, tongueShapes } from "@/features/ipa/articulation";
import { containsSound } from "@/features/ipa/quiz";
import { quizLexicon } from "@/features/ipa/quiz-lexicon";

beforeEach(() => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
  Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
  localStorage.clear();
  vi.stubGlobal("fetch", vi.fn(async (url: string) => url.includes("csrf")
    ? new Response(JSON.stringify({ token: "token", headerName: "X-XSRF-TOKEN" }))
    : url.endsWith("ipa-completions") ? new Response(JSON.stringify({ completedSoundKeys: [] })) : new Response(null, { status: 204 })));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("authenticated IPA course", () => {
  it("offers a compact Guide for all 44 sounds and opens illustrated guidance without microphone access", async () => {
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value() { this.open = true; } });
    Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value() { this.open = false; } });
    const getUserMedia = vi.fn();
    vi.stubGlobal("navigator", { ...navigator, mediaDevices: { getUserMedia } });
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    expect(screen.queryByText(ipaLessonGroups[0].lessons[0].guide)).not.toBeInTheDocument();
    for (const group of ipaLessonGroups) {
      await user.click(screen.getByRole("tab", { name: new RegExp(group.title) }));
      for (const lesson of group.lessons) {
        expect(screen.getByRole("button", { name: `Hướng dẫn âm ${lesson.symbol}` })).toHaveTextContent("Hướng dẫn");
        const profile = ipaArticulation[lesson.symbol];
        expect(tongueShapes[profile.start.tongue]).toBeDefined();
        if (group.slug === "diphthongs") expect(profile.end).toBeDefined();
      }
    }
    const trigger = screen.getByRole("button", { name: "Hướng dẫn âm /ŋ/" });
    await user.click(trigger);
    const guide = screen.getByRole("dialog", { name: "Hướng dẫn âm /ŋ/" });
    expect(within(guide).getByText(ipaLessonGroups[7].lessons[2].guide)).toBeVisible();
    expect(within(guide).getAllByRole("img")).toHaveLength(2);
    expect(within(guide).getByText("Đường miệng bị chặn; hơi thoát qua mũi.")).toBeVisible();
    expect(screen.queryByRole("region", { name: "Luyện tập âm /ŋ/" })).not.toBeInTheDocument();
    expect(getUserMedia).not.toHaveBeenCalled();
    await user.click(within(guide).getByRole("button", { name: "Đóng guide" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    vi.unstubAllGlobals();
  }, 15_000); // Heavy UI flow (about 2 s alone); the default 5 s is too tight when the suite runs files in parallel.

  it("opens guided practice from the introductory vowel lesson", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("button", { name: "Hướng dẫn âm /iː/" }));
    expect(within(screen.getByRole("dialog")).getAllByRole("img")).toHaveLength(2);
    expect(screen.queryByText(/IPA là Bảng ký hiệu/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Đóng guide" }));
    expect(screen.queryByRole("button", { name: /Hướng dẫn học/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: "IPA là gì? Cách học" }));
    expect(screen.getByRole("heading", { name: "Cách học trong trang này" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Bắt đầu với âm /iː/" }));
    expect(screen.getByText(/IPA là Bảng ký hiệu/)).toBeVisible();
    expect(screen.queryByTitle(/BBC Learning English/)).toBeNull();
    await user.click(screen.getByRole("button", { name: "Tiếp theo" }));
    expect(screen.getByTitle(/BBC Learning English/)).toHaveAttribute("src", expect.stringContaining(ipaVideoBySymbol["/iː/"].id));
    await user.click(screen.getByRole("button", { name: "Tiếp theo" }));
    expect(screen.queryByTitle(/BBC Learning English/)).toBeNull();
    expect(screen.getByRole("heading", { name: "Đọc và phát âm theo" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Làm bài tập /iː/" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByText(/Tập trung vào âm/)).toHaveTextContent("/iː/");

  });

  it("shows distinct start/end mouth positions for diphthongs", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("tab", { name: /Diphthongs/ }));
    await user.click(screen.getByRole("button", { name: "Hướng dẫn âm /aʊ/" }));
    const guide = screen.getByRole("dialog", { name: "Hướng dẫn âm /aʊ/" });
    expect(within(guide).getByRole("img", { name: /Sơ đồ môi/ })).toHaveAccessibleName(/Hạ hàm/);
    await user.click(within(guide).getByRole("button", { name: "Lướt tới /ʊ/" }));
    expect(within(guide).getByRole("img", { name: /Sơ đồ môi/ })).toHaveAccessibleName(/Môi tròn/);
    expect(within(guide).getByRole("button", { name: "Lướt tới /ʊ/" })).toHaveAttribute("aria-pressed", "true");
    await user.click(within(guide).getByRole("button", { name: "Đóng guide" }));
  });

  it("contains the requested eight groups and all 44 sounds", () => {
    expect(ipaLessonGroups.map(group => [group.title, group.lessons.length])).toEqual([
      ["Monophthongs", 12], ["Diphthongs", 8], ["Fricatives", 9], ["Plosives", 6],
      ["Affricates", 2], ["Approximants", 3], ["Lateral", 1], ["Nasals", 3],
    ]);
    expect(ipaLessonGroups.flatMap(group => group.lessons)).toHaveLength(44);
  });

  it("maps every sound to one distinct BBC video and opens the selected sound in a privacy-enhanced dialog", async () => {
    const lessons = ipaLessonGroups.flatMap(group => group.lessons);
    expect(Object.keys(ipaVideoBySymbol)).toHaveLength(44);
    expect(new Set(Object.values(ipaVideoBySymbol).map(video => video.id)).size).toBe(44);
    expect(lessons.every(lesson => ipaVideoBySymbol[lesson.symbol]?.source === "BBC Learning English")).toBe(true);
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("tab", { name: /Fricatives/ }));
    // Vietnamese UI leads with the Vietnamese group name; the English term stays beside it.
    expect(screen.getByRole("heading", { name: "Phụ âm xát" })).toBeVisible();
    expect(screen.getAllByText("Fricatives").length).toBeGreaterThan(0);
    await user.click(screen.getByRole("button", { name: "Xem video cho âm /θ/" }));
    const dialog = screen.getByRole("dialog", { name: "Luyện âm /θ/" });
    const video = ipaVideoBySymbol["/θ/"];
    expect(within(dialog).getByTitle(`${video.title} — ${video.source}`)).toHaveAttribute("src", `https://www.youtube-nocookie.com/embed/${video.id}?rel=0&playsinline=1&autoplay=0&cc_load_policy=1&cc_lang_pref=vi&hl=vi`);
    expect(within(dialog).getByText("Video riêng cho âm /θ/ · BBC Learning English")).toBeVisible();
    fireEvent(dialog, new Event("cancel", { cancelable: true }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes only the video popup when the user clicks outside it", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    const trigger = screen.getByRole("button", { name: "Xem video cho âm /iː/" });
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Luyện âm /iː/" });
    vi.spyOn(dialog, "getBoundingClientRect").mockReturnValue({ left: 100, top: 100, right: 700, bottom: 600, width: 600, height: 500, x: 100, y: 100, toJSON: () => ({}) });
    fireEvent.click(within(dialog).getByText("Video riêng cho âm /iː/ · BBC Learning English"), { clientX: 150, clientY: 150 });
    expect(dialog).toBeInTheDocument();
    fireEvent.click(dialog, { clientX: 20, clientY: 20 });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("opens practice in a focused popup without a recorder inside the card or microphone permission", async () => {
    const getUserMedia = vi.fn();
    vi.stubGlobal("navigator", { ...navigator, mediaDevices: { getUserMedia } });
    const user = userEvent.setup();
    const view = render(<LocaleProvider><IpaLab /></LocaleProvider>);
    const trigger = screen.getAllByRole("button", { name: "Luyện tập" })[0];
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Luyện tập âm /iː/" });
    expect(within(dialog).getByRole("button", { name: "Đóng luyện tập" })).toHaveFocus();
    expect(view.container.querySelector(".ipa-lesson-card .ipa-recorder")).toBeNull();
    expect(getUserMedia).not.toHaveBeenCalled();
    await user.click(within(dialog).getByRole("button", { name: "Đóng luyện tập" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("saves explicit completion to the account", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    const card = screen.getByText("/iː/", { selector: "strong" }).closest("article");
    expect(card).not.toBeNull();
    await waitFor(() => expect(within(card!).getByRole("button", { name: "Đánh dấu hoàn thành" })).toBeEnabled());
    await user.click(within(card!).getByRole("button", { name: "Đánh dấu hoàn thành" }));
    await waitFor(() => expect(within(card!).getByRole("button", { name: "Bỏ đánh dấu hoàn thành" })).toBeEnabled());
    expect(screen.getByRole("tab", { name: /Monophthongs.*1\/12 đã xong/ })).toBeVisible();
  });

  it("offers 10 or 20 questions and reports weak skills before returning to the same group", async () => {
    const user = userEvent.setup();
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("tab", { name: /Fricatives/ }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra nhóm" }));
    expect(screen.getByRole("checkbox", { name: /Nghe và nhận diện/ })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: /Odd One Out/ })).toBeChecked();
    expect(screen.getByRole("radio", { name: "10" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "20" })).not.toBeChecked();
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));

    for (let index = 0; index < 10; index++) {
      const prompt = screen.getByRole("heading", { level: 1 }).textContent!;
      const symbol = prompt.match(/\/[^/]+\//)![0];
      const identification = prompt.startsWith("Bạn nghe");
      const options = screen.getAllByRole("radio").map(input => quizLexicon.find(word => `Chọn ${word.word}` === input.getAttribute("aria-label"))!);
      const correct = options.find(option => containsSound(option, symbol) === identification)!;
      const chosen = index < 4 ? options.find(option => option.word !== correct.word)! : correct;
      await user.click(screen.getByRole("radio", { name: `Chọn ${chosen.word}` }));
      if (index === 0 && identification) {
        await user.click(screen.getByRole("button", { name: "Nghe câu hỏi" }));
        expect(speak.mock.calls[0][0].text).toBe(correct.word);
      }
      await user.click(screen.getByRole("button", { name: "Kiểm tra đáp án" }));
      expect(screen.getByRole("radio", { name: `Chọn ${chosen.word} ${chosen.transcription}` })).toBeDisabled();
      if (index === 0) expect(screen.getByRole("status")).toHaveTextContent("Chưa chính xác");
      await user.click(screen.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu sau" }));
    }

    expect(screen.getByRole("heading", { name: "Bạn đang tiến bộ" })).toBeVisible();
    expect(screen.getByText(/Nên luyện thêm: Phụ âm xát/)).toBeVisible();
    expect(screen.getByText("6/10 đúng")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Quay lại Phát âm IPA" }));
    expect(screen.getByRole("tab", { name: /Fricatives/ })).toHaveAttribute("aria-selected", "true");
  }, 15_000); // Heavy UI flow (about 2.4 s alone); see the Guide test above.

  it("starts each lesson-card quiz with only that sound as the target", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    const card = screen.getByText("/iː/", { selector: "strong" }).closest("article");
    expect(card).not.toBeNull();
    await user.click(within(card!).getByRole("button", { name: "Kiểm tra âm /iː/" }));
    expect(screen.getByText("Tập trung vào âm /iː/ và phân biệt với /ɪ/.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("/iː/");
  });

  it("explains the /eɪ/ versus /iː/ contrast without changing the primary quiz sound", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("tab", { name: /Diphthongs/ }));
    await user.click(screen.getByRole("button", { name: "Kiểm tra âm /eɪ/" }));
    expect(screen.getByText("Tập trung vào âm /eɪ/ và phân biệt với /iː/.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("/eɪ/");
  });

  it("allows one or both question types and prevents an empty selection", async () => {
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    await user.click(screen.getByRole("button", { name: "Làm bài kiểm tra" }));
    const minimalPair = screen.getByRole("checkbox", { name: /Nghe và nhận diện/ });
    const oddOneOut = screen.getByRole("checkbox", { name: /Odd One Out/ });
    await user.click(minimalPair);
    expect(oddOneOut).toBeChecked();
    expect(screen.getByRole("button", { name: "Bắt đầu" })).toBeEnabled();
    await user.click(oddOneOut);
    expect(screen.getByRole("button", { name: "Bắt đầu" })).toBeDisabled();
    expect(screen.getByRole("alert")).toHaveTextContent("Chọn ít nhất một loại câu hỏi.");
    await user.click(minimalPair);
    await user.click(screen.getByRole("button", { name: "Bắt đầu" }));
    expect(screen.getByRole("heading", { name: /Bạn nghe thấy từ nào/ })).toBeVisible();
  });

  it("reads the three examples with browser speech synthesis", async () => {
    const speak = vi.fn();
    vi.stubGlobal("speechSynthesis", { cancel: vi.fn(), speak });
    vi.stubGlobal("SpeechSynthesisUtterance", class { lang = ""; rate = 1; constructor(public text: string) {} });
    const user = userEvent.setup();
    render(<LocaleProvider><IpaLab /></LocaleProvider>);
    const card = screen.getByText("/iː/", { selector: "strong" }).closest("article");
    await user.click(within(card!).getByRole("button", { name: "Nghe mẫu (/iː/)" }));
    expect(speak).toHaveBeenCalledOnce();
    expect(speak.mock.calls[0][0].text).toBe("see, green, tea");
    expect(speak.mock.calls[0][0].rate).toBe(0.68);
    expect(speak.mock.calls[0][0].volume).toBe(1);
  });
});
