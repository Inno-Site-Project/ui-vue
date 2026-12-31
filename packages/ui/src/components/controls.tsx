import { computed, defineComponent, shallowRef } from "vue";
import { RadioGroupItem, SliderRange, SliderRoot, SliderThumb, SliderTrack, Toggle as T } from "reka-ui";
import { Eye, EyeOff, Minus, Plus, Search, UploadCloud, X } from "@lucide/vue";
import { cn } from "../lib/utils";
import { part, updates, useField, useValue, wrap, type Cls, type Content, type Parts } from "../lib/vue";
import { Input } from "./input";
import { useUiText } from "./locale";
import { Checkbox } from "./misc";

const typed = (e: Event) => (e.target as HTMLInputElement).value;

/* ---------- Флажок с подписью: v-model ---------- */
export const CheckboxField = defineComponent(
  (props: { label?: Content; description?: Content; disabled?: boolean; class?: Cls }, { slots, attrs }) => () => {
    const description = part(slots.description, props.description);
    return (
      <label class={cn("flex w-fit cursor-pointer items-start gap-2.5 text-sm", props.disabled && "cursor-not-allowed opacity-60", props.class)}>
        <Checkbox class="mt-px" disabled={props.disabled} {...attrs} />
        <span>
          {part(slots.label ?? slots.default, props.label)}
          {description && <span class="mt-0.5 block text-sm text-muted-foreground">{description}</span>}
        </span>
      </label>
    );
  },
  { inheritAttrs: false, slots: Object as Parts<"label" | "description"> },
);

/** Обычный вариант выбора внутри RadioGroup (для карточек есть RadioCard). */
export const RadioItem = defineComponent(
  (props: { value: string; description?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => {
    const description = part(slots.description, props.description);
    return (
      <label class={cn("flex w-fit cursor-pointer items-start gap-2.5 text-sm", props.disabled && "cursor-not-allowed opacity-60", props.class)}>
        <RadioGroupItem
          value={props.value}
          disabled={props.disabled}
          class="mt-px flex size-[22px] shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-edge outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring data-[state=checked]:border-[7px] data-[state=checked]:border-primary"
        />
        <span>
          {slots.default?.()}
          {description && <span class="mt-0.5 block text-sm text-muted-foreground">{description}</span>}
        </span>
      </label>
    );
  },
  { slots: Object as Parts<"description"> },
);

/* ---------- Кнопка-переключатель (нажата / не нажата): v-model ---------- */
export const Toggle = wrap(
  "Toggle",
  T,
  cn(
    "inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md px-2.5 text-sm font-semibold text-foreground-2 outline-none transition-colors hover:bg-surface-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground [&_svg]:size-5",
  ),
);

/* ---------- Ползунок: v-model хранит список, у двух чисел две ручки ---------- */
export const Slider = defineComponent(
  (props: { modelValue?: number[]; defaultValue?: number[]; ariaLabel?: string; class?: Cls }, { emit }) => () => {
    const count = (props.modelValue ?? props.defaultValue ?? [0]).length;
    return (
      <SliderRoot
        modelValue={props.modelValue}
        defaultValue={props.defaultValue}
        onUpdate:modelValue={(v?: number[]) => v && emit("update:modelValue", v)}
        class={cn("relative flex h-5 w-full touch-none items-center select-none data-[disabled]:opacity-50", props.class)}
      >
        <SliderTrack class="relative h-2 grow overflow-hidden rounded-full bg-surface-2">
          <SliderRange class="absolute h-full bg-foreground" />
        </SliderTrack>
        {Array.from({ length: count }, (_, i) => (
          <SliderThumb key={i} aria-label={props.ariaLabel} class="block size-[22px] cursor-grab rounded-full border-[7px] border-primary bg-card outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing" />
        ))}
      </SliderRoot>
    );
  },
  { emits: updates<number[]>() },
);

/* ---------- Число с кнопками − и + ---------- */
export const NumberInput = defineComponent(
  (props: { modelValue?: number | null; defaultValue?: number | null; min?: number; max?: number; step?: number; disabled?: boolean; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<number | null>(props, emit, null);
    const field = useField(attrs);
    // Черновик, пока поле в фокусе: «-», «1.» и пустая строка ещё не число.
    const draft = shallowRef<string | null>(null);
    const lim = computed(() => ({ min: props.min ?? -Infinity, max: props.max ?? Infinity, step: props.step ?? 1 }));
    const clamp = (n: number) => Math.min(lim.value.max, Math.max(lim.value.min, n));
    const places = (n: number) => (String(n).split(".")[1] ?? "").length;
    const bump = (dir: 1 | -1) => {
      const { min, step } = lim.value;
      draft.value = null;
      const base = value.value ?? (Number.isFinite(min) ? min - dir * step : 0);
      value.value = clamp(Number((base + dir * step).toFixed(Math.max(places(step), places(base)))));
    };
    const btn = cn("flex w-10 shrink-0 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground disabled:pointer-events-none disabled:opacity-40");
    return () => {
      const { min, max, step } = lim.value;
      const current = value.value;
      return (
        <div class={cn("flex h-[54px] w-40 items-stretch overflow-hidden rounded-lg border-2 border-transparent bg-field transition-colors focus-within:border-foreground focus-within:bg-card", props.disabled && "opacity-60", props.class)}>
          <button type="button" tabindex={-1} aria-label={t.value.decrease} disabled={props.disabled || (current !== null && current <= min)} onClick={() => bump(-1)} class={btn}>
            <Minus class="size-4" />
          </button>
          <input
            {...field.bind()}
            {...attrs}
            inputmode={places(step) ? "decimal" : "numeric"}
            role="spinbutton"
            aria-valuenow={current ?? undefined}
            aria-valuemin={Number.isFinite(min) ? min : undefined}
            aria-valuemax={Number.isFinite(max) ? max : undefined}
            disabled={props.disabled}
            value={draft.value ?? (current === null ? "" : String(current))}
            onInput={(e) => {
              const raw = typed(e).replace(",", ".").replace(/[^\d.-]/g, "");
              (e.target as HTMLInputElement).value = raw;
              draft.value = raw;
              if (raw === "") value.value = null;
              else if (Number.isFinite(Number(raw)) && Number(raw) >= min && Number(raw) <= max) value.value = Number(raw);
            }}
            onBlur={() => {
              if (draft.value && Number.isFinite(Number(draft.value)) && Number(draft.value) !== value.value) value.value = clamp(Number(draft.value));
              draft.value = null;
            }}
            onKeydown={(e) => {
              if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
              e.preventDefault();
              bump(e.key === "ArrowUp" ? 1 : -1);
            }}
            class="w-full min-w-0 flex-1 bg-transparent text-center text-base tabular-nums outline-none"
          />
          <button type="button" tabindex={-1} aria-label={t.value.increase} disabled={props.disabled || (current !== null && current >= max)} onClick={() => bump(1)} class={btn}>
            <Plus class="size-4" />
          </button>
        </div>
      );
    };
  },
  { inheritAttrs: false, emits: updates<number | null>() },
);

/* ---------- Пароль и поиск ---------- */
export const PasswordInput = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string>(props, emit, "");
    const shown = shallowRef(false);
    return () => {
      const Icon = shown.value ? EyeOff : Eye;
      return (
        <div class={cn("relative", props.class)}>
          <Input {...attrs} modelValue={value.value} onUpdate:modelValue={(v) => (value.value = String(v))} {...{ type: shown.value ? "text" : "password" }} class="pr-10" />
          <button
            type="button"
            onClick={() => (shown.value = !shown.value)}
            aria-label={shown.value ? t.value.hidePassword : t.value.showPassword}
            class="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground"
          >
            <Icon class="size-4" />
          </button>
        </div>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string>() },
);

export const SearchInput = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; placeholder?: string; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string>(props, emit, "");
    return () => (
      <div class={cn("relative", props.class)}>
        <Search class="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground" />
        <Input modelValue={value.value} onUpdate:modelValue={(v) => (value.value = String(v))} {...{ "aria-label": t.value.search, placeholder: props.placeholder ?? t.value.search, type: "text", role: "searchbox" }} {...attrs} class="px-11" />
        {value.value && (
          <button type="button" onClick={() => (value.value = "")} aria-label={t.value.clear} class="absolute inset-y-0 right-0 flex w-10 cursor-pointer items-center justify-center text-muted-foreground hover:text-foreground">
            <X class="size-4" />
          </button>
        )}
      </div>
    );
  },
  { inheritAttrs: false, emits: updates<string>() },
);

/* ---------- Телефон Узбекистана: +998 90 123 45 67 ---------- */
export function formatUzPhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  const local = (digits.startsWith("998") ? digits.slice(3) : digits).slice(0, 9);
  if (!local) return "";
  return ["+998", local.slice(0, 2), local.slice(2, 5), local.slice(5, 7), local.slice(7, 9)].filter(Boolean).join(" ");
}
export const isUzPhone = (s: string) => /^998\d{9}$/.test(s.replace(/\D/g, ""));

export const PhoneInput = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; class?: Cls }, { emit, attrs }) => {
    const value = useValue<string>(props, emit, "");
    const field = useField(attrs);
    return () => (
      <Input
        modelValue={formatUzPhone(value.value)}
        {...{ placeholder: "+998 __ ___ __ __", autocomplete: "tel" }}
        {...field.bind()}
        {...attrs}
        {...{
          type: "tel",
          inputmode: "tel",
          onInput: (e: Event) => {
            // Лишний знак не меняет значение, поэтому поле возвращаем к виду сами.
            const next = formatUzPhone(typed(e));
            (e.target as HTMLInputElement).value = next;
            value.value = next;
          },
        }}
        class={props.class}
      />
    );
  },
  { inheritAttrs: false, emits: updates<string>() },
);

/* ---------- Код из SMS или приложения ---------- */
export const OtpInput = defineComponent(
  (props: { length?: number; modelValue?: string; defaultValue?: string; disabled?: boolean; invalid?: boolean; class?: Cls }, { emit }) => {
    const t = useUiText();
    const value = useValue<string>(props, emit as any, "");
    const cells: (HTMLInputElement | null)[] = [];
    const size = () => props.length ?? 6;
    const focus = (i: number) => cells[Math.max(0, Math.min(size() - 1, i))]?.focus();
    const commit = (next: string) => {
      const before = value.value;
      value.value = next;
      if (next.length === size() && next !== before) emit("complete", next);
    };
    return () => {
      const current = value.value;
      return (
        <div class={cn("flex gap-2", props.class)}>
          {Array.from({ length: size() }, (_, i) => (
            <input
              key={i}
              ref={(el) => void (cells[i] = el as HTMLInputElement | null)}
              inputmode="numeric"
              autocomplete={i === 0 ? "one-time-code" : "off"}
              aria-label={`${t.value.digit} ${i + 1}`}
              aria-invalid={props.invalid || undefined}
              disabled={props.disabled}
              value={current[i] ?? ""}
              onFocus={(e) => {
                // Код заполняется по порядку: пустые ячейки впереди пропускать нельзя.
                if (i > value.value.length) focus(value.value.length);
                else (e.target as HTMLInputElement).select();
              }}
              onInput={(e) => {
                const now = value.value;
                const raw = typed(e).replace(/\D/g, "");
                (e.target as HTMLInputElement).value = now[i] ?? "";
                if (!raw) return;
                // В заполненной ячейке браузер отдаёт старую цифру вместе с новой.
                const digits = raw.length === 2 && now[i] ? raw.replace(now[i], "") : raw;
                const at = Math.min(i, now.length);
                commit((now.slice(0, at) + digits + now.slice(at + digits.length)).slice(0, size()));
                focus(at + digits.length);
              }}
              onKeydown={(e) => {
                const now = value.value;
                if (e.key === "Backspace") {
                  e.preventDefault();
                  const at = now[i] ? i : i - 1;
                  if (at < 0) return;
                  value.value = now.slice(0, at) + now.slice(at + 1);
                  focus(at);
                } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                  e.preventDefault();
                  focus(e.key === "ArrowLeft" ? i - 1 : i + 1);
                }
              }}
              class="h-[58px] w-12 min-w-0 rounded-lg border-2 border-transparent bg-field text-center text-xl font-bold tabular-nums outline-none focus:border-foreground focus:bg-card disabled:opacity-60 aria-invalid:border-danger"
            />
          ))}
        </div>
      );
    };
  },
  { emits: { ...updates<string>(), complete: (_code: string) => true } },
);

/* ---------- Загрузка файлов: перетащить или выбрать ---------- */
function accepts(file: File, accept?: string) {
  if (!accept) return true;
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase();
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule);
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1));
    return file.type === rule;
  });
}

export const FileDrop = defineComponent(
  (
    props: {
      accept?: string;
      multiple?: boolean;
      /** Предел на один файл, байты. */
      maxSize?: number;
      hint?: Content;
      disabled?: boolean;
    },
    { emit, slots },
  ) => {
    const t = useUiText();
    const over = shallowRef(false);
    const error = shallowRef("");
    const take = (list?: FileList | null) => {
      const { accept, maxSize } = props;
      const files = Array.from(list ?? []).slice(0, props.multiple ? undefined : 1);
      const wrong = files.find((f) => !accepts(f, accept));
      const big = files.find((f) => maxSize && f.size > maxSize);
      error.value = wrong ? `${t.value.fileWrongType}: ${wrong.name}` : big ? `${t.value.fileTooBig}: ${big.name}` : "";
      const ok = files.filter((f) => accepts(f, accept) && !(maxSize && f.size > maxSize));
      if (ok.length) emit("files", ok);
    };
    return () => {
      const hint = part(slots.hint, props.hint);
      return (
        <div>
          <label
            onDragover={(e) => {
              e.preventDefault();
              if (!props.disabled) over.value = true;
            }}
            onDragleave={() => (over.value = false)}
            onDrop={(e) => {
              e.preventDefault();
              over.value = false;
              if (!props.disabled) take(e.dataTransfer?.files);
            }}
            class={cn(
              "flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed border-border-strong bg-field px-6 py-8 text-center text-sm transition-colors focus-within:border-foreground hover:border-edge",
              over.value && "border-foreground bg-surface-2",
              props.disabled && "pointer-events-none opacity-60",
            )}
          >
            <UploadCloud class="mb-2 size-6 text-muted-foreground" />
            <span>
              {t.value.dropFiles} <span class="font-semibold text-brand-soft-foreground">{t.value.pickFiles}</span>
            </span>
            {hint && <span class="text-sm text-muted-foreground">{hint}</span>}
            <input
              type="file"
              class="sr-only"
              accept={props.accept}
              multiple={props.multiple}
              disabled={props.disabled}
              onChange={(e) => {
                const el = e.target as HTMLInputElement;
                take(el.files);
                el.value = ""; // тот же файл можно выбрать снова
              }}
            />
          </label>
          {error.value && (
            <p role="alert" class="mt-1.5 text-sm text-danger">
              {error.value}
            </p>
          )}
        </div>
      );
    };
  },
  { emits: { files: (_files: File[]) => true }, slots: Object as Parts<"hint"> },
);
