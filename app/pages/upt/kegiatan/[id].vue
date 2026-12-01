<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Pencil, Trash2 } from '@lucide/vue'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '~/components/ui/alert-dialog'
import { Button } from '~/components/ui/button'
import { Skeleton } from '~/components/ui/skeleton'
import type { DetailKegiatanUpt } from '~/composables/useKegiatanUpt'

definePageMeta({ layout: 'dashboard', title: 'Detail kegiatan PIMPASA' })
const route = useRoute()
const { detail, hapus } = useKegiatanUpt()
const id = String(route.params.id)
const { data, pending, error, refresh } = await useAsyncData<DetailKegiatanUpt>(`upt-kegiatan-${id}`, () => detail(id), { lazy: true })

// Hapus hanya dalam batas menit sejak laporan dibuat (aturan database); setelah itu hanya bisa diubah.
const sekarang = ref(Date.now())
onMounted(() => { const timer = setInterval(() => { sekarang.value = Date.now() }, 30_000); onBeforeUnmount(() => clearInterval(timer)) })
const sisaMenit = computed(() => data.value ? Math.max(0, Math.ceil((new Date(data.value.created_at).getTime() + data.value.batas_menit_hapus * 60_000 - sekarang.value) / 60_000)) : 0)

const sedangHapus = ref(false)
async function hapusLaporan() {
  sedangHapus.value = true
  try { await hapus(id); toast.success('Laporan kegiatan dihapus.'); await navigateTo('/upt/kegiatan') }
  catch (galat) { toast.error((galat as { data?: { statusMessage?: string } })?.data?.statusMessage ?? 'Laporan kegiatan belum dapat dihapus.') }
  finally { sedangHapus.value = false }
}
</script>

<template>
  <div class="grid gap-5">
    <NuxtLink to="/upt/kegiatan" class="w-fit text-sm font-medium text-muted-foreground no-underline hover:text-primary">← Laporan kegiatan</NuxtLink>
    <div v-if="pending" class="grid gap-4"><Skeleton class="h-32 rounded-xl" /><Skeleton class="h-64 rounded-xl" /></div>
    <DashboardStateGalat v-else-if="error" pesan="Detail belum dapat dimuat." deskripsi="Laporan tidak ditemukan atau koneksi bermasalah." @coba="refresh()" />
    <DashboardIsiKegiatan v-else-if="data" :data="data">
      <template #aksi>
        <Button size="sm" variant="outline" as-child><NuxtLink :to="{ path: '/upt/kegiatan', query: { edit: id } }" class="no-underline"><Pencil class="size-3.5" />Ubah laporan</NuxtLink></Button>
        <AlertDialog v-if="sisaMenit > 0">
          <AlertDialogTrigger as-child><Button size="sm" variant="outline" class="border-destructive/40 text-destructive hover:bg-bahaya-muda hover:text-destructive" :disabled="sedangHapus"><Trash2 class="size-3.5" />Hapus</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Hapus laporan ini?</AlertDialogTitle><AlertDialogDescription>Tindakan ini tidak dapat dibatalkan. Foto dan PDF ikut terhapus.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Batal</AlertDialogCancel><AlertDialogAction class="bg-destructive text-destructive-foreground hover:bg-destructive/90" @click="hapusLaporan">Hapus</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <span v-if="sisaMenit > 0" class="text-xs text-muted-foreground">Dapat dihapus {{ sisaMenit }} menit lagi</span>
      </template>
    </DashboardIsiKegiatan>
  </div>
</template>
