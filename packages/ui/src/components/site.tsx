import { defineComponent, h, onMounted, onUnmounted, shallowRef, useId, watch } from "vue";
import { Check, ChevronLeft, ChevronRight, Download, FileText, Share2, X } from "@lucide/vue";
import { cn, titleFont } from "../lib/utils";
import { box, draw, nodes, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Button } from "./button";
import { isUzPhone, PhoneInput } from "./controls";
import { Rating } from "./data";
import { Input } from "./input";
import { useUiText } from "./locale";
import { Avatar } from "./misc";
import { ArrowLink, SmartLink } from "./navigation";

/* ---------- Детали страниц сайта ----------
   Из них собираются секции: сетка, заголовки, карточки, цитата, файл, форма. */

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Container = box("Container", "div", cn("mx-auto w-full max-w-[1200px] px-4 md:px-6"));

export const Section = defineComponent(
  (props: { tone?: "plain" | "surface" | "dark"; class?: Cls }, { slots }) => () => (
    <section class={cn("py-10 md:py-16", props.tone === "surface" && "bg-surface-2", props.tone === "dark" && "dark bg-background text-foreground", props.class)}>{slots.default?.()}</section>
  ),
  { slots: Object as Parts },
);

const headingSizes = {
  1: cn("text-[clamp(30px,4vw,48px)] leading-[1.1] font-bold"),
  2: cn("text-[clamp(24px,3vw,36px)] leading-[1.15] font-bold"),
  3: cn("text-[clamp(20px,2.2vw,26px)] leading-[1.25] font-bold"),
  4: cn("text-lg leading-[1.3] font-bold"),
};
export const Heading = defineComponent(
  (props: { level?: 1 | 2 | 3 | 4; class?: Cls }, { slots }) => () => h(`h${props.level ?? 2}`, { class: cn("font-display tracking-tight text-balance", headingSizes[props.level ?? 2], props.class) }, slots.default?.()),
  { slots: Object as Parts },
);

export const SectionHeader = defineComponent(
  (props: { title?: Content; description?: Content; link?: { label: Content; href: string; external?: boolean }; class?: Cls }, { slots }) => () => {
    const description = part(slots.description, props.description);
    return (
      <div class={cn("mb-8 flex flex-wrap items-end justify-between gap-4", props.class)}>
        <div class="min-w-0">
          <Heading level={2}>{part(slots.title, props.title)}</Heading>
          {description && <p class="mt-2 max-w-2xl text-base text-muted-foreground">{description}</p>}
        </div>
        {props.link && (
          <ArrowLink href={props.link.href} external={props.link.external}>
            {draw(props.link.label)}
          </ArrowLink>
        )}
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

/** Текст статьи: абзацы, списки, ссылки, таблицы, код внутри одного контейнера. */
export const Prose = box(
  "Prose",
  "div",
  cn(
    "max-w-[70ch] text-base leading-[1.65] [&>*+*]:mt-4 [&_a]:text-brand-soft-foreground [&_a]:underline [&_a]:underline-offset-4 [&_code]:rounded-xs [&_code]:bg-surface-2 [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_img]:rounded-xl [&_li+li]:mt-1 [&_mark]:bg-brand-soft [&_mark]:text-inherit [&_ol]:list-decimal [&_ol]:pl-6 [&_td]:border [&_td]:border-border [&_td]:p-2.5 [&_th]:border [&_th]:border-border [&_th]:bg-surface [&_th]:p-2.5 [&_th]:text-left [&_ul]:list-disc [&_ul]:pl-6",
  ),
);

/* ---------- Карточки ---------- */
const panelClass = cn("overflow-hidden rounded-2xl bg-card");
const linkClass = cn("group block rounded-2xl outline-none transition-shadow hover:shadow-pop focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring");

const MaybeLink = defineComponent(
  (props: { href?: string; external?: boolean; class?: Cls }, { slots }) => () =>
    props.href ? (
      <SmartLink href={props.href} external={props.external} class={cn(linkClass, props.class)}>
        {slots.default?.()}
      </SmartLink>
    ) : (
      <div class={cn(props.class)}>{slots.default?.()}</div>
    ),
  { slots: Object as Parts },
);

const mediaBox = {
  vertical: [cn("flex-col"), cn("flex-col-reverse")],
  horizontal: [cn("flex-col sm:flex-row"), cn("flex-col sm:flex-row-reverse")],
  compact: [cn("items-center gap-4 p-4"), cn("items-center gap-4 p-4 flex-row-reverse")],
};
const mediaImage = {
  vertical: cn("aspect-[16/9] w-full object-cover"),
  horizontal: cn("aspect-[16/9] w-full object-cover sm:aspect-auto sm:w-2/5"),
  compact: cn("size-12 rounded-md object-contain"),
};
/** layout: vertical с картинкой сверху, horizontal сбоку, compact с маленькой иконкой сбоку. */
export const MediaCard = defineComponent(
  (props: { title?: Content; description?: Content; image?: string; imageAlt?: string; layout?: "vertical" | "horizontal" | "compact"; imagePosition?: "start" | "end"; href?: string; external?: boolean; class?: Cls }, { slots }) => () => {
    const { layout = "vertical" } = props;
    const small = layout === "compact";
    const description = part(slots.description, props.description);
    const children = part(slots.default);
    return (
      <MaybeLink href={props.href} external={props.external} class={cn("h-full", props.class)}>
        <article class={cn(panelClass, "flex h-full", mediaBox[layout][props.imagePosition === "end" ? 1 : 0])}>
          {props.image && <img src={props.image} alt={props.imageAlt ?? ""} loading="lazy" class={cn("block shrink-0", mediaImage[layout])} />}
          <div class={cn("min-w-0 flex-1", !small && "p-5")}>
            <h3 class={cn("type-display", small ? "text-[15px]" : "text-lg leading-snug", props.href && "group-hover:text-brand-soft-foreground")}>{part(slots.title, props.title)}</h3>
            {description && <p class={cn("text-muted-foreground", small ? "text-[13px]" : "mt-1.5 text-[15px] leading-relaxed")}>{description}</p>}
            {children && <div class="mt-4">{children}</div>}
          </div>
        </article>
      </MaybeLink>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

export const NewsCard = defineComponent(
  (props: { title?: Content; excerpt?: Content; image?: string; date?: Content; href: string; layout?: "vertical" | "row"; class?: Cls }, { slots }) => () => {
    const row = props.layout === "row";
    const excerpt = part(slots.excerpt, props.excerpt);
    return (
      <SmartLink href={props.href} class={cn("group flex rounded-xl outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring", row ? "gap-4" : cn(panelClass, "h-full flex-col transition-shadow hover:shadow-pop"), props.class)}>
        {props.image && <img src={props.image} alt="" loading="lazy" class={cn("block shrink-0 object-cover", row ? "aspect-[16/9] w-2/5 rounded-lg" : "aspect-[2/1] w-full")} />}
        <div class={cn("min-w-0", !row && "p-5")}>
          {props.date && <p class="mb-1 text-[13px] text-muted-foreground">{draw(props.date)}</p>}
          <h3 class={cn("type-display group-hover:text-brand-soft-foreground", row ? "text-base leading-snug" : "text-xl leading-tight")}>{part(slots.title, props.title)}</h3>
          {excerpt && <p class="mt-1.5 line-clamp-2 text-[15px] text-muted-foreground">{excerpt}</p>}
        </div>
      </SmartLink>
    );
  },
  { slots: Object as Parts<"title" | "excerpt"> },
);

export const PersonCard = defineComponent(
  (props: { name: string; role?: Content; photo?: string }, { slots }) => () => (
    <article>
      {props.photo ? (
        <img src={props.photo} alt={props.name} loading="lazy" class="block aspect-[3/4] w-full rounded-xl bg-surface-2 object-cover" />
      ) : (
        <div class="flex aspect-[3/4] w-full items-center justify-center rounded-xl bg-surface-2">
          <Avatar name={props.name} size={88} />
        </div>
      )}
      <h3 class={cn("mt-3 text-lg leading-tight", titleFont(props.name))}>{props.name}</h3>
      {props.role && <p class="mt-0.5 text-[15px] text-muted-foreground">{draw(props.role)}</p>}
      {slots.default?.()}
    </article>
  ),
  { slots: Object as Parts },
);

export const ReviewCard = defineComponent(
  (props: { author: string; role?: Content; avatar?: string; rating?: number; class?: Cls }, { slots }) => () => (
    <article class={cn(panelClass, "flex h-full flex-col gap-4 p-5", props.class)}>
      {props.rating !== undefined && <Rating value={props.rating} />}
      <blockquote class="flex-1 text-[15px] leading-relaxed">{slots.default?.()}</blockquote>
      <footer class="flex items-center gap-3 border-t border-border pt-4">
        <Avatar name={props.author} src={props.avatar} size={44} />
        <div class="min-w-0">
          <p class="truncate text-sm font-semibold">{props.author}</p>
          {props.role && <p class="truncate text-[13px] text-muted-foreground">{draw(props.role)}</p>}
        </div>
      </footer>
    </article>
  ),
  { slots: Object as Parts },
);

export const LogoTile = defineComponent((props: { name: string; logo?: string; href?: string; class?: Cls }) => () => (
  <MaybeLink href={props.href} external class={props.class}>
    <div class={cn(panelClass, "flex aspect-[3/2] items-center justify-center p-6")}>
      {props.logo ? <img src={props.logo} alt={props.name} loading="lazy" class="max-h-full max-w-full object-contain" /> : <span class="text-center text-sm font-semibold text-muted-foreground">{props.name}</span>}
    </div>
  </MaybeLink>
));

/* ---------- Цифры ---------- */

/** Число в начале строки растёт от нуля, когда попадает на экран: «150+», «50 млн», «99%». */
export const CountUp = defineComponent((props: { value: string; duration?: number; class?: Cls }) => {
  const el = shallowRef<HTMLElement>();
  const shown = shallowRef(props.value);
  let stop = () => {};
  const run = () => {
    stop();
    const { value, duration = 1500 } = props;
    shown.value = value;
    const m = value.trim().match(/^(\d[\d\s]*)(.*)$/);
    const num = m ? Number(m[1].replace(/\s/g, "")) : 0;
    // Дробные числа и «меньше движения» в системе показываем сразу.
    if (!m || !num || /^[.,]\d/.test(m[2]) || !el.value || calm()) return;
    const grouped = /\d\s\d/.test(m[1]);
    const tail = (m[1].match(/\s+$/)?.[0] ?? "") + m[2];
    const show = (n: number) => (shown.value = (grouped ? new Intl.NumberFormat("ru-RU").format(n) : String(n)) + tail);
    show(0);
    let frame = 0;
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        seen.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min((now - start) / duration, 1);
          if (p >= 1) return void (shown.value = value);
          show(Math.round(num * (1 - (1 - p) ** 3)));
          frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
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
  watch(() => [props.value, props.duration], run);
  return () => (
    <span ref={el} class={cn("tabular-nums", props.class)}>
      {shown.value}
    </span>
  );
});

export const StatTile = defineComponent(
  (props: { value: string; label?: Content; icon?: Content; class?: Cls }, { slots }) => () => {
    const icon = part(slots.icon, props.icon);
    return (
      <div class={cn(panelClass, "flex items-center gap-4 p-5", props.class)}>
        {icon && <div class="flex size-14 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground [&_svg]:size-7">{icon}</div>}
        <div class="min-w-0">
          <p class="font-display text-[28px] leading-tight type-display">
            <CountUp value={props.value} />
          </p>
          <p class="mt-0.5 text-[15px] text-muted-foreground">{part(slots.label, props.label)}</p>
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"label" | "icon"> },
);

/* ---------- Цитата, список с галочками, файл ---------- */
export const Quote = defineComponent(
  (props: { author?: Content; class?: Cls }, { slots }) => () => (
    <figure class={cn("rounded-xl bg-brand-soft px-6 py-5", props.class)}>
      <blockquote class="font-display text-xl leading-snug font-bold">{slots.default?.()}</blockquote>
      {props.author && <figcaption class="mt-3 text-sm text-foreground-2">{draw(props.author)}</figcaption>}
    </figure>
  ),
  { slots: Object as Parts },
);

export const CheckList = defineComponent((props: { items: Content[]; class?: Cls }) => () => (
  <ul class={cn("grid gap-2.5 text-base", props.class)}>
    {props.items.map((it, i) => (
      <li key={i} class="flex items-start gap-3">
        <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand-soft-foreground">
          <Check class="size-3" stroke-width={3} />
        </span>
        <span class="min-w-0">{draw(it)}</span>
      </li>
    ))}
  </ul>
));

export function formatBytes(bytes: number) {
  const units = ["Б", "КБ", "МБ", "ГБ"];
  let size = bytes;
  let i = 0;
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024;
    i++;
  }
  return `${i ? size.toFixed(1).replace(".0", "").replace(".", ",") : size} ${units[i]}`;
}

export const FileLink = defineComponent((props: { name: string; href: string; /** Размер в байтах. */ size?: number; class?: Cls }) => () => (
  <a href={props.href} target="_blank" rel="noopener noreferrer" class={cn("group flex items-center gap-3 rounded-xl bg-control p-3 transition-colors hover:bg-control-hover", props.class)}>
    <span class="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-2 text-foreground-2">
      <FileText class="size-5" />
    </span>
    <span class="min-w-0 flex-1">
      <span class="block truncate text-sm font-semibold">{props.name}</span>
      {props.size !== undefined && <span class="block text-[13px] text-muted-foreground">{formatBytes(props.size)}</span>}
    </span>
    <Download class="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
  </a>
));

/* ---------- Карусель: каждый элемент слота становится слайдом ---------- */
export const Carousel = defineComponent(
  (props: { /** Автолистание, мс. */ interval?: number; label?: string; class?: Cls }, { slots }) => {
    const t = useUiText();
    const track = shallowRef<HTMLElement>();
    const index = shallowRef(0);
    const paused = shallowRef(false);
    const count = shallowRef(0);
    const go = (i: number) => {
      const el = track.value;
      if (el) el.scrollTo({ left: ((i + count.value) % count.value) * el.clientWidth, behavior: calm() ? "auto" : "smooth" });
    };
    let timer: ReturnType<typeof setTimeout> | undefined;
    const plan = () => {
      clearTimeout(timer);
      if (props.interval && !paused.value && count.value > 1 && !calm()) timer = setTimeout(() => go(index.value + 1), props.interval);
    };
    onMounted(plan);
    onUnmounted(() => clearTimeout(timer));
    watch([index, paused, count, () => props.interval], plan, { flush: "post" });
    const arrow = cn("absolute top-1/2 flex size-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-border bg-card/90 text-foreground shadow-pop hover:bg-card");
    return () => {
      const slides = nodes(slots.default?.());
      count.value = slides.length;
      return (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={props.label}
          class={cn("relative", props.class)}
          onMouseenter={() => (paused.value = true)}
          onMouseleave={() => (paused.value = false)}
          onFocusin={() => (paused.value = true)}
          onFocusout={() => (paused.value = false)}
        >
          <div
            ref={track}
            onScroll={(e) => {
              const el = e.currentTarget as HTMLElement;
              index.value = Math.round(el.scrollLeft / el.clientWidth);
            }}
            class="flex snap-x snap-mandatory overflow-x-auto rounded-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {slides.map((s, i) => (
              <div key={i} role="group" aria-label={`${t.value.slide} ${i + 1} / ${slides.length}`} inert={i !== index.value} class="w-full shrink-0 snap-center">
                {s}
              </div>
            ))}
          </div>
          {slides.length > 1 && [
            <button type="button" aria-label={t.value.prevSlide} onClick={() => go(index.value - 1)} class={cn(arrow, "left-3")}>
              <ChevronLeft class="size-5" />
            </button>,
            <button type="button" aria-label={t.value.nextSlide} onClick={() => go(index.value + 1)} class={cn(arrow, "right-3")}>
              <ChevronRight class="size-5" />
            </button>,
            <div class="mt-3 flex justify-center">
              {slides.map((_, i) => (
                <button key={i} type="button" aria-label={`${t.value.slide} ${i + 1}`} aria-current={i === index.value || undefined} onClick={() => go(i)} class="group cursor-pointer p-1.5">
                  <span class={cn("block h-1.5 rounded-full transition-all", i === index.value ? "w-6 bg-brand" : "w-1.5 bg-border-strong group-hover:bg-muted-foreground")} />
                </button>
              ))}
            </div>,
          ]}
        </div>
      );
    };
  },
  { slots: Object as Parts },
);

/* ---------- Поделиться ---------- */
export const ShareButton = defineComponent((props: { title: string; url?: string }) => {
  const t = useUiText();
  const copied = shallowRef(false);
  const share = async () => {
    const target = props.url ?? window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: props.title, url: target });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // человек сам закрыл окно
      }
    }
    try {
      await navigator.clipboard.writeText(target);
      copied.value = true;
      setTimeout(() => (copied.value = false), 2000);
    } catch {
      // буфер обмена запрещён браузером
    }
  };
  return () => (
    <Button variant="outline" size="sm" {...{ onClick: share }}>
      {copied.value ? <Check class="text-success" /> : <Share2 />}
      <span aria-live="polite">{copied.value ? t.value.linkCopied : t.value.share}</span>
    </Button>
  );
});

/* ---------- Согласие на cookie (хранение решения на стороне сайта) ----------
   События accept, decline и close. Крестик есть, только когда слушают close. */
export const CookieBanner = defineComponent(
  (props: { open: boolean; title?: Content; policyHref?: string; onAccept?: () => void; onDecline?: () => void; onClose?: () => void; class?: Cls }, { slots }) => {
    const t = useUiText();
    const id = useId();
    return () => {
      if (!props.open) return null;
      return (
        <div role="region" aria-labelledby={id} class={cn("fixed inset-x-4 bottom-4 z-50 rounded-2xl bg-popover p-5 shadow-modal sm:left-auto sm:w-[400px]", props.class)}>
          <div class="flex items-start justify-between gap-3">
            <h2 id={id} class="font-display text-base type-display">
              {part(slots.title, props.title) ?? t.value.cookieTitle}
            </h2>
            {props.onClose && (
              <button type="button" onClick={() => props.onClose?.()} aria-label={t.value.close} class="-m-1 cursor-pointer rounded-xs p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground">
                <X class="size-4" />
              </button>
            )}
          </div>
          <p class="mt-1.5 text-sm text-muted-foreground">
            {part(slots.default) ?? t.value.cookieText}{" "}
            {props.policyHref && (
              <a href={props.policyHref} class="text-brand-soft-foreground underline underline-offset-4">
                {t.value.learnMore}
              </a>
            )}
          </p>
          <div class="mt-4 grid grid-cols-2 gap-2">
            <Button variant="outline" {...{ onClick: () => props.onDecline?.() }}>
              {t.value.decline}
            </Button>
            <Button {...{ onClick: () => props.onAccept?.() }}>{t.value.accept}</Button>
          </div>
        </div>
      );
    };
  },
  { slots: Object as Parts<"title"> },
);

/* ---------- Форма обратного звонка ----------
   @submit возвращает Promise: пока он не завершён, кнопка крутится. Ошибка с message покажется под формой. */
export const CallbackForm = defineComponent(
  (
    props: {
      title?: Content;
      description?: Content;
      submitLabel?: Content;
      successText?: Content;
      /** website: поле-ловушка, человек его не видит, заполненное значит бот. */
      onSubmit: (data: { name: string; phone: string; website: string }) => Promise<void> | void;
      class?: Cls;
    },
    { slots },
  ) => {
    const t = useUiText();
    const name = shallowRef("");
    const phone = shallowRef("");
    const website = shallowRef("");
    const state = shallowRef<"idle" | "sending" | "sent">("idle");
    const error = shallowRef("");
    const badPhone = shallowRef(false);
    const send = async (e: Event) => {
      e.preventDefault();
      if (state.value === "sending") return;
      if (!isUzPhone(phone.value)) return void (badPhone.value = true);
      error.value = "";
      state.value = "sending";
      try {
        await props.onSubmit({ name: name.value.trim(), phone: phone.value, website: website.value });
        state.value = "sent";
      } catch (err) {
        error.value = (err instanceof Error && err.message) || t.value.sendError;
        state.value = "idle";
      }
    };
    return () => {
      if (state.value === "sent")
        return (
          <div role="status" class={cn("flex flex-col items-center gap-3 rounded-xl bg-success-soft px-6 py-10 text-center", props.class)}>
            <span class="flex size-12 items-center justify-center rounded-full bg-card text-success">
              <Check class="size-6" />
            </span>
            <p class="text-base font-semibold">{part(slots.successText, props.successText) ?? t.value.sent}</p>
          </div>
        );
      const title = part(slots.title, props.title);
      const description = part(slots.description, props.description);
      return (
        <form class={cn("grid gap-3", props.class)} onSubmit={send}>
          {(title || description) && (
            <div class="mb-1">
              {title && <Heading level={3}>{title}</Heading>}
              {description && <p class="mt-1.5 text-[15px] text-muted-foreground">{description}</p>}
            </div>
          )}
          <Input {...{ required: true, maxlength: 120, autocomplete: "name", "aria-label": t.value.name, placeholder: t.value.name }} modelValue={name.value} onUpdate:modelValue={(v) => (name.value = String(v))} class="h-11" />
          <PhoneInput
            {...{ required: true, "aria-label": t.value.phone, "aria-invalid": badPhone.value || undefined }}
            modelValue={phone.value}
            onUpdate:modelValue={(v) => {
              phone.value = v;
              badPhone.value = false;
            }}
            class="h-11"
          />
          <input tabindex={-1} autocomplete="off" aria-hidden="true" value={website.value} onInput={(e) => (website.value = (e.target as HTMLInputElement).value)} name="website" class="absolute -left-[9999px] size-px" />
          <Button {...{ type: "submit" }} size="lg" loading={state.value === "sending"}>
            {part(slots.submitLabel, props.submitLabel) ?? t.value.send}
          </Button>
          {error.value && (
            <p role="alert" class="text-[13px] text-danger">
              {error.value}
            </p>
          )}
        </form>
      );
    };
  },
  { slots: Object as Parts<"title" | "description" | "submitLabel" | "successText"> },
);
