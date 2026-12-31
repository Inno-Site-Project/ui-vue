import { defineComponent } from "vue";
import { cn, initials } from "../lib/utils";
import { box, part, type Cls, type Content, type Parts } from "../lib/vue";

const tones = {
  neutral: cn("bg-surface-2 text-foreground"),
  brand: cn("bg-brand text-brand-foreground"),
  soft: cn("bg-brand-soft text-foreground"),
  dark: cn("bg-ink text-ink-foreground"),
  success: cn("bg-success/12 text-success"),
  warning: cn("bg-warning/12 text-warning"),
  danger: cn("bg-danger/12 text-danger"),
  info: cn("bg-info/12 text-info"),
};
export type Tone = "neutral" | "brand" | "soft" | "dark" | "success" | "warning" | "danger" | "info";

export const Badge = defineComponent(
  (props: { tone?: Tone; class?: Cls }, { slots }) => () => (
    <span class={cn("inline-flex w-fit items-center gap-1.5 px-2.5 py-1 text-sm leading-none font-medium whitespace-nowrap [&_svg]:size-4", tones[props.tone ?? "neutral"], props.class)}>{slots.default?.()}</span>
  ),
  { slots: Object as Parts },
);

const notes = { info: cn("border-info bg-info/11"), success: cn("border-success bg-success/11"), warning: cn("border-warning bg-warning/11"), danger: cn("border-danger bg-danger/11"), brand: cn("border-brand bg-brand/11") };
/** Заметка с цветной полосой слева. */
export const Note = defineComponent(
  (props: { tone?: "info" | "success" | "warning" | "danger" | "brand"; title?: Content; class?: Cls }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const children = part(slots.default);
    return (
      <div class={cn("border-l-4 px-5 py-4", notes[props.tone ?? "info"], props.class)}>
        {title && <p class="text-lg font-medium">{title}</p>}
        {children && <div class={cn("text-base leading-[1.6]", !!title && "mt-1")}>{children}</div>}
      </div>
    );
  },
  { slots: Object as Parts<"title"> },
);

export const Avatar = defineComponent((props: { name: string; src?: string; size?: number; class?: Cls }) => () => {
  const { size = 48 } = props;
  return (
    <span class={cn("inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-surface-2 font-medium text-muted-foreground", props.class)} style={{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.36}px` }}>
      {props.src ? (
        <img src={props.src} alt={props.name} class="size-full object-cover" />
      ) : (
        <span aria-label={props.name} role="img">
          {initials(props.name)}
        </span>
      )}
    </span>
  );
});

export const Separator = box("Separator", "hr", cn("my-6 w-full border-0 border-t border-border"));
export const Skeleton = box("Skeleton", "div", cn("animate-pulse bg-surface-2"));

export const Progress = defineComponent((props: { value: number; label: string; class?: Cls }) => () => {
  const v = Math.min(100, Math.max(0, props.value));
  return (
    <div role="progressbar" aria-label={props.label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} class={cn("h-1.5 w-full bg-surface-2", props.class)}>
      <div class="h-full bg-brand transition-[width] duration-300" style={{ width: `${v}%` }} />
    </div>
  );
});
