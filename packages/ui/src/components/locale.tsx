import { computed, defineComponent, inject, provide, type ComputedRef, type InjectionKey } from "vue";
import { texts } from "../lib/texts";
import type { Parts } from "../lib/vue";

/* Подписи внутри компонентов («Закрыть», «Поиск»). По умолчанию русские.
   Для другого языка: <UiLocaleProvider locale="uz">…</UiLocaleProvider> */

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

/** «20 декабря 2026», «2026-yil 20-dekabr», «December 20, 2026». */
export function formatDate(d: Date, locale: UiLocale = "ru") {
  const day = d.getDate();
  const year = d.getFullYear();
  if (locale === "uz") return `${year}-yil ${day}-${texts.uz.months[d.getMonth()].toLowerCase()}`;
  if (locale === "en") return `${texts.en.months[d.getMonth()]} ${day}, ${year}`;
  return `${day} ${texts.ru.monthsIn[d.getMonth()]} ${year}`;
}
