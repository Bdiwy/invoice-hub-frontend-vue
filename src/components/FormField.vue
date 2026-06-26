<script setup lang="ts">
import { useAppI18n } from '@/composables/useAppI18n';

const { t } = useAppI18n()

interface Props{
    label:string
    for?:string
}

defineProps<Props>()
</script>

<template>

<div class="space-y-2">

<label
    :for="for"
    class="text-sm font-medium text-foreground"
>
    {{t(label)}}
</label>

<slot/>

</div>

</template>