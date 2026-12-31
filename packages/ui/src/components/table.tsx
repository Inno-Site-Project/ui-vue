import { defineComponent } from "vue";
import { cn } from "../lib/utils";
import { box, type Cls, type Parts } from "../lib/vue";

export const Table = defineComponent(
  (props: { class?: Cls }, { slots, attrs }) => () => (
    <div class="w-full overflow-x-auto scrollbar-thin">
      <table {...attrs} class={cn("w-full border-collapse text-sm [&_:is(th,td):first-child]:pl-6 [&_:is(th,td):last-child]:pr-6", props.class)}>{slots.default?.()}</table>
    </div>
  ),
  { inheritAttrs: false, slots: Object as Parts },
);
export const THead = box("THead", "thead", cn("text-left text-xs text-muted-foreground"));
export const Th = box("Th", "th", cn("h-11 px-3 font-semibold whitespace-nowrap"));
export const Tr = box("Tr", "tr", cn("border-t border-border transition-colors hover:bg-surface/60"));
export const Td = box("Td", "td", cn("h-[54px] px-3 py-[7px] align-middle"));
