import { computed, defineComponent, shallowRef, useId } from "vue";
import {
  CheckboxIndicator,
  CheckboxRoot,
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
  SwitchRoot,
  SwitchThumb,
} from "reka-ui";
import { Check, ChevronDown } from "@lucide/vue";
import { cn } from "../lib/utils";
import { draw, part, provideField, updates, useField, useValue, wrap, type Cls, type Content, type Parts } from "../lib/vue";
import { useUiText } from "./locale";

const field = cn(
  "w-full min-w-0 rounded-field border border-input bg-background px-4 py-3 text-base leading-6 text-foreground transition-colors outline-none placeholder:text-zinc-400 focus:border-brand focus:ring-2 focus:ring-brand/20 focus-visible:outline-none disabled:opacity-60 aria-invalid:border-danger",
);

export const Input = defineComponent(
  (props: { modelValue?: string | number | null; modelModifiers?: object; defaultValue?: string | number; class?: Cls }, { emit, attrs, expose }) => {
    const value = useValue<string | number | null>(props, emit as any, "");
    const link = useField(attrs);
    const el = shallowRef<HTMLInputElement>();
    expose({ el, focus: () => el.value?.focus() });
    return () => <input ref={el} {...link.bind()} value={value.value ?? ""} onInput={(e) => (value.value = (e.target as HTMLInputElement).value)} class={cn(field, props.class)} />;
  },
  { emits: updates<string | number>() },
);

export const Textarea = defineComponent(
  (props: { modelValue?: string | null; modelModifiers?: object; defaultValue?: string; rows?: number; class?: Cls }, { emit, attrs, expose }) => {
    const value = useValue<string | null>(props, emit as any, "");
    const link = useField(attrs);
    const el = shallowRef<HTMLTextAreaElement>();
    expose({ el, focus: () => el.value?.focus() });
    return () => <textarea ref={el} {...link.bind()} rows={props.rows ?? 4} value={value.value ?? ""} onInput={(e) => (value.value = (e.target as HTMLTextAreaElement).value)} class={cn(field, "resize-y", props.class)} />;
  },
  { emits: updates<string>() },
);

/** Подпись, поле и ошибка. Связывает их сам: id и описание ставить не нужно. */
export const Field = defineComponent(
  (props: { label?: Content; hint?: Content; error?: Content; optional?: boolean; class?: Cls }, { slots }) => {
    const t = useUiText();
    const noteId = useId();
    const bad = computed(() => !!(props.error || slots.error));
    const link = provideField(computed(() => (bad.value || props.hint || slots.hint ? noteId : undefined)), bad);
    return () => {
      const error = part(slots.error, props.error);
      const note = error ?? part(slots.hint, props.hint);
      return (
        <div class={cn("grid content-start gap-2", props.class)}>
          <label for={link.id.value} class="text-[15px] font-medium">
            {part(slots.label, props.label)}
            {props.optional && <span class="ml-1.5 font-normal text-muted-foreground">({t.value.optional})</span>}
          </label>
          {slots.default?.()}
          {note && (
            <p id={noteId} class={cn("text-sm", error ? "text-danger" : "text-muted-foreground")}>
              {note}
            </p>
          )}
        </div>
      );
    };
  },
  { slots: Object as Parts<"label" | "hint" | "error"> },
);

export type SelectOption = { value: string; label: Content; disabled?: boolean };
export const Select = defineComponent(
  (props: { options: SelectOption[]; modelValue?: string; defaultValue?: string; placeholder?: string; name?: string; required?: boolean; disabled?: boolean; class?: Cls }, { emit, attrs }) => {
    const t = useUiText();
    const value = useValue<string>(props, emit, "");
    const link = useField(attrs);
    return () => {
      const picked = props.options.find((o) => o.value === value.value);
      return (
        <SelectRoot modelValue={picked?.value ?? ""} onUpdate:modelValue={(v: unknown) => (value.value = String(v))} name={props.name} required={props.required} disabled={props.disabled}>
          <SelectTrigger {...link.bind()} {...attrs} class={cn(field, "flex cursor-pointer items-center justify-between gap-3 text-start data-[placeholder]:text-muted-foreground", props.class)}>
            <span class="truncate">
              <SelectValue>{picked ? draw(picked.label) : (props.placeholder ?? t.value.choose)}</SelectValue>
            </span>
            <SelectIcon asChild>
              <ChevronDown aria-hidden="true" class="size-5 shrink-0" />
            </SelectIcon>
          </SelectTrigger>
          <SelectPortal>
            <SelectContent position="popper" sideOffset={4} class="z-50 max-h-(--reka-select-content-available-height) min-w-(--reka-select-trigger-width) overflow-hidden border border-border bg-popover p-1 text-foreground shadow-xl data-[state=open]:animate-in data-[state=open]:fade-in-0">
              <SelectViewport>
                {props.options.map((o) => (
                  <SelectItem key={o.value} value={o.value} disabled={o.disabled} class="flex cursor-pointer items-center justify-between gap-4 px-3.5 py-2 text-base outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-foreground/7">
                    <SelectItemText>{draw(o.label)}</SelectItemText>
                    <SelectItemIndicator>
                      <Check aria-hidden="true" class="size-4 text-brand-strong" />
                    </SelectItemIndicator>
                  </SelectItem>
                ))}
              </SelectViewport>
            </SelectContent>
          </SelectPortal>
        </SelectRoot>
      );
    };
  },
  { inheritAttrs: false, emits: updates<string>() },
);

const row = cn("flex cursor-pointer items-start gap-3 text-base leading-6");

/** v-model и подпись в слоте. */
export const Checkbox = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => {
    const children = part(slots.default);
    return (
      <label class={cn(row, props.class)}>
        <CheckboxRoot {...attrs} class="mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center border border-foreground/40 bg-background text-brand-foreground data-[state=checked]:border-brand data-[state=checked]:bg-brand disabled:opacity-50">
          <CheckboxIndicator>
            <Check aria-hidden="true" class="size-4" stroke-width={3} />
          </CheckboxIndicator>
        </CheckboxRoot>
        {children && <span>{children}</span>}
      </label>
    );
  },
  { inheritAttrs: false, slots: Object as Parts },
) as unknown as typeof CheckboxRoot;

export const RadioGroup = wrap("RadioGroup", RadioGroupRoot, cn("grid gap-3"));
export const Radio = defineComponent(
  (props: { value: string; disabled?: boolean; class?: Cls }, { slots, attrs }) => () => (
    <label class={cn(row, props.class)}>
      <RadioGroupItem value={props.value} disabled={props.disabled} {...attrs} class="mt-0.5 grid size-5 shrink-0 cursor-pointer place-items-center rounded-full border border-foreground/40 bg-background data-[state=checked]:border-brand disabled:opacity-50">
        <RadioGroupIndicator class="size-2.5 rounded-full bg-brand" />
      </RadioGroupItem>
      <span>{slots.default?.()}</span>
    </label>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);

/** v-model и подпись в слоте. */
export const Switch = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => {
    const children = part(slots.default);
    return (
      <label class={cn(row, props.class)}>
        <SwitchRoot {...attrs} class="mt-0.5 inline-flex h-5 w-9 shrink-0 cursor-pointer items-center bg-foreground/45 p-0.5 transition-colors data-[state=checked]:bg-brand disabled:opacity-50">
          <SwitchThumb class="block size-4 bg-white transition-transform data-[state=checked]:translate-x-4" />
        </SwitchRoot>
        {children && <span>{children}</span>}
      </label>
    );
  },
  { inheritAttrs: false, slots: Object as Parts },
) as unknown as typeof SwitchRoot;

/** Плашка с формой: заголовок, поля и кнопка на всю ширину. */
export const FormCard = defineComponent(
  (props: { title?: Content; description?: Content; class?: Cls }, { slots }) => () => {
    const title = part(slots.title, props.title);
    const description = part(slots.description, props.description);
    return (
      <form data-panel="" class={cn("grid content-start gap-5 bg-surface p-6 md:p-8 [&>button[type=submit]]:w-full", props.class)}>
        {(title || description) && (
          <div class="grid gap-2">
            {title && <h3 class="type-display text-2xl leading-tight">{title}</h3>}
            {description && <p class="text-muted-foreground">{description}</p>}
          </div>
        )}
        {slots.default?.()}
      </form>
    );
  },
  { slots: Object as Parts<"title" | "description"> },
);
