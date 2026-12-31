import { defineComponent, onMounted, onUnmounted, shallowRef, watch } from "vue";
import { ArrowRight, Plus, Star } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Avatar } from "./badge";
import { Link } from "./link";
import { useUiText } from "./locale";
import { Dialog, DialogBody, DialogContent, DialogHeader } from "./overlay";

const panel = cn("relative bg-surface text-foreground");

/** Серая плашка без рамки. Со ссылкой темнеет при наведении. */
export const Panel = defineComponent(
  (props: { href?: string; class?: Cls }, { slots }) => () =>
    props.href ? (
      <Link {...{ "data-panel": "" }} href={props.href} class={cn(panel, "block p-6 transition-opacity hover:opacity-90", props.class)}>
        {slots.default?.()}
      </Link>
    ) : (
      <div data-panel="" class={cn(panel, "p-6", props.class)}>
        {slots.default?.()}
      </div>
    ),
  { slots: Object as Parts },
);

/** Карточка: картинка сверху, заголовок и подпись. */
export const Card = defineComponent(
  (props: { image?: string; imageAlt?: string; title?: Content; description?: Content; href?: string; class?: Cls }, { slots }) => () => {
    const description = part(slots.description, props.description);
    return (
      <Panel href={props.href} class={cn("flex flex-col p-0", props.class)}>
        {props.image && <img src={props.image} alt={props.imageAlt ?? ""} class="block aspect-video w-full object-cover" loading="lazy" />}
        <div class="grid flex-1 content-start gap-2 p-6">
          <h3 class="type-display text-xl leading-tight font-medium">{part(slots.title, props.title)}</h3>
          {description && <p class="leading-[1.6] text-muted-foreground">{description}</p>}
          {slots.default?.()}
        </div>
      </Panel>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

/**
 * Возможность: при наведении лицо карточки уходит вверх и появляется текст.
 * Если передать details, внизу появится «+», и карточка откроет окно с подробностями.
 */
export const FeatureCard = defineComponent(
  (props: { icon?: Content; title: string; text?: Content; details?: Content; class?: Cls }, { slots }) => {
    const t = useUiText();
    const open = shallowRef(false);
    const face = cn("transition duration-300 ease-out [grid-area:1/1]");
    return () => {
      const icon = part(slots.icon, props.icon);
      const text = part(slots.text, props.text);
      const details = slots.details || props.details;
      return (
        <div data-panel="" class={cn(panel, "group p-6", !!details && "pb-[68px]", props.class)}>
          <div class="grid gap-4 [@media(hover:none)]:gap-3">
            <div
              class={cn(
                "grid content-start gap-4",
                !!text && cn(face, "[@media(hover:hover)]:group-focus-within:-translate-y-4 [@media(hover:hover)]:group-focus-within:opacity-0 [@media(hover:hover)]:group-hover:-translate-y-4 [@media(hover:hover)]:group-hover:opacity-0 [@media(hover:none)]:[grid-area:auto]"),
              )}
            >
              {icon && <span class="grid size-[60px] place-items-center text-brand [&>img]:size-full [&>img]:object-contain [&>svg]:size-12 [&>svg]:stroke-[1.25]">{icon}</span>}
              <h3 class="type-display text-2xl leading-tight font-medium">{props.title}</h3>
            </div>
            {text && (
              <div
                class={cn(
                  "leading-[1.6]",
                  face,
                  "[@media(hover:hover)]:translate-y-4 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:none)]:text-muted-foreground [@media(hover:none)]:[grid-area:auto]",
                )}
              >
                {text}
              </div>
            )}
          </div>
          {details && [
            <span aria-hidden="true" class="absolute right-5 bottom-5 grid size-10 place-items-center rounded-full bg-foreground text-background">
              <Plus class="size-5" />
            </span>,
            <button type="button" aria-label={`${props.title}: ${t.value.more}`} onClick={() => (open.value = true)} class="absolute inset-0 cursor-pointer hover:bg-current/5" />,
            <Dialog open={open.value} onUpdate:open={(v: boolean) => (open.value = v)}>
              <DialogContent>
                <DialogHeader title={props.title} />
                <DialogBody>{part(slots.details, props.details)}</DialogBody>
              </DialogContent>
            </Dialog>,
          ]}
        </div>
      );
    };
  },
  { slots: Object as Parts<"icon" | "text" | "details"> },
);

/** Число, которое досчитывает до значения, когда попадает на экран: 1500 мс, один раз. «24/7» и «ISO 9001» не считает. */
export const CountUp = defineComponent((props: { value: string }) => {
  const el = shallowRef<HTMLElement>();
  const shown = shallowRef(props.value);
  let stop = () => {};
  const run = () => {
    stop();
    const { value } = props;
    shown.value = value;
    const m = /^(\D*)(\d[\d\s]*)([^\d/]*)$/.exec(value);
    if (!el.value || !m || /[a-zа-яё]\s*$/i.test(m[1]) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [, before, digits, after] = m;
    const space = /\d\s\d/.test(digits);
    const total = Number(digits.replace(/\s/g, ""));
    const tail = /\s$/.test(digits) ? " " : "";
    let frame = 0;
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const k = Math.min(1, (now - start) / 1500);
          const n = Math.round(total * (1 - (1 - k) ** 3));
          shown.value = k === 1 ? value : before + (space ? n.toLocaleString("ru-RU") : n) + tail + after;
          if (k < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.3 },
    );
    seen.observe(el.value);
    stop = () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
    };
  };
  onMounted(run);
  onUnmounted(() => stop());
  watch(() => props.value, run);
  return () => (
    <span ref={el} class="tabular-nums">
      {shown.value}
    </span>
  );
});

/** Цифра о компании с иконкой в белом квадрате. */
export const Stat = defineComponent(
  (props: { icon?: Content; value: string; label?: Content; class?: Cls }, { slots }) => () => {
    const icon = part(slots.icon, props.icon);
    return (
      <div data-panel="" class={cn(panel, "flex items-center gap-5 p-5", props.class)}>
        {icon && <span class="grid size-20 shrink-0 place-items-center bg-background text-brand min-[481px]:size-32 [&>img]:size-3/5 [&>img]:object-contain [&>svg]:size-3/5 [&>svg]:stroke-[1.25]">{icon}</span>}
        <div class="min-w-0">
          <p class="mb-1.5 text-[clamp(20px,2vw,24px)] leading-tight font-medium">
            <CountUp value={props.value} />
          </p>
          <p class="leading-normal text-muted-foreground">{part(slots.label, props.label)}</p>
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"icon" | "label"> },
);

const linkCols = { 2: cn("md:grid-cols-2"), 3: cn("md:grid-cols-2 lg:grid-cols-3"), 4: cn("sm:grid-cols-2 lg:grid-cols-4") };
/** Карточки «Рекомендуем»: стоят вплотную с общей рамкой. Кладите LinkCard внутрь LinkCards. */
export const LinkCards = defineComponent(
  (props: { columns?: 2 | 3 | 4; class?: Cls }, { slots }) => () => <div class={cn("grid pr-px pb-px", linkCols[props.columns ?? 4], props.class)}>{slots.default?.()}</div>,
  { slots: Object as Parts },
);
export const LinkCard = defineComponent(
  (props: { href: string; image?: string; imageAlt?: string; label?: Content; title?: Content; class?: Cls }, { slots }) => () => {
    const label = part(slots.label, props.label);
    return (
      <Link href={props.href} class={cn("group -mr-px -mb-px flex gap-3 border border-border p-5 transition-colors hover:bg-current/5", props.class)}>
        <span class="flex min-h-28 min-w-0 flex-1 flex-col">
          {label && <span class="mb-1.5 text-[13px] text-muted-foreground">{label}</span>}
          <span class="mb-4 text-lg leading-tight font-medium">{part(slots.title, props.title)}</span>
          <ArrowRight aria-hidden="true" class="mt-auto size-6 text-brand transition-transform group-hover:translate-x-1" stroke-width={1.5} />
        </span>
        {props.image && <img src={props.image} alt={props.imageAlt ?? ""} loading="lazy" class="aspect-square w-2/5 max-w-38 shrink-0 self-start object-cover" />}
      </Link>
    );
  },
  { slots: Object as Parts<"label" | "title"> },
);

export const PartnerLogo = defineComponent((props: { name: string; image?: string; href?: string; class?: Cls }) => () => {
  const cls = cn("flex aspect-3/2 items-center justify-center border border-border bg-surface p-6 text-center text-sm text-muted-foreground transition-opacity", !!props.href && "hover:opacity-80", props.class);
  const inner = props.image ? <img src={props.image} alt={props.name} loading="lazy" class="size-full min-h-0 object-contain" /> : props.name;
  return props.href ? (
    <a href={props.href} target="_blank" rel="noopener noreferrer" class={cls}>
      {inner}
    </a>
  ) : (
    <div class={cls}>{inner}</div>
  );
});

export const PersonCard = defineComponent((props: { name: string; role?: Content; photo?: string; class?: Cls }) => () => (
  <figure class={cn("m-0 grid content-start gap-4", props.class)}>
    <span class="grid aspect-3/4 place-items-center overflow-hidden bg-surface">{props.photo ? <img src={props.photo} alt={props.name} loading="lazy" class="size-full min-h-0 object-cover" /> : <Avatar name={props.name} size={96} />}</span>
    <figcaption>
      <p class="text-xl leading-tight font-medium">{props.name}</p>
      {props.role && <p class="mt-1 text-[15px] text-muted-foreground">{draw(props.role)}</p>}
    </figcaption>
  </figure>
));

export const QuoteCard = defineComponent(
  (props: { name: string; role?: Content; photo?: string; rating?: number; class?: Cls }, { slots }) => {
    const t = useUiText();
    return () => (
      <figure data-panel="" class={cn(panel, "m-0 flex flex-col gap-4 p-6", props.class)}>
        {props.rating != null && (
          <span role="img" aria-label={`${t.value.rating}: ${props.rating}/5`} class="flex gap-1 text-brand">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} aria-hidden="true" class={cn("size-5", n <= props.rating! ? "fill-current" : "opacity-35")} stroke-width={1.5} />
            ))}
          </span>
        )}
        <blockquote class="m-0 flex-1 leading-[1.6]">{slots.default?.()}</blockquote>
        <figcaption class="flex items-center gap-3 border-t border-border pt-4">
          <Avatar name={props.name} src={props.photo} />
          <span>
            <span class="block font-medium">{props.name}</span>
            {props.role && <span class="block text-[15px] text-muted-foreground">{draw(props.role)}</span>}
          </span>
        </figcaption>
      </figure>
    );
  },
  { slots: Object as Parts },
);
