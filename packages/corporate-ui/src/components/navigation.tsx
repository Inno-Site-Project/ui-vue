import { defineComponent, type VNodeChild } from "vue";
import { ArrowRight, ChevronLeft, ChevronRight } from "@lucide/vue";
import { cn } from "../lib/utils";
import type { Cls, Parts } from "../lib/vue";
import { Link } from "./link";
import { useUiText } from "./locale";

export const MoreLink = defineComponent(
  (props: { href: string; class?: Cls }, { slots }) => () => (
    <Link href={props.href} class={cn("group inline-flex w-fit shrink-0 items-center gap-2 font-medium transition-colors hover:text-brand-strong", props.class)}>
      {slots.default?.()}
      <ArrowRight aria-hidden="true" class="size-5 transition-transform group-hover:translate-x-1" stroke-width={1.5} />
    </Link>
  ),
  { slots: Object as Parts },
);

export const Breadcrumbs = defineComponent((props: { items: { label: string; href?: string }[] }) => {
  const t = useUiText();
  return () => (
    <nav aria-label={t.value.breadcrumbs}>
      <ol class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        {props.items.map((b, i) => (
          <li key={i} class="flex items-center gap-2">
            {i > 0 && <ChevronRight aria-hidden="true" class="size-4" />}
            {b.href && i < props.items.length - 1 ? (
              <Link href={b.href} class="hover:text-brand-strong">
                {b.label}
              </Link>
            ) : (
              <span aria-current={i === props.items.length - 1 ? "page" : undefined} class="text-foreground">
                {b.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
});

/** Номера страниц: первая, последняя и соседние. v-model:page с кнопками или hrefFor со ссылками. */
export const Pagination = defineComponent(
  (props: { page: number; pages: number; hrefFor?: (page: number) => string; class?: Cls }, { emit }) => {
    const t = useUiText();
    const cell = (p: number, content: VNodeChild, label?: string) => {
      const off = p < 1 || p > props.pages;
      const cls = cn("grid size-12 place-items-center text-base transition-colors", p === props.page ? "bg-brand text-brand-foreground" : "bg-surface hover:bg-surface-2", off && "pointer-events-none opacity-40");
      const common = { "aria-label": label, "aria-current": p === props.page ? ("page" as const) : undefined, onClick: () => emit("update:page", p) };
      if (props.hrefFor && !off)
        return (
          <Link href={props.hrefFor(p)} {...common} class={cls}>
            {content}
          </Link>
        );
      return (
        <button type="button" disabled={off} {...common} class={cls}>
          {content}
        </button>
      );
    };
    return () => {
      const { page, pages } = props;
      if (pages < 2) return null;
      const shown = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
      return (
        <nav aria-label={t.value.pages} class={cn("flex flex-wrap items-center gap-1", props.class)}>
          {cell(page - 1, <ChevronLeft aria-hidden="true" class="size-5" />, t.value.prev)}
          {shown.map((p, i) => [
            i > 0 && p - shown[i - 1] > 1 && (
              <span aria-hidden="true" class="grid size-12 place-items-center">
                …
              </span>
            ),
            cell(p, p),
          ])}
          {cell(page + 1, <ChevronRight aria-hidden="true" class="size-5" />, t.value.next)}
        </nav>
      );
    };
  },
  { emits: { "update:page": (_page: number) => true } },
);
