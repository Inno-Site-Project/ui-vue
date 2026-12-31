import { defineComponent, inject, provide, shallowRef, type InjectionKey } from "vue";
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "@lucide/vue";
import { cn } from "../lib/utils";
import type { Parts } from "../lib/vue";
import { useUiText } from "./locale";

export type ToastTone = "success" | "error" | "info" | "warning";
export type ToastInput = { title: string; description?: string; tone?: ToastTone };
type Item = ToastInput & { id: number; tone: ToastTone };

const Key: InjectionKey<(toast: ToastInput) => void> = Symbol("toast");
const icons = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };
let last = 0;

/** Один раз вокруг сайта. Показать сообщение: const toast = useToast(); toast({ title: "Отправлено" }) */
export const ToastProvider = defineComponent(
  (_props: {}, { slots }) => {
    const t = useUiText();
    const items = shallowRef<Item[]>([]);
    const drop = (id: number) => (items.value = items.value.filter((x) => x.id !== id));
    provide(Key, (toast) => {
      const id = ++last;
      items.value = [...items.value.slice(-3), { tone: "success", ...toast, id }];
      setTimeout(() => drop(id), 4500);
    });
    const color = (tone: ToastTone) => cn(tone === "success" && "text-success", tone === "error" && "text-danger", tone === "info" && "text-info", tone === "warning" && "text-warning");
    return () => (
      <>
        {slots.default?.()}
        <div role="status" aria-live="polite" class="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-90 max-w-[calc(100%-2rem)] flex-col gap-2">
          {items.value.map((x) => {
            const Icon = icons[x.tone];
            return (
              <div key={x.id} class="pointer-events-auto flex items-start gap-3 border border-border bg-popover p-4 text-foreground shadow-xl animate-in fade-in-0 slide-in-from-bottom-2">
                <Icon aria-hidden="true" class={cn("mt-0.5 size-5 shrink-0", color(x.tone))} />
                <div class="min-w-0 flex-1">
                  <p class="font-medium">{x.title}</p>
                  {x.description && <p class="mt-0.5 text-sm text-muted-foreground">{x.description}</p>}
                </div>
                <button type="button" aria-label={t.value.close} onClick={() => drop(x.id)} class="cursor-pointer text-muted-foreground hover:text-foreground">
                  <X aria-hidden="true" class="size-5" />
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
