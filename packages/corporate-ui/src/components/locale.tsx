import { computed, defineComponent, inject, provide, type ComputedRef, type InjectionKey } from "vue";
import { texts } from "../lib/texts";
import type { Parts } from "../lib/vue";

/* Подписи внутри компонентов («Закрыть», «Меню»). По умолчанию русские.
   Для другого языка оберните сайт: <UiLocaleProvider locale="uz">…</UiLocaleProvider> */

export type UiLocale = "ru" | "uz" | "en";
export type UiText = (typeof texts)["ru"];

const Key: InjectionKey<ComputedRef<UiLocale>> = Symbol("ui-locale");
const russian = computed<UiLocale>(() => "ru");

export const UiLocaleProvider = defineComponent(
  (props: { locale: UiLocale }, { slots }) => {
    provide(Key, computed(() => props.locale));
    return () => slots.default?.();
  },
  { props: ["locale"], slots: Object as Parts },
);

export const useUiLocale = () => inject(Key, russian);
export function useUiText(): ComputedRef<UiText> {
  const locale = useUiLocale();
  return computed(() => texts[locale.value]);
}
