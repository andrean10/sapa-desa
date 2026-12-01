<script setup lang="ts">
import { NativeSelect, NativeSelectOption } from '~/components/ui/native-select'

// Filter wilayah berjenjang: Kabupaten/Kota → Kecamatan → Desa. Pilihan hanya dari wilayah yang berlaku
// (wilayah kerja kantor; untuk Kanwil mengikuti UPT yang dipilih). Memilih tingkat atas mengosongkan tingkat di bawahnya.
type Pilihan = { id: string; nama: string }
const properti = defineProps<{ kantorId?: string }>()
const kabupatenId = defineModel<string>('kabupatenId', { default: '' })
const kecamatanId = defineModel<string>('kecamatanId', { default: '' })
const desaId = defineModel<string>('desaId', { default: '' })

const api = useApi()
const kabupaten = ref<(Pilihan & { jenis: string })[]>([])
const kecamatan = ref<Pilihan[]>([])
const desa = ref<Pilihan[]>([])

const muat = (query: Record<string, string | undefined>) => api<{ kabupaten: (Pilihan & { jenis: string })[]; kecamatan: Pilihan[]; desa: Pilihan[] }>('/api/wilayah/pilihan', { query })
const labelKabupaten = (item: { nama: string; jenis: string }) => `${item.jenis === 'kota' ? 'Kota' : 'Kab.'} ${item.nama}`

async function muatKabupaten() {
  try { kabupaten.value = (await muat({ kantorId: properti.kantorId || undefined })).kabupaten } catch { kabupaten.value = [] }
}
async function muatKecamatan() {
  if (!kabupatenId.value) { kecamatan.value = []; return }
  try { kecamatan.value = (await muat({ kantorId: properti.kantorId || undefined, kabupatenId: kabupatenId.value })).kecamatan } catch { kecamatan.value = [] }
}
async function muatDesa() {
  if (!kecamatanId.value) { desa.value = []; return }
  try { desa.value = (await muat({ kantorId: properti.kantorId || undefined, kabupatenId: kabupatenId.value, kecamatanId: kecamatanId.value })).desa } catch { desa.value = [] }
}

onMounted(async () => { await muatKabupaten(); await muatKecamatan(); await muatDesa() })
// Ganti UPT (Kanwil): wilayah lama tidak berlaku lagi.
watch(() => properti.kantorId, async () => { kabupatenId.value = ''; kecamatanId.value = ''; desaId.value = ''; await muatKabupaten() })
watch(kabupatenId, async () => { await muatKecamatan() })
watch(kecamatanId, async () => { await muatDesa() })
function pilihKabupaten() { kecamatanId.value = ''; desaId.value = '' }
function pilihKecamatan() { desaId.value = '' }
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <label for="filter-kabupaten" class="sr-only">Kabupaten/Kota</label>
    <NativeSelect id="filter-kabupaten" v-model="kabupatenId" class="h-9 w-44 bg-card" :class="kabupatenId ? 'border-primary/50 text-primary' : ''" @change="pilihKabupaten">
      <NativeSelectOption value="">Semua kab./kota</NativeSelectOption>
      <NativeSelectOption v-for="item in kabupaten" :key="item.id" :value="item.id">{{ labelKabupaten(item) }}</NativeSelectOption>
    </NativeSelect>
    <label for="filter-kecamatan" class="sr-only">Kecamatan</label>
    <NativeSelect id="filter-kecamatan" v-model="kecamatanId" class="h-9 w-48 bg-card" :disabled="!kabupatenId" :class="kecamatanId ? 'border-primary/50 text-primary' : ''" @change="pilihKecamatan">
      <NativeSelectOption value="">Semua kecamatan</NativeSelectOption>
      <NativeSelectOption v-for="item in kecamatan" :key="item.id" :value="item.id">{{ item.nama }}</NativeSelectOption>
    </NativeSelect>
    <label for="filter-desa-laporan" class="sr-only">Desa/Kelurahan</label>
    <NativeSelect id="filter-desa-laporan" v-model="desaId" class="h-9 w-40 bg-card" :disabled="!kecamatanId" :class="desaId ? 'border-primary/50 text-primary' : ''">
      <NativeSelectOption value="">Semua desa</NativeSelectOption>
      <NativeSelectOption v-for="item in desa" :key="item.id" :value="item.id">{{ item.nama }}</NativeSelectOption>
    </NativeSelect>
  </div>
</template>
