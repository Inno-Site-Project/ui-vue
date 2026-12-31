import { enableAutoUnmount, mount } from "@vue/test-utils";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { defineComponent, nextTick, ref } from "vue";
import * as ui from "@innomart/corporate-ui-vue";

const components = Object.fromEntries(Object.entries(ui).filter(([k]) => /^[A-Z]/.test(k)));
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

test("кнопка со стрелкой, в том числе вокруг ссылки", () => {
  const w = page(`<Button arrow>Начать</Button><Button as-child arrow><a class="mine" href="/x">Туда</a></Button><Button type="submit">Да</Button>`);
  expect(w.findAll("svg").length).toBe(2);
  expect(w.find("a").text()).toBe("Туда");
  expect(w.find("a").classes()).toContain("mine");
  expect(w.findAll("button").map((b) => b.attributes("type"))).toEqual(["button", "submit"]);
});

test("поле, список и ошибка связаны подписью", async () => {
  const v = ref("");
  const w = page(`<Field label="Тема" error="Выберите тему"><Select v-model="v" :options="[{ value: 'a', label: 'Сайт' }]" /></Field>`, () => ({ v }));
  const trigger = w.find("[role=combobox]");
  expect(trigger.text()).toBe("Выберите");
  expect(w.find("label").attributes("for")).toBe(trigger.attributes("id"));
  expect(trigger.attributes("aria-invalid")).toBe("true");
  await trigger.trigger("keydown", { key: "Enter" });
  await settle(() => find("[role=option]"));
  document.querySelector("[role=option]").dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
  await settle(() => v.value);
  expect(v.value).toBe("a");
  expect(trigger.text()).toBe("Сайт");
});

test("флажок и переключатель с подписью", async () => {
  const a = ref(false);
  const b = ref(true);
  const w = page(`<Checkbox v-model="a">Согласен</Checkbox><Switch v-model="b">Срочно</Switch>`, () => ({ a, b }));
  await w.find("[role=checkbox]").trigger("click");
  await w.find("[role=switch]").trigger("click");
  await settle();
  expect([a.value, b.value, w.text()]).toEqual([true, false, "СогласенСрочно"]);
});

test("карточка возможности открывает подробности", async () => {
  const w = page(`<FeatureCard title="Хостинг" text="Серверы"><template #details><b>Подробно</b></template></FeatureCard>`);
  await w.find("[aria-label='Хостинг: Подробнее']").trigger("click");
  await settle(() => find("[role=dialog] b"));
  expect(document.querySelector("[role=dialog] b").textContent).toBe("Подробно");
});

test("меню телефона закрывается после перехода", async () => {
  const w = page(`<Header logo="INNO" :nav="[{ label: 'Услуги', children: [{ label: 'Хостинг', href: '#h' }] }, { label: 'О нас', href: '#a' }]" />`);
  await w.find("[aria-label=Меню]").trigger("click");
  await settle(() => find("[role=dialog] a"));
  const link = [...document.querySelectorAll("[role=dialog] a")].find((a) => a.textContent === "О нас");
  link.click();
  await settle(() => !find("[role=dialog]"));
});

test("тема выбирается в меню", async () => {
  const theme = ref("light");
  const w = page(`<ThemeMenu v-model="theme" />`, () => ({ theme }));
  await w.find("button").trigger("keydown", { key: "Enter" });
  await settle(() => find("[role=menuitem]"));
  document.querySelectorAll("[role=menuitem]")[1].click();
  await settle();
  expect(theme.value).toBe("dark");
});

test("cookie: отказ есть, только когда его слушают", async () => {
  const no = vi.fn();
  expect(page(`<CookieNotice @accept="() => {}" />`).findAll("button").length).toBe(1);
  const w = page(`<CookieNotice @accept="() => {}" @decline="no" />`, () => ({ no }));
  await w.findAll("button")[1].trigger("click");
  expect(no).toHaveBeenCalledOnce();
});

test("страницы", async () => {
  const p = ref(3);
  const w = page(`<Pagination v-model:page="p" :pages="12" />`, () => ({ p }));
  expect(w.text()).toBe("1234…12");
  await w.find("[aria-label=Вперёд]").trigger("click");
  expect(p.value).toBe(4);
});
