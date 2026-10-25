import { test, expect } from "./fixtures";
import type { Page } from "@playwright/test";
const origin="http://127.0.0.1:3100";
function firstCard(page:Page){return page.locator("#ipa-monophthongs-0");}

test("manual completion survives reload and syncs across devices while isolating accounts", async ({page,context,browser,completions}) => {
  await context.addCookies([{name:"e2e_admin",value:"2",url:origin}]);
  await page.goto("/home/ipa");
  await firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true}).click();
  await expect(firstCard(page).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true})).toBeEnabled();
  await page.reload();
  await expect(firstCard(page).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true})).toBeEnabled();
  await expect(page.getByRole("tab",{name:/Monophthongs.*1\/12/})).toBeVisible();
  const otherDevice=await browser.newContext();
  try {
    await completions.install(otherDevice);
    await otherDevice.addCookies([{name:"e2e_admin",value:"2",url:origin}]);
    const second=await otherDevice.newPage();await second.goto(origin+"/home/ipa");
    await expect(firstCard(second).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true})).toBeEnabled();
    await firstCard(second).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true}).click();
    await expect(firstCard(second).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeEnabled();
    await page.reload();
    await expect(firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeEnabled();
    await firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true}).click();
    await expect(firstCard(page).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true})).toBeEnabled();
    await otherDevice.addCookies([{name:"e2e_admin",value:"3",url:origin}]);
    await second.reload();
    await expect(firstCard(second).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeEnabled();
    expect(completions.byAccount["2"].has("i-long")).toBe(true);
    expect(completions.byAccount["3"].size).toBe(0);
  } finally {await otherDevice.close();}
  expect(completions.requests.filter(request=>request.method==="PUT").every(request=>request.csrf==="fixture-csrf"&&JSON.stringify(request.body).match(/^\{"completed":(true|false)\}$/))).toBe(true);
});

test("completion errors do not fake success or counts and can be retried",async({page,context,completions})=>{
  await context.addCookies([{name:"e2e_admin",value:"2",url:origin}]);
  completions.mode="unavailable";await page.goto("/home/ipa");
  await expect(page.locator(".ipa-completion-status").getByRole("alert")).toContainText("Không tải được trạng thái");
  await expect(firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeDisabled();
  completions.mode="success";await page.getByRole("button",{name:"Tải lại trạng thái"}).click();
  await expect(firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeEnabled();
  completions.saveError=true;await firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true}).click();
  await expect(page.locator(".ipa-completion-status").getByRole("alert")).toContainText("Chưa xác nhận được thay đổi");
  await expect(firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true})).toBeEnabled();
  await expect(page.getByRole("tab",{name:/Monophthongs.*0\/12/})).toBeVisible();
  completions.saveError=false;await firstCard(page).getByRole("button",{name:"Đánh dấu hoàn thành",exact:true}).click();
  await expect(firstCard(page).getByRole("button",{name:"Bỏ đánh dấu hoàn thành",exact:true})).toBeEnabled();
  completions.mode="unauthenticated";await page.reload();
  await expect(page.locator(".ipa-completion-status").getByRole("alert")).toContainText("Phiên đăng nhập đã hết hạn");
  await expect(page.getByRole("link",{name:"Đăng nhập lại"})).toBeVisible();
});
