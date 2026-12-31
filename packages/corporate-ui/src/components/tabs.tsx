import { TabsContent as Body, TabsList as List, TabsRoot, TabsTrigger as Trigger } from "reka-ui";
import { cn } from "../lib/utils";
import { wrap } from "../lib/vue";

/** v-model хранит открытую вкладку. */
export const Tabs = TabsRoot;
export const TabsList = wrap("TabsList", List, cn("flex w-full gap-1 overflow-x-auto bg-foreground/8 p-1 scrollbar-none"));
export const TabsTrigger = wrap("TabsTrigger", Trigger, cn("flex-1 cursor-pointer px-6 py-1 text-base font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm"));
export const TabsContent = wrap("TabsContent", Body, cn("mt-4 outline-none"));
