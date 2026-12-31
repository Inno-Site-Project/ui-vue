import { defineComponent } from "vue";
import { cn } from "../lib/utils";
import { draw, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Link } from "./link";

export type FooterColumn = { title: string; links: { label: string; href: string }[] };

/** Тёмный подвал: слева логотип, слоган и контакты, справа колонки ссылок, внизу строка с правами. */
export const Footer = defineComponent(
  (props: { logo?: Content; slogan?: Content; contacts?: { icon?: Content; label: Content; href?: string }[]; columns?: FooterColumn[]; note?: Content; links?: { label: string; href: string }[]; class?: Cls }, { slots }) => () => {
    const { contacts = [], columns = [], links = [] } = props;
    const logo = part(slots.logo, props.logo);
    const slogan = part(slots.slogan, props.slogan);
    const note = part(slots.note, props.note);
    const a = cn("transition-colors hover:text-brand");
    return (
      <footer class={cn("dark bg-footer text-footer-foreground", props.class)}>
        <div class="page-gutter">
          <div class="mx-auto flex max-w-[1584px] flex-col gap-12 py-12 lg:flex-row lg:gap-20 lg:py-18">
            <div class="grid shrink-0 content-start gap-8 lg:w-[432px]">
              {logo && <div class="text-2xl font-semibold [&_img]:h-11 [&_img]:w-auto [&_svg]:h-11 [&_svg]:w-auto">{logo}</div>}
              {slogan && <p class="text-xl leading-[1.3] font-medium whitespace-pre-line text-brand">{slogan}</p>}
              {contacts.length > 0 && (
                <ul class="m-0 grid list-none gap-3 p-0">
                  {contacts.map((c, i) => (
                    <li key={i} class="flex min-w-0 items-center gap-4 text-xl font-semibold wrap-anywhere sm:text-2xl [&_svg]:size-6 [&_svg]:shrink-0">
                      {draw(c.icon)}
                      {c.href ? (
                        <a href={c.href} class={a}>
                          {draw(c.label)}
                        </a>
                      ) : (
                        <span class="text-base font-normal">{draw(c.label)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div class="grid flex-1 grid-cols-[repeat(auto-fit,minmax(min(176px,100%),1fr))] gap-x-12 gap-y-10">
              {columns.map((c) => (
                <div key={c.title}>
                  <p class="mb-5 text-2xl leading-tight font-semibold">{c.title}</p>
                  <ul class="m-0 list-none p-0">
                    {c.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} class={cn(a, "block py-1 text-lg opacity-90")}>
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
        {(note || links.length > 0) && (
          <div class="border-t border-white/12 page-gutter">
            <div class="mx-auto flex max-w-[1584px] flex-wrap items-center justify-between gap-x-8 gap-y-3 py-6 text-sm text-white/75">
              <span>{note}</span>
              <span class="flex flex-wrap gap-x-7 gap-y-2">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} class="hover:text-white">
                    {l.label}
                  </Link>
                ))}
              </span>
            </div>
          </div>
        )}
      </footer>
    );
  },
  { slots: Object as Parts<"logo" | "slogan" | "note"> },
);
