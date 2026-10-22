/**
 * Format angka menjadi Rupiah, contoh: 73000 menjadi `Rp 73.000`.
 *
 * @param value - nilai rupiah.
 * @returns teks rupiah siap tampil.
 */
export const formatRupiah = (value: number): string => `Rp ${value.toLocaleString('id-ID')}`;
