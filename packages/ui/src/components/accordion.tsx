import { defineComponent } from "vue";
import { AccordionContent, AccordionHeader, AccordionItem as Item, AccordionRoot, AccordionTrigger } from "reka-ui";
import { ChevronDown } from "@lucide/vue";
import { cn } from "../lib/utils";
import { part, wrap, type Cls, type Content, type Parts } from "../lib/vue";

/* ---------- Аккордеон (вопросы и ответы, свёрнутые разделы) ----------
   <Accordion type="single" collapsible default-value="a">
     <AccordionItem value="a" title="Вопрос">Ответ</AccordionItem>
   </Accordion> */

export const Accordion = wrap("Accordion", AccordionRoot, cn("divide-y divide-border overflow-hidden rounded-2xl bg-card"));

export const AccordionItem = defineComponent(
  (props: { value: string; title?: Content; icon?: Content; disabled?: boolean; class?: Cls }, { slots }) => () => {
    const icon = part(slots.icon, props.icon);
    return (
      <Item value={props.value} disabled={props.disabled} class={props.class}>
        <AccordionHeader class="m-0">
          <AccordionTrigger class="group flex w-full cursor-pointer items-center gap-3 px-7 py-4 text-left text-base font-semibold outline-none hover:bg-surface focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50">
            {icon && <span class="shrink-0 text-muted-foreground [&_svg]:size-5">{icon}</span>}
            <span class="min-w-0 flex-1">{part(slots.title, props.title)}</span>
            <ChevronDown class="size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
          </AccordionTrigger>
        </AccordionHeader>
        <AccordionContent class="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
          <div class="px-7 pb-5 text-sm text-foreground-2">{slots.default?.()}</div>
        </AccordionContent>
      </Item>
    );
  },
  { slots: Object as Parts<"title" | "icon"> },
);
