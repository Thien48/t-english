import type userEvent from "@testing-library/user-event";
export async function selectOption(user: ReturnType<typeof userEvent.setup>, target: HTMLElement, value: string) {
  await user.click(target);
  const option = [...document.querySelectorAll<HTMLElement>('[role="option"][data-select-value]')].find(node => node.dataset.selectValue === value);
  if (!option) throw new Error("Missing select option " + value);
  await user.click(option);
}
