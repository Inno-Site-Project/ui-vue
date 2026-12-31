import { defineComponent } from "vue";
import { CheckboxIndicator, CheckboxRoot, ProgressIndicator, ProgressRoot, RadioGroupItem, RadioGroupRoot, SwitchRoot, SwitchThumb, TabsContent, TabsList as List, TabsRoot, TabsTrigger as Trigger } from "reka-ui";
import { Check, Loader2 } from "@lucide/vue";
import { cn, initials, titleFont } from "../lib/utils";
import { box, draw, part, updates, wrap, type Cls, type Content, type Parts } from "../lib/vue";

/* ---------- Badge ---------- */
const badgeTones = {
  neutral: cn("bg-surface-2 text-foreground"),
  brand: cn("bg-brand-soft text-brand-soft-foreground"),
  success: cn("bg-success-soft text-success"),
  warning: cn("bg-warning-soft text-warning"),
  danger: cn("bg-danger-soft text-danger"),
  info: cn("bg-info-soft text-info"),
  dark: cn("bg-primary text-primary-foreground"),
  outline: cn("bg-surface-2 text-muted-foreground"),
};
export type Tone = "neutral" | "brand" | "success" | "warning" | "danger" | "info" | "dark" | "outline";
export const Badge = defineComponent(
  (props: { tone?: Tone; dot?: boolean; class?: Cls }, { slots }) => () => (
    <span class={cn("inline-flex h-7 w-fit shrink-0 items-center gap-1.5 rounded-[9px] px-[11px] text-[14px] leading-5 font-semibold whitespace-nowrap", badgeTones[props.tone ?? "neutral"], props.class)}>
      {props.dot && <span class="size-1.5 rounded-full bg-current" />}
      {slots.default?.()}
    </span>
  ),
  { slots: Object as Parts },
);

/* ---------- Card ---------- */
export const Card = box("Card", "div", cn("min-w-0 overflow-hidden rounded-2xl bg-card"));
export const CardHeader = defineComponent(
  (props: { title?: Content; description?: Content; action?: Content; class?: Cls }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    const action = part(slots.action, props.action);
    return (
      <div data-slot="card-header" class={cn("flex items-start justify-between gap-x-4 gap-y-2.5 max-sm:flex-wrap px-7 pt-6 pb-4 max-sm:px-5 max-sm:pt-5", props.class)}>
        <div class="min-w-0">
          <h3 class={cn("text-xl leading-7", titleFont(title))}>{title}</h3>
          {description && <p class="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action && <div class="flex shrink-0 items-center gap-2">{action}</div>}
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description" | "action"> },
);
export const CardBody = box("CardBody", "div", cn("px-7 py-6 max-sm:px-5 max-sm:py-5 [[data-slot=card-header]+&]:pt-0"));
export const CardFooter = box("CardFooter", "div", cn("flex items-center justify-between gap-3 border-t border-border px-7 py-4 text-sm max-sm:px-5"));

/* ---------- Tabs: v-model хранит открытую вкладку ---------- */
export const Tabs = TabsRoot;
export const TabsList = wrap("TabsList", List, cn("flex gap-2 max-sm:overflow-x-auto max-sm:[scrollbar-width:none] sm:flex-wrap"));
export const TabsTrigger = defineComponent(
  (props: { value: string; count?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <Trigger
      value={props.value}
      disabled={props.disabled}
      class={cn(
        "flex h-11 cursor-pointer items-center gap-2 rounded-lg bg-control px-[18px] text-sm font-semibold whitespace-nowrap transition-colors hover:bg-control-hover data-[state=active]:bg-primary data-[state=active]:text-primary-foreground [&_svg]:size-[18px]",
        props.class,
      )}
    >
      {slots.default?.()}
      {(slots.count || props.count !== undefined) && <span class="font-medium opacity-60">{part(slots.count, props.count)}</span>}
    </Trigger>
  ),
  { slots: Object as Parts<"count"> },
);
/** Список разделов слева от формы (настройки): белая карточка с пунктами. На телефоне лента. */
export const SideTabsList = wrap("SideTabsList", List, cn("flex h-fit gap-0.5 rounded-2xl bg-card p-2.5 max-lg:overflow-x-auto max-lg:[scrollbar-width:none] lg:w-60 lg:shrink-0 lg:flex-col"));
export const SideTabsTrigger = defineComponent(
  (props: { value: string; icon?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <Trigger
      value={props.value}
      disabled={props.disabled}
      class={cn(
        "flex h-11 cursor-pointer items-center gap-3 rounded-lg px-3.5 text-left text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground data-[state=active]:bg-surface data-[state=active]:font-semibold data-[state=active]:text-foreground [&_svg]:size-[18px] [&_svg]:shrink-0",
        props.class,
      )}
    >
      {part(slots.icon, props.icon)}
      {slots.default?.()}
    </Trigger>
  ),
  { slots: Object as Parts<"icon"> },
);
export { TabsContent };

/* Сегментированный переключатель */
export const Segmented = defineComponent(
  (props: { modelValue?: string; options: { value: string; label?: Content; icon?: Content }[]; class?: Cls }, { emit }) => () => (
    <div class={cn("inline-flex w-fit gap-[3px] rounded-lg bg-control p-1", props.class)}>
      {props.options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={props.modelValue === o.value}
          onClick={() => emit("update:modelValue", o.value)}
          class={cn(
            "flex h-9 cursor-pointer items-center justify-center gap-2 rounded-[12px] px-3.5 text-sm font-semibold whitespace-nowrap [&_svg]:size-[18px]",
            props.modelValue === o.value && "bg-control-on text-control-on-foreground",
          )}
        >
          {draw(o.icon)}
          {draw(o.label)}
        </button>
      ))}
    </div>
  ),
  { emits: updates<any>() },
);

/* ---------- Switch / Checkbox / Radio: v-model ---------- */
export const Switch = defineComponent((props: { class?: Cls }) => () => (
  <SwitchRoot class={cn("relative inline-flex h-[30px] w-[50px] shrink-0 cursor-pointer items-center rounded-full bg-edge transition-colors data-[state=checked]:bg-brand disabled:opacity-50", props.class)}>
    <SwitchThumb class="block size-[22px] translate-x-1 rounded-full bg-white transition-transform data-[state=checked]:translate-x-6" />
  </SwitchRoot>
)) as unknown as typeof SwitchRoot;

export const Checkbox = defineComponent((props: { class?: Cls }) => () => (
  <CheckboxRoot class={cn("flex size-[22px] shrink-0 cursor-pointer items-center justify-center rounded-[7px] border-2 border-edge data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", props.class)}>
    <CheckboxIndicator>
      <Check class="size-3.5" stroke-width={3} />
    </CheckboxIndicator>
  </CheckboxRoot>
)) as unknown as typeof CheckboxRoot;

export const RadioGroup = RadioGroupRoot;
export const RadioCard = defineComponent(
  (props: { value: string; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <RadioGroupItem
      value={props.value}
      disabled={props.disabled}
      class={cn(
        "group/radio relative cursor-pointer rounded-xl border-2 border-transparent bg-field p-4 pr-12 text-left transition-colors data-[state=checked]:border-foreground data-[state=checked]:bg-card disabled:cursor-not-allowed disabled:opacity-50",
        props.class,
      )}
    >
      <span aria-hidden="true" class="absolute top-4 right-4 size-[22px] rounded-full border-2 border-edge group-data-[state=checked]/radio:border-[7px] group-data-[state=checked]/radio:border-primary" />
      {slots.default?.()}
    </RadioGroupItem>
  ),
  { slots: Object as Parts },
);

/* ---------- Progress / Meter ---------- */
const bars = { neutral: cn("bg-foreground"), brand: cn("bg-brand"), warning: cn("bg-warning"), danger: cn("bg-danger"), success: cn("bg-success") };
export const Progress = defineComponent((props: { value: number; tone?: "neutral" | "brand" | "warning" | "danger" | "success"; class?: Cls }) => () => {
  const value = Math.min(100, Math.max(0, props.value));
  const tone = props.tone ?? (value >= 95 ? "danger" : value >= 80 ? "brand" : "neutral");
  return (
    <ProgressRoot modelValue={value} class={cn("relative h-2 w-full overflow-hidden rounded-full bg-surface-2", props.class)}>
      <ProgressIndicator class={cn("h-full rounded-full transition-all", bars[tone])} style={{ width: `${value}%` }} />
    </ProgressRoot>
  );
});

/* ---------- Avatar ---------- */
const avatarColors = ["#5a43d0", "#b34000", "#0a7d57", "#0b6f86", "#8a34b0", "#17171a", "#c8193c", "#2456e6"];
export const Avatar = defineComponent(
  (props: { name: string; src?: string; size?: number; square?: boolean; color?: string; /** Одна буква вместо двух. */ single?: boolean; class?: Cls }) => () => {
    const { name, src, size = 32, single } = props;
    const background = src ? undefined : (props.color ?? avatarColors[name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % avatarColors.length]);
    return (
      <span
        class={cn("inline-flex shrink-0 items-center justify-center overflow-hidden font-bold", props.square ? "rounded-[30%]" : "rounded-full", props.class)}
        style={{ width: `${size}px`, height: `${size}px`, background, color: "#fff", fontSize: `${Math.max(11, Math.round(size * (single ? 0.41 : 0.36)))}px` }}
      >
        {src ? <img src={src} alt={name} class="size-full object-cover" /> : single ? initials(name).slice(0, 1) : initials(name)}
      </span>
    );
  },
);

/* ---------- Kbd / Skeleton / Spinner / Separator ---------- */
export const Kbd = box("Kbd", "kbd", cn("inline-flex h-5 min-w-5 items-center justify-center rounded-xs px-1 font-sans text-xs font-semibold text-muted-foreground"));
export const Skeleton = box("Skeleton", "div", cn("animate-pulse rounded-md bg-surface-2"));
export const Spinner = defineComponent((props: { label?: string; class?: Cls }) => () => (
  <span role="status" aria-label={props.label} class="inline-flex w-fit text-brand">
    <Loader2 class={cn("size-5 animate-spin", props.class)} />
  </span>
));
export const Separator = box("Separator", "div", cn("h-px w-full bg-border"));

/* ---------- Status dot ---------- */
const dots = { online: cn("bg-success"), offline: cn("bg-danger"), degraded: cn("bg-warning"), pending: cn("bg-muted-foreground") };
export const StatusDot = defineComponent((props: { status: "online" | "offline" | "degraded" | "pending"; class?: Cls }) => () => (
  <span class={cn("relative inline-flex size-2", props.class)}>
    {props.status === "online" && <span class={cn("absolute inset-0 animate-ping rounded-full opacity-60", dots.online)} />}
    <span class={cn("relative size-2 rounded-full", dots[props.status])} />
  </span>
));

/** Состояние словом: зелёная черта «На связи», серая точка «Не в сети». */
export const LiveStatus = defineComponent(
  (props: { on?: boolean; tone?: "success" | "warning" | "danger"; class?: Cls }, { slots }) => () => {
    const c = props.tone ?? (props.on ? "success" : undefined);
    return (
      <span class={cn("inline-flex w-fit items-center gap-[9px] text-sm font-semibold whitespace-nowrap", c === "success" && "text-success", c === "warning" && "text-warning", c === "danger" && "text-danger", !c && "text-muted-foreground", props.class)}>
        <span aria-hidden="true" class={cn("h-[5px] rounded-full bg-current", c === "success" ? "w-[22px]" : "w-[5px]")} />
        {slots.default?.()}
      </span>
    );
  },
  { slots: Object as Parts },
);
