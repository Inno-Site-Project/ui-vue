import { computed, defineComponent, shallowRef, useId } from "vue";
import { cn } from "../lib/utils";
import { box, part, provideField, updates, useField, useValue, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";

type Text = string | number;

export const Input = defineComponent(
  (props: { modelValue?: Text | null; modelModifiers?: object; defaultValue?: Text; class?: Cls }, { emit, attrs, expose }) => {
    const value = useValue<Text | null>(props, emit as any, "");
    const field = useField(attrs);
    const el = shallowRef<HTMLInputElement>();
    expose({ el, focus: () => el.value?.focus() });
    return () => (
      <input
        ref={el}
        {...field.bind()}
        value={value.value ?? ""}
        onInput={(e) => (value.value = (e.target as HTMLInputElement).value)}
        class={cn(
          "h-[54px] w-full min-w-0 rounded-lg border-2 border-transparent bg-field px-3.5 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground focus:bg-card focus:outline-none aria-invalid:border-danger disabled:opacity-60",
          props.class,
        )}
      />
    );
  },
  { emits: updates<Text>() },
);

export const Textarea = defineComponent(
  (props: { modelValue?: string | null; modelModifiers?: object; defaultValue?: string; class?: Cls }, { emit, attrs, expose }) => {
    const value = useValue<string | null>(props, emit as any, "");
    const field = useField(attrs);
    const el = shallowRef<HTMLTextAreaElement>();
    expose({ el, focus: () => el.value?.focus() });
    return () => (
      <textarea
        ref={el}
        {...field.bind()}
        value={value.value ?? ""}
        onInput={(e) => (value.value = (e.target as HTMLTextAreaElement).value)}
        class={cn(
          "min-h-[110px] w-full rounded-lg border-2 border-transparent bg-field px-3.5 py-[11px] text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-foreground focus:bg-card focus:outline-none aria-invalid:border-danger disabled:opacity-60",
          props.class,
        )}
      />
    );
  },
  { emits: updates<string>() },
);

/** Поле с припиской слева и справа: «https://», «сум». */
export const InputGroup = defineComponent(
  (props: { modelValue?: Text | null; modelModifiers?: object; defaultValue?: Text; prefix?: Content; suffix?: Content; class?: Cls }, { emit, attrs, slots }) => {
    const value = useValue<Text | null>(props, emit as any, "");
    const field = useField(attrs);
    return () => {
      const prefix = part(slots.prefix, props.prefix);
      const suffix = part(slots.suffix, props.suffix);
      return (
        <div class={cn("flex h-[54px] w-full items-stretch overflow-hidden rounded-lg border-2 border-transparent bg-field transition-colors focus-within:border-foreground focus-within:bg-card", props.class)}>
          {prefix && <span class="flex items-center pl-3.5 text-base text-muted-foreground">{prefix}</span>}
          <input class="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none" {...field.bind()} {...attrs} value={value.value ?? ""} onInput={(e) => (value.value = (e.target as HTMLInputElement).value)} />
          {suffix && <span class="flex items-center pr-3.5 text-base text-muted-foreground">{suffix}</span>}
        </div>
      );
    };
  },
  { inheritAttrs: false, emits: updates<Text>(), slots: Object as Parts<"prefix" | "suffix"> },
);

export const Label = box("Label", "label", cn("text-[15px] leading-[22px] font-semibold"));

/** Подпись, поле и ошибка. Подпись сама находит поле: id ставить не нужно. */
export const Field = defineComponent(
  (props: { label?: Content; hint?: Content; error?: Content; optional?: boolean; class?: Cls }, { slots }) => {
    const t = useUiText();
    const noteId = useId();
    const bad = computed(() => !!(props.error || slots.error));
    const link = provideField(computed(() => (bad.value || props.hint || slots.hint ? noteId : undefined)), bad);
    return () => {
      const label = part(slots.label, props.label);
      const error = part(slots.error, props.error);
      const hint = part(slots.hint, props.hint);
      return (
        <div class={cn("grid content-start gap-[7px]", props.class)}>
          {label && (
            <Label {...{ for: link.id.value }}>
              {label}
              {props.optional && <span class="ml-1 font-medium text-muted-foreground">{t.value.optional}</span>}
            </Label>
          )}
          {slots.default?.()}
          {error ? <p id={noteId} class="text-sm text-danger">{error}</p> : hint ? <p id={noteId} class="text-sm text-muted-foreground">{hint}</p> : null}
        </div>
      );
    };
  },
  { slots: Object as Parts<"label" | "hint" | "error"> },
);

export { Select, NativeSelect, SelectItem, type SelectOption } from "./select";
