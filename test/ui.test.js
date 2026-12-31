import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { defineComponent, nextTick, ref } from "vue";
import * as ui from "@innomart/ui-vue";

const { version: _, ...rest } = ui;
const components = Object.fromEntries(Object.entries(rest).filter(([k]) => /^[A-Z]/.test(k)));
/** Страница из шаблона: как в проекте. */
const page = (template, setup = () => ({})) => mount(defineComponent({ components, template: `<main>${template}</main>`, setup }), { attachTo: document.body });
const find = (css) => document.querySelector(css);
/** Даёт окнам и спискам дорисоваться. С условием ждёт его, сколько бы ни занимала загруженная машина. */
const settle = async (ready = () => true) => {
  for (let i = 0; i < 4; i++) await nextTick();
  await vi.waitUntil(ready, { timeout: 4000, interval: 10 });
  await new Promise((done) => setTimeout(done, 30));
};
let warn;
enableAutoUnmount(afterEach);
beforeEach(() => (warn = vi.spyOn(console, "warn").mockImplementation(() => {})));
afterEach(() => {
  const said = warn.mock.calls.map((c) => String(c[0]));
  vi.restoreAllMocks();
  expect(said).toEqual([]);
});

test("кнопка: вид, загрузка, своя ссылка", async () => {
  const hit = vi.fn();
  const w = page(`<Button class="mine" @click="hit">Да</Button><Button loading>Ждём</Button><Button as-child variant="brand"><a href="/x">Туда</a></Button>`, () => ({ hit }));
  const [one, two] = w.findAll("button");
  await one.trigger("click");
  expect(hit).toHaveBeenCalledOnce();
  expect(one.classes()).toContain("mine");
  expect(two.attributes()).toMatchObject({ disabled: "", "aria-busy": "true" });
  expect(w.find("a").attributes("href")).toBe("/x");
  expect(w.find("a").classes().length).toBeGreaterThan(5);
});

test("поле: v-model, подпись и ошибка связаны с ним", async () => {
  const text = ref("");
  const w = page(`<Field label="Имя" error="Пусто"><Input v-model.trim="text" /></Field><Input default-value="своё" />`, () => ({ text }));
  const input = w.find("input");
  await input.setValue(" Азиз ");
  expect(text.value).toBe("Азиз");
  expect(w.find("label").attributes("for")).toBe(input.attributes("id"));
  expect(input.attributes("aria-invalid")).toBe("true");
  expect(w.find(`#${input.attributes("aria-describedby")}`).text()).toBe("Пусто");
  expect(w.findAll("input")[1].element.value).toBe("своё");
});

test("подпись берёт id, который задали полю", async () => {
  const w = page(`<Field label="Имя"><Input id="name" /></Field>`);
  await settle();
  expect(w.find("label").attributes("for")).toBe("name");
});

test("телефон Узбекистана", async () => {
  const phone = ref("");
  const w = page(`<PhoneInput v-model="phone" />`, () => ({ phone }));
  await w.find("input").setValue("901234567x");
  expect(phone.value).toBe("+998 90 123 45 67");
  expect(w.find("input").element.value).toBe("+998 90 123 45 67");
  expect(ui.isUzPhone(phone.value)).toBe(true);
});

test("число: кнопки, границы и пустое поле", async () => {
  const n = ref(9);
  const w = page(`<NumberInput v-model="n" :max="10" :step="0.5" />`, () => ({ n }));
  const [less, more] = w.findAll("button");
  await more.trigger("click");
  await more.trigger("click");
  expect(n.value).toBe(10);
  expect(more.attributes("disabled")).toBe("");
  await less.trigger("click");
  expect(n.value).toBe(9.5);
  const input = w.find("input");
  await input.setValue("99");
  await input.trigger("blur");
  expect(n.value).toBe(10);
  await input.setValue("");
  expect(n.value).toBe(null);
});

test("код из SMS: вставка целиком и стирание", async () => {
  const code = ref("");
  const done = vi.fn();
  const w = page(`<OtpInput v-model="code" :length="4" @complete="done" />`, () => ({ code, done }));
  await w.findAll("input")[0].setValue("1234");
  expect(code.value).toBe("1234");
  expect(done).toHaveBeenCalledWith("1234");
  await w.findAll("input")[3].trigger("keydown", { key: "Backspace" });
  expect(code.value).toBe("123");
});

test("список: варианты из option, пустое значение и выбор", async () => {
  const v = ref("");
  const w = page(`<Select v-model="v" aria-label="Город"><option value="">Любой</option><optgroup label="Области"><option v-for="x in ['Самарканд','Бухара']" :key="x" :value="x">{{ x }}</option></optgroup></Select>`, () => ({ v }));
  const trigger = w.find("[role=combobox]");
  expect(trigger.text()).toBe("Любой");
  await trigger.trigger("keydown", { key: "Enter" });
  await settle(() => find("[role=option]"));
  const options = [...document.querySelectorAll("[role=option]")];
  expect(options.map((o) => o.textContent)).toEqual(["Любой", "Самарканд", "Бухара"]);
  expect(document.body.textContent).toContain("Области");
  options[2].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await settle(() => v.value);
  expect(v.value).toBe("Бухара");
  expect(trigger.text()).toBe("Бухара");
});

test("поиск по списку и несколько вариантов", async () => {
  const one = ref("");
  const many = ref(["a"]);
  const options = [{ value: "a", label: "Ташкент" }, { value: "b", label: "Бухара" }, { value: "c", label: "Нельзя", disabled: true }];
  const w = page(`<Combobox v-model="one" :options="options" /><MultiSelect v-model="many" :options="options" />`, () => ({ one, many, options }));
  await w.findAll("button")[0].trigger("click");
  await settle(() => find("[role=option]"));
  const search = document.querySelector("input[role=combobox]");
  search.value = "бух";
  search.dispatchEvent(new Event("input"));
  await settle(() => document.querySelectorAll("[role=option]").length === 1);
  search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter" }));
  await settle(() => one.value);
  expect(one.value).toBe("b");
  await w.find("[aria-label='Убрать: Ташкент']").trigger("click");
  expect(many.value).toEqual([]);
});

test("свои метки через запятую", async () => {
  const tags = ref(["а"]);
  const w = page(`<TagsInput v-model="tags" :max="3" />`, () => ({ tags }));
  await w.find("input").setValue("б, а, в,");
  expect(tags.value).toEqual(["а", "б", "в"]);
  expect(w.find("input").attributes("disabled")).toBe("");
});

test("переключатели хранят v-model", async () => {
  const on = ref(false);
  const box = ref(false);
  const plan = ref("a");
  const seg = ref("x");
  const w = page(`<Switch v-model="on" /><CheckboxField v-model="box" label="Да" /><RadioGroup v-model="plan"><RadioItem value="a">А</RadioItem><RadioCard value="b">Б</RadioCard></RadioGroup><Segmented v-model="seg" :options="[{value:'x',label:'X'},{value:'y',label:'Y'}]" />`, () => ({ on, box, plan, seg }));
  await w.find("[role=switch]").trigger("click");
  await w.find("[role=checkbox]").trigger("click");
  await w.findAll("[role=radio]")[1].trigger("click");
  await w.findAll("button").at(-1).trigger("click");
  await settle();
  expect([on.value, box.value, plan.value, seg.value]).toEqual([true, true, "b", "y"]);
});

test("дата: календарь, границы и язык", async () => {
  const d = ref("2026-12-20");
  const w = page(`<UiLocaleProvider locale="en"><DatePicker v-model="d" min="2026-12-10" /></UiLocaleProvider>`, () => ({ d }));
  expect(w.text()).toBe("December 20, 2026");
  await w.find("button").trigger("click");
  await settle(() => find("[role=dialog] button"));
  const day = (n) => [...document.querySelectorAll("button")].filter((b) => b.textContent === String(n));
  expect(day(9)[0].disabled).toBe(true);
  day(25)[0].click();
  await settle();
  expect(d.value).toBe("2026-12-25");
});

test("окно открывается, подтверждение ждёт слово", async () => {
  const open = ref(false);
  const yes = vi.fn();
  page(`<ConfirmDialog v-model:open="open" title="Удалить?" type-to-confirm="ДА" @confirm="yes" />`, () => ({ open, yes }));
  open.value = true;
  await settle(() => find("[role=alertdialog] input"));
  const button = [...document.querySelectorAll("button")].find((b) => b.textContent === "Подтвердить");
  expect(button.disabled).toBe(true);
  const input = document.querySelector("[role=alertdialog] input");
  input.value = "ДА";
  input.dispatchEvent(new Event("input"));
  await settle(() => !button.disabled);
  button.click();
  await settle(() => !open.value);
  expect(yes).toHaveBeenCalledOnce();
  expect(open.value).toBe(false);
});

test("меню: пункт-ссылка получает значок и подпись", async () => {
  const pick = vi.fn();
  const w = page(`<DropdownMenu><DropdownMenuTrigger>Ещё</DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem as-child shortcut="G"><a href="/go">Перейти</a></DropdownMenuItem><DropdownMenuItem @select="pick">Выбрать</DropdownMenuItem></DropdownMenuContent></DropdownMenu>`, () => ({ pick }));
  await w.find("button").trigger("keydown", { key: "Enter" });
  await settle(() => find("[role=menuitem]"));
  const [link, item] = document.querySelectorAll("[role=menuitem]");
  expect([link.tagName, link.getAttribute("href"), link.textContent]).toEqual(["A", "/go", "ПерейтиG"]);
  item.click();
  await settle();
  expect(pick).toHaveBeenCalledOnce();
});

test("сообщение появляется и закрывается", async () => {
  const Inner = { setup: () => ({ toast: ui.useToast() }), template: `<button @click="toast({ title: 'Готово' })">!</button>` };
  const w = mount({ components: { ...components, Inner }, template: `<ToastProvider><Inner /></ToastProvider>` });
  await w.find("button").trigger("click");
  expect(w.find("[role=status]").text()).toBe("Готово");
  await w.find("[aria-label=Закрыть]").trigger("click");
  expect(w.find("[role=status]").text()).toBe("");
});

test("ссылки идут через роутер приложения", () => {
  const RouterLink = { props: ["to"], template: `<a :data-to="to"><slot /></a>` };
  const w = page(`<LinkProvider :component="RouterLink"><Breadcrumbs :items="[{ label: 'Главная', href: '/' }, { label: 'Тут' }]" /></LinkProvider>`, () => ({ RouterLink }));
  expect(w.find("a").attributes("data-to")).toBe("/");
});

test("страницы: номера и v-model:page", async () => {
  expect(ui.pageRange(5, 20)).toEqual([1, "gap", 4, 5, 6, "gap", 20]);
  const p = ref(1);
  const w = page(`<Pagination v-model:page="p" :total="3" />`, () => ({ p }));
  await w.find("[aria-label='Следующая страница']").trigger("click");
  expect(p.value).toBe(2);
});

test("форма звонка: неверный телефон, ошибка, успех", async () => {
  const send = vi.fn().mockRejectedValueOnce(new Error("Нет связи")).mockResolvedValue();
  const w = page(`<CallbackForm title="Звонок" @submit="send" />`, () => ({ send }));
  const [name, phone] = w.findAll("input");
  await name.setValue("Азиз");
  await phone.setValue("90");
  await w.find("form").trigger("submit");
  expect(send).not.toHaveBeenCalled();
  expect(phone.attributes("aria-invalid")).toBe("true");
  await phone.setValue("901234567");
  await w.find("form").trigger("submit");
  await settle();
  expect(w.find("[role=alert]").text()).toBe("Нет связи");
  await w.find("form").trigger("submit");
  await settle();
  expect(w.find("[role=status]").text()).toContain("Спасибо");
  expect(send).toHaveBeenLastCalledWith({ name: "Азиз", phone: "+998 90 123 45 67", website: "" });
});

test("оценка: показ и выбор", async () => {
  const v = ref(2);
  const w = page(`<Rating :value="3" /><Rating v-model="v" />`, () => ({ v }));
  expect(w.find("[role=img]").attributes("aria-label")).toBe("Оценка: 3 / 5");
  await w.findAll("button")[4].trigger("click");
  expect(v.value).toBe(5);
});
