import { defineComponent, shallowRef, type VNodeChild } from "vue";
import { ArrowRight, ChevronLeft, ChevronRight, Globe } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, type Cls, type Content, type Parts } from "../lib/vue";
import { Link } from "./link";
import { useUiText } from "./locale";
import { Sheet, SheetBody, SheetContent, SheetHeader, SheetTrigger } from "./overlay";

/** Ссылка: внутренняя через роутер приложения, внешняя в новой вкладке. */
export const SmartLink = defineComponent(
  (props: { href: string; external?: boolean; class?: Cls }, { slots }) => () =>
    props.external ? (
      <a href={props.href} target="_blank" rel="noopener noreferrer" class={cn(props.class)}>
        {slots.default?.()}
      </a>
    ) : (
      <Link href={props.href} class={props.class}>
        {slots.default?.()}
      </Link>
    ),
  { slots: Object as Parts },
);

/** Текстовая ссылка со стрелкой: «Все новости →». */
export const ArrowLink = defineComponent(
  (props: { href: string; external?: boolean; class?: Cls }, { slots }) => () => (
    <SmartLink href={props.href} external={props.external} class={cn("group inline-flex w-fit shrink-0 items-center gap-1.5 text-[15px] font-semibold text-brand-soft-foreground", props.class)}>
      {slots.default?.()}
      <ArrowRight class="size-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
    </SmartLink>
  ),
  { slots: Object as Parts },
);

export type Crumb = { label: Content; href?: string };
export const Breadcrumbs = defineComponent((props: { items: Crumb[]; class?: Cls }) => {
  const t = useUiText();
  return () => (
    <nav class={cn("flex flex-wrap items-center gap-1 text-sm text-muted-foreground", props.class)} aria-label={t.value.breadcrumbs}>
      {props.items.map((b, i) => [
        i > 0 && <ChevronRight class="size-3.5" />,
        b.href ? (
          <Link href={b.href} class="hover:text-foreground">
            {draw(b.label)}
          </Link>
        ) : (
          <span class="text-foreground" aria-current={i === props.items.length - 1 ? "page" : undefined}>
            {draw(b.label)}
          </span>
        ),
      ])}
    </nav>
  );
});

/** Номера страниц: 1 … 4 5 6 … 20. */
export function pageRange(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const from = Math.max(2, Math.min(page - 1, total - 4));
  const to = Math.min(total - 1, Math.max(page + 1, 5));
  const out: (number | "gap")[] = [1];
  if (from > 2) out.push("gap");
  for (let p = from; p <= to; p++) out.push(p);
  if (to < total - 1) out.push("gap");
  out.push(total);
  return out;
}

/** v-model:page с кнопками или hrefFor со ссылками, для страниц сайта и поисковиков. */
export const Pagination = defineComponent(
  (props: { page: number; total: number; hrefFor?: (page: number) => string; class?: Cls }, { emit }) => {
    const t = useUiText();
    const cell = (p: number, content: VNodeChild, opts: { label?: string; active?: boolean; off?: boolean } = {}) => {
      const cls = cn(
        "flex h-11 min-w-11 cursor-pointer items-center justify-center rounded-md px-2 text-sm font-semibold text-foreground-2 tabular-nums outline-none hover:bg-surface-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring [&_svg]:size-4",
        opts.active && "bg-primary text-primary-foreground hover:bg-primary",
        opts.off && "pointer-events-none opacity-40",
      );
      const common = { "aria-label": opts.label, "aria-current": opts.active ? ("page" as const) : undefined, onClick: () => emit("update:page", p) };
      if (opts.off)
        return (
          <span aria-hidden="true" class={cls}>
            {content}
          </span>
        );
      return props.hrefFor ? (
        <Link href={props.hrefFor(p)} {...common} class={cls}>
          {content}
        </Link>
      ) : (
        <button type="button" {...common} class={cls}>
          {content}
        </button>
      );
    };
    return () => {
      const { page, total } = props;
      if (total <= 1) return null;
      return (
        <nav aria-label={t.value.pages} class={cn("flex flex-wrap items-center gap-1", props.class)}>
          {cell(page - 1, <ChevronLeft />, { label: t.value.prevPage, off: page <= 1 })}
          {pageRange(page, total).map((p) => (p === "gap" ? <span class="flex h-9 w-6 items-center justify-center text-muted-foreground">…</span> : cell(p, p, { active: p === page })))}
          {cell(page + 1, <ChevronRight />, { label: t.value.nextPage, off: page >= total })}
        </nav>
      );
    };
  },
  { emits: { "update:page": (_page: number) => true } },
);

/* ---------- Переключатель языка ---------- */
export type Language = { code: string; name: string; icon?: Content };

export const LanguageSwitcher = defineComponent(
  (props: { languages: Language[]; current: string; class?: Cls }, { emit }) => {
    const t = useUiText();
    const open = shallowRef(false);
    return () => (
      <Sheet open={open.value} onUpdate:open={(v: boolean) => (open.value = v)}>
        <SheetTrigger aria-label={`${t.value.language}: ${props.languages.find((l) => l.code === props.current)?.name ?? props.current}`} class={cn("inline-flex h-9 cursor-pointer items-center gap-2 rounded-md px-2.5 text-sm font-semibold hover:bg-surface-2", props.class)}>
          <Globe class="size-4" />
          {props.current}
        </SheetTrigger>
        <SheetContent size="sm">
          <SheetHeader title={t.value.chooseLanguage} />
          <SheetBody class="grid gap-2">
            {props.languages.map((l) => (
              <button
                key={l.code}
                type="button"
                aria-current={l.code === props.current ? "true" : undefined}
                onClick={() => {
                  open.value = false;
                  if (l.code !== props.current) emit("select", l.code);
                }}
                class={cn(
                  "group flex w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-transparent bg-surface px-4 py-3.5 text-left text-base hover:bg-surface-2",
                  l.code === props.current && "border-foreground bg-card font-bold",
                )}
              >
                {draw(l.icon)}
                <span class="flex-1">{l.name}</span>
                <ArrowRight class="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </button>
            ))}
          </SheetBody>
        </SheetContent>
      </Sheet>
    );
  },
  { emits: { select: (_code: string) => true } },
);
