"use client";
import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { Children, isValidElement, useCallback, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import styles from "./app-select.module.css";

type Props = Omit<ComponentPropsWithoutRef<"button">, "value" | "onChange" | "children"> & {
  value: string | number;
  onValueChange: (value: string) => void;
  children: ReactNode;
};
export function AppSelect({ value, onValueChange, children, disabled, name, className, ...props }: Props) {
  const [open, setOpen] = useState(false);
  const [container, setContainer] = useState<HTMLDialogElement | null>(null);
  const attachTrigger = useCallback((node: HTMLButtonElement | null) => { if (node) setContainer(node.closest("dialog")); }, []);
  const options = Children.toArray(children).flatMap(child => {
    if (!isValidElement<{ value: string | number; children: ReactNode; disabled?: boolean }>(child)) return [];
    return [{ value: String(child.props.value), label: child.props.children, disabled: child.props.disabled }];
  });
  return <Select.Root value={String(value)} onValueChange={onValueChange} open={open} onOpenChange={setOpen} disabled={disabled} name={name}>
    <Select.Trigger {...props} ref={attachTrigger} className={[styles.trigger, className].filter(Boolean).join(" ")}>
      <Select.Value /><Select.Icon><ChevronDown size={15} aria-hidden="true" /></Select.Icon>
    </Select.Trigger>
    <Select.Portal container={container ?? undefined}>
      <Select.Content data-app-select-content className={styles.content} position="popper" sideOffset={6} collisionPadding={10}>
        <Select.ScrollUpButton className={styles.scroll}>⌃</Select.ScrollUpButton>
        <Select.Viewport className={styles.viewport}>
          {options.map(option => <Select.Item data-select-value={option.value} key={option.value} value={option.value} disabled={option.disabled} className={styles.option}>
            <Select.ItemText>{option.label}</Select.ItemText><Select.ItemIndicator><Check size={15} aria-hidden="true" /></Select.ItemIndicator>
          </Select.Item>)}
        </Select.Viewport>
        <Select.ScrollDownButton className={styles.scroll}>⌄</Select.ScrollDownButton>
      </Select.Content>
    </Select.Portal>
  </Select.Root>;
}
