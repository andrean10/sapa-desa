<script setup lang="ts">
import { ChevronRight, ScrollText, Search, X } from '@lucide/vue'
import { useDebounceFn } from '@vueuse/core'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '~/components/ui/dialog'
import { Input } from '~/components/ui/input'
import { NativeSelect, NativeSelectOption } from '~/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~/components/ui/table'
import { AKSI_LOG, PERAN_PENGGUNA, TABEL_LOG } from '~~/shared/config/teks'
import { formatTanggalWaktuWib, tanggalHariIniWib } from '~~/shared/utils/waktu'

definePageMeta({ layout: 'dashboard', title: 'Log aktivitas' })

type Nilai = Record<string, unknown> | null
type BarisLog = {
  id: string; waktu: string; akun_id: string | null; username: string | null; peran: string | null; kantor_id: string | null
  aksi: string; tabel: string | null; baris_id: string | null; data_lama: Nilai; data_baru: Nilai; keterangan: string | null
}

const api = useApi()
const hariIni = tanggalHariIniWib()
const halaman = ref(1)
const filter = reactive({ akun: '', tabel: '', aksi: '', dari: '', sampai: '', sistem: false })
const cari = ref('')
const terapkanCari = useDebounceFn((nilai: string) => { filter.akun = nilai.trim() }, 350)
watch(cari, nilai => terapkanCari(nilai))
watch(filter, () => { halaman.value = 1 }, { deep: true })

const { data, pending, error, refresh } = await useAsyncData('admin-log', () => api<{ data: BarisLog[]; total: number; halaman: number; kantor: { id: string; nama_singkat: string }[] }>('/api/admin/log', {
  query: { halaman: halaman.value, ...Object.fromEntries(Object.entries(filter).filter(([, nilai]) => nilai !== '' && nilai !== false)) }
}), { lazy: true, watch: [halaman, () => JSON.stringify(filter)], default: () => ({ data: [], total: 0, halaman: 1, kantor: [] }) })

const adaFilter = computed(() => Boolean(filter.akun || filter.tabel || filter.aksi || filter.dari || filter.sampai || filter.sistem))
function resetFilter() { Object.assign(filter, { akun: '', tabel: '', aksi: '', dari: '', sampai: '', sistem: false }); cari.value = '' }

const namaKantor = computed(() => Object.fromEntries(data.value.kantor.map(item => [item.id, item.nama_singkat])))
const labelTabel = (tabel: string | null) => TABEL_LOG.find(item => item.value === tabel)?.label ?? tabel ?? '—'
const labelPeran = (peran: string | null) => PERAN_PENGGUNA.find(item => item.value === peran)?.label ?? 'Sistem'
const labelAksi = (aksi: string) => AKSI_LOG.find(item => item.value === aksi)?.label ?? aksi
const kelasAksi = (aksi: string) => aksi === 'tambah' ? 'bg-sukses-muda text-sukses' : aksi === 'hapus' ? 'bg-bahaya-muda text-destructive' : 'bg-info-muda text-info'

// Ringkasan satu baris: ubah → kolom yang berubah; tambah/hapus → jenis tindakan.
function ringkasan(item: BarisLog): string {
  if (item.keterangan) return item.keterangan
  if (item.aksi === 'ubah') {
    const kolom = Object.keys(item.data_baru ?? {})
    return kolom.length ? `Mengubah ${kolom.slice(0, 3).join(', ')}${kolom.length > 3 ? ` +${kolom.length - 3}` : ''}` : 'Mengubah data'
  }
  return item.aksi === 'tambah' ? 'Menambah baris baru' : 'Menghapus baris'
}

// Perbandingan: untuk "ubah" trigger hanya menyimpan kolom yang berubah; untuk tambah/hapus berisi seluruh baris.
const dipilih = ref<BarisLog | null>(null)
const dialogTerbuka = computed({ get: () => dipilih.value !== null, set: (buka) => { if (!buka) dipilih.value = null } })
const perbandingan = computed(() => {
  const item = dipilih.value
  if (!item) return []
  const kolom = [...new Set([...Object.keys(item.data_lama ?? {}), ...Object.keys(item.data_baru ?? {})])].sort()
  return kolom.map(nama => ({ kolom: nama, sebelum: item.data_lama?.[nama], sesudah: item.data_baru?.[nama] }))
})
function tampil(nilai: unknown): string {
  if (nilai === undefined || nilai === null || nilai === '') return '—'
  return typeof nilai === 'object' ? JSON.stringify(nilai) : String(nilai)
}
</script>

<template>
  <div class="grid gap-5">
    <DashboardKepalaHalaman judul="Log aktivitas" deskripsi="Catatan perubahan data oleh akun petugas dan admin (catatan impor data oleh sistem disembunyikan, bisa ditampilkan lewat filter). Hanya admin yang dapat melihatnya; catatan tidak dapat diubah atau dihapus." />

    <DashboardBingkaiTabel>
      <template #toolbar>
        <div class="flex flex-wrap items-center gap-2 [&_[data-slot=native-select-wrapper]]:min-w-36 [&_[data-slot=native-select-wrapper]]:grow [&_[data-slot=native-select-wrapper]]:basis-36">
          <div class="relative min-w-48 grow basis-56">
            <Search class="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <label for="cari-akun-log" class="sr-only">Cari username akun</label>
            <Input id="cari-akun-log" v-model="cari" type="search" maxlength="50" placeholder="Cari username akun…" class="h-9 bg-card pl-9" />
          </div>
          <label for="filter-tabel-log" class="sr-only">Tabel</label>
          <NativeSelect id="filter-tabel-log" v-model="filter.tabel" class="h-9 bg-card" :class="filter.tabel ? 'border-primary/50 text-primary' : ''">
            <NativeSelectOption value="">Semua data</NativeSelectOption>
            <NativeSelectOption v-for="item in TABEL_LOG" :key="item.value" :value="item.value">{{ item.label }}</NativeSelectOption>
          </NativeSelect>
          <label for="filter-aksi-log" class="sr-only">Aksi</label>
          <NativeSelect id="filter-aksi-log" v-model="filter.aksi" class="h-9 bg-card" :class="filter.aksi ? 'border-primary/50 text-primary' : ''">
            <NativeSelectOption value="">Semua aksi</NativeSelectOption>
            <NativeSelectOption v-for="item in AKSI_LOG" :key="item.value" :value="item.value">{{ item.label }}</NativeSelectOption>
          </NativeSelect>
          <div class="flex min-w-72 grow basis-72 items-center gap-1.5 rounded-md border bg-card pr-1 pl-2.5 shadow-xs">
            <span class="text-xs text-muted-foreground">Tanggal</span>
            <label for="log-dari" class="sr-only">Dari tanggal</label>
            <input id="log-dari" v-model="filter.dari" type="date" :max="filter.sampai || hariIni" class="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none">
            <span class="text-muted-foreground">–</span>
            <label for="log-sampai" class="sr-only">Sampai tanggal</label>
            <input id="log-sampai" v-model="filter.sampai" type="date" :min="filter.dari" :max="hariIni" class="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none">
          </div>
          <label class="flex h-9 cursor-pointer items-center gap-2 rounded-md border bg-card px-3 text-sm shadow-xs" :class="filter.sistem ? 'border-primary/50 text-primary' : ''" title="Catatan tanpa akun, mis. impor atau migrasi data awal"><Checkbox v-model="filter.sistem" />Termasuk catatan sistem</label>
          <Button v-if="adaFilter" variant="ghost" class="h-9 text-muted-foreground" @click="resetFilter"><X class="size-4" />Reset</Button>
        </div>
      </template>

      <div v-if="pending" class="p-4"><DashboardStateMemuat :baris="8" /></div>
      <div v-else-if="error" class="p-4"><DashboardStateGalat pesan="Log aktivitas belum dapat dimuat." @coba="refresh()" /></div>
      <div v-else-if="!data.data.length" class="p-4">
        <DashboardStateKosong :judul="adaFilter ? 'Tidak ada catatan yang cocok dengan filter.' : 'Belum ada catatan.'" :deskripsi="adaFilter ? 'Ubah atau hapus filter untuk melihat catatan lain.' : 'Perubahan data oleh akun petugas dan admin akan tampil di sini.'" :ikon="ScrollText">
          <Button v-if="adaFilter" variant="outline" @click="resetFilter">Reset filter</Button>
        </DashboardStateKosong>
      </div>
      <template v-else>
        <Table class="hidden min-w-[860px] md:table">
          <TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Akun</TableHead><TableHead>Aksi</TableHead><TableHead>Data</TableHead><TableHead>Keterangan</TableHead><TableHead class="w-10"><span class="sr-only">Detail</span></TableHead></TableRow></TableHeader>
          <TableBody>
            <TableRow v-for="item in data.data" :key="item.id" class="group cursor-pointer" @click="dipilih = item">
              <TableCell class="whitespace-nowrap text-muted-foreground">{{ formatTanggalWaktuWib(item.waktu) }}</TableCell>
              <TableCell><p class="font-mono text-[0.8rem] font-medium">{{ item.username ?? 'Sistem' }}</p><p class="text-xs text-muted-foreground">{{ labelPeran(item.peran) }}<template v-if="item.kantor_id"> · {{ namaKantor[item.kantor_id] ?? '—' }}</template></p></TableCell>
              <TableCell><span class="rounded-full px-2 py-0.5 text-xs font-semibold" :class="kelasAksi(item.aksi)">{{ labelAksi(item.aksi) }}</span></TableCell>
              <TableCell>{{ labelTabel(item.tabel) }}</TableCell>
              <TableCell class="max-w-72 truncate text-muted-foreground" :title="ringkasan(item)">{{ ringkasan(item) }}</TableCell>
              <TableCell><ChevronRight class="size-4 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" aria-hidden="true" /></TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <ul class="divide-y md:hidden">
          <li v-for="item in data.data" :key="item.id">
            <button type="button" class="grid w-full gap-1.5 px-4 py-3.5 text-left active:bg-muted" @click="dipilih = item">
              <span class="flex items-center justify-between gap-3"><span class="font-mono text-sm font-medium">{{ item.username ?? 'Sistem' }}</span><span class="rounded-full px-2 py-0.5 text-xs font-semibold" :class="kelasAksi(item.aksi)">{{ labelAksi(item.aksi) }}</span></span>
              <span class="text-sm">{{ labelTabel(item.tabel) }} · <span class="text-muted-foreground">{{ ringkasan(item) }}</span></span>
              <span class="text-xs text-muted-foreground">{{ formatTanggalWaktuWib(item.waktu) }}</span>
            </button>
          </li>
        </ul>
      </template>
      <template v-if="!pending && !error && data.data.length" #footer><DashboardPaginasiTabel v-model="halaman" :total="data.total" /></template>
    </DashboardBingkaiTabel>

    <Dialog v-model:open="dialogTerbuka">
      <DialogContent v-if="dipilih" class="max-h-[88svh] gap-0 overflow-y-auto p-0 sm:max-w-3xl">
        <DialogHeader class="border-b px-5 py-4 pr-12 text-left">
          <DialogTitle class="flex flex-wrap items-center gap-2 text-lg"><span class="rounded-full px-2 py-0.5 text-xs font-semibold" :class="kelasAksi(dipilih.aksi)">{{ labelAksi(dipilih.aksi) }}</span>{{ labelTabel(dipilih.tabel) }}</DialogTitle>
          <DialogDescription>{{ formatTanggalWaktuWib(dipilih.waktu) }} · {{ dipilih.username ?? 'Sistem' }} ({{ labelPeran(dipilih.peran) }}<template v-if="dipilih.kantor_id">, {{ namaKantor[dipilih.kantor_id] ?? '—' }}</template>)<template v-if="dipilih.baris_id"> · ID baris <span class="font-mono">{{ dipilih.baris_id }}</span></template></DialogDescription>
        </DialogHeader>
        <div class="p-5">
          <p v-if="dipilih.keterangan" class="mb-4 rounded-lg bg-muted/40 p-3 text-sm">{{ dipilih.keterangan }}</p>
          <p v-if="!perbandingan.length" class="text-sm text-muted-foreground">Tidak ada data yang tersimpan untuk catatan ini.</p>
          <template v-else>
            <p class="mb-2 text-xs text-muted-foreground">{{ dipilih.aksi === 'ubah' ? 'Hanya kolom yang berubah yang ditampilkan.' : dipilih.aksi === 'tambah' ? 'Isi baris yang ditambahkan.' : 'Isi baris yang dihapus.' }}</p>
            <div class="overflow-x-auto rounded-lg border">
              <table class="w-full text-sm">
                <thead class="bg-muted/40 text-left text-xs text-muted-foreground"><tr><th class="px-3 py-2 font-medium">Kolom</th><th v-if="dipilih.aksi !== 'tambah'" class="px-3 py-2 font-medium">Sebelum</th><th v-if="dipilih.aksi !== 'hapus'" class="px-3 py-2 font-medium">Sesudah</th></tr></thead>
                <tbody class="divide-y">
                  <tr v-for="baris in perbandingan" :key="baris.kolom" class="align-top">
                    <td class="px-3 py-2 font-mono text-xs">{{ baris.kolom }}</td>
                    <td v-if="dipilih.aksi !== 'tambah'" class="px-3 py-2 break-words text-muted-foreground" :class="dipilih.aksi === 'ubah' ? 'bg-bahaya-muda/50' : ''">{{ tampil(baris.sebelum) }}</td>
                    <td v-if="dipilih.aksi !== 'hapus'" class="px-3 py-2 break-words" :class="dipilih.aksi === 'ubah' ? 'bg-sukses-muda/50' : ''">{{ tampil(baris.sesudah) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </template>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>
