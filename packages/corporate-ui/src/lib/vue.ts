import { Comment, computed, defineComponent, Fragment, h, inject, isVNode, onUnmounted, provide, shallowRef, Text, useId, type Component, type HTMLAttributes, type InjectionKey, type Ref, type SlotsType, type VNode, type VNodeChild } from "vue";
import { cn } from "./utils";

/** Класс снаружи: строка, массив или объект, как везде во Vue. */
export type Cls = HTMLAttributes["class"];
/** Содержимое свойства: текст, готовый узел или компонент, например значок из @lucide/vue. */
export type Content = VNodeChild | Component;
/** Слоты компонента: default есть всегда. */
export type Parts<K extends string = never> = SlotsType<Partial<Record<K | "default", () => any>>>;

type Slot = ((...args: any[]) => any) | undefined;

/** Узлы слота без пустот: v-if и v-for оставляют комментарии и обёртки. */
export function nodes(list: unknown): VNode[] {
  if (Array.isArray(list)) return list.flatMap(nodes);
  if (!isVNode(list)) return list == null || typeof list === "boolean" ? [] : [h(Text, null, String(list))];
  if (list.type === Comment) return [];
  if (list.type === Fragment) return nodes(list.children);
  if (list.type === Text && !String(list.children ?? "").trim()) return [];
  return [list];
}

/** Рисует значение свойства. Пустое значение даёт null. */
export function draw(value: Content | undefined): VNodeChild {
  if (value == null || typeof value === "boolean" || value === "") return null;
  if (typeof value === "string" || typeof value === "number" || isVNode(value) || Array.isArray(value)) return value as VNodeChild;
  return h(value as Component);
}

/** Слот важнее свойства с тем же именем. */
export function part(slot: Slot, value?: Content): VNodeChild {
  if (!slot) return draw(value);
  const list = nodes(slot());
  return list.length ? list : null;
}

/** Текст узлов: для поиска и подписей. */
export const textOf = (list: unknown): string =>
  nodes(list)
    .map((n) => (typeof n.children === "string" ? n.children : Array.isArray(n.children) ? textOf(n.children) : typeof (n.children as any)?.default === "function" ? textOf((n.children as any).default()) : ""))
    .join("");

/** Значение поля: снаружи (v-model) или своё (defaultValue). */
export function useValue<T>(props: { modelValue?: T; defaultValue?: T }, emit: (event: "update:modelValue", value: T) => void, fallback: T) {
  const inner = shallowRef(props.defaultValue ?? fallback) as Ref<T>;
  return computed<T>({
    get: () => (props.modelValue === undefined ? inner.value : (props.modelValue as T)),
    set(value) {
      if (props.modelValue === undefined) inner.value = value;
      emit("update:modelValue", value);
    },
  });
}
export const updates = <T>() => ({ "update:modelValue": (_value: T) => true });

/** Простой элемент со своими классами: атрибуты и слот проходят как есть. */
export function box(name: string, tag: string, base: string) {
  return defineComponent((props: { class?: Cls }, { slots }: { slots: any }) => () => h(tag, { class: cn(base, props.class) }, slots.default?.()), { name, props: ["class"], slots: Object as Parts });
}

/** Часть reka-ui со стилем библиотеки: свойства, события и слоты те же, что у неё. */
export function wrap<C extends Component>(name: string, part: C, base: string, defaults: Record<string, unknown> = {}): C {
  return defineComponent((props: { class?: Cls }, { slots }: { slots: any }) => () => h(part, { ...defaults, class: cn(base, props.class) }, slots), { name, props: ["class"] }) as unknown as C;
}

/* Подпись поля: Field отдаёт номер первому полю внутри себя, нажатие на подпись ставит в него курсор. */
type FieldLink = { id: Ref<string>; note: Ref<string | undefined>; invalid: Ref<boolean>; taken: boolean };
const FieldKey: InjectionKey<FieldLink> = Symbol("field");
export function provideField(note: Ref<string | undefined>, invalid: Ref<boolean>) {
  const link: FieldLink = { id: shallowRef(useId()), note, invalid, taken: false };
  provide(FieldKey, link);
  return link;
}
export function useField(attrs: Record<string, unknown>) {
  const link = inject(FieldKey, null);
  if (!link || link.taken) return { bind: () => ({}) };
  link.taken = true;
  onUnmounted(() => (link.taken = false));
  if (attrs.id) link.id.value = String(attrs.id);
  return { bind: () => ({ id: link.id.value, "aria-describedby": link.note.value, "aria-invalid": link.invalid.value || undefined }) };
}
