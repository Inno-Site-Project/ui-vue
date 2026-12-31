import { defineComponent, shallowRef } from "vue";
import {
  DialogClose,
  DialogContent,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuRoot,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "reka-ui";
import { ArrowRight, ChevronDown, Globe, Menu, Monitor, Moon, Sun, X } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, part, type Cls, type Content, type Parts } from "../lib/vue";
import { Link } from "./link";
import { useUiText } from "./locale";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./menu";
import { Sheet, SheetContent, SheetHeader, SheetTrigger } from "./overlay";

export type NavItem = { label: string; href?: string; description?: string; children?: { label: string; href: string; description?: string }[] };

const item = cn("flex h-full cursor-pointer items-center gap-3 px-4 whitespace-nowrap transition-colors hover:bg-foreground/6 hover:text-foreground");

/** Квадрат 48px в шапке: тема, язык, поиск. */
export const HeaderButton = defineComponent(
  (props: { class?: Cls }, { slots }) => () => (
    <button type="button" class={cn("grid h-full min-h-12 min-w-12 cursor-pointer place-items-center transition-colors hover:bg-foreground/6 hover:text-foreground [&_svg]:size-5", props.class)}>
      {slots.default?.()}
    </button>
  ),
  { slots: Object as Parts },
);

/** Оранжевая кнопка на всю высоту шапки. */
export const HeaderAction = defineComponent(
  (props: { href: string; class?: Cls }, { slots }) => () => (
    <Link href={props.href} class={cn("hidden items-center bg-brand px-4 whitespace-nowrap text-brand-foreground transition-colors hover:bg-brand-hover sm:flex", props.class)}>
      {slots.default?.()}
    </Link>
  ),
  { slots: Object as Parts },
);

/**
 * Шапка 48px: логотип, меню с раскрытием на всю ширину, справа кнопки (слот tools) и действие.
 * Остаётся сверху при прокрутке; static отключает это. На телефоне меню уходит под кнопку слева.
 */
export const Header = defineComponent(
  (props: { logo?: Content; homeHref?: string; nav?: NavItem[]; action?: { label: Content; href: string }; static?: boolean; class?: Cls }, { slots }) => {
    const t = useUiText();
    const open = shallowRef(false);
    const close = () => (open.value = false);
    return () => {
      const { nav = [], action } = props;
      return (
        <header class={cn("relative z-30 border-b border-border text-foreground/72 page-gutter", !props.static && "sticky top-0", props.class)}>
          <div aria-hidden="true" class="absolute inset-0 -z-10 bg-background/78 backdrop-blur-lg" />
          <div class="mx-auto flex h-12 max-w-[1584px] items-stretch">
            {nav.length > 0 && (
              <DialogRoot open={open.value} onUpdate:open={(v: boolean) => (open.value = v)}>
                <DialogTrigger asChild>
                  <HeaderButton aria-label={t.value.menu} class="lg:hidden">
                    {open.value ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
                  </HeaderButton>
                </DialogTrigger>
                <DialogPortal>
                  <DialogContent {...{ "aria-describedby": undefined }} class="fixed inset-0 z-50 overflow-y-auto bg-background text-foreground outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 lg:hidden">
                    <div class="flex h-12 items-stretch border-b border-border page-gutter">
                      <DialogClose asChild>
                        <HeaderButton aria-label={t.value.close}>
                          <X aria-hidden="true" />
                        </HeaderButton>
                      </DialogClose>
                      <DialogTitle class="flex items-center text-lg font-medium">{t.value.menu}</DialogTitle>
                    </div>
                    <nav>
                      {nav.map((n, i) =>
                        n.children?.length ? (
                          <details key={i} class="group border-b border-border">
                            <summary class="flex cursor-pointer list-none items-center justify-between px-5 py-3.5 [&::-webkit-details-marker]:hidden">
                              {n.label}
                              <ChevronDown aria-hidden="true" class="size-5 transition-transform group-open:rotate-180" />
                            </summary>
                            <div class="bg-foreground/4">
                              {n.children.map((c) => (
                                <Link key={c.href} href={c.href} {...{ onClick: close }} class="block border-t border-border py-3.5 pr-5 pl-9">
                                  {c.label}
                                </Link>
                              ))}
                            </div>
                          </details>
                        ) : (
                          <Link key={i} href={n.href ?? "/"} {...{ onClick: close }} class="block border-b border-border px-5 py-3.5">
                            {n.label}
                          </Link>
                        ),
                      )}
                    </nav>
                    {action && (
                      <Link href={action.href} {...{ onClick: close }} class="m-5 flex items-center justify-between bg-brand px-5 py-3.5 text-brand-foreground">
                        {draw(action.label)}
                        <ArrowRight aria-hidden="true" class="size-6" stroke-width={1.5} />
                      </Link>
                    )}
                  </DialogContent>
                </DialogPortal>
              </DialogRoot>
            )}
            <Link href={props.homeHref ?? "/"} class="flex min-w-0 items-center overflow-hidden pr-6 text-lg font-medium whitespace-nowrap text-foreground [&_img]:h-[22px] [&_img]:w-auto [&_svg]:h-[22px] [&_svg]:w-auto">
              {part(slots.logo, props.logo)}
            </Link>
            <NavigationMenuRoot delayDuration={100} class="hidden min-w-0 flex-1 lg:flex">
              <NavigationMenuList class="m-0 flex h-full list-none p-0">
                {nav.map((n, i) => (
                  <NavigationMenuItem key={i} class="flex">
                    {n.children?.length ? (
                      [
                        <NavigationMenuTrigger class={cn(item, "group data-[state=open]:bg-foreground/6 data-[state=open]:text-foreground data-[state=open]:outline data-[state=open]:outline-brand")}>
                          {n.label}
                          <ChevronDown aria-hidden="true" class="size-4 transition-transform duration-150 group-data-[state=open]:rotate-180" />
                        </NavigationMenuTrigger>,
                        <NavigationMenuContent class="mx-auto grid max-w-[1584px] grid-cols-[320px_1fr]">
                          <p class="border-r border-border px-4 py-5 text-2xl leading-[1.33] font-medium">
                            {n.label}
                            {n.description && <span class="mt-4 block text-sm font-normal text-muted-foreground">{n.description}</span>}
                          </p>
                          <ul class="grid list-none grid-cols-3 content-start py-6 pl-4">
                            {n.children.map((c) => (
                              <li key={c.href}>
                                <NavigationMenuLink asChild>
                                  <Link href={c.href} class="block px-4 py-3 text-lg leading-[1.55] hover:bg-foreground/6">
                                    {c.label}
                                    {c.description && <span class="block text-sm leading-[1.43] text-muted-foreground">{c.description}</span>}
                                  </Link>
                                </NavigationMenuLink>
                              </li>
                            ))}
                          </ul>
                        </NavigationMenuContent>,
                      ]
                    ) : (
                      <NavigationMenuLink asChild>
                        <Link href={n.href ?? "/"} class={item}>
                          {n.label}
                        </Link>
                      </NavigationMenuLink>
                    )}
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
              <NavigationMenuViewport class="absolute inset-x-0 top-full mt-px max-h-[calc(100vh-3rem)] overflow-y-auto bg-background text-foreground shadow-[0_0_0_200vmax_rgb(0_0_0/.7)] [clip-path:inset(0_-100vmax_-200vmax)] page-gutter data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            </NavigationMenuRoot>
            <div class="ml-auto flex items-stretch">
              {slots.tools?.()}
              {action && <HeaderAction href={action.href}>{draw(action.label)}</HeaderAction>}
            </div>
          </div>
        </header>
      );
    };
  },
  { slots: Object as Parts<"logo" | "tools"> },
);

export type ThemeChoice = "light" | "dark" | "system";
/** Светлая, тёмная или как в системе: v-model. Сам выбор хранит сайт. */
export const ThemeMenu = defineComponent(
  (props: { modelValue?: ThemeChoice }, { emit }) => {
    const t = useUiText();
    return () => {
      const all = [
        ["light", Sun, t.value.light],
        ["dark", Moon, t.value.dark],
        ["system", Monitor, t.value.system],
      ] as const;
      const now = props.modelValue ?? "system";
      const Now = all.find(([v]) => v === now)![1];
      return (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <HeaderButton aria-label={t.value.theme}>
              <Now aria-hidden="true" />
            </HeaderButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {all.map(([v, Icon, label]) => (
              <DropdownMenuItem key={v} active={v === now} {...{ onSelect: () => emit("update:modelValue", v) }}>
                <Icon aria-hidden="true" />
                {label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    };
  },
  { emits: { "update:modelValue": (_value: ThemeChoice) => true } },
);

/** Выбор языка в панели справа. value: код открытого языка. */
export const LanguagePanel = defineComponent((props: { languages: { code: string; label: string; href: string }[]; value: string }) => {
  const t = useUiText();
  return () => (
    <Sheet>
      <SheetTrigger asChild>
        <HeaderButton aria-label={t.value.language}>
          <Globe aria-hidden="true" />
        </HeaderButton>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader title={t.value.chooseLanguage}>{{ eyebrow: () => [<Globe aria-hidden="true" />, t.value.language] }}</SheetHeader>
        <nav class="grid gap-1 px-4 py-8">
          {props.languages.map((l) => (
            <Link
              key={l.code}
              href={l.href}
              {...{ hreflang: l.code, "aria-current": l.code === props.value ? "true" : undefined }}
              class="flex items-center justify-between gap-4 border-2 border-transparent bg-surface px-4.5 py-4 transition-colors hover:border-brand aria-current:border-brand"
            >
              {l.label}
              <ArrowRight aria-hidden="true" class="size-5" stroke-width={1.5} />
            </Link>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
});
