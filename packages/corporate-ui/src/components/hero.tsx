import { defineComponent, onMounted, onUnmounted, shallowRef, watch } from "vue";
import { cn } from "../lib/utils";
import { nodes, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Container } from "./layout";
import { useUiText } from "./locale";

/** Первый экран: заголовок слева сверху, описание и две широкие кнопки внизу, картинка справа.
    В слот actions обычно кладут две кнопки Button arrow size="lg": встают рядом равной ширины. */
export const Hero = defineComponent(
  (props: { title?: Content; description?: Content; image?: string; imageAlt?: string; /** Заголовок одним цветом, без оранжевого градиента. */ plainTitle?: boolean; tone?: "plain" | "surface" | "dark"; class?: Cls }, { slots }) => () => {
    const { image, tone = "plain" } = props;
    const boxed = tone !== "plain";
    const description = part(slots.description, props.description);
    const actions = part(slots.actions);
    return (
      <Container>
        <div class={cn("grid overflow-hidden", image ? "gap-8 md:min-h-[592px] md:grid-cols-2 md:gap-0" : "py-6", boxed ? "bg-surface" : "py-10", tone === "dark" && "dark bg-background text-foreground", props.class)}>
          <div class={cn("flex min-w-0 flex-col justify-between gap-14", boxed ? "p-6 md:p-12" : "md:py-5")}>
            <h1 class={cn("type-display m-0 pb-[.1em] text-[30px] leading-[1.15] whitespace-pre-line md:text-4xl xl:text-5xl", !props.plainTitle && "text-brand-gradient")}>{part(slots.title, props.title)}</h1>
            <div class="grid gap-6">
              {description && <div class="max-w-3xl text-lg leading-[1.3] md:text-xl xl:text-2xl">{description}</div>}
              {actions && <div class="grid gap-2 sm:grid-cols-2 [&>*]:w-full">{actions}</div>}
            </div>
          </div>
          {image && (
            <div class={cn("min-w-0", boxed ? "min-h-72" : "md:pl-12")}>
              <img src={image} alt={props.imageAlt ?? ""} class={cn("block size-full object-cover", !boxed && "aspect-video md:aspect-13/9")} />
            </div>
          )}
        </div>
      </Container>
    );
  },
  { slots: Object as Parts<"title" | "description" | "actions"> },
);

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Несколько первых экранов по очереди: 6 секунд, пауза при наведении и фокусе, листается пальцем. Каждый элемент слота становится экраном. */
export const HeroSlider = defineComponent(
  (props: { interval?: number; class?: Cls }, { slots }) => {
    const t = useUiText();
    const track = shallowRef<HTMLElement>();
    const now = shallowRef(0);
    const paused = shallowRef(false);
    const count = shallowRef(0);
    const go = (i: number) => track.value?.scrollTo({ left: track.value.clientWidth * i, behavior: calm() ? "auto" : "smooth" });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const plan = () => {
      clearTimeout(timer);
      if (!paused.value && count.value > 1 && !calm()) timer = setTimeout(() => go((now.value + 1) % count.value), props.interval ?? 6000);
    };
    onMounted(plan);
    onUnmounted(() => clearTimeout(timer));
    watch([now, paused, count, () => props.interval], plan, { flush: "post" });
    return () => {
      const slides = nodes(slots.default?.());
      count.value = slides.length;
      return (
        <div
          role="region"
          aria-roledescription="carousel"
          aria-label={t.value.slides}
          class={cn("relative", props.class)}
          onMouseenter={() => (paused.value = true)}
          onMouseleave={() => (paused.value = false)}
          onFocusin={() => (paused.value = true)}
          onFocusout={() => (paused.value = false)}
        >
          <div
            ref={track}
            class="flex snap-x snap-mandatory overflow-x-auto scrollbar-none"
            onScroll={(e) => {
              const el = e.currentTarget as HTMLElement;
              now.value = Math.round(el.scrollLeft / el.clientWidth);
            }}
          >
            {slides.map((s, i) => (
              <div key={i} role="group" aria-label={`${t.value.slide} ${i + 1}/${slides.length}`} inert={i !== now.value} class="w-full min-w-0 shrink-0 snap-start pb-8">
                {s}
              </div>
            ))}
          </div>
          {slides.length > 1 && (
            <div class="absolute bottom-2 left-1/2 flex -translate-x-1/2">
              {slides.map((_, i) => (
                <button key={i} type="button" aria-label={`${t.value.slide} ${i + 1}`} aria-current={i === now.value || undefined} onClick={() => go(i)} class="group cursor-pointer px-1 py-2">
                  <span class="block h-2 w-2 rounded-full bg-foreground/35 transition-all group-aria-current:w-6 group-aria-current:bg-foreground/75" />
                </button>
              ))}
            </div>
          )}
        </div>
      );
    };
  },
  { slots: Object as Parts },
);

/** Витрина: фото на половину ширины, рядом текст и светлая плашка со ссылкой в углу (слот action). */
export const Showcase = defineComponent(
  (props: { image: string; imageAlt?: string; eyebrow?: Content; title?: Content; description?: Content; reverse?: boolean; tone?: "dark" | "light"; class?: Cls }, { slots }) => () => {
    const eyebrow = part(slots.eyebrow, props.eyebrow);
    const description = part(slots.description, props.description);
    const action = part(slots.action);
    return (
      <div class={cn("flex flex-col overflow-hidden md:min-h-[528px]", props.reverse ? "md:flex-row-reverse" : "md:flex-row", props.tone === "light" ? "bg-surface text-foreground" : "dark bg-footer text-footer-foreground", props.class)}>
        <div class="relative aspect-video md:aspect-auto md:w-1/2">
          <img src={props.image} alt={props.imageAlt ?? ""} loading="lazy" class="absolute inset-0 size-full object-cover" />
        </div>
        <div class="flex min-w-0 flex-1 flex-col">
          <div class="grid gap-2 p-5 md:p-10">
            {eyebrow && <p class="text-[19px] font-medium text-brand">{eyebrow}</p>}
            <h2 class="type-display text-[clamp(28px,3.2vw,44px)] leading-[1.15] whitespace-pre-line">{part(slots.title, props.title)}</h2>
            {description && <div class="mt-4 text-[clamp(16px,1.5vw,20px)] leading-[1.5] opacity-70">{description}</div>}
          </div>
          {action && (
            <div class="mt-auto ml-auto [&>*]:flex [&>*]:h-32 [&>*]:w-72 [&>*]:max-w-full [&>*]:items-end [&>*]:justify-end [&>*]:gap-2 [&>*]:bg-current/9 [&>*]:px-6 [&>*]:py-4 [&>*]:text-xl [&>*]:transition-colors [&>*:hover]:bg-current/17">
              {action}
            </div>
          )}
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"eyebrow" | "title" | "description" | "action"> },
);
