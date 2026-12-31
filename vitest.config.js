import gallery from "./gallery/vite.config.js";

/* Проверяются собранные пакеты, поэтому сначала npm run build. */
export default {
  ...gallery,
  root: import.meta.dirname,
  resolve: { ...gallery.resolve, alias: [...gallery.resolve.alias, { find: /^vue$/, replacement: "vue/dist/vue.esm-bundler.js" }] },
  test: { environment: "jsdom", include: ["test/*.test.js"], setupFiles: ["test/setup.js"], server: { deps: { inline: [/reka-ui/, /@lucide/, /@vue\/test-utils/, /@vueuse/] } } },
};
