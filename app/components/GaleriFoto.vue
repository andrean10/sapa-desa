<script setup lang="ts">
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '~/components/ui/carousel'
import type { CarouselApi } from '~/components/ui/carousel'
import { X } from '@lucide/vue'
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from '~/components/ui/dialog'

// Galeri foto seperti di HP, dipakai seragam di semua halaman: kisi gambar kecil (maksimal `kolom` per baris),
// klik membuka dialog. Satu foto: hanya gambar. Lebih dari satu: carousel yang bisa digeser (swipe, panah, keyboard).
// Dengan `bisaHapus`, tiap foto punya tombol hapus; `lencana` memberi label kecil per foto (mis. "Baru").
const props = withDefaults(defineProps<{ fotos: string[]; label?: string; kolom?: number; bisaHapus?: boolean; lencana?: string[] }>(), { kolom: 3 })
const emit = defineEmits<{ hapus: [indeks: number] }>()
const nama = computed(() => props.label ?? 'Foto')

const terbuka = ref(false)
const awal = ref(0)
const aktif = ref(0)
const api = ref<CarouselApi>()

function buka(indeks: number) {
  awal.value = indeks
  aktif.value = indeks
  terbuka.value = true
}
function siapkan(instance: CarouselApi) {
  api.value = instance
  aktif.value = instance.selectedScrollSnap()
  instance.on('select', () => { aktif.value = instance.selectedScrollSnap() })
}
watch(terbuka, (nilai) => { if (!nilai) api.value = undefined })
</script>

<template>
  <div v-if="fotos.length">
    <ul class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${kolom}, minmax(0, 1fr))` }">
      <li v-for="(url, indeks) in fotos" :key="url" class="relative">
        <button type="button" class="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50" :aria-label="`Perbesar ${nama} ${indeks + 1} dari ${fotos.length}`" @click="buka(indeks)">
          <img :src="url" :alt="`${nama} ${indeks + 1}`" class="aspect-[4/3] w-full object-cover transition duration-200 group-hover:scale-105" loading="lazy">
        </button>
        <span v-if="lencana?.[indeks]" class="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[11px] font-semibold text-white">{{ lencana[indeks] }}</span>
        <button v-if="bisaHapus" type="button" class="absolute top-1.5 right-1.5 grid size-7 place-items-center rounded-full bg-black/70 text-white outline-none transition hover:bg-black focus-visible:ring-3 focus-visible:ring-white/60" :aria-label="`Hapus ${nama} ${indeks + 1}`" @click="emit('hapus', indeks)"><X class="size-4" aria-hidden="true" /></button>
      </li>
    </ul>

    <Dialog v-model:open="terbuka">
      <DialogContent class="max-w-[calc(100%-1rem)] gap-0 border-0 bg-black/95 p-0 text-white sm:max-w-4xl" :show-close-button="false">
        <DialogTitle class="sr-only">{{ nama }}</DialogTitle>
        <DialogDescription class="sr-only">Geser atau gunakan tombol panah untuk melihat foto lainnya.</DialogDescription>
        <DialogClose class="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-full bg-white text-black shadow-lg outline-none transition hover:bg-white/90 focus-visible:ring-3 focus-visible:ring-white/60" aria-label="Tutup pratinjau">
          <X class="size-6" aria-hidden="true" />
        </DialogClose>
        <Carousel class="w-full" :opts="{ startIndex: awal, loop: false }" @init-api="siapkan">
          <CarouselContent class="ml-0">
            <CarouselItem v-for="(url, indeks) in fotos" :key="url" class="pl-0">
              <div class="flex h-[75svh] items-center justify-center pt-12">
                <img :src="url" :alt="`${nama} ${indeks + 1}`" class="max-h-full max-w-full object-contain">
              </div>
            </CarouselItem>
          </CarouselContent>
          <template v-if="fotos.length > 1">
            <CarouselPrevious class="border-white/20 bg-black/60 text-white hover:bg-black/80 hover:text-white" />
            <CarouselNext class="border-white/20 bg-black/60 text-white hover:bg-black/80 hover:text-white" />
          </template>
        </Carousel>
        <p v-if="fotos.length > 1" class="py-3 text-center text-sm text-white/80 tabular-nums" aria-live="polite">{{ aktif + 1 }} / {{ fotos.length }}</p>
        <div v-else class="h-3" />
      </DialogContent>
    </Dialog>
  </div>
</template>
