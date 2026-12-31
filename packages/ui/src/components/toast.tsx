import { defineComponent, inject, provide, shallowRef, type InjectionKey } from "vue";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "@lucide/vue";
import { cn } from "../lib/utils";
import type { Parts } from "../lib/vue";
import { useUiText } from "./locale";

export type ToastTone = "success" | "error" | "info" | "warning";
export type ToastOptions = { title: string; description?: string; tone?: ToastTone; action?: { label: string; onClick: () => void } };
type ToastItem = ToastOptions & { id: number; tone: ToastTone };

const Key: InjectionKey<(toast: ToastOptions) => void> = Symbol("toast");
const icons = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
let last = 0;

/** Один раз вокруг приложения. Показать сообщение: const toast = useToast(); toast({ title: "Сохранено" }) */
export const ToastProvider = defineComponent(
  (_props: {}, { slots }) => {
    const text = useUiText();
    const items = shallowRef<ToastItem[]>([]);
    const drop = (id: number) => (items.value = items.value.filter((x) => x.id !== id));
    provide(Key, (t) => {
      const id = ++last;
      items.value = [...items.value.slice(-3), { tone: "success", ...t, id }];
      setTimeout(() => drop(id), 4500);
    });
    const color = (tone: ToastTone) => cn(tone === "success" && "text-success", tone === "error" && "text-danger", tone === "info" && "text-info", tone === "warning" && "text-warning");
    return () => (
      <>
        {slots.default?.()}
        <div class="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[360px] max-w-[calc(100%-2rem)] flex-col gap-2" role="status" aria-live="polite">
          {items.value.map((t) => {
            const Icon = icons[t.tone];
            return (
              <div key={t.id} class="pointer-events-auto flex items-start gap-3 rounded-xl bg-popover p-4 shadow-pop animate-in slide-in-from-bottom-2 fade-in-0">
                <Icon class={cn("mt-px size-5 shrink-0", color(t.tone))} />
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-semibold">{t.title}</p>
                  {t.description && <p class="mt-0.5 text-sm text-muted-foreground">{t.description}</p>}
                  {t.action && (
                    <button type="button" class="mt-1.5 cursor-pointer text-sm font-semibold text-brand-soft-foreground hover:underline" onClick={t.action.onClick}>
                      {t.action.label}
                    </button>
                  )}
                </div>
                <button type="button" class="cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => drop(t.id)} aria-label={text.value.close}>
                  <X class="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      </>
    );
  },
  { slots: Object as Parts },
);

/** Без ToastProvider ничего не показывает. */
export const useToast = () => inject(Key, () => {});
