/*
 * Готовый пакет npm: node scripts/build.mjs packages/ui  кладёт его в packages/ui/package.
 *
 * Исходники написаны на TSX и Tailwind. Babel превращает TSX в вызовы Vue и сам выводит свойства из типов,
 * tsc пишет .d.ts, atomic.mjs собирает короткие классы и готовый CSS. Публикует человек: npm publish.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { transformFileSync } from "@babel/core";

const here = import.meta.dirname;
// В отдельном репозитории atomic.mjs лежит рядом, в монорепозитории он общий с библиотеками для React.
const { atomize } = await import(existsSync(join(here, "atomic.mjs")) ? "./atomic.mjs" : "../../../web/scripts/atomic.mjs");

const root = resolve(process.argv[2] ?? ".");
const work = resolve(here, "..");
const out = join(root, "package");
const src = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const { name, version, description, keywords, license, repository, homepage, bugs } = src;
const read = (p) => readFileSync(p, "utf8");
const save = (p, text) => (mkdirSync(dirname(p), { recursive: true }), writeFileSync(p, text));
const files = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(d, e.name)) : [join(d, e.name)]));
const req = createRequire(join(work, "package.json"));

rmSync(out, { recursive: true, force: true });
const dist = join(out, "dist");

/* ---------- JS и типы ---------- */
execFileSync(process.execPath, [req.resolve("typescript/lib/tsc.js"), "-p", root, "--outDir", dist], { stdio: "inherit" });
const js = new Map();
for (const f of files(join(root, "src"))) {
  const { code } = transformFileSync(f, {
    configFile: false,
    babelrc: false,
    presets: [[req.resolve("@babel/preset-typescript"), {}]],
    plugins: f.endsWith(".tsx") ? [[req.resolve("@vue/babel-plugin-jsx"), { resolveType: true }]] : [],
  });
  js.set(join(dist, f.slice(join(root, "src").length + 1).replace(/\.tsx?$/, ".js")), code.replace(/^(export )?const (\w+) = (defineComponent|cn|box|wrap|cva)\(/gm, "$1const $2 = /*#__PURE__*/ $3(") + "\n");
}
/* Node и строгие сборщики требуют полный путь к файлу. */
const full = (f, text) => text.replace(/((?:from|import)\s*\(?\s*["'])(\.{1,2}\/[^"']+)(["'])/g, (all, a, path, z) => (/\.js$/.test(path) ? all : `${a}${path}.js${z}`));
for (const [f, text] of js) js.set(f, full(f, text));
for (const f of files(dist)) save(f, full(f, read(f)));

/* ---------- Стили ---------- */
const postcss = (await import(req.resolve("postcss"))).default;
const tailwind = (await import(req.resolve("@tailwindcss/postcss"))).default;
const entry = `@import "tailwindcss" source(none);\n@import "tw-animate-css";\n@import "./tokens.css";\n@source ${JSON.stringify(join(root, "src"))};\n`;
const css = (await postcss([tailwind({ base: work, optimize: { minify: true } })]).process(entry, { from: join(root, "styles/_all.css") })).css;
/* Открытые переменные: всё, что объявлено в :root файла токенов, и шрифты, которые задаёт приложение. */
const own = /:root\s*\{([\s\S]*?)\n\}/.exec(read(join(root, "styles/tokens.css")))[1];
const publicVars = [...new Set([...own.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]).concat("--font-ui", "--font-title", "--font-emoji"))];
const done = atomize({ ...src.innomart, from: join(work, "package.json"), css, name, publicVars, files: js });
for (const [f, text] of done.files) save(f, text.replace(/import \{ twMerge \} from "tailwind-merge";/, 'import { merge as twMerge } from "./merge.js";'));
save(join(dist, "lib/merge.js"), done.merge);
save(join(dist, "lib/merge.d.ts"), "export declare function merge(list: string): string;\n");
const banner = `/*! ${name} ${version} | ${license} | сброс стилей: tailwindcss, MIT */\n`;
save(join(out, "styles.css"), banner + done.css);
save(join(out, "styles.layer.css"), banner + done.layered);
save(join(root, "classes.json"), JSON.stringify(Object.fromEntries(done.names), null, 1) + "\n");
for (const w of done.warnings) console.warn(w);
if (done.missing.length) console.warn(`Не классы Tailwind, оставлены как есть: ${done.missing.join(" ")}`);

/* ---------- Пакет ---------- */
for (const f of ["README.md", "CHANGELOG.md", "THIRD_PARTY.md"]) if (existsSync(join(root, f))) cpSync(join(root, f), join(out, f));
cpSync(join(work, "LICENSE"), join(out, "LICENSE"));
const path = (p) => ({ types: `./dist/${p}.d.ts`, default: `./dist/${p}.js` });
const { "tailwind-merge": _, ...dependencies } = src.dependencies;
save(
  join(out, "package.json"),
  JSON.stringify(
    {
      ...{ name, version, description, keywords, license, repository, homepage, bugs },
      type: "module",
      sideEffects: ["**/*.css"],
      main: "./dist/index.js",
      types: "./dist/index.d.ts",
      exports: { ".": path("index"), "./components/*": path("components/*"), "./lib/*": path("lib/*"), "./styles.css": "./styles.css", "./styles.layer.css": "./styles.layer.css", "./package.json": "./package.json" },
      dependencies,
      peerDependencies: src.peerDependencies,
    },
    null,
    2,
  ) + "\n",
);
const size = files(out).reduce((n, f) => n + statSync(f).size, 0);
console.log(`${name} ${version}: ${Math.round(size / 1024)} КБ, styles.css ${Math.round(done.css.length / 1024)} КБ`);
