import vue from "@vitejs/plugin-vue";
import { resolve } from "node:path";

const lib = (p) => resolve(import.meta.dirname, "../packages", p, "package");
/* Галерея берёт собранные пакеты: видно то же, что получит проект. Сначала npm run build. */
export default {
  root: import.meta.dirname,
  plugins: [vue()],
  resolve: {
    dedupe: ["vue"],
    alias: [
      { find: /^@innomart\/ui-vue\/styles\.css$/, replacement: `${lib("ui")}/styles.css` },
      { find: /^@innomart\/corporate-ui-vue\/styles\.css$/, replacement: `${lib("corporate-ui")}/styles.css` },
      { find: /^@innomart\/ui-vue$/, replacement: `${lib("ui")}/dist/index.js` },
      { find: /^@innomart\/corporate-ui-vue$/, replacement: `${lib("corporate-ui")}/dist/index.js` },
    ],
  },
  server: { fs: { allow: [resolve(import.meta.dirname, "..")] } },
};
