import { defineComponent, shallowRef, Fragment, type VNode } from "vue";
import { SelectContent, SelectIcon, SelectItem as Item, SelectItemIndicator, SelectItemText, SelectPortal, SelectRoot, SelectTrigger, SelectValue, SelectViewport } from "reka-ui";
import { Check, ChevronDown } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, nodes, textOf, updates, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";

/* ---------- Select ----------
   Собственный выпадающий список вместо системного <select>. Варианты можно передать двумя способами:
   <Select v-model="v" :options="[{ value: 'a', label: 'А' }]" />
   <Select v-model="v"><option value="a">А</option></Select>, внутри работают и <optgroup label="Страницы">, и <SelectItem>. */

const EMPTY = "__empty__";
const enc = (v: string) => (v === "" ? EMPTY : v);
const dec = (v: string) => (v === EMPTY ? "" : v);

export type SelectOption = { value: string; label: Content; disabled?: boolean; group?: string };

const inside = (n: VNode) => (n.children && !Array.isArray(n.children) && typeof n.children === "object" ? (n.children as any).default?.() : n.children);
function collect(list: unknown, group?: string): SelectOption[] {
  return nodes(list).flatMap((n) => {
    if (n.type === "optgroup") return collect(inside(n), n.props?.label);
    if (n.type !== "option" && n.type !== SelectItem) return [];
    const label = inside(n);
    const off = n.props?.disabled;
    return [{ value: n.props?.value != null ? String(n.props.value) : textOf(label), label, disabled: off === "" || !!off, group }];
  });
}

export const selectTriggerClass = cn(
  "flex h-[54px] w-full min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border-2 border-transparent bg-field px-3.5 text-left text-base outline-none transition-colors focus-visible:border-foreground data-[state=open]:border-foreground data-[state=open]:bg-card disabled:cursor-not-allowed disabled:opacity-60 data-[placeholder]:text-muted-foreground [&>span]:truncate",
);
export const selectContentClass = cn(
  "z-[70] max-h-[min(var(--reka-select-content-available-height),320px)] min-w-[var(--reka-select-trigger-width)] overflow-hidden rounded-[22px] bg-popover text-sm font-semibold text-foreground shadow-pop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95",
);

export const SelectItem = defineComponent(
  (props: { value: string; disabled?: boolean }, { slots }) => () => (
    <Item
      value={enc(props.value)}
      disabled={props.disabled}
      class="relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md py-1.5 pr-10 pl-3 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface data-[state=checked]:font-bold"
    >
      <SelectItemText>{slots.default?.()}</SelectItemText>
      <SelectItemIndicator class="absolute right-3 flex items-center">
        <Check class="size-4" />
      </SelectItemIndicator>
    </Item>
  ),
  { slots: Object as Parts },
);

export const Select = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; options?: SelectOption[]; placeholder?: string; disabled?: boolean; name?: string; class?: Cls; contentClass?: Cls }, { slots, attrs, emit }) => {
    const t = useUiText();
    const inner = shallowRef<string | undefined>(props.defaultValue);
    return () => {
      const options = props.options ?? collect(slots.default?.());
      // Без значения и подсказки выбран первый вариант, как у системного списка.
      const current = props.modelValue ?? inner.value ?? (props.placeholder ? undefined : options[0]?.value);
      const picked = options.find((o) => o.value === current);
      return (
        <SelectRoot
          modelValue={picked ? enc(picked.value) : ""}
          onUpdate:modelValue={(raw: unknown) => {
            const v = dec(String(raw));
            inner.value = v;
            emit("update:modelValue", v);
          }}
          disabled={props.disabled}
          name={props.name}
        >
          <SelectTrigger {...attrs} class={cn(selectTriggerClass, props.class)}>
            <SelectValue>{picked ? draw(picked.label) : (props.placeholder ?? t.value.choose)}</SelectValue>
            <SelectIcon asChild>
              <ChevronDown class="size-4 shrink-0 text-muted-foreground" />
            </SelectIcon>
          </SelectTrigger>
          <SelectPortal>
            <SelectContent position="popper" sideOffset={6} class={cn(selectContentClass, props.contentClass)}>
              <SelectViewport class="p-2">
                {options.map((o, i) => (
                  <Fragment key={o.value}>
                    {o.group && o.group !== options[i - 1]?.group && <div class="px-3 pt-3 pb-1 text-xs font-semibold text-muted-foreground">{o.group}</div>}
                    <SelectItem value={o.value} disabled={o.disabled}>
                      {draw(o.label)}
                    </SelectItem>
                  </Fragment>
                ))}
              </SelectViewport>
            </SelectContent>
          </SelectPortal>
        </SelectRoot>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string>(), slots: Object as Parts },
);

/** Второе имя того же списка: системный <select> библиотека не рисует. */
export const NativeSelect = Select;
