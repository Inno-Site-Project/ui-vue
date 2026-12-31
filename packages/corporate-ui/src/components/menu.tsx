import { defineComponent } from "vue";
import {
  DropdownMenuContent as MenuContent,
  DropdownMenuItem as Item,
  DropdownMenuPortal,
  DropdownMenuRoot,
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
import { cn } from "../lib/utils";
import { part, type Cls, type Content, type Parts } from "../lib/vue";

export type Side = "top" | "right" | "bottom" | "left";
export type Align = "start" | "center" | "end";

const drop = cn("z-50 border border-border bg-popover text-foreground shadow-xl duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0");

export const DropdownMenu = DropdownMenuRoot;
export { DropdownMenuTrigger };
export const DropdownMenuContent = defineComponent(
  (props: { side?: Side; align?: Align; sideOffset?: number; class?: Cls }, { slots, attrs }) => () => (
    <DropdownMenuPortal>
      <MenuContent side={props.side} align={props.align ?? "end"} sideOffset={props.sideOffset ?? 0} {...attrs} class={cn(drop, "min-w-44 p-1", props.class)}>
        {slots.default?.()}
      </MenuContent>
    </DropdownMenuPortal>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);
/** Нажатие приходит событием select. */
export const DropdownMenuItem = defineComponent(
  (props: { active?: boolean; disabled?: boolean; asChild?: boolean; class?: Cls }, { slots }) => () => (
    <Item disabled={props.disabled} asChild={props.asChild} class={cn("flex cursor-pointer items-center gap-3.5 px-3.5 py-2 text-base outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-foreground/7 [&_svg]:size-5", props.active && "text-brand-strong", props.class)}>
      {slots.default?.()}
    </Item>
  ),
  { slots: Object as Parts },
);

export const Popover = PopoverRoot;
export { PopoverTrigger };
export const PopoverContent = defineComponent(
  (props: { side?: Side; align?: Align; sideOffset?: number; class?: Cls }, { slots, attrs }) => () => (
    <PopoverPortal>
      <PopContent side={props.side} align={props.align ?? "end"} sideOffset={props.sideOffset ?? 4} {...attrs} class={cn(drop, "w-80 p-5 outline-none", props.class)}>
        {slots.default?.()}
      </PopContent>
    </PopoverPortal>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);

/** Подсказка вокруг одного элемента. Провайдер внутри, отдельно подключать не нужно. */
export const Tooltip = defineComponent(
  (props: { content?: Content; side?: Side }, { slots }) => () => (
    <TooltipProvider delayDuration={200}>
      <TooltipRoot>
        <TooltipTrigger asChild>{slots.default?.()}</TooltipTrigger>
        <TooltipPortal>
          <TooltipContent side={props.side ?? "top"} sideOffset={6} class="z-60 max-w-xs bg-ink px-3 py-1.5 text-sm text-ink-foreground animate-in fade-in-0">
            {part(slots.content, props.content)}
          </TooltipContent>
        </TooltipPortal>
      </TooltipRoot>
    </TooltipProvider>
  ),
  { slots: Object as Parts<"content"> },
);
