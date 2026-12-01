<script setup lang="ts">
import { X, ZoomIn } from '@lucide/vue'

// Gambar panduan dengan pratinjau layar penuh. Memakai <dialog> bawaan agar jalan di layout publik dan dashboard.
const properti = defineProps<{ src: string, alt: string, mobile?: boolean }>()
const dialog = ref<HTMLDialogElement>()
const buka = () => dialog.value?.showModal()
const tutup = () => dialog.value?.close()
// Klik di area gelap (di luar gambar) menutup pratinjau.
const klikLatar = (e: MouseEvent) => { if (e.target === dialog.value) tutup() }
</script>

<template>
  <div :class="properti.mobile ? 'max-w-[260px] justify-self-center lg:justify-self-start' : ''" class="w-full">
    <button type="button" class="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-border shadow-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50" :aria-label="`Perbesar gambar: ${properti.alt}`" @click="buka">
      <img :src="properti.src" :alt="properti.alt" loading="lazy" class="block w-full">
      <span class="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white opacity-90 transition group-hover:opacity-100"><ZoomIn class="size-3.5" aria-hidden="true" />Perbesar</span>
    </button>
    <dialog ref="dialog" class="fixed inset-0 m-auto h-dvh max-h-none w-dvw max-w-none overflow-auto bg-transparent p-0 backdrop:bg-black/85" :aria-label="properti.alt" @click="klikLatar">
      <div class="grid min-h-full place-items-center p-3 sm:p-8" @click="klikLatar">
        <img :src="properti.src" :alt="properti.alt" class="h-auto rounded-lg bg-white shadow-2xl" :class="properti.mobile ? 'w-full max-w-[420px]' : 'w-full max-w-[1280px]'">
      </div>
      <button type="button" class="fixed top-3 right-3 grid size-11 place-items-center rounded-full bg-white text-black shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/60" aria-label="Tutup pratinjau" @click="tutup"><X class="size-5" aria-hidden="true" /></button>
    </dialog>
  </div>
</template>
