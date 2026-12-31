import { computed, defineComponent, nextTick, shallowRef, useId, watch } from "vue";
import { PopoverAnchor, PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { Check, ChevronDown, Search, X } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, updates, useField, useValue, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";
import { selectContentClass, selectTriggerClass } from "./select";

/* ---------- Списки с поиском ----------
   Combobox: один вариант, MultiSelect: несколько, TagsInput: свои метки. У всех v-model. */

export type ComboOption = { value: string; label: string; hint?: string; icon?: Content; disabled?: boolean };

const OptionList = defineComponent(
  (props: { options: ComboOption[]; selected: string[]; multiple?: boolean }, { emit }) => {
    const t = useUiText();
    const id = useId();
    const query = shallowRef("");
    const active = shallowRef(Math.max(0, props.options.findIndex((o) => o.value === props.selected[0])));
    const found = computed(() => {
      const q = query.value.trim().toLowerCase();
      return q ? props.options.filter((o) => `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)) : props.options;
    });
    const index = computed(() => Math.min(active.value, found.value.length - 1));
    watch(index, () => nextTick(() => document.getElementById(`${id}-${index.value}`)?.scrollIntoView({ block: "nearest" })), { immediate: true });
    const move = (dir: 1 | -1) => {
      const list = found.value;
      for (let step = 1; step <= list.length; step++) {
        const next = (index.value + dir * step + list.length * step) % list.length;
        if (!list[next].disabled) return (active.value = next);
      }
    };
    return () => (
      <>
        <div class="flex items-center gap-2 border-b border-border px-4">
          <Search class="size-4 shrink-0 text-muted-foreground" />
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls={id}
            aria-activedescendant={index.value >= 0 ? `${id}-${index.value}` : undefined}
            aria-label={t.value.search}
            value={query.value}
            placeholder={t.value.search}
            onInput={(e) => {
              query.value = (e.target as HTMLInputElement).value;
              active.value = 0;
            }}
            onKeydown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                move(e.key === "ArrowDown" ? 1 : -1);
              } else if (e.key === "Enter") {
                e.preventDefault();
                const o = found.value[index.value];
                if (o && !o.disabled) emit("pick", o.value);
              }
            }}
            class="h-12 min-w-0 flex-1 bg-transparent text-base font-medium outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div id={id} role="listbox" aria-multiselectable={props.multiple} class="max-h-64 overflow-y-auto p-2 scrollbar-thin">
          {found.value.map((o, i) => {
            const on = props.selected.includes(o.value);
            return (
              <div
                key={o.value}
                id={`${id}-${i}`}
                role="option"
                aria-selected={on}
                aria-disabled={o.disabled}
                onMousemove={() => i !== index.value && (active.value = i)}
                onClick={() => !o.disabled && emit("pick", o.value)}
                class={cn(
                  "flex min-h-9 cursor-pointer items-center gap-2 rounded-md px-2.5 py-1.5 select-none [&_svg]:size-4",
                  i === index.value && "bg-surface-2",
                  on && "font-semibold",
                  o.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                {draw(o.icon)}
                <span class="min-w-0 flex-1 truncate">{o.label}</span>
                {o.hint && <span class="shrink-0 text-xs font-normal text-muted-foreground">{o.hint}</span>}
                {on && <Check class="shrink-0" />}
              </div>
            );
          })}
          {!found.value.length && <p class="px-2.5 py-6 text-center text-[13px] text-muted-foreground">{t.value.nothingFound}</p>}
        </div>
      </>
    );
  },
  { emits: { pick: (_value: string) => true } },
);

const ListPopover = defineComponent(
  (props: { open: boolean }, { emit, slots }) => () => (
    // modal: иначе список не прокручивается внутри модального окна
    <PopoverRoot open={props.open} onUpdate:open={(v: boolean) => emit("update:open", v)} modal>
      {slots.trigger?.()}
      <PopoverPortal>
        <PopoverContent align="start" sideOffset={6} class={cn(selectContentClass, "max-h-none w-[var(--reka-popover-trigger-width)] min-w-56 outline-none")}>
          {slots.default?.()}
        </PopoverContent>
      </PopoverPortal>
    </PopoverRoot>
  ),
  { emits: { "update:open": (_open: boolean) => true }, slots: Object as Parts<"trigger"> },
);

export const Combobox = defineComponent(
  (props: { options: ComboOption[]; modelValue?: string; defaultValue?: string; placeholder?: string; disabled?: boolean; name?: string; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string>(props, emit, "");
    const open = shallowRef(false);
    return () => {
      const picked = props.options.find((o) => o.value === value.value);
      return (
        <>
          <ListPopover open={open.value} onUpdate:open={(v) => (open.value = v)}>
            {{
              trigger: () => (
                <PopoverTrigger {...{ type: "button", disabled: props.disabled }} {...attrs} class={cn(selectTriggerClass, props.class)}>
                  <span class={cn("flex min-w-0 items-center gap-2 [&_svg]:size-4", !picked && "text-muted-foreground")}>
                    {draw(picked?.icon)}
                    <span class="truncate">{picked?.label ?? props.placeholder ?? t.value.choose}</span>
                  </span>
                  <ChevronDown class="size-4 shrink-0 text-muted-foreground" />
                </PopoverTrigger>
              ),
              default: () => (
                <OptionList
                  options={props.options}
                  selected={[value.value]}
                  onPick={(v) => {
                    value.value = v;
                    open.value = false;
                  }}
                />
              ),
            }}
          </ListPopover>
          {props.name && <input type="hidden" name={props.name} value={value.value} />}
        </>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string>() },
);

const Chip = defineComponent(
  (props: { text: string; label: string; disabled?: boolean }, { emit }) => () => (
    <span class="inline-flex h-7 max-w-full items-center gap-1 rounded-[9px] bg-surface-2 pr-1 pl-2.5 text-[13px] font-medium">
      <span class="truncate">{props.text}</span>
      <button
        type="button"
        disabled={props.disabled}
        aria-label={props.label}
        onClick={(e) => {
          e.stopPropagation();
          emit("remove");
        }}
        class="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs text-muted-foreground hover:bg-border-strong hover:text-foreground"
      >
        <X class="size-3" />
      </button>
    </span>
  ),
  { emits: { remove: () => true } },
);

const boxClass = cn("flex min-h-[54px] w-full flex-wrap items-center gap-1.5 rounded-lg border-2 border-transparent bg-field px-2 py-1.5 text-base transition-colors focus-within:border-foreground focus-within:bg-card");

export const MultiSelect = defineComponent(
  (props: { options: ComboOption[]; modelValue?: string[]; defaultValue?: string[]; placeholder?: string; disabled?: boolean; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string[]>(props, emit, []);
    const open = shallowRef(false);
    const toggle = (v: string) => (value.value = value.value.includes(v) ? value.value.filter((x) => x !== v) : [...value.value, v]);
    const label = (v: string) => props.options.find((o) => o.value === v)?.label ?? v;
    return () => (
      <ListPopover open={open.value} onUpdate:open={(v) => (open.value = v)}>
        {{
          trigger: () => (
            <PopoverAnchor asChild>
              <div class={cn(boxClass, "relative pr-9", props.disabled && "opacity-60", props.class)}>
                {/* Кнопка лежит под метками: у меток свои кнопки «убрать» */}
                <PopoverTrigger {...{ type: "button", "aria-label": props.placeholder ?? t.value.choose, disabled: props.disabled }} {...attrs} class="absolute inset-0 cursor-pointer outline-none disabled:cursor-not-allowed" />
                {value.value.map((v) => (
                  <span key={v} class="relative max-w-full">
                    <Chip text={label(v)} label={`${t.value.remove}: ${label(v)}`} disabled={props.disabled} onRemove={() => toggle(v)} />
                  </span>
                ))}
                {!value.value.length && <span class="pointer-events-none px-2 text-muted-foreground">{props.placeholder ?? t.value.choose}</span>}
                <ChevronDown class="pointer-events-none absolute top-4 right-3.5 size-4 text-muted-foreground" />
              </div>
            </PopoverAnchor>
          ),
          default: () => <OptionList options={props.options} selected={value.value} onPick={toggle} multiple />,
        }}
      </ListPopover>
    );
  },
  { inheritAttrs: false, emits: updates<string[]>() },
);

export const TagsInput = defineComponent(
  (props: { modelValue?: string[]; defaultValue?: string[]; placeholder?: string; max?: number; disabled?: boolean; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string[]>(props, emit, []);
    const field = useField(attrs);
    const draft = shallowRef("");
    const add = (raw: string) => {
      const next = [...new Set([...value.value, ...raw.split(",").map((s) => s.trim()).filter(Boolean)])].slice(0, props.max);
      if (next.length !== value.value.length) value.value = next;
      draft.value = "";
    };
    return () => {
      const full = props.max !== undefined && value.value.length >= props.max;
      return (
        <div class={cn(boxClass, props.disabled && "opacity-60", props.class)}>
          {value.value.map((tag) => (
            <Chip key={tag} text={tag} label={`${t.value.remove}: ${tag}`} disabled={props.disabled} onRemove={() => (value.value = value.value.filter((x) => x !== tag))} />
          ))}
          <input
            {...field.bind()}
            {...attrs}
            value={draft.value}
            disabled={props.disabled || full}
            placeholder={full ? "" : (props.placeholder ?? t.value.addTag)}
            onInput={(e) => {
              const el = e.target as HTMLInputElement;
              draft.value = el.value;
              if (!el.value.includes(",")) return;
              add(el.value);
              el.value = "";
            }}
            onKeydown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add(draft.value);
              } else if (e.key === "Backspace" && !draft.value && value.value.length) value.value = value.value.slice(0, -1);
            }}
            onBlur={() => draft.value.trim() && add(draft.value)}
            class="h-7 min-w-24 flex-1 bg-transparent px-2 outline-none placeholder:text-muted-foreground"
          />
        </div>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string[]>() },
);
