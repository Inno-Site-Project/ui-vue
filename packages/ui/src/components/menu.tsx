import { defineComponent, h, type Component } from "vue";
import {
  DropdownMenuCheckboxItem as CheckboxItem,
  DropdownMenuContent as Content_,
  DropdownMenuGroup,
  DropdownMenuItem as Item,
  DropdownMenuItemIndicator,
  DropdownMenuLabel as MenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem as RadioItem_,
  DropdownMenuRoot,
  DropdownMenuSeparator as MenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent as SubContent,
  DropdownMenuSubTrigger as SubTrigger,
  DropdownMenuTrigger,
  PopoverContent as PopContent,
  PopoverPortal,
  PopoverRoot,
  PopoverTrigger,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from "reka-ui";
import { Check, ChevronRight } from "@lucide/vue";
import { cn } from "../lib/utils";
import { nodes, part, wrap, type Cls, type Content, type Parts } from "../lib/vue";

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";

export const DropdownMenu = DropdownMenuRoot;
export { DropdownMenuTrigger, DropdownMenuGroup, DropdownMenuRadioGroup, DropdownMenuSub };

export const DropdownMenuContent = defineComponent(
  (props: { side?: Side; align?: Align; sideOffset?: number; class?: Cls }, { slots, attrs }) => () => (
    <DropdownMenuPortal>
      <Content_
        side={props.side}
        align={props.align ?? "end"}
        sideOffset={props.sideOffset ?? 6}
        {...{ "data-phone-sheet": "" }}
        {...attrs}
        class={cn("z-50 min-w-48 rounded-[22px] bg-popover p-2 text-sm font-semibold shadow-pop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", props.class)}
      >
        {slots.default?.()}
      </Content_>
    </DropdownMenuPortal>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);

/** Нажатие приходит событием select. С as-child иконка и текст кладутся внутрь вложенного элемента, например ссылки. */
export const DropdownMenuItem = defineComponent(
  (props: { danger?: boolean; icon?: Content; shortcut?: string; disabled?: boolean; asChild?: boolean; class?: Cls }, { slots }) => {
    const inner = (content: unknown) => [
      part(slots.icon, props.icon),
      <span class="flex min-w-0 flex-1 items-center gap-2">{content}</span>,
      props.shortcut && <span class="text-xs text-muted-foreground">{props.shortcut}</span>,
    ];
    return () => {
      const child = props.asChild ? nodes(slots.default?.())[0] : undefined;
      const own = child?.children as any;
      const filled = child && (typeof child.type === "string" ? h(child.type, child.props, inner(own)) : h(child.type as Component, child.props, { default: () => inner(own?.default?.()) }));
      return (
        <Item
          asChild={!!child}
          disabled={props.disabled}
          class={cn(
            "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface [&_svg]:size-[18px] [&_svg]:shrink-0",
            props.danger && "text-danger data-[highlighted]:bg-danger-soft [&_svg]:text-danger",
            props.class,
          )}
        >
          {filled ?? inner(slots.default?.())}
        </Item>
      );
    };
  },
  { slots: Object as Parts<"icon"> },
);

export const DropdownMenuLabel = wrap("DropdownMenuLabel", MenuLabel, cn("px-3 py-1.5 text-xs font-semibold text-muted-foreground"));
export const DropdownMenuSeparator = wrap("DropdownMenuSeparator", MenuSeparator, cn("mx-3 my-1.5 h-px bg-border"));

/* Пункты с выбором и вложенное меню */
const choiceClass = cn("relative flex min-h-11 cursor-pointer items-center gap-2 rounded-md pr-3 pl-10 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface");

/** v-model хранит, отмечен ли пункт. Меню после нажатия остаётся открытым. */
export const DropdownMenuCheckboxItem = defineComponent(
  (props: { class?: Cls }, { slots }) => () => (
    <CheckboxItem onSelect={(e: Event) => e.preventDefault()} class={cn(choiceClass, props.class)}>
      <DropdownMenuItemIndicator class="absolute left-3">
        <Check class="size-4" />
      </DropdownMenuItemIndicator>
      {slots.default?.()}
    </CheckboxItem>
  ),
  { slots: Object as Parts },
) as unknown as typeof CheckboxItem;

export const DropdownMenuRadioItem = defineComponent(
  (props: { value: string; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <RadioItem_ value={props.value} disabled={props.disabled} class={cn(choiceClass, props.class)}>
      <DropdownMenuItemIndicator class="absolute left-3">
        <Check class="size-4" />
      </DropdownMenuItemIndicator>
      {slots.default?.()}
    </RadioItem_>
  ),
  { slots: Object as Parts },
);

export const DropdownMenuSubTrigger = defineComponent(
  (props: { icon?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <SubTrigger
      disabled={props.disabled}
      class={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface data-[state=open]:bg-surface [&_svg]:size-[18px] [&_svg]:shrink-0",
        props.class,
      )}
    >
      {part(slots.icon, props.icon)}
      <span class="flex-1">{slots.default?.()}</span>
      <ChevronRight />
    </SubTrigger>
  ),
  { slots: Object as Parts<"icon"> },
);
export const DropdownMenuSubContent = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => (
    <DropdownMenuPortal>
      <SubContent sideOffset={6} {...attrs} class={cn("z-50 min-w-40 rounded-[22px] bg-popover p-2 text-sm font-semibold shadow-pop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", props.class)}>
        {slots.default?.()}
      </SubContent>
    </DropdownMenuPortal>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);

export { TooltipProvider };

/** Подсказка вокруг одного элемента. Общий TooltipProvider не обязателен. */
export const Tooltip = defineComponent(
  (props: { content?: Content; side?: Side }, { slots }) => () => (
    <TooltipProvider delayDuration={200}>
      <TooltipRoot>
        <TooltipTrigger asChild>{slots.default?.()}</TooltipTrigger>
        <TooltipPortal>
          <TooltipContent side={props.side ?? "top"} sideOffset={6} class="z-[60] max-w-xs rounded-[10px] bg-foreground px-3 py-2 text-xs font-semibold text-background shadow-lg data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0">
            {part(slots.content, props.content)}
          </TooltipContent>
        </TooltipPortal>
      </TooltipRoot>
    </TooltipProvider>
  ),
  { slots: Object as Parts<"content"> },
);

export const Popover = PopoverRoot;
export { PopoverTrigger };
export const PopoverContent = defineComponent(
  (props: { side?: Side; align?: Align; sideOffset?: number; class?: Cls }, { slots, attrs }) => () => (
    <PopoverPortal>
      <PopContent
        side={props.side}
        align={props.align ?? "end"}
        sideOffset={props.sideOffset ?? 6}
        {...attrs}
        class={cn("z-50 w-80 rounded-[22px] bg-popover shadow-pop outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", props.class)}
      >
        {slots.default?.()}
      </PopContent>
    </PopoverPortal>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);
