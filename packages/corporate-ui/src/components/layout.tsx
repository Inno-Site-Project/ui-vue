import { defineComponent, h, type Component } from "vue";
import { cn } from "../lib/utils";
import { draw, part, type Cls, type Content, type Parts } from "../lib/vue";
import { MoreLink } from "./navigation";

/** Полоса содержимого до 1584px с полями страницы. */
export const Container = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => (
    <div class="page-gutter">
      <div {...attrs} class={cn("mx-auto w-full max-w-[1584px]", props.class)}>{slots.default?.()}</div>
    </div>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);

export type SectionTone = "plain" | "surface" | "brand" | "dark";
const tones = { plain: "", surface: cn("bg-surface [&_[data-panel]]:bg-background"), brand: cn("bg-brand text-brand-foreground"), dark: cn("dark bg-background text-foreground") };

/** Раздел страницы: сверху и снизу 32, 48 или 70px по ширине экрана. */
export const Section = defineComponent(
  (props: { tone?: SectionTone; class?: Cls }, { slots }) => () => (
    <section class={cn("py-8 min-[720px]:py-12 xl:py-[70px]", tones[props.tone ?? "plain"], props.class)}>
      <Container>{slots.default?.()}</Container>
    </section>
  ),
  { slots: Object as Parts },
);

const headings = { 1: cn("text-[clamp(28px,3.5vw,46px)] leading-[1.2]"), 2: cn("text-[clamp(28px,3.5vw,46px)] leading-[1.2]"), 3: cn("text-2xl leading-tight"), 4: cn("text-xl leading-tight") };
/** as меняет тег, вид остаётся по level. */
export const Heading = defineComponent(
  (props: { level?: 1 | 2 | 3 | 4; as?: string | Component; class?: Cls }, { slots }) => () => {
    const level = props.level ?? 2;
    return h((props.as ?? `h${level}`) as Component, { class: cn("type-display m-0 text-balance", headings[level], props.class) }, () => slots.default?.());
  },
  { slots: Object as Parts },
);

export const Text = defineComponent(
  (props: { muted?: boolean; class?: Cls }, { slots }) => () => <p class={cn("m-0 text-base leading-[1.6]", props.muted && "text-muted-foreground", props.class)}>{slots.default?.()}</p>,
  { slots: Object as Parts },
);

/** Заголовок раздела со ссылкой «Все» справа. */
export const SectionHeader = defineComponent(
  (props: { title?: Content; description?: Content; link?: { label: Content; href: string }; level?: 1 | 2; class?: Cls }, { slots }) => () => {
    const description = part(slots.description, props.description);
    return (
      <header class={cn("mb-8 flex items-end justify-between gap-4", props.class)}>
        <div class="grid gap-3">
          <Heading level={props.level ?? 2}>{part(slots.title, props.title)}</Heading>
          {description && (
            <Text muted class="max-w-3xl text-lg">
              {description}
            </Text>
          )}
        </div>
        {props.link && <MoreLink href={props.link.href}>{draw(props.link.label)}</MoreLink>}
      </header>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

const cols = { 2: cn("md:grid-cols-2"), 3: cn("md:grid-cols-2 lg:grid-cols-3"), 4: cn("sm:grid-cols-2 lg:grid-cols-4"), 6: cn("grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6") };
/** Сетка карточек; на телефоне одна колонка. */
export const Grid = defineComponent(
  (props: { columns?: 2 | 3 | 4 | 6; class?: Cls }, { slots }) => () => <div class={cn("grid gap-4", cols[props.columns ?? 3], props.class)}>{slots.default?.()}</div>,
  { slots: Object as Parts },
);
