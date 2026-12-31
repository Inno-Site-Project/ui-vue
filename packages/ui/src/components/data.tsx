import { defineComponent } from "vue";
import { Star } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, updates, type Cls, type Content } from "../lib/vue";
import { useUiText } from "./locale";
import { Avatar } from "./misc";

/* ---------- Пары «название и значение» ---------- */
export const DescriptionList = defineComponent((props: { items: { label: Content; value: Content }[]; class?: Cls }) => () => (
  <dl class={cn("divide-y divide-border text-sm", props.class)}>
    {props.items.map((it, i) => (
      <div key={i} class="grid gap-1 py-3 sm:grid-cols-[minmax(120px,1fr)_2fr] sm:gap-4">
        <dt class="text-muted-foreground">{draw(it.label)}</dt>
        <dd class="min-w-0 font-medium break-words">{draw(it.value)}</dd>
      </div>
    ))}
  </dl>
));

/* ---------- Лента событий ---------- */
export type TimelineItem = { title: Content; time?: Content; description?: Content; icon?: Content; tone?: "neutral" | "brand" | "success" | "warning" | "danger" };

const tones = {
  neutral: cn("bg-surface-2 text-foreground-2"),
  brand: cn("bg-brand-soft text-brand-soft-foreground"),
  success: cn("bg-success-soft text-success"),
  warning: cn("bg-warning-soft text-warning"),
  danger: cn("bg-danger-soft text-danger"),
};
export const Timeline = defineComponent((props: { items: TimelineItem[]; class?: Cls }) => () => (
  <ol class={cn("grid", props.class)}>
    {props.items.map((it, i) => (
      <li key={i} class="relative flex gap-3 pb-5 last:pb-0">
        {i < props.items.length - 1 && <span aria-hidden="true" class="absolute top-8 bottom-0 left-4 w-px bg-border" />}
        <span class={cn("flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4", tones[it.tone ?? "neutral"])}>{draw(it.icon) ?? <span class="size-2 rounded-full bg-current" />}</span>
        <div class="min-w-0 flex-1 pt-1.5 text-sm">
          <div class="flex flex-wrap items-baseline justify-between gap-x-3">
            <span class="font-semibold">{draw(it.title)}</span>
            {it.time && <span class="text-xs text-muted-foreground">{draw(it.time)}</span>}
          </div>
          {it.description && <div class="mt-0.5 text-[13px] text-muted-foreground">{draw(it.description)}</div>}
        </div>
      </li>
    ))}
  </ol>
));

/* ---------- Группа аватаров ---------- */
export const AvatarGroup = defineComponent((props: { people: { name: string; src?: string }[]; max?: number; size?: number; class?: Cls }) => () => {
  const { people, max = 4, size = 32 } = props;
  const rest = people.length - max;
  return (
    <span class={cn("inline-flex", props.class)}>
      {people.slice(0, max).map((p, i) => (
        <span key={i} title={p.name} class={cn("rounded-full ring-2 ring-card", i > 0 && "-ml-2")}>
          <Avatar name={p.name} src={p.src} size={size} class="align-top" />
        </span>
      ))}
      {rest > 0 && (
        <span class="-ml-2 inline-flex items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-foreground-2 ring-2 ring-card" style={{ width: `${size}px`, height: `${size}px` }}>
          +{rest}
        </span>
      )}
    </span>
  );
});

/* ---------- Оценка звёздами: value только показывает, v-model даёт выбрать ---------- */
export const Rating = defineComponent(
  (props: { value?: number; modelValue?: number; max?: number; class?: Cls }, { emit }) => {
    const t = useUiText();
    return () => {
      const { max = 5 } = props;
      const value = props.modelValue ?? props.value ?? 0;
      const star = (i: number) => <Star class={cn("size-5", i < Math.round(value) ? "fill-brand text-brand" : "text-border-strong")} />;
      if (props.modelValue === undefined)
        return (
          <span role="img" aria-label={`${t.value.rating}: ${value} / ${max}`} class={cn("inline-flex gap-0.5", props.class)}>
            {Array.from({ length: max }, (_, i) => star(i))}
          </span>
        );
      return (
        <span role="group" aria-label={t.value.rating} class={cn("inline-flex", props.class)}>
          {Array.from({ length: max }, (_, i) => (
            <button key={i} type="button" aria-label={`${i + 1} / ${max}`} aria-pressed={value === i + 1} onClick={() => emit("update:modelValue", i + 1)} class="cursor-pointer rounded-xs p-0.5 hover:scale-110">
              {star(i)}
            </button>
          ))}
        </span>
      );
    };
  },
  { emits: updates<number>() },
);
