# InnoMart UI для Vue

Две библиотеки компонентов InnoMart для Vue 3. Tailwind и настройка сборки не нужны.

| Пакет | Для чего |
|---|---|
| [`@innomart/ui-vue`](packages/ui) | Единый стиль продуктов InnoMart: кабинеты, приложения, панели |
| [`@innomart/corporate-ui-vue`](packages/corporate-ui) | Квадратный стиль innomart.uz для сайтов компаний |

Документация с примерами: https://inno-site-project.github.io/ui-docs/

Те же библиотеки для других платформ: [React](https://github.com/Inno-Site-Project/ui), [Flutter](https://github.com/Inno-Site-Project/ui-flutter), [Kotlin](https://github.com/Inno-Site-Project/ui-compose), [Swift](https://github.com/Inno-Site-Project/ui-swift).

## Разработка

```bash
npm install
npm run check     # типы
npm run build     # пакеты в packages/*/package
npm test          # проверки собранных пакетов
npm run gallery   # все компоненты в браузере, /?lib=corporate для второй библиотеки
```

Исходники написаны на TSX и Tailwind CSS. При сборке классы превращаются в короткие, наружу Tailwind не выходит. Имена классов пишите целиком и соединяйте через `cn()`. Публикуется только папка `package`.

Лицензия MIT.
