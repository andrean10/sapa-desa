<script setup lang="ts">
import { PANDUAN_MASYARAKAT, PANDUAN_PETUGAS, PERANGKAT_PANDUAN } from '~~/shared/config/panduan'

definePageMeta({ layout: 'publik' })
useHead({ title: 'Panduan Penggunaan' })

const bagian = ref<'masyarakat' | 'petugas'>('masyarakat')
const perangkat = ref<'m' | 'd'>('m')
</script>

<template>
  <div>
    <section class="bg-primary text-primary-foreground">
      <div class="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <p class="text-xs font-extrabold uppercase tracking-[.18em] text-accent">Panduan</p>
        <h1 class="mt-5 max-w-3xl text-4xl font-black leading-[1.06] tracking-tight sm:text-6xl">Cara menggunakan SAPA DESA</h1>
        <p class="mt-6 max-w-xl text-lg leading-8 text-white/75">Langkah demi langkah, lengkap dengan contoh tampilan di HP dan komputer.</p>
      </div>
    </section>

    <section class="mx-auto max-w-5xl px-5 py-12 sm:px-8 sm:py-16" aria-label="Isi panduan">
      <div class="flex flex-wrap gap-3" role="tablist" aria-label="Pilih panduan">
        <button v-for="b in [{ k: 'masyarakat', l: 'Untuk masyarakat' }, { k: 'petugas', l: 'Untuk petugas' }]" :key="b.k" type="button" role="tab" :aria-selected="bagian === b.k" class="min-h-11 rounded-full px-5 text-sm font-bold transition" :class="bagian === b.k ? 'bg-primary text-primary-foreground' : 'bg-muted text-primary hover:bg-secondary'" @click="bagian = b.k as typeof bagian">{{ b.l }}</button>
      </div>

      <template v-if="bagian === 'masyarakat'">
        <div class="mt-6 inline-flex rounded-full bg-muted p-1" role="group" aria-label="Pilih tampilan perangkat">
          <button v-for="p in PERANGKAT_PANDUAN" :key="p.kunci" type="button" :aria-pressed="perangkat === p.kunci" class="min-h-10 rounded-full px-4 text-sm font-bold transition" :class="perangkat === p.kunci ? 'bg-primary text-primary-foreground' : 'text-primary'" @click="perangkat = p.kunci">{{ p.label }}</button>
        </div>

        <article v-for="topik in PANDUAN_MASYARAKAT" :id="topik.id" :key="topik.id" class="mt-12">
          <h2 class="text-2xl font-black tracking-tight text-primary sm:text-3xl">{{ topik.judul }}</h2>
          <p class="mt-2 max-w-2xl leading-7 text-muted-foreground">{{ topik.ringkas }}</p>
          <ol class="mt-8 grid gap-10">
            <li v-for="(l, i) in topik.langkah" :key="l.judul" class="grid gap-5 lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <div>
                <span class="grid size-9 place-items-center rounded-full bg-accent text-sm font-black text-primary">{{ i + 1 }}</span>
                <h3 class="mt-3 text-lg font-extrabold text-primary">{{ l.judul }}</h3>
                <p class="mt-2 leading-7 text-muted-foreground">{{ l.isi }}</p>
              </div>
              <img v-if="l.gambar" :src="`/images/panduan/${perangkat}-${l.gambar}.webp`" :alt="`Contoh tampilan: ${l.judul}`" loading="lazy" class="w-full rounded-xl border border-border shadow-sm" :class="perangkat === 'm' ? 'max-w-[260px] justify-self-center lg:justify-self-start' : ''">
            </li>
          </ol>
        </article>

        <div class="mt-14 flex flex-wrap gap-3">
          <NuxtLink to="/lapor" class="inline-flex min-h-12 items-center rounded-lg bg-primary px-6 font-bold text-primary-foreground">Kirim aduan</NuxtLink>
          <NuxtLink to="/lacak" class="inline-flex min-h-12 items-center rounded-lg bg-muted px-6 font-bold text-primary">Cek aduan</NuxtLink>
        </div>
      </template>

      <template v-else>
        <p class="mt-6 max-w-2xl leading-7 text-muted-foreground">Akun petugas dibuat oleh admin. Gunakan <NuxtLink to="/login" class="font-bold text-primary underline">halaman Login</NuxtLink> untuk masuk.</p>
        <article v-for="t in PANDUAN_PETUGAS" :key="t.judul" class="mt-10 rounded-xl bg-muted p-6 sm:p-8">
          <p class="text-xs font-extrabold uppercase tracking-[.18em] text-muted-foreground">{{ t.peran }}</p>
          <h2 class="mt-2 text-xl font-black text-primary sm:text-2xl">{{ t.judul }}</h2>
          <ul class="mt-4 grid list-disc gap-3 pl-5 leading-7 text-foreground marker:text-accent">
            <li v-for="p in t.poin" :key="p">{{ p }}</li>
          </ul>
        </article>
      </template>
    </section>
  </div>
</template>
