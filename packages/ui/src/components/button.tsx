import { defineComponent } from "vue";
import { Slot } from "reka-ui";
import { Loader2 } from "@lucide/vue";
import { cva } from "class-variance-authority";
import { cn } from "../lib/utils";
import type { Cls, Parts } from "../lib/vue";

export const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-md text-sm font-semibold transition-colors outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-[18px] [&_svg]:shrink-0 cursor-pointer select-none",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        brand: "bg-brand text-brand-foreground hover:bg-brand-hover",
        /* на оранжевой обложке, в обеих темах */
        dark: "bg-[#17171a] text-white hover:bg-[#34343a]",
        outline: "bg-control text-foreground hover:bg-control-hover",
        ghost: "hover:bg-surface-2",
        soft: "bg-brand-soft text-brand-soft-foreground hover:bg-brand-soft/70",
        danger: "bg-danger-soft text-danger hover:bg-[color-mix(in_srgb,var(--danger-soft)_88%,var(--danger))]",
        "danger-outline": "bg-danger-soft text-danger hover:bg-[color-mix(in_srgb,var(--danger-soft)_88%,var(--danger))]",
        /* поверх фото и видео */
        glass: "border border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25",
        link: "text-muted-foreground hover:text-foreground px-0! h-auto!",
      },
      size: {
        sm: "h-9 rounded-[12px] gap-2 px-[13px]",
        md: "h-[46px] px-5",
        lg: "h-[50px] rounded-lg px-[22px] text-base",
        xl: "h-14 rounded-lg px-[26px] text-[17px]",
        icon: "size-[46px]",
        "icon-sm": "size-9 rounded-[12px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export type ButtonVariant = "primary" | "brand" | "dark" | "outline" | "ghost" | "soft" | "danger" | "danger-outline" | "glass" | "link";
export type ButtonSize = "sm" | "md" | "lg" | "xl" | "icon" | "icon-sm";

export const Button = defineComponent(
  (
    props: {
      variant?: ButtonVariant;
      size?: ButtonSize;
      /** Отдать вид кнопки вложенному элементу, например ссылке. */
      asChild?: boolean;
      /** Крутится значок, кнопка не нажимается. Вместе с asChild не работает. */
      loading?: boolean;
      disabled?: boolean;
      class?: Cls;
    },
    { slots },
  ) => {
    return () => {
      const cls = cn(buttonVariants({ variant: props.variant, size: props.size }), props.class);
      if (props.asChild) return <Slot class={cls}>{slots.default?.()}</Slot>;
      // У кнопки-иконки значок загрузки встаёт на место иконки.
      const icon = props.size === "icon" || props.size === "icon-sm";
      return (
        <button class={cls} disabled={props.disabled || props.loading} aria-busy={props.loading || undefined}>
          {props.loading && <Loader2 class="animate-spin" />}
          {props.loading && icon ? null : slots.default?.()}
        </button>
      );
    };
  },
  { slots: Object as Parts },
);
