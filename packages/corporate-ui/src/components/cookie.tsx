import { defineComponent, useId } from "vue";
import { cn } from "../lib/utils";
import { part, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";

/** Согласие на cookie в правом нижнем углу. Когда показать и куда записать ответ, решает сайт.
    События accept и decline. Кнопка отказа есть, только когда слушают decline. */
export const CookieNotice = defineComponent(
  (props: { title?: Content; text?: Content; onAccept?: () => void; onDecline?: () => void; class?: Cls }, { slots }) => {
    const t = useUiText();
    const id = useId();
    const button = cn("cursor-pointer px-4 py-2 text-sm font-medium transition-colors");
    return () => (
      <section aria-labelledby={id} class={cn("fixed right-4 bottom-4 z-40 w-[min(448px,calc(100vw-2rem))] border border-border bg-background p-5 text-foreground shadow-2xl", props.class)}>
        <h2 id={id} class="text-base font-semibold">
          {part(slots.title, props.title) ?? t.value.cookieTitle}
        </h2>
        <div class="mt-2 text-sm leading-relaxed text-muted-foreground">{part(slots.default ?? slots.text, props.text) ?? t.value.cookieText}</div>
        <div class="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={() => props.onAccept?.()} class={cn(button, "bg-brand text-brand-foreground hover:bg-brand-hover")}>
            {t.value.accept}
          </button>
          {props.onDecline && (
            <button type="button" onClick={() => props.onDecline?.()} class={cn(button, "bg-surface hover:bg-surface-2")}>
              {t.value.decline}
            </button>
          )}
        </div>
      </section>
    );
  },
  { slots: Object as Parts<"title" | "text"> },
);
