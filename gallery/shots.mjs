/* Снимки галереи: npm run build && node gallery/shots.mjs [папка]. Нужен playwright. */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { createServer } from "vite";

const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2] ?? "shots";
mkdirSync(out, { recursive: true });
const server = await createServer({ configFile: `${import.meta.dirname}/vite.config.js`, server: { port: 5199 }, logLevel: "error" });
await server.listen();
const browser = await chromium.launch();
const problems = [];
const open = async (query, width, height = 900) => {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(`${query} ${width}: ${m.text().slice(0, 300)}`));
  page.on("pageerror", (e) => problems.push(`${query} ${width}: ${e.message}`));
  await page.goto(`http://localhost:5199/?${query}`);
  await page.waitForSelector("#app > *");
  await page.waitForTimeout(300);
  return page;
};
for (const lib of ["ui", "corporate"])
  await Promise.all(
    [["wide", 1280, ""], ["phone", 390, ""], ["dark", 1280, "&dark"]].map(async ([name, width, extra]) => {
      const page = await open(`lib=${lib}${extra}`, width);
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) problems.push(`${lib} ${name}: страница шире экрана на ${over}px`);
      await page.screenshot({ path: `${out}/${lib}-${name}.png`, fullPage: true });
      await page.close();
    }),
  );
const page = await open("lib=ui", 1100);
for (const id of ["dialog", "sheet", "menu", "popover", "tooltip", "confirm", "toast"]) {
  const button = page.locator(`#${id}`);
  await (id === "tooltip" ? button.hover() : button.click());
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${out}/ui-${id}.png` });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
}
const corp = await open("lib=corporate", 1280);
await corp.getByRole("button", { name: "Услуги" }).click();
await corp.waitForTimeout(400);
await corp.screenshot({ path: `${out}/corporate-menu.png` });
await corp.close();
const small = await open("lib=corporate", 390, 800);
await small.getByRole("button", { name: "Меню" }).click();
await small.waitForTimeout(400);
await small.screenshot({ path: `${out}/corporate-phone-menu.png` });
await browser.close();
await server.close();
console.log(problems.length ? [...new Set(problems)].join("\n") : "Ошибок в консоли нет");
