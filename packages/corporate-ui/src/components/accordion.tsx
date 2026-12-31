import { defineComponent } from "vue";
import { AccordionContent, AccordionHeader, AccordionItem as Item, AccordionRoot, AccordionTrigger } from "reka-ui";
import { ChevronDown } from "@lucide/vue";
import { cn } from "../lib/utils";
import { part, wrap, type Cls, type Content, type Parts } from "../lib/vue";

/** Вопросы и ответы: линии сверху, снизу и между строк. */
export const Accordion = wrap("Accordion", AccordionRoot, cn("divide-y divide-border border-y border-border"));

export const AccordionItem = defineComponent(
  (props: { value: string; title?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => (
    <Item value={props.value} disabled={props.disabled} class={props.class}>
      <AccordionHeader class="m-0">
        <AccordionTrigger class="group flex w-full cursor-pointer items-center justify-between gap-6 px-2 py-6 text-start text-lg font-medium hover:text-brand-strong">
          {part(slots.title, props.title)}
          <ChevronDown aria-hidden="true" class="size-5 shrink-0 transition-transform duration-150 group-data-[state=open]:rotate-180" />
        </AccordionTrigger>
      </AccordionHeader>
      <AccordionContent class="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
        <div class="max-w-4xl px-2 pb-6 text-base leading-[1.6] text-muted-foreground">{slots.default?.()}</div>
      </AccordionContent>
    </Item>
  ),
  { slots: Object as Parts<"title"> },
);
