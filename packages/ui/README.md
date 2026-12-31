# InnoMart UI для Vue

Единый стиль продуктов InnoMart: Inno-ID, Inno-CRM, Inno-Site. Компоненты на [Reka UI](https://reka-ui.com) с готовым CSS, со светлой и тёмной темой и подписями на русском, узбекском и английском. Для сайтов компаний есть [`@innomart/corporate-ui-vue`](https://www.npmjs.com/package/@innomart/corporate-ui-vue).

Документация с примерами: https://inno-site-project.github.io/ui-docs/

## Установка

```bash
npm install @innomart/ui-vue
```

```ts
import "@innomart/ui-vue/styles.css";
```

Нужен Vue 3.5 или новее. Tailwind, PostCSS и плагины сборщика не нужны, стили уже собраны. Компоненты рисуются и на сервере, поэтому подходят для Nuxt.

Шрифты в пакет не входят: подключите Onest 400–700 и Unbounded 600, например из `@fontsource/onest` и `@fontsource/unbounded`.

## Пример

```vue
<script setup lang="ts">
import { ref } from "vue";
import { Button, Card, CardBody, CardHeader, Field, Input } from "@innomart/ui-vue";

const name = ref("");
</script>

<template>
  <Card>
    <CardHeader title="Новый сайт" description="Название можно сменить позже" />
    <CardBody>
      <Field label="Название"><Input v-model="name" /></Field>
      <Button>Создать</Button>
    </CardBody>
  </Card>
</template>
```

Имена и свойства те же, что в [версии для React](https://github.com/Inno-Site-Project/ui). Отличия привычные для Vue:

- Значение поля хранит `v-model`, окно открывает `v-model:open`, страницу меняет `v-model:page`. Без `v-model` поле ведёт значение само, начальное задаёт `default-value`.
- Место для разметки (`title`, `description`, `icon`, `action`) это и свойство, и слот с тем же именем. В `icon` передают компонент: `:icon="Settings"` из `@lucide/vue`.
- `asChild` пишется `as-child`.

## Цвета и тема

Тёмная тема включается классом `dark` на `<html>`. Цвета меняются переменными, все начинаются с `--iu-`:

```css
:root { --iu-brand: #0a7cff; }
.dark { --iu-brand: #4da0ff; }
```

Имена классов короткие и внутренние, они меняются между версиями. Свой `class` и `style` доходят до элемента. В проекте на Tailwind CSS 4 подключите `styles.layer.css`: там всё лежит в слое `innomart`, и ваши классы его перекрывают.

## Ссылки и язык

```vue
<LinkProvider :component="RouterLink">
  <UiLocaleProvider locale="uz"><App /></UiLocaleProvider>
</LinkProvider>
```

Без `LinkProvider` ссылки обычные, `<a>`. Адрес уходит в свойство `to`; для Link из Inertia добавьте `prop="href"`. Языки: `ru`, `uz`, `en`.

## Лицензия

[MIT](LICENSE). Лицензия не даёт прав на название и логотип InnoMart. Чужой код перечислен в [THIRD_PARTY.md](THIRD_PARTY.md).
