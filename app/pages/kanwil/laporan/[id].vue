<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Eye, Trash2 } from '@lucide/vue'
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '~/components/ui/alert-dialog'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { Skeleton } from '~/components/ui/skeleton'
import type { Enums, Tables } from '~~/shared/types/database.types'

definePageMeta({ layout: 'dashboard', title: 'Detail laporan masyarakat' })
const route = useRoute()
type DetailLaporan = Omit<Tables<'laporan'>, 'foto_path'> & {
  foto_url: string | null
  kantor: string | null
  lokasi: { desa: string | null; kecamatan: string | null; kabupaten: string | null }
  laporan_sebelumnya: { id: string; kode_pelacakan: string } | null
  dibaca_pada: string | null
  riwayat_status: { id: string; status: Enums<'status_laporan'>; keterangan: string | null; created_at: string; nama_pegawai: string | null; diproses_oleh: string | null }[]
}
const api = useApi()
const { data, pending, error, refresh } = await useAsyncData<DetailLaporan>(`kanwil-laporan-${route.params.id}`, () => api<DetailLaporan>(`/api/kanwil/laporan/${route.params.id}`), { lazy: true })
const { profil } = useAuth()
const sedangSimpan = ref(false)
const pesan = ref('')

// Hanya admin yang boleh mengubah status (database mengizinkan; p_pegawai_id kosong). Kanwil baca saja.
async function simpanStatus(status: Enums<'status_laporan'>, keterangan: string) {
  if (sedangSimpan.value) return
  sedangSimpan.value = true; pesan.value = ''
  try {
    await api<{ berhasil: true }>(`/api/kanwil/laporan/${route.params.id}/status`, { method: 'POST', body: { status, keterangan: keterangan || undefined } })
    await refresh()
    toast.success('Status diperbarui.')
  } catch (galat) {
    pesan.value = pesanGalat(galat, 'Status laporan belum dapat diubah.')
    if (pesan.value.includes('Muat ulang')) await refresh()
  } finally { sedangSimpan.value = false }
}

// Hapus aduan (khusus admin, untuk data uji): harus mengetik kode aduan agar tidak terhapus tidak sengaja.
const dialogHapus = ref(false)
const kodeKonfirmasi = ref('')
const sedangHapus = ref(false)
const bolehHapus = computed(() => Boolean(data.value) && kodeKonfirmasi.value.trim().toUpperCase() === data.value?.kode_pelacakan)
watch(dialogHapus, (buka) => { if (buka) kodeKonfirmasi.value = '' })
async function hapusAduan() {
  if (!bolehHapus.value || sedangHapus.value) return
  sedangHapus.value = true
  try {
    await api(`/api/admin/laporan/${route.params.id}`, { method: 'DELETE' })
    toast.success('Aduan dihapus.')
    dialogHapus.value = false
    await navigateTo('/kanwil/laporan')
  } catch (galat) {
    toast.error(pesanGalat(galat, 'Aduan belum dapat dihapus.'))
  } finally { sedangHapus.value = false }
}
</script>

<template>
  <div class="grid gap-5">
    <NuxtLink to="/kanwil/laporan" class="w-fit text-sm font-medium text-muted-foreground no-underline hover:text-primary">← Laporan masyarakat</NuxtLink>
    <div v-if="pending" class="grid gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]"><Skeleton class="h-[28rem] rounded-xl" /><Skeleton class="h-80 rounded-xl" /></div>
    <DashboardStateGalat v-else-if="error" pesan="Detail belum dapat dimuat." deskripsi="Periksa koneksi atau akses laporan." @coba="refresh()" />
    <div v-else-if="data" class="grid items-start gap-5 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,1fr)]">
      <DashboardIsiLaporan :data="data" basis-tautan="/kanwil/laporan" tampilkan-dibaca :dibaca-pada="data.dibaca_pada" />
      <div class="grid gap-5 xl:sticky xl:top-20">
        <DashboardPanelUbahStatus v-if="profil?.peran === 'admin'" :status-kini="data.status" :menyimpan="sedangSimpan" :pesan="pesan" mode-admin @simpan="simpanStatus" />
        <p v-else class="flex items-center gap-2 rounded-xl border bg-info-muda/60 px-4 py-3 text-sm text-info"><Eye class="size-4 shrink-0" aria-hidden="true" />Kanwil hanya dapat membaca laporan. Status ditangani oleh UPT.</p>
        <section class="rounded-xl border border-border/80 bg-card shadow-xs">
          <header class="border-b px-5 py-4"><h2 class="font-semibold">Riwayat status</h2><p class="text-sm text-muted-foreground">Keterangan juga tampil kepada pelapor.</p></header>
          <div class="p-5"><DashboardTimelineInternal :items="data.riwayat_status" /></div>
        </section>
        <section v-if="profil?.peran === 'admin'" class="rounded-xl border border-destructive/30 bg-card shadow-xs">
          <h2 class="border-b border-destructive/20 px-5 py-4 font-semibold text-destructive">Hapus aduan</h2>
          <div class="grid gap-3 p-5 text-sm">
            <p class="text-muted-foreground">Khusus admin, untuk membersihkan data uji. Aduan beserta riwayat status dan fotonya dihapus permanen dan tidak dapat dikembalikan. Pelapor tidak lagi dapat melacak kodenya.</p>
            <AlertDialog v-model:open="dialogHapus">
              <AlertDialogTrigger as-child><Button variant="outline" class="w-fit border-destructive/40 text-destructive hover:bg-bahaya-muda hover:text-destructive"><Trash2 class="size-4" />Hapus aduan ini</Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Hapus aduan {{ data.kode_pelacakan }}?</AlertDialogTitle>
                  <AlertDialogDescription>Tindakan ini permanen. Ketik kode aduan <strong class="font-mono">{{ data.kode_pelacakan }}</strong> untuk melanjutkan.</AlertDialogDescription>
                </AlertDialogHeader>
                <label for="konfirmasi-kode" class="sr-only">Ketik kode aduan untuk konfirmasi</label>
                <Input id="konfirmasi-kode" v-model="kodeKonfirmasi" class="font-mono uppercase" maxlength="6" autocomplete="off" placeholder="Kode aduan" @keydown.enter.prevent="hapusAduan" />
                <AlertDialogFooter>
                  <AlertDialogCancel :disabled="sedangHapus">Batal</AlertDialogCancel>
                  <Button class="bg-destructive text-destructive-foreground hover:bg-destructive/90" :disabled="!bolehHapus || sedangHapus" @click="hapusAduan">{{ sedangHapus ? 'Menghapus…' : 'Hapus permanen' }}</Button>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
