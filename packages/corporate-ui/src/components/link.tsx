import { defineComponent, h, inject, provide, type Component, type InjectionKey } from "vue";
import { cn } from "../lib/utils";
import type { Cls, Parts } from "../lib/vue";

/** Ссылка роутера приложения: RouterLink, NuxtLink, Link из Inertia. */
export type LinkComponent = Component | string;

const Key: InjectionKey<{ component: LinkComponent; prop: string }> = Symbol("link");

/**
 * Чем компоненты библиотеки рисуют внутренние ссылки. Без провайдера это обычный <a>.
 * Адрес уходит в свойство to, как ждут RouterLink и NuxtLink. Для Link из Inertia передайте prop="href".
 */
export const LinkProvider = defineComponent(
  (props: { component: LinkComponent; prop?: string }, { slots }) => {
    provide(Key, { component: props.component, prop: props.prop ?? "to" });
    return () => slots.default?.();
  },
  { props: ["component", "prop"], slots: Object as Parts },
);

export const Link = defineComponent(
  (props: { href: string; class?: Cls }, { slots }) => {
    const router = inject(Key, null);
    return () => (router ? h(router.component as Component, { [router.prop]: props.href, class: cn(props.class) }, slots) : <a href={props.href} class={cn(props.class)}>{slots.default?.()}</a>);
  },
  { props: ["href", "class"], slots: Object as Parts },
);
