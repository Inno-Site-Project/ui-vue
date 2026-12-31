import { defineComponent, inject, provide, shallowRef, type InjectionKey } from "vue";
import { Check, Copy, Lock, Sparkles } from "@lucide/vue";
import { cn, titleFont } from "../lib/utils";
import { box, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Button } from "./button";
import { Link } from "./link";
import { useUiText } from "./locale";
import { Avatar } from "./misc";
import { Breadcrumbs, type Crumb } from "./navigation";
import { Art, Town, type ArtKind } from "./pattern";
import { useToast } from "./toast";

/* Заголовок страницы: рядом короткое пояснение, метка, вкладки и действия */
export const PageHeader = defineComponent(
  (props: { title?: Content; description?: Content; breadcrumbs?: Crumb[]; badge?: Content }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    const tabs = part(slots.tabs);
    const actions = part(slots.actions);
    return (
      <div class="mb-3.5">
        {props.breadcrumbs && <Breadcrumbs items={props.breadcrumbs} class="mb-2" />}
        <div class="flex flex-wrap items-center gap-x-4 gap-y-3 sm:min-h-12">
          <h1 class={cn("pl-1 text-2xl leading-8 sm:text-[26px]", titleFont(title))}>{title}</h1>
          {part(slots.badge, props.badge)}
          {tabs && <div class="min-w-0 max-sm:order-last max-sm:w-full">{tabs}</div>}
          {description && <p class="min-w-0 flex-1 text-sm text-muted-foreground max-sm:order-last max-sm:w-full max-sm:flex-none max-sm:pl-1 sm:basis-40">{description}</p>}
          {actions && <div class="ml-auto flex flex-wrap items-center gap-2 max-sm:ml-0 max-sm:w-full max-sm:[&>*]:grow">{actions}</div>}
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description" | "badge" | "tabs" | "actions"> },
);

/* Пустое состояние. icon вместо рисунка: для маленьких пустых мест внутри карточек */
export const EmptyState = defineComponent(
  (props: { icon?: Content; art?: ArtKind; title: string; description?: Content; class?: Cls }, { slots }) => () => {
    const icon = part(slots.icon, props.icon);
    const description = part(slots.description, props.description);
    const action = part(slots.action);
    return (
      <div class={cn("flex flex-col items-center justify-center rounded-2xl bg-card px-7 pt-11 pb-12 text-center", props.class)}>
        {icon ? <div class="mb-3 flex size-14 items-center justify-center rounded-[17px] bg-brand-soft text-brand-soft-foreground [&_svg]:size-6">{icon}</div> : <Art kind={props.art} class="mb-2" />}
        <h3 class={cn("text-xl leading-7", titleFont(props.title))}>{props.title}</h3>
        {description && <p class="mt-1.5 max-w-[460px] text-base text-muted-foreground">{description}</p>}
        {action && <div class="mt-5 flex flex-wrap justify-center gap-2.5">{action}</div>}
      </div>
    );
  },
  { slots: Object as Parts<"icon" | "description" | "action"> },
);

/* Оранжевая обложка с городком в углу: главный призыв страницы */
export const Cover = defineComponent(
  (props: { title?: Content; description?: Content; class?: Cls }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    const children = part(slots.default);
    return (
      <section class={cn("@container relative overflow-hidden rounded-2xl bg-brand px-7 py-6 text-brand-foreground max-sm:px-5", props.class)}>
        {/* В узкой обложке городок не помещается рядом с кнопкой */}
        <Town tone="orange" class="absolute right-0 bottom-0 hidden @xs:block @xs:w-[132px] @md:w-[184px]" />
        {title && <h2 class={cn("relative text-[22px] leading-7 text-balance @xs:text-[24px] @xs:leading-8 @md:text-[30px] @md:leading-[37px]", titleFont(title))}>{title}</h2>}
        {description && <p class="relative mt-1 max-w-xl text-sm">{description}</p>}
        {children && <div class="relative mt-[18px] flex flex-wrap items-center gap-2.5">{children}</div>}
      </section>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

/* Плитка с буквой или значком: сайт, компания, раздел */
export const Tile = defineComponent(
  (props: { name?: string; icon?: Content; src?: string; size?: number; color?: string; class?: Cls }, { slots }) => () => {
    const { size = 44 } = props;
    const icon = part(slots.icon, props.icon);
    if (!icon) return <Avatar name={props.name ?? ""} src={props.src} size={size} square color={props.color} single class={props.class} />;
    return (
      <span class={cn("inline-flex shrink-0 items-center justify-center rounded-[30%] bg-brand-soft text-brand-soft-foreground [&_svg]:size-[46%]", props.class)} style={{ width: `${size}px`, height: `${size}px` }}>
        {icon}
      </span>
    );
  },
  { slots: Object as Parts<"icon"> },
);

/* Название и подпись в одной строке списка */
export const Two = defineComponent(
  (props: { title?: Content; sub?: Content; class?: Cls }, { slots }) => () => {
    const sub = part(slots.sub, props.sub);
    return (
      <span class={cn("flex min-w-0 items-center gap-3", props.class)}>
        {slots.lead?.()}
        <span class="min-w-0">
          <span class="block truncate text-base leading-[22px] font-semibold">{part(slots.title, props.title)}</span>
          {sub && <span class="block truncate text-[14px] leading-[19px] text-muted-foreground">{sub}</span>}
        </span>
      </span>
    );
  },
  { slots: Object as Parts<"title" | "sub" | "lead"> },
);

/* Карточка метрики */
const InStrip: InjectionKey<boolean> = Symbol("strip");
/** Полоса показателей: несколько StatCard в одной белой карточке. */
export const StatStrip = defineComponent(
  (props: { class?: Cls }, { slots }) => {
    provide(InStrip, true);
    return () => <div class={cn("grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border max-lg:[&>*:last-child:nth-child(odd)]:col-span-2 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none", props.class)}>{slots.default?.()}</div>;
  },
  { slots: Object as Parts },
);

export const StatCard = defineComponent(
  (props: { label: string; value?: Content; delta?: { value: string; up?: boolean }; hint?: string; icon?: Content; spark?: number[] }, { slots }) => {
    const strip = inject(InStrip, false);
    return () => {
      const { delta, hint } = props;
      const icon = part(slots.icon, props.icon);
      return (
        <div class={cn("relative min-w-0 bg-card px-5 py-4 sm:px-7", !strip && "rounded-2xl")}>
          <div class="flex items-end justify-between gap-2">
            <div class="min-w-0">
              <div class="text-2xl leading-[30px] type-display tabular-nums">{part(slots.value, props.value)}</div>
              <div class="flex items-center gap-1.5 text-sm text-muted-foreground">
                {icon && <span class="[&_svg]:size-4">{icon}</span>}
                {props.label}
              </div>
              {(delta || hint) && (
                <div class="mt-1 flex flex-wrap items-center gap-x-2 text-xs">
                  {delta && (
                    <span class={cn("font-semibold", delta.up ? "text-success" : "text-danger")}>
                      {delta.up ? "▲" : "▼"} {delta.value}
                    </span>
                  )}
                  {hint && <span class="text-muted-foreground">{hint}</span>}
                </div>
              )}
            </div>
            {props.spark && <Sparkline data={props.spark} />}
          </div>
        </div>
      );
    };
  },
  { slots: Object as Parts<"value" | "icon"> },
);

export const Sparkline = defineComponent((props: { data: number[]; w?: number; h?: number }) => () => {
  const { data, w = 88, h = 32 } = props;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / Math.max(1, data.length - 1)) * w},${h - ((v - min) / (max - min || 1)) * (h - 4) - 2}`).join(" ");
  return (
    <svg width={w} height={h} class="overflow-visible" aria-hidden="true">
      <polyline points={pts} fill="none" stroke="var(--brand)" stroke-width={1.75} />
    </svg>
  );
});

/* Столбчатый график (простые данные дашборда) */
export const BarChart = defineComponent((props: { data: number[]; height?: number; labels?: string[] }) => () => {
  const max = Math.max(...props.data, 1);
  return (
    <div>
      <div class="flex items-end gap-1.5" style={{ height: `${props.height ?? 160}px` }}>
        {props.data.map((v, i) => (
          <div key={i} class="group relative flex flex-1 flex-col justify-end" style={{ height: "100%" }}>
            <div class="w-full rounded-[8px] bg-brand transition-opacity group-hover:opacity-80" style={{ height: `${(v / max) * 100}%`, minHeight: "2px" }} />
            <span class="pointer-events-none absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded-xs bg-foreground px-2 py-1 text-xs font-semibold text-background group-hover:block">{v}</span>
          </div>
        ))}
      </div>
      {props.labels && (
        <div class="mt-2 flex gap-1.5 text-xs text-muted-foreground">
          {props.labels.map((l, i) => (
            <span key={i} class="flex-1 text-center">
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});

/* Блок кода с копированием */
export const CodeBlock = defineComponent((props: { code: string; class?: Cls }) => {
  const t = useUiText();
  const toast = useToast();
  return () => (
    <div class={cn("group relative overflow-hidden rounded-xl bg-[#17171a] text-[13px] text-[#f2f3f5]", props.class)}>
      <pre class="overflow-x-auto p-4 font-mono leading-relaxed">{props.code}</pre>
      <button
        type="button"
        class="absolute top-2 right-2 flex cursor-pointer items-center gap-1 bg-white/10 px-2.5 py-1.5 text-xs font-semibold text-white rounded-[10px] opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 hover:bg-white/20"
        onClick={() => {
          navigator.clipboard?.writeText(props.code);
          toast({ title: t.value.copied });
        }}
      >
        <Copy class="size-3" /> {t.value.copy}
      </button>
    </div>
  );
});

export const CopyField = defineComponent((props: { value: string; /** Обычный шрифт вместо моноширинного. */ plain?: boolean }) => {
  const t = useUiText();
  const toast = useToast();
  const done = shallowRef(false);
  return () => (
    <div class="flex h-[54px] items-stretch overflow-hidden rounded-lg bg-field">
      <span class={cn("flex min-w-0 flex-1 items-center truncate px-4 text-sm", !props.plain && "font-mono")}>{props.value}</span>
      <button
        type="button"
        aria-label={t.value.copy}
        class="flex cursor-pointer items-center gap-1 px-4 text-muted-foreground hover:text-foreground"
        onClick={() => {
          navigator.clipboard?.writeText(props.value);
          done.value = true;
          toast({ title: t.value.copied });
          setTimeout(() => (done.value = false), 1500);
        }}
      >
        {done.value ? <Check class="size-[18px] text-success" /> : <Copy class="size-[18px]" />}
      </button>
    </div>
  );
});

/* Шаги мастера: полоска на каждый шаг, пройденные и текущий закрашены */
export const Stepper = defineComponent((props: { steps: string[]; current: number; class?: Cls }) => () => (
  <ol class={cn("flex w-full gap-2", props.class)}>
    {props.steps.map((s, i) => (
      <li key={s} aria-current={i === props.current ? "step" : undefined} class="min-w-0 flex-1">
        <span class={cn("block h-1.5 rounded-full", i <= props.current ? "bg-brand" : "bg-control")} />
        <span class={cn("mt-2 block truncate text-xs max-sm:hidden", i <= props.current ? "font-semibold" : "text-muted-foreground", i === props.current && "max-sm:block")}>{s}</span>
      </li>
    ))}
  </ol>
));

/* Плашка «Доступно на тарифе …» */
export const PlanGate = defineComponent((props: { plan: string; feature: string; href?: string }) => () => (
  <div class="flex min-h-[54px] flex-wrap items-center gap-3 rounded-xl bg-brand-soft py-2 pr-3 pl-5">
    <Lock class="size-[18px] text-brand-soft-foreground" />
    <p class="flex-1 text-sm">
      <span class="font-semibold">{props.feature}</span> доступно на тарифе <span class="font-semibold">{props.plan}</span>
    </p>
    {props.href && (
      <Button size="sm" asChild>
        <Link href={props.href}>
          <Sparkles /> Сменить тариф
        </Link>
      </Button>
    )}
  </div>
));

const calls = {
  info: [cn("bg-info-soft"), cn("text-info")],
  warning: [cn("bg-warning-soft"), cn("text-warning")],
  danger: [cn("bg-danger-soft"), cn("text-danger")],
  success: [cn("bg-success-soft"), cn("text-success")],
  brand: [cn("bg-brand-soft"), cn("text-brand-soft-foreground")],
};
export const Callout = defineComponent(
  (props: { tone?: "info" | "warning" | "danger" | "success" | "brand"; title?: string; icon?: Content }, { slots }) => () => {
    const [bg, color] = calls[props.tone ?? "info"];
    const icon = part(slots.icon, props.icon);
    const children = part(slots.default);
    return (
      <div class={cn("flex gap-3 rounded-xl px-5 py-3.5 text-sm", bg)}>
        {icon && <span class={cn("mt-px [&_svg]:size-5", color)}>{icon}</span>}
        <div class="min-w-0">
          {props.title && <p class="font-bold">{props.title}</p>}
          {children && <div class={cn(!!props.title && "mt-0.5", "text-foreground/85")}>{children}</div>}
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"icon"> },
);

/* Список внутри карточки: строки с линиями между ними */
export const CardList = box("CardList", "div", cn("divide-y divide-border px-7 pb-3 max-sm:px-5 [[data-slot=card-header]+&]:-mt-2"));
/** С href строка становится ссылкой, с @click кнопкой. */
export const CardRow = defineComponent(
  (props: { href?: string; class?: Cls }, { slots, attrs }) => () => {
    const cls = cn("flex min-h-[60px] w-full items-center gap-3.5 py-2.5 text-left text-base", !!(props.href || attrs.onClick) && "cursor-pointer hover:text-muted-foreground", props.class);
    if (props.href)
      return (
        <Link href={props.href} class={cls}>
          {slots.default?.()}
        </Link>
      );
    if (attrs.onClick)
      return (
        <button type="button" class={cls}>
          {slots.default?.()}
        </button>
      );
    return <div class={cls}>{slots.default?.()}</div>;
  },
  { slots: Object as Parts },
);
/** Серая ссылка в шапке карточки: «Все», «Журнал». */
export const CardLink = defineComponent(
  (props: { href: string }, { slots }) => () => (
    <Link href={props.href} class="text-sm leading-7 font-semibold whitespace-nowrap text-muted-foreground hover:text-foreground">
      {slots.default?.()}
    </Link>
  ),
  { slots: Object as Parts },
);

/** Строка настройки: название с пояснением и действие справа. Несколько строк подряд делятся линией. */
export const SettingRow = defineComponent(
  (props: { title?: Content; description?: Content; class?: Cls }, { slots }) => () => {
    const description = part(slots.description, props.description);
    return (
      <div class={cn("flex min-h-16 items-center gap-4 border-border py-3 not-first:border-t", props.class)}>
        <span class="min-w-0 flex-1">
          <span class="block text-sm font-semibold">{part(slots.title, props.title)}</span>
          {description && <span class="mt-0.5 block text-sm text-muted-foreground">{description}</span>}
        </span>
        {slots.default?.()}
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);
