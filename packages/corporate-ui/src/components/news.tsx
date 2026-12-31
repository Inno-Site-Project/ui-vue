import { defineComponent } from "vue";
import { cn } from "../lib/utils";
import { draw, type Cls, type Content } from "../lib/vue";
import { Link } from "./link";
import { MoreLink } from "./navigation";

export type NewsEntry = { href: string; title: string; excerpt?: string; image?: string; date?: string };

/** Последние новости одной серой плашкой: первая крупно слева, остальные строками справа. */
export const News = defineComponent((props: { items: NewsEntry[]; more?: { label: Content; href: string }; class?: Cls }) => () => {
  const [first, ...rest] = props.items;
  if (!first) return null;
  const date = (d?: string) => d && <span class="mb-1 block text-[13px] text-muted-foreground">{d}</span>;
  return (
    <div data-panel="" class={cn("grid bg-surface text-foreground lg:grid-cols-2", props.class)}>
      <Link href={first.href} class="group flex min-w-0 flex-col gap-5 p-5 transition-colors hover:bg-surface-2">
        {first.image && <img src={first.image} alt="" loading="lazy" class="h-[clamp(192px,22vw,285px)] w-full object-cover" />}
        <span>
          {date(first.date)}
          <span class="type-display block text-2xl leading-tight font-medium transition-colors group-hover:text-brand-strong">{first.title}</span>
          {first.excerpt && <span class="mt-2 line-clamp-2 leading-[1.55] text-muted-foreground">{first.excerpt}</span>}
        </span>
      </Link>
      <div class="flex min-w-0 flex-col gap-5 p-5">
        {rest.map((n) => (
          <Link key={n.href} href={n.href} class="group flex gap-4">
            {n.image && <img src={n.image} alt="" loading="lazy" class="h-26 w-2/5 shrink-0 object-cover" />}
            <span class="min-w-0">
              {date(n.date)}
              <span class="type-display block text-lg leading-tight font-medium transition-colors group-hover:text-brand-strong">{n.title}</span>
              {n.excerpt && <span class="mt-1 line-clamp-2 text-sm leading-[1.55] text-muted-foreground">{n.excerpt}</span>}
            </span>
          </Link>
        ))}
        {props.more && (
          <MoreLink href={props.more.href} class="mt-auto">
            {draw(props.more.label)}
          </MoreLink>
        )}
      </div>
    </div>
  );
});
