import { defineComponent, shallowRef } from "vue";
import { PopoverContent, PopoverPortal, PopoverRoot, PopoverTrigger } from "reka-ui";
import { CalendarDays, ChevronLeft, ChevronRight, Clock } from "@lucide/vue";
import { cn } from "../lib/utils";
import { updates, useValue, type Cls } from "../lib/vue";
import { formatDate, useUiLocale, useUiText } from "./locale";
import { Select } from "./select";

/* ---------- Календарь и выбор даты и времени ----------
   Вместо системных <input type="date|time|datetime-local">.
   Значения строками в том же формате, что у системных полей:
   дата "2026-12-20", время "09:00", дата и время "2026-12-20T09:00". */

const pad = (n: number) => String(n).padStart(2, "0");
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export function parseISODate(s?: string): Date | undefined {
  const m = s?.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : undefined;
}

export const Calendar = defineComponent(
  (props: { modelValue?: string; min?: string; max?: string; class?: Cls }, { emit }) => {
    const t = useUiText();
    const from = parseISODate(props.modelValue) ?? new Date();
    const view = shallowRef(new Date(from.getFullYear(), from.getMonth(), 1));
    const shift = (n: number) => (view.value = new Date(view.value.getFullYear(), view.value.getMonth() + n, 1));
    const arrow = cn("flex size-8 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground");
    return () => {
      const { min, max } = props;
      const month = view.value;
      const today = toISODate(new Date());
      const lead = (month.getDay() + 6) % 7; // понедельник первый
      const days = Array.from({ length: 42 }, (_, i) => new Date(month.getFullYear(), month.getMonth(), 1 - lead + i));
      return (
        <div class={cn("w-[300px] p-4", props.class)}>
          <div class="mb-2 flex items-center justify-between">
            <button type="button" onClick={() => shift(-1)} aria-label={t.value.prevMonth} class={arrow}>
              <ChevronLeft class="size-4" />
            </button>
            <div class="text-base font-bold">
              {t.value.months[month.getMonth()]} {month.getFullYear()}
            </div>
            <button type="button" onClick={() => shift(1)} aria-label={t.value.nextMonth} class={arrow}>
              <ChevronRight class="size-4" />
            </button>
          </div>
          <div class="grid grid-cols-7 gap-0.5 text-center">
            {t.value.week.map((w) => (
              <div key={w} class="flex h-8 items-center justify-center text-xs font-semibold text-muted-foreground">
                {w}
              </div>
            ))}
            {days.map((d) => {
              const iso = toISODate(d);
              const picked = iso === props.modelValue?.slice(0, 10);
              return (
                <button
                  key={iso}
                  type="button"
                  aria-pressed={picked}
                  disabled={!!((min && iso < min) || (max && iso > max))}
                  onClick={() => emit("update:modelValue", iso)}
                  class={cn(
                    "relative flex size-[37px] cursor-pointer items-center justify-center rounded-[12px] text-sm font-semibold tabular-nums hover:bg-surface-2 disabled:pointer-events-none disabled:opacity-35",
                    d.getMonth() !== month.getMonth() && "text-muted-foreground/60",
                    iso === today && !picked && "font-semibold text-brand-soft-foreground after:absolute after:bottom-1 after:size-1 after:rounded-full after:bg-brand",
                    picked && "bg-primary font-semibold text-primary-foreground hover:bg-primary",
                  )}
                >
                  {d.getDate()}
                </button>
              );
            })}
          </div>
          <div class="mt-2 flex justify-between border-t border-border pt-2">
            <button
              type="button"
              disabled={!!((min && today < min) || (max && today > max))}
              onClick={() => {
                emit("update:modelValue", today);
                const now = new Date();
                view.value = new Date(now.getFullYear(), now.getMonth(), 1);
              }}
              class="cursor-pointer rounded-md px-2 py-1 text-[13px] font-semibold text-brand-soft-foreground hover:bg-brand-soft disabled:pointer-events-none disabled:opacity-35"
            >
              {t.value.today}
            </button>
          </div>
        </div>
      );
    };
  },
  { emits: updates<string>() },
);

export const DatePicker = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; placeholder?: string; min?: string; max?: string; disabled?: boolean; name?: string; class?: Cls }, { emit, attrs }) => {
    const value = useValue<string>(props, emit, "");
    const t = useUiText();
    const locale = useUiLocale();
    const open = shallowRef(false);
    return () => {
      const d = parseISODate(value.value);
      return (
        <PopoverRoot open={open.value} onUpdate:open={(v: boolean) => (open.value = v)}>
          <PopoverTrigger
            {...{ type: "button", disabled: props.disabled }}
            {...attrs}
            class={cn(
              "flex h-[54px] w-full min-w-0 cursor-pointer items-center gap-2 rounded-lg border-2 border-transparent bg-field px-3.5 text-left text-base outline-none transition-colors focus-visible:border-foreground data-[state=open]:border-foreground data-[state=open]:bg-card disabled:cursor-not-allowed disabled:opacity-60",
              props.class,
            )}
          >
            <CalendarDays class="size-4 shrink-0 text-muted-foreground" />
            <span class={cn("truncate", !d && "text-muted-foreground")}>{d ? formatDate(d, locale.value) : (props.placeholder ?? t.value.chooseDate)}</span>
          </PopoverTrigger>
          {props.name && <input type="hidden" name={props.name} value={value.value} />}
          <PopoverPortal>
            <PopoverContent align="start" sideOffset={6} class="z-[70] rounded-[22px] bg-popover shadow-pop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
              <Calendar
                modelValue={value.value}
                min={props.min}
                max={props.max}
                onUpdate:modelValue={(v) => {
                  value.value = v;
                  open.value = false;
                }}
              />
            </PopoverContent>
          </PopoverPortal>
        </PopoverRoot>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string>() },
);

export const TimePicker = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; /** Шаг в минутах. */ step?: 15 | 30 | 60; disabled?: boolean; class?: Cls }, { emit }) => {
    const value = useValue<string>(props, emit, "09:00");
    return () => {
      const step = props.step ?? 30;
      const times = Array.from({ length: (24 * 60) / step }, (_, i) => `${pad(Math.floor((i * step) / 60))}:${pad((i * step) % 60)}`);
      const list = times.includes(value.value) ? times : [...times, value.value].sort();
      return (
        <div class={cn("relative", props.class)}>
          <Clock class="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
          <Select modelValue={value.value} onUpdate:modelValue={(v) => (value.value = v)} options={list.map((x) => ({ value: x, label: x }))} disabled={props.disabled} class="pl-9 tabular-nums" />
        </div>
      );
    };
  },
  { emits: updates<string>() },
);

export const DateTimePicker = defineComponent(
  (props: { modelValue?: string; defaultValue?: string; disabled?: boolean; class?: Cls }, { emit }) => {
    const value = useValue<string>(props, emit, "");
    return () => {
      const [date, time = "09:00"] = (value.value || "").split("T");
      return (
        <div class={cn("flex gap-2", props.class)}>
          <DatePicker modelValue={date} onUpdate:modelValue={(d) => (value.value = `${d}T${time}`)} disabled={props.disabled} class="flex-1" />
          <TimePicker modelValue={time} onUpdate:modelValue={(x) => (value.value = `${date || toISODate(new Date())}T${x}`)} disabled={props.disabled} class="w-32" />
        </div>
      );
    };
  },
  { emits: updates<string>() },
);
