import { defineComponent, h, type Component } from "vue";
import { ArrowRight } from "@lucide/vue";
import { cva } from "class-variance-authority";
import { cn } from "../lib/utils";
import { nodes, type Cls, type Parts } from "../lib/vue";

/* Главная примета стиля: текст слева, стрелка у правого края, прямые углы. */
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center gap-3 border border-transparent text-start transition-colors duration-150 select-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-brand text-brand-foreground hover:bg-brand-hover",
        dark: "bg-ink text-ink-foreground hover:bg-ink-hover",
        soft: "bg-brand-soft text-brand-strong backdrop-blur-md hover:border-brand",
        outline: "border-current hover:bg-current/6",
        ghost: "hover:bg-current/6",
        danger: "bg-danger text-background hover:opacity-90",
        link: "min-h-0! px-0! py-0! font-medium hover:text-brand-strong",
      },
      size: {
        sm: "min-h-10 px-4 py-1.5 text-[15px] [&_svg]:size-5",
        md: "min-h-12 px-5 py-2 text-[17px] [&_svg]:size-6",
        lg: "min-h-14 px-5 py-3 text-lg [&_svg]:size-6",
        icon: "size-12 justify-center [&_svg]:size-6",
        "icon-sm": "size-10 justify-center [&_svg]:size-5",
      },
      /** Стрелка у правого края */
      arrow: { true: "justify-between gap-6", false: "justify-center" },
    },
    defaultVariants: { variant: "primary", size: "md", arrow: false },
  },
);

export type ButtonVariant = "primary" | "dark" | "soft" | "outline" | "ghost" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

export const Button = defineComponent(
  (
    props: {
      variant?: ButtonVariant;
      size?: ButtonSize;
      /** Стрелка у правого края. */
      arrow?: boolean;
      /** Отдать вид кнопки вложенному элементу, например ссылке. */
      asChild?: boolean;
      class?: Cls;
    },
    { slots, attrs },
  ) => {
    const icon = () => props.arrow && <ArrowRight aria-hidden="true" stroke-width={1.5} />;
    return () => {
      const cls = cn(buttonVariants({ variant: props.variant, size: props.size, arrow: props.arrow }), props.class);
      const child = props.asChild ? nodes(slots.default?.())[0] : undefined;
      if (child) {
        const own = child.children as any;
        const all = { ...child.props, class: cn(cls, child.props?.class) };
        return typeof child.type === "string" ? h(child.type, all, [own, icon()]) : h(child.type as Component, all, { ...own, default: () => [own?.default?.(), icon()] });
      }
      return (
        <button type={(attrs.type as "button") ?? "button"} class={cls}>
          {slots.default?.()}
          {icon()}
        </button>
      );
    };
  },
  { slots: Object as Parts },
);

/** Кнопка формы: единственная кнопка стиля со скруглением. */
export const SubmitButton = defineComponent(
  (props: { busy?: boolean; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <button
      type="submit"
      disabled={props.disabled || props.busy}
      aria-busy={props.busy || undefined}
      class={cn(
        "inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-field bg-brand px-5 py-3 text-[15px] leading-none font-medium text-brand-foreground shadow-sm transition-colors hover:bg-brand-hover focus-visible:ring-4 focus-visible:ring-brand/30 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-60",
        props.class,
      )}
    >
      {props.busy && <span aria-hidden="true" class="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      {slots.default?.()}
    </button>
  ),
  { slots: Object as Parts },
);
