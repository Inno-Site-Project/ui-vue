<script setup lang="ts">
import { Button, useToast } from "@innomart/ui-vue";
const toast = useToast();
</script>
<template>
  <Button id="toast" variant="outline" @click="toast({ title: 'Сохранено', description: 'Изменения уже на сайте', action: { label: 'Отменить', onClick() {} } })">Сообщение</Button>
</template>
