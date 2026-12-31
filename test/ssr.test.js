// @vitest-environment node
import { expect, test, vi } from "vitest";
import { createSSRApp } from "vue";
import { renderToString } from "vue/server-renderer";
import Corporate from "../gallery/Corporate.vue";
import Ui from "../gallery/Ui.vue";

/* Nuxt и любой рендер на сервере: вся галерея без window и document */
test.each([["ui", Ui, "Последние заказы"], ["corporate", Corporate, "Технологии для вашего бизнеса"]])("%s рисуется на сервере", async (_name, page, text) => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  const html = await renderToString(createSSRApp(page));
  expect(html).toContain(text);
  expect(warn.mock.calls.map((c) => String(c[0]))).toEqual([]);
  // У каждого элемента библиотеки есть класс, иначе на него не действует сброс стилей.
  const bare = html.match(/<(button|input|h[1-4]|ul|ol|figure|blockquote|textarea|img|dl|dd|p|nav|table|form)\b(?![^>]*\sclass=)[^>]*>/g) ?? [];
  expect(bare).toEqual([]);
});
