import { defineComponent } from "vue";
import { cn } from "../lib/utils";
import { box, type Cls, type Parts } from "../lib/vue";

export const Table = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => (
    <div class="w-full overflow-x-auto">
      <table {...attrs} class={cn("w-full border-collapse text-start text-base", props.class)}>{slots.default?.()}</table>
    </div>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);
export const Th = box("Th", "th", cn("border border-border bg-surface p-3 text-start align-top font-medium"));
export const Td = box("Td", "td", cn("border border-border p-3 align-top"));
