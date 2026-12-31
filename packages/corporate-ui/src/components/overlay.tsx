import { defineComponent } from "vue";
import { DialogClose, DialogContent as Body, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle, DialogTrigger } from "reka-ui";
import { X } from "@lucide/vue";
import { cn } from "../lib/utils";
import { box, part, textOf, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";

/** v-model:open хранит, открыто ли окно. */
export const Dialog = DialogRoot;
export { DialogTrigger, DialogClose };

const veil = cn("fixed inset-0 z-50 bg-overlay backdrop-blur-sm duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0");

/** Окно: 640px, скругление 16, фон размыт. */
export const DialogContent = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => {
    const t = useUiText();
    return () => (
      <DialogPortal>
        <DialogOverlay class={veil} />
        <Body
          {...attrs}
          class={cn("fixed top-1/2 left-1/2 z-50 flex max-h-[90dvh] w-[min(640px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col rounded-window bg-surface text-foreground shadow-2xl duration-150 outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95", props.class)}
        >
          {slots.default?.()}
          <DialogClose aria-label={t.value.close} class="absolute top-5 right-5 grid size-9 cursor-pointer place-items-center rounded-full bg-foreground/5 transition-colors hover:bg-foreground/10">
            <X aria-hidden="true" class="size-5" />
          </DialogClose>
        </Body>
      </DialogPortal>
    );
  },
  { inheritAttrs: false, slots: Object as Parts },
);

export const DialogHeader = defineComponent(
  (props: { title?: Content; description?: Content }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    return (
      <div class="grid gap-2 px-6 pt-8 pr-16 pb-4 sm:px-8 sm:pr-18">
        <DialogTitle class="type-display text-[clamp(20px,2vw,24px)] leading-tight font-semibold">{title}</DialogTitle>
        <DialogDescription class={cn(description ? "text-muted-foreground" : "sr-only")}>{description ?? textOf(title)}</DialogDescription>
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

export const DialogBody = box("DialogBody", "div", cn("min-h-0 flex-1 overflow-y-auto px-6 pb-6 leading-[1.6] sm:px-8"));
export const DialogFooter = box("DialogFooter", "div", cn("flex flex-wrap justify-end gap-2 px-6 pb-6 sm:px-8"));

/** Боковая панель на всю высоту, как выбор языка на innomart.uz. */
export const Sheet = DialogRoot;
export const SheetTrigger = DialogTrigger;
export const SheetClose = DialogClose;

export const SheetContent = defineComponent(
  (props: { side?: "right" | "left"; class?: Cls }, { slots, attrs }) => {
    const t = useUiText();
    return () => (
      <DialogPortal>
        <DialogOverlay class={veil} />
        <Body
          {...attrs}
          class={cn(
            "fixed inset-y-0 z-50 flex w-[min(384px,100vw)] flex-col overflow-y-auto bg-background text-foreground shadow-2xl duration-200 outline-none data-[state=closed]:animate-out data-[state=open]:animate-in",
            props.side === "left" ? "left-0 data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left" : "right-0 data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right",
            props.class,
          )}
        >
          {slots.default?.()}
          <DialogClose aria-label={t.value.close} class="absolute top-6 right-6 cursor-pointer hover:text-brand-strong">
            <X aria-hidden="true" class="size-6" />
          </DialogClose>
        </Body>
      </DialogPortal>
    );
  },
  { inheritAttrs: false, slots: Object as Parts },
);

export const SheetHeader = defineComponent(
  (props: { title?: Content; eyebrow?: Content }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const eyebrow = part(slots.eyebrow, props.eyebrow);
    return (
      <div class="grid gap-2.5 border-b border-border p-6 pr-18">
        {eyebrow && <p class="flex items-center gap-2.5 [&_svg]:size-5 [&_svg]:text-brand">{eyebrow}</p>}
        <DialogTitle class="text-[22px] leading-[1.3] font-semibold">{title}</DialogTitle>
        <DialogDescription class="sr-only">{textOf(title)}</DialogDescription>
      </div>
    );
  },
  { slots: Object as Parts<"title" | "eyebrow"> },
);
