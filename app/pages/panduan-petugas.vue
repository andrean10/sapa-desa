<script setup lang="ts">
import { alamatGambarPanduan, PANDUAN_KANWIL, PANDUAN_UPT, PERANGKAT_PANDUAN } from '~~/shared/config/panduan'

definePageMeta({ layout: 'dashboard', title: 'Panduan Penggunaan' })
const { profil } = useAuth()
const perangkat = ref<'m' | 'd'>('d')
// UPT hanya melihat panduan UPT, Kanwil hanya panduan Kanwil; admin boleh keduanya.
const bagianTersedia = computed(() => (profil.value?.peran === 'admin' ? ['upt', 'kanwil'] : [profil.value?.peran === 'upt' ? 'upt' : 'kanwil']) as ('upt' | 'kanwil')[])
const bagian = ref<'upt' | 'kanwil'>(profil.value?.peran === 'kanwil' ? 'kanwil' : 'upt')
const daftar = computed(() => (bagian.value === 'upt' ? PANDUAN_UPT : PANDUAN_KANWIL))
const LABEL = { upt: 'Petugas UPT', kanwil: 'Petugas Kanwil' } as const
</script>

<template>
  <div class="grid gap-5">
    <DashboardKepalaHalaman judul="Panduan penggunaan" deskripsi="Langkah demi langkah memakai SAPA DESA, lengkap dengan contoh tampilan di HP dan komputer. Gambar memakai data contoh." />
    <section class="w-full max-w-4xl" aria-label="Isi panduan">
      <div v-if="bagianTersedia.length > 1" class="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Pilih panduan">
        <button v-for="b in bagianTersedia" :key="b" type="button" role="tab" :aria-selected="bagian === b" class="min-h-10 rounded-full px-4 text-sm font-semibold transition" :class="bagian === b ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary hover:bg-secondary'" @click="bagian = b">{{ LABEL[b] }}</button>
      </div>
      <div class="inline-flex rounded-full bg-muted p-1" role="group" aria-label="Pilih tampilan perangkat">
        <button v-for="p in PERANGKAT_PANDUAN" :key="p.kunci" type="button" :aria-pressed="perangkat === p.kunci" class="min-h-10 rounded-full px-4 text-sm font-bold transition" :class="perangkat === p.kunci ? 'bg-primary text-primary-foreground' : 'text-primary'" @click="perangkat = p.kunci">{{ p.label }}</button>
      </div>
      <article v-for="topik in daftar" :id="topik.id" :key="topik.id" class="mt-10">
        <h2 class="text-2xl font-black tracking-tight text-primary sm:text-2xl">{{ topik.judul }}</h2>
        <p class="mt-2 max-w-2xl leading-7 text-muted-foreground">{{ topik.ringkas }}</p>
        <ol class="mt-8 grid gap-10">
          <li v-for="(l, i) in topik.langkah" :key="l.judul" class="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-start">
            <div>
              <span class="grid size-9 place-items-center rounded-full bg-accent text-sm font-black text-primary">{{ i + 1 }}</span>
              <h3 class="mt-3 text-lg font-extrabold text-primary">{{ l.judul }}</h3>
              <p class="mt-2 leading-7 text-muted-foreground">{{ l.isi }}</p>
            </div>
            <img v-if="l.gambar" :src="alamatGambarPanduan(l.gambar, perangkat, true)" :alt="`Contoh tampilan: ${l.judul}`" loading="lazy" class="w-full rounded-xl border border-border shadow-sm" :class="perangkat === 'm' ? 'max-w-[260px] justify-self-center lg:justify-self-start' : ''">
          </li>
        </ol>
      </article>
    </section>
  </div>
</template>
