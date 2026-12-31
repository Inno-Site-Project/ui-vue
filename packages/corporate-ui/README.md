# InnoMart Corporate UI для Vue

Квадратный стиль innomart.uz для сайтов компаний: шапка с раскрытием, первые экраны, новости, карточки, формы, подвал. Компоненты на [Reka UI](https://reka-ui.com) с готовым CSS, со светлой и тёмной темой и подписями на русском, узбекском и английском. Для кабинетов и панелей есть [`@innomart/ui-vue`](https://www.npmjs.com/package/@innomart/ui-vue).

Документация с примерами: https://inno-site-project.github.io/ui-docs/

## Установка

```bash
npm install @innomart/corporate-ui-vue
```

```ts
import "@innomart/corporate-ui-vue/styles.css";
```

Нужен Vue 3.5 или новее. Tailwind, PostCSS и плагины сборщика не нужны, стили уже собраны. Компоненты рисуются и на сервере, поэтому подходят для Nuxt.

Стиль набран системным шрифтом. Свой задаёт переменная `--ic-font-ui`.

## Пример

```vue
<script setup lang="ts">
import { Button, Header, Hero } from "@innomart/corporate-ui-vue";
</script>

<template>
  <Header logo="INNO-MART" :nav="[{ label: 'Услуги', href: '/services' }]" />
  <Hero title="Технологии для вашего бизнеса" description="Сайты, серверы и поддержка">
    <template #actions>
      <Button arrow size="lg">Начать</Button>
      <Button arrow size="lg" variant="dark">Связаться</Button>
    </template>
  </Hero>
</template>
```

Имена и свойства те же, что в [версии для React](https://github.com/Inno-Site-Project/corporate-ui). Отличия привычные для Vue:

- Значение поля хранит `v-model`, окно открывает `v-model:open`, страницу меняет `v-model:page`. Без `v-model` поле ведёт значение само, начальное задаёт `default-value`.
- Место для разметки (`title`, `description`, `icon`, `action`) это и свойство, и слот с тем же именем. В `icon` передают компонент: `:icon="Settings"` из `@lucide/vue`.
- `asChild` пишется `as-child`.

## Цвета и тема

Тёмная тема включается классом `dark` на `<html>`. Цвета меняются переменными, все начинаются с `--ic-`:

```css
:root { --ic-brand: #0a7cff; }
.dark { --ic-brand: #4da0ff; }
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
