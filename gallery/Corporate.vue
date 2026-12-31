<script setup lang="ts">
import { ref } from "vue";
import "@innomart/corporate-ui-vue/styles.css";
import {
  Accordion, AccordionItem, Avatar, Badge, Breadcrumbs, Button, Card, Checkbox, Dialog, DialogBody, DialogContent, DialogHeader, DialogTrigger, FeatureCard, Field, Footer, FormCard, Grid, Header, HeaderButton, Hero, HeroSlider, Input,
  LanguagePanel, Link, LinkCard, LinkCards, News, Note, Pagination, Panel, PartnerLogo, PersonCard, Progress, QuoteCard, Radio, RadioGroup, Section, SectionHeader, Select, Showcase, Stat, SubmitButton, Switch, Table, Tabs, TabsContent, TabsList,
  TabsTrigger, Td, Textarea, Th, ThemeMenu, ToastProvider, Tooltip, type ThemeChoice,
} from "@innomart/corporate-ui-vue";
import { Clock, Mail, Phone, Search, Server, ShieldCheck, Users } from "@lucide/vue";

const theme = ref<ThemeChoice>("light");
const page = ref(3);
const agree = ref(true);
const topic = ref("");
const art = (a: string, b: string) => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="500" fill="url(#g)"/><circle cx="620" cy="140" r="90" fill="#fff" opacity=".25"/></svg>`)}`;
const nav = [
  { label: "Услуги", description: "Всё для сайта и офиса", children: [{ label: "Хостинг", href: "#h", description: "Серверы в Ташкенте" }, { label: "Домены", href: "#d", description: "Зоны .uz и .com" }, { label: "Разработка", href: "#r" }] },
  { label: "О компании", href: "#a" },
  { label: "Контакты", href: "#c" },
];
</script>

<template>
  <ToastProvider>
    <Header logo="INNO-MART" :nav="nav" :action="{ label: 'Оставить заявку', href: '#form' }">
      <template #tools><HeaderButton aria-label="Поиск"><Search /></HeaderButton><ThemeMenu v-model="theme" /><LanguagePanel :languages="[{ code: 'ru', label: 'Русский', href: '#ru' }, { code: 'uz', label: 'Oʻzbekcha', href: '#uz' }]" value="ru" /></template>
    </Header>
    <HeroSlider>
      <Hero title="Технологии для вашего бизнеса" description="Сайты, серверы и поддержка в одном месте" :image="art('#ff6900', '#ffb27d')">
        <template #actions><Button arrow size="lg">Начать</Button><Button arrow size="lg" variant="dark">Связаться</Button></template>
      </Hero>
      <Hero tone="surface" title="Второй экран" description="Листается пальцем" />
    </HeroSlider>
    <Section tone="surface">
      <SectionHeader title="Услуги" description="Что мы делаем каждый день" :link="{ label: 'Все услуги', href: '#' }" />
      <Grid>
        <FeatureCard :icon="Server" title="Хостинг" text="Серверы в Ташкенте с резервными копиями каждый день." details="Подробное описание услуги." />
        <FeatureCard :icon="ShieldCheck" title="Защита" text="Сертификаты и фильтр атак." /><Card title="Разработка" description="Сайты и приложения" :image="art('#262626', '#8b8b95')" href="#" />
      </Grid>
    </Section>
    <Section>
      <Grid><Stat :icon="Users" value="150+" label="клиентов" /><Stat :icon="Clock" value="24/7" label="поддержка" /><Stat value="99%" label="работа без сбоев" /></Grid>
    </Section>
    <Section><SectionHeader title="Последние новости" /><News :items="[{ href: '#1', title: 'Открыли новый офис', excerpt: 'Рядом с метро, вход со двора', image: art('#d35603', '#ffd3b5'), date: '20.12.2026' }, { href: '#2', title: 'Домены .uz дешевле', image: art('#3d3d44', '#c9cad2'), date: '15.12.2026' }, { href: '#3', title: 'Новый сервер', date: '01.12.2026' }]" :more="{ label: 'Все новости', href: '#' }" /></Section>
    <Section><SectionHeader title="Рекомендуем" /><LinkCards><LinkCard v-for="n in 4" :key="n" href="#" label="Статья" :title="`Как выбрать домен, часть ${n}`" /></LinkCards></Section>
    <Showcase :image="art('#1e1e1e', '#ff6900')" eyebrow="О нас" title="Работаем с 2015 года" description="Помогаем компаниям Узбекистана"><template #action><Link href="#">Подробнее</Link></template></Showcase>
    <Section>
      <Grid :columns="2">
        <FormCard id="form" title="Оставьте заявку" description="Ответим за час" @submit.prevent>
          <Field label="Имя"><Input placeholder="Азиз" /></Field>
          <Field label="Почта" error="Проверьте адрес"><Input model-value="aziz@" type="email" /></Field>
          <Field label="Тема"><Select v-model="topic" :options="[{ value: 'site', label: 'Сайт' }, { value: 'host', label: 'Хостинг' }]" /></Field>
          <Field label="Сообщение" optional><Textarea /></Field>
          <Checkbox v-model="agree">Согласен на обработку данных</Checkbox>
          <RadioGroup default-value="tel"><Radio value="tel">Позвонить</Radio><Radio value="mail">Написать</Radio></RadioGroup>
          <Switch :default-value="true">Срочно</Switch>
          <SubmitButton>Отправить</SubmitButton>
        </FormCard>
        <div style="display: grid; gap: 24px; align-content: start">
          <Breadcrumbs :items="[{ label: 'Главная', href: '#' }, { label: 'Контакты' }]" />
          <div style="display: flex; gap: 8px; flex-wrap: wrap; align-items: center"><Badge>Новое</Badge><Badge tone="brand">Акция</Badge><Badge tone="success">Готово</Badge><Avatar name="Азиз Каримов" /><Tooltip content="Подсказка"><Button size="sm" variant="outline">Наведите</Button></Tooltip><Button variant="soft">Мягкая</Button><Button variant="danger">Удалить</Button><Button as-child arrow variant="dark"><a href="#">Ссылка</a></Button></div>
          <Note title="Обратите внимание">Офис закрыт 1 января.</Note>
          <Tabs default-value="a"><TabsList><TabsTrigger value="a">Описание</TabsTrigger><TabsTrigger value="b">Отзывы</TabsTrigger></TabsList><TabsContent value="a">Текст вкладки</TabsContent></Tabs>
          <Accordion type="single" collapsible default-value="1"><AccordionItem value="1" title="Сколько ждать?">Один день.</AccordionItem><AccordionItem value="2" title="Есть ли договор?">Да.</AccordionItem></Accordion>
          <Table><thead><tr><Th>Тариф</Th><Th>Цена</Th></tr></thead><tbody><tr><Td>Старт</Td><Td>99 000 сум</Td></tr></tbody></Table>
          <Progress :value="60" label="Готовность" /><Pagination v-model:page="page" :pages="12" />
          <Dialog><DialogTrigger as-child><Button id="dialog" variant="outline">Окно</Button></DialogTrigger><DialogContent><DialogHeader title="Заявка" /><DialogBody>Мы получили ваше письмо.</DialogBody></DialogContent></Dialog>
        </div>
      </Grid>
    </Section>
    <Section tone="surface"><Grid :columns="4"><QuoteCard name="Мария Ли" role="Директор" :rating="4">Запустились за день.</QuoteCard><PersonCard name="Азиз Каримов" role="Инженер" /><PartnerLogo name="Партнёр" href="#" /><Panel>Плашка</Panel></Grid></Section>
    <Footer logo="INNO-MART" slogan="Технологии рядом" :contacts="[{ icon: Phone, label: '+998 71 200 00 00', href: 'tel:+998712000000' }, { icon: Mail, label: 'Ташкент' }]" :columns="[{ title: 'Услуги', links: [{ label: 'Хостинг', href: '#1' }, { label: 'Домены', href: '#2' }] }, { title: 'Компания', links: [{ label: 'О нас', href: '#3' }] }]" note="© 2026 INNO-MART" :links="[{ label: 'Условия', href: '#4' }]" />
  </ToastProvider>
</template>
