import { createApp } from "vue";

/* /?lib=ui (по умолчанию) или /?lib=corporate, &dark включает тёмную тему */
const query = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", query.has("dark"));
const page = query.get("lib") === "corporate" ? await import("./Corporate.vue") : await import("./Ui.vue");
createApp(page.default).mount("#app");
