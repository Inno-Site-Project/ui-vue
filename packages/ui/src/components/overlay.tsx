import { defineComponent, shallowRef, watch } from "vue";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  DialogClose,
  DialogContent as Content_,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from "reka-ui";
import { X } from "@lucide/vue";
import { cn, titleFont } from "../lib/utils";
import { box, part, textOf, type Cls, type Content, type Parts } from "../lib/vue";
import { Button } from "./button";
import { useUiText } from "./locale";

const veil = cn("fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0");
const cross = cn("absolute top-4 right-4 flex size-10 cursor-pointer items-center justify-center rounded-md hover:bg-surface-2");

/* ---------- Dialog (модальное окно): v-model:open ---------- */

export const Dialog = DialogRoot;
export { DialogTrigger, DialogClose };

const dialogWidth = { sm: cn("max-w-md"), md: cn("max-w-lg"), lg: cn("max-w-2xl"), xl: cn("max-w-4xl") };
export const DialogContent = defineComponent(
  (props: { size?: "sm" | "md" | "lg" | "xl"; hideClose?: boolean; class?: Cls }, { slots, attrs }) => {
    const t = useUiText();
    return () => (
      <DialogPortal>
        <DialogOverlay class={veil} />
        <Content_
          {...attrs}
          class={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl bg-card shadow-modal outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0",
            dialogWidth[props.size ?? "md"],
            props.class,
          )}
        >
          {slots.default?.()}
          {!props.hideClose && (
            <DialogClose class={cross} aria-label={t.value.close}>
              <X class="size-5" />
            </DialogClose>
          )}
        </Content_>
      </DialogPortal>
    );
  },
  { inheritAttrs: false, slots: Object as Parts },
);

export const DialogHeader = defineComponent(
  (props: { title?: Content; description?: Content; icon?: Content }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    const icon = part(slots.icon, props.icon);
    return (
      <div class="flex gap-3 px-7 pt-6 pb-4 pr-16 max-sm:pl-5">
        {icon && <div class="flex size-11 shrink-0 items-center justify-center rounded-md bg-brand-soft text-brand-soft-foreground">{icon}</div>}
        <div class="grid gap-1">
          <DialogTitle class={cn("text-[22px] leading-7", titleFont(title))}>{title}</DialogTitle>
          <DialogDescription class={cn(description ? "text-sm text-muted-foreground" : "sr-only")}>{description ?? textOf(title)}</DialogDescription>
        </div>
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description" | "icon"> },
);

export const DialogBody = box("DialogBody", "div", cn("min-h-0 flex-1 content-start overflow-y-auto px-7 pb-6 max-sm:px-5"));
export const DialogFooter = box("DialogFooter", "div", cn("flex flex-wrap items-center justify-end gap-2.5 px-7 pb-6 max-sm:px-5"));

/* ---------- Sheet (боковая панель): v-model:open ---------- */

export const Sheet = DialogRoot;
export const SheetTrigger = DialogTrigger;
export const SheetClose = DialogClose;

const sheetWidth = { sm: cn("sm:max-w-[420px]"), md: cn("sm:max-w-[520px]"), lg: cn("sm:max-w-[640px]"), xl: cn("sm:max-w-[860px]") };
const sheetSide = {
  right: cn("inset-y-0 right-0 h-full w-full rounded-l-[32px] max-sm:rounded-none data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right"),
  left: cn("inset-y-0 left-0 h-full w-[304px] rounded-r-[32px] data-[state=open]:slide-in-from-left data-[state=closed]:slide-out-to-left"),
  bottom: cn("inset-x-0 bottom-0 max-h-[85vh] rounded-t-[28px] data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom"),
};
export const SheetContent = defineComponent(
  (props: { side?: "right" | "left" | "bottom"; size?: "sm" | "md" | "lg" | "xl"; class?: Cls }, { slots, attrs }) => {
    const t = useUiText();
    return () => {
      const side = props.side ?? "right";
      return (
        <DialogPortal>
          <DialogOverlay class={veil} />
          <Content_
            {...attrs}
            class={cn(
              "fixed z-50 flex flex-col gap-3.5 overflow-hidden bg-background p-5 max-sm:p-3 outline-none data-[state=open]:animate-in data-[state=open]:duration-300 data-[state=closed]:animate-out data-[state=closed]:duration-200",
              sheetSide[side],
              side === "right" && sheetWidth[props.size ?? "md"],
              props.class,
            )}
          >
            {slots.default?.()}
            <DialogClose class={cross} aria-label={t.value.close}>
              <X class="size-5" />
            </DialogClose>
          </Content_>
        </DialogPortal>
      );
    };
  },
  { inheritAttrs: false, slots: Object as Parts },
);

export const SheetHeader = defineComponent(
  (props: { title?: Content; description?: Content }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    return (
      <div class="pr-12 pl-2">
        <DialogTitle class={cn("text-2xl leading-8", titleFont(title))}>{title}</DialogTitle>
        <DialogDescription class={cn(description ? "mt-0.5 text-sm text-muted-foreground" : "sr-only")}>{description ?? textOf(title)}</DialogDescription>
        {slots.default?.()}
      </div>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);

/** Содержимое лежит на белой карточке. plain: внутри уже есть свои карточки, фон не нужен. */
export const SheetBody = defineComponent(
  (props: { plain?: boolean; class?: Cls }, { slots }) => () => (
    <div class="min-h-0 flex-1 overflow-x-hidden overflow-y-auto scrollbar-thin">
      <div class={cn("content-start", props.plain ? "grid grid-cols-[minmax(0,1fr)] gap-3.5" : "min-h-0 rounded-2xl bg-card px-6 py-5", props.class)}>{slots.default?.()}</div>
    </div>
  ),
  { slots: Object as Parts },
);

/** Белая карточка внутри панели (SheetBody plain): заголовок, пояснение, действие справа и содержимое. */
export const SheetCard = defineComponent(
  (props: { title?: Content; description?: Content; action?: Content; class?: Cls }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    const action = part(slots.action, props.action);
    return (
      <section class="min-w-0 rounded-2xl bg-card px-6 py-5 max-sm:px-5">
        {(title || action) && (
          <div class="mb-4 flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
            <div class="min-w-0">
              {title && <h3 class={cn("text-lg leading-7", titleFont(title))}>{title}</h3>}
              {description && <p class="mt-0.5 text-sm text-muted-foreground">{description}</p>}
            </div>
            {action}
          </div>
        )}
        <div class={cn("grid grid-cols-[minmax(0,1fr)] content-start gap-4", props.class)}>{slots.default?.()}</div>
      </section>
    );
  },
  { slots: Object as Parts<"title" | "description" | "action"> },
);

export const SheetFooter = box("SheetFooter", "div", cn("flex flex-wrap items-center justify-end gap-2.5 px-1 pt-1"));

/* ---------- Confirm (подтверждение опасного действия) ----------
   <ConfirmDialog v-model:open="open" title="Удалить сайт?" danger @confirm="remove" /> */

export const ConfirmDialog = defineComponent(
  (props: { open?: boolean; title: string; description?: Content; confirmLabel?: string; danger?: boolean; /** Слово, которое надо ввести, чтобы кнопка заработала. */ typeToConfirm?: string }, { emit, slots }) => {
    const t = useUiText();
    const typed = shallowRef("");
    watch(
      () => props.open,
      (open) => !open && (typed.value = ""),
    );
    return () => {
      const description = part(slots.description, props.description);
      const [before, after] = t.value.typeToConfirm.split("{0}");
      return (
        <AlertDialogRoot open={props.open} onUpdate:open={(v: boolean) => emit("update:open", v)}>
          <AlertDialogPortal>
            <AlertDialogOverlay class="fixed inset-0 z-50 bg-overlay data-[state=open]:animate-in data-[state=open]:fade-in-0" />
            <AlertDialogContent class="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-[520px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-card shadow-modal data-[state=open]:animate-in data-[state=open]:zoom-in-95">
              <div class="grid gap-2 px-7 pt-6 pb-6 max-sm:px-5">
                <AlertDialogTitle class={cn("text-2xl leading-8", titleFont(props.title))}>{props.title}</AlertDialogTitle>
                <AlertDialogDescription class={cn(description ? "text-sm text-muted-foreground" : "sr-only")}>{description ?? props.title}</AlertDialogDescription>
                {slots.default?.()}
                {props.typeToConfirm && (
                  <label class="mt-2 grid gap-1.5">
                    <span class="text-sm">
                      {before}
                      <span class="rounded-xs bg-surface-2 px-1 font-mono font-semibold">{props.typeToConfirm}</span>
                      {after}
                    </span>
                    <input value={typed.value} onInput={(e) => (typed.value = (e.target as HTMLInputElement).value)} class="h-[54px] rounded-lg border-2 border-transparent bg-field px-3.5 text-base outline-none focus:border-foreground focus:bg-card" />
                  </label>
                )}
              </div>
              <div class="flex justify-end gap-2.5 px-7 pb-6 max-sm:px-5">
                <AlertDialogCancel asChild>
                  <Button variant="outline">{t.value.cancel}</Button>
                </AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button variant={props.danger ? "danger" : "primary"} disabled={!!props.typeToConfirm && typed.value !== props.typeToConfirm} {...{ onClick: () => emit("confirm") }}>
                    {props.confirmLabel ?? t.value.confirm}
                  </Button>
                </AlertDialogAction>
              </div>
            </AlertDialogContent>
          </AlertDialogPortal>
        </AlertDialogRoot>
      );
    };
  },
  { emits: { "update:open": (_open: boolean) => true, confirm: () => true }, slots: Object as Parts<"description"> },
);
