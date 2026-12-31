<script setup lang="ts">
import { ref } from "vue";
import "@innomart/ui-vue/styles.css";
import * as Lib from "@innomart/ui-vue";
import { Bell, Check, Globe, Mail, MoreHorizontal, Plus, Settings, Trash2, Users } from "@lucide/vue";
import Toasts from "./Toasts.vue";

const {
  Accordion, AccordionItem, ArrowLink, AvatarGroup, Badge, BarChart, Breadcrumbs, Button, Calendar, CallbackForm, Callout, Card, CardBody, CardFooter, CardHeader, CardLink, CardList, CardRow, Carousel, CheckboxField, CheckList,
  CodeBlock, Combobox, ConfirmDialog, Container, CopyField, Cover, DateTimePicker, DatePicker, DescriptionList, Dialog, DialogBody, DialogContent, DialogFooter, DialogHeader, DialogTrigger, DropdownMenu, DropdownMenuCheckboxItem,
  DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, EmptyState, Field, FileDrop, FileLink, Input, InputGroup, Kbd, LanguageSwitcher, LiveStatus, LogoTile, MediaCard, MultiSelect, NewsCard, NumberInput,
  OtpInput, PageHeader, Pagination, PasswordInput, PersonCard, PhoneInput, PlanGate, Popover, PopoverContent, PopoverTrigger, ProductScene, Progress, Quote, RadioCard, RadioGroup, RadioItem, Rating, ReviewCard, SearchInput, Section,
  SectionHeader, Segmented, Select, SettingRow, Sheet, SheetBody, SheetContent, SheetHeader, SheetTrigger, SideTabsList, SideTabsTrigger, Skeleton, Slider, Spinner, StatCard, StatStrip, StatTile, StatusDot, Stepper, Street, Switch,
  Table, Tabs, TabsContent, TabsList, TabsTrigger, TagsInput, Td, Textarea, Th, THead, Tile, Timeline, ToastProvider, Toggle, Tooltip, Tr, Two, Waves,
} = Lib;

const on = ref(true);
const tab = ref("all");
const seg = ref("week");
const city = ref("tas");
const cities = [{ value: "tas", label: "Ташкент", hint: "Столица" }, { value: "sam", label: "Самарканд" }, { value: "bux", label: "Бухара" }];
const many = ref(["tas", "sam"]);
const tags = ref(["сайт", "магазин"]);
const plan = ref("pro");
const page = ref(4);
const confirm = ref(false);
const stars = ref(4);
const name = ref("");
const send = () => new Promise<void>((done) => setTimeout(done, 300));
</script>

<template>
  <ToastProvider>
    <Container style="padding-top: 24px; padding-bottom: 80px; display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px">
      <PageHeader title="Заказы" description="За сегодня" :breadcrumbs="[{ label: 'Сайты', href: '#' }, { label: 'INNO-MART' }]">
        <template #badge><Badge tone="success" dot>Работает</Badge></template>
        <template #actions>
          <LanguageSwitcher :languages="[{ code: 'RU', name: 'Русский' }, { code: 'UZ', name: 'Oʻzbekcha' }]" current="RU" />
          <Button variant="outline">Экспорт</Button><Button><Plus /> Создать заказ</Button>
        </template>
      </PageHeader>

      <div id="buttons" style="display: flex; flex-wrap: wrap; gap: 10px; align-items: center">
        <Button v-for="v in ['primary', 'brand', 'outline', 'soft', 'ghost', 'danger', 'link'] as const" :key="v" :variant="v">{{ v }}</Button>
        <Button size="sm">Мелкая</Button><Button size="lg">Крупная</Button><Button loading>Сохраняем</Button><Button disabled>Нельзя</Button>
        <Button size="icon" variant="outline" aria-label="Уведомления"><Bell /></Button>
        <Button as-child variant="brand"><a href="#">Ссылка</a></Button>
        <Toggle v-model="on" aria-label="Готово"><Check /></Toggle>
      </div>

      <StatStrip>
        <StatCard label="Заказы" value="1 284" :delta="{ value: '12%', up: true }" hint="к прошлой неделе" :spark="[3, 5, 4, 8, 7, 11]" />
        <StatCard label="Выручка" value="48,2 млн" :delta="{ value: '3%' }" />
        <StatCard label="Посетители" value="9 310" :icon="Users" />
      </StatStrip>

      <Cover title="Сайт за 5 минут" description="Выберите шаблон, а мы заполним его вашими данными"><Button variant="dark">Начать</Button></Cover>

      <Tabs v-model="tab">
        <TabsList><TabsTrigger value="all" :count="24">Все</TabsTrigger><TabsTrigger value="new" :count="3">Новые</TabsTrigger></TabsList>
        <TabsContent value="all" style="margin-top: 14px">
          <Card>
            <CardHeader title="Последние заказы" description="Обновлено минуту назад"><template #action><CardLink href="#">Все</CardLink></template></CardHeader>
            <Table>
              <THead><tr><Th>Номер</Th><Th>Клиент</Th><Th>Статус</Th></tr></THead>
              <tbody>
                <Tr v-for="n in 3" :key="n"><Td>№ {{ 1040 + n }}</Td><Td><Two title="Азиз Каримов" sub="+998 90 123 45 67"><template #lead><Tile name="Азиз" :size="40" /></template></Two></Td><Td><Badge :tone="(['success', 'warning', 'danger'] as const)[n - 1]">{{ ["Доставлен", "В пути", "Отменён"][n - 1] }}</Badge></Td></Tr>
              </tbody>
            </Table>
          </Card>
        </TabsContent>
        <TabsContent value="new">Новые заказы</TabsContent>
      </Tabs>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(320px, 100%), 1fr)); gap: 24px; align-items: start">
        <Card id="form">
          <CardHeader title="Поля" />
          <CardBody style="display: grid; gap: 16px">
            <Field label="Название" hint="Видно в шапке сайта"><Input v-model="name" placeholder="INNO-MART" /></Field>
            <Field label="Адрес" error="Такой адрес занят"><InputGroup model-value="shop" suffix=".on-inno.site" /></Field>
            <Field label="Комментарий" optional><Textarea placeholder="Пара слов" /></Field>
            <Field label="Город"><Select v-model="city"><option value="tas">Ташкент</option><optgroup label="Области"><option value="sam">Самарканд</option><option value="bux">Бухара</option></optgroup></Select></Field>
            <Field label="Город с поиском"><Combobox v-model="city" :options="cities" /></Field>
            <MultiSelect v-model="many" :options="cities" />
            <TagsInput v-model="tags" />
            <PhoneInput default-value="+998901234567" />
            <PasswordInput default-value="secret" /><SearchInput default-value="чайник" />
            <div style="display: flex; gap: 12px"><NumberInput :default-value="3" :min="0" /><DatePicker default-value="2026-12-31" /></div>
            <DateTimePicker default-value="2026-12-31T18:30" />
            <OtpInput default-value="123" />
          </CardBody>
        </Card>
        <div style="display: grid; gap: 24px">
          <Card>
            <CardHeader title="Выбор" />
            <CardBody style="display: grid; gap: 16px">
              <SettingRow title="Показывать цены" description="Гости увидят цены без входа"><Switch v-model="on" /></SettingRow>
              <CheckboxField label="Согласен с условиями" description="Можно отозвать" :default-value="true" />
              <RadioGroup v-model="plan" style="display: grid; gap: 10px"><RadioItem value="free">Бесплатно</RadioItem><RadioCard value="pro">Профи, 99 000 сум</RadioCard></RadioGroup>
              <Segmented v-model="seg" :options="[{ value: 'day', label: 'День' }, { value: 'week', label: 'Неделя' }]" />
              <Slider :default-value="[30, 70]" aria-label="Цена" />
              <Progress :value="64" /><Progress :value="97" />
              <Stepper :steps="['Шаблон', 'Данные', 'Адрес']" :current="1" />
            </CardBody>
          </Card>
          <Calendar model-value="2026-12-20" style="justify-self: start" />
          <Card><CardHeader title="События" /><CardBody><Timeline :items="[{ title: 'Сайт опубликован', time: '14:20', icon: Globe, tone: 'success' }, { title: 'Письмо отправлено', description: 'На info@example.uz', icon: Mail }]" /></CardBody></Card>
        </div>
      </div>

      <Accordion type="single" collapsible default-value="a">
        <AccordionItem value="a" title="Можно ли перенести домен?">Да, за один день.</AccordionItem>
        <AccordionItem value="b" title="Сколько стоит?">Первые 14 дней бесплатно.</AccordionItem>
      </Accordion>

      <div id="overlays" style="display: flex; flex-wrap: wrap; gap: 10px">
        <Dialog><DialogTrigger as-child><Button id="dialog" variant="outline">Окно</Button></DialogTrigger><DialogContent><DialogHeader title="Новый сайт" description="Название можно сменить позже" /><DialogBody><Input placeholder="Название" /></DialogBody><DialogFooter><Button>Создать</Button></DialogFooter></DialogContent></Dialog>
        <Sheet><SheetTrigger as-child><Button id="sheet" variant="outline">Панель</Button></SheetTrigger><SheetContent><SheetHeader title="Настройки" description="Сайт INNO-MART" /><SheetBody>Содержимое</SheetBody></SheetContent></Sheet>
        <DropdownMenu>
          <DropdownMenuTrigger as-child><Button id="menu" variant="outline" size="icon" aria-label="Ещё"><MoreHorizontal /></Button></DropdownMenuTrigger>
          <DropdownMenuContent><DropdownMenuItem :icon="Settings" shortcut="⌘S">Настройки</DropdownMenuItem><DropdownMenuItem as-child :icon="Globe"><a href="#">Открыть сайт</a></DropdownMenuItem><DropdownMenuCheckboxItem :default-value="true" :model-value="true">Закрепить</DropdownMenuCheckboxItem><DropdownMenuSeparator /><DropdownMenuItem danger :icon="Trash2">Удалить</DropdownMenuItem></DropdownMenuContent>
        </DropdownMenu>
        <Popover><PopoverTrigger as-child><Button id="popover" variant="outline">Плашка</Button></PopoverTrigger><PopoverContent style="padding: 16px">Короткая справка</PopoverContent></Popover>
        <Tooltip content="Подсказка"><Button id="tooltip" variant="outline">Наведите</Button></Tooltip>
        <Button id="confirm" variant="danger" @click="confirm = true">Удалить сайт</Button>
        <ConfirmDialog v-model:open="confirm" title="Удалить сайт?" description="Вернуть его не получится" danger confirm-label="Удалить" type-to-confirm="INNO-MART" />
        <Toasts />
      </div>

      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 24px; align-items: start">
        <Callout tone="warning" title="Домен скоро закончится" :icon="Bell">Продлите до 5 января.</Callout>
        <PlanGate plan="Профи" feature="Свой домен" href="#" />
        <CopyField value="ns1.on-inno.site" />
        <CodeBlock code="npm install @innomart/ui-vue" />
        <Card><CardHeader title="Посещения" /><CardBody><BarChart :data="[4, 7, 5, 9, 12, 8, 6]" :labels="['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']" /></CardBody></Card>
        <Card><CardBody><DescriptionList :items="[{ label: 'Тариф', value: 'Профи' }, { label: 'Регион', value: 'Ташкент' }]" /></CardBody><CardFooter>Итого <b>99 000 сум</b></CardFooter></Card>
        <Card><CardHeader title="Команда" /><CardList><CardRow href="#">Азиз Каримов</CardRow><CardRow @click="() => {}">Пригласить</CardRow></CardList></Card>
        <div style="display: flex; gap: 14px; flex-wrap: wrap; align-items: center"><AvatarGroup :people="[{ name: 'Азиз Каримов' }, { name: 'Мария Ли' }, { name: 'Тимур А' }, { name: 'Ольга Б' }, { name: 'Пётр В' }]" /><StatusDot status="online" /><LiveStatus on>На связи</LiveStatus><Rating v-model="stars" /><Rating :value="3" /><Kbd>⌘K</Kbd><Spinner label="Загрузка" /><Skeleton style="width: 90px; height: 20px" /></div>
        <Tabs default-value="a" orientation="vertical"><SideTabsList><SideTabsTrigger value="a" :icon="Settings">Общие</SideTabsTrigger><SideTabsTrigger value="b" :icon="Globe">Домены</SideTabsTrigger></SideTabsList></Tabs>
      </div>
      <Pagination v-model:page="page" :total="20" />
      <EmptyState title="Пока нет заказов" description="Они появятся здесь сразу после покупки"><template #action><Button>Создать</Button></template></EmptyState>
      <FileDrop hint="PNG или JPG до 5 МБ" accept="image/*" />
    </Container>
    <Section tone="surface">
      <Container style="display: grid; grid-template-columns: minmax(0, 1fr); gap: 24px">
        <SectionHeader title="Новости" description="Что нового в компании" :link="{ label: 'Все новости', href: '#' }" />
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 24px">
          <MediaCard title="Хостинг" description="Серверы в Ташкенте" href="#" /><NewsCard title="Открыли второй центр" excerpt="Теперь сайты открываются ещё быстрее" date="20 декабря 2026" href="#" />
          <ReviewCard author="Мария Ли" role="Директор" :rating="5">Запустились за день.</ReviewCard><StatTile value="150+" label="клиентов" :icon="Users" /><LogoTile name="INNO-MART" /><PersonCard name="Азиз Каримов" role="Инженер" />
        </div>
        <Quote author="Азиз Каримов">Сайт должен работать, а не требовать внимания.</Quote>
        <CheckList :items="['Свой домен', 'SSL включён', 'Поддержка 24/7']" /><FileLink name="Договор.pdf" href="#" :size="245760" />
        <Carousel label="Фото"><div v-for="n in 3" :key="n" style="height: 120px; display: grid; place-items: center">Слайд {{ n }}</div></Carousel>
        <Card><CardBody><CallbackForm title="Перезвоним за 10 минут" description="В рабочее время" @submit="send" /></CardBody></Card>
        <ArrowLink href="#">Подробнее</ArrowLink>
        <Breadcrumbs :items="[{ label: 'Главная', href: '#' }, { label: 'Новости' }]" />
        <div style="position: relative; height: 160px"><Waves /></div><ProductScene product="crm" style="max-width: 320px" /><Street />
      </Container>
    </Section>
  </ToastProvider>
</template>
