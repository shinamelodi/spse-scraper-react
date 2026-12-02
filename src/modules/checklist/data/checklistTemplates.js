// src/modules/checklist/data/checklistTemplates.js

export const CHECKLIST_TEMPLATES = {
  // ==================== PPK - Persiapan Pengadaan ====================
  ppk_preparation: {
    name: 'Persiapan Pengadaan',
    icon: 'fas fa-clipboard-list',
    color: 'primary',
    items: [
      {
        id: 'ppk_prep_1',
        category: 'Anggaran',
        item: 'Pagu anggaran tersedia',
        description: 'Pastikan pagu anggaran sudah ditetapkan dan disetujui',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 1
      },
      {
        id: 'ppk_prep_2',
        category: 'Dokumen',
        item: 'KAK (Kerangka Acuan Kerja) disusun',
        description: 'Kerangka Acuan Kerja sudah selesai disusun sesuai kebutuhan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 2
      },
      {
        id: 'ppk_prep_3',
        category: 'Dokumen',
        item: 'RKS (Rencana Kebutuhan dan Spesifikasi) disiapkan',
        description: 'RKS mencakup spesifikasi teknis, jadwal, dan persyaratan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 3
      },
      {
        id: 'ppk_prep_4',
        category: 'Anggaran',
        item: 'HPS (Harga Perkiraan Sendiri) dihitung',
        description: 'HPS dihitung berdasarkan analisis pasar dan referensi',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 4
      },
      {
        id: 'ppk_prep_5',
        category: 'Jadwal',
        item: 'Timeline pengadaan disusun',
        description: 'Jadwal lelang (prakualifikasi, pemasukan dokumen, evaluasi, sanggah, penetapan)',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 5
      },
      {
        id: 'ppk_prep_6',
        category: 'Kelembagaan',
        item: 'SK Penetapan Pokja Pemilihan',
        description: 'Surat Keputusan penetapan Kelompok Kerja Pemilihan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 6
      },
      {
        id: 'ppk_prep_7',
        category: 'Dokumen',
        item: 'Dokumen Pemilihan siap diunggah ke LPSE',
        description: 'Seluruh dokumen pemilihan sudah final dan siap dipublikasikan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 7
      }
    ]
  },

  // ==================== PPK - Kontrol Kontrak ====================
  ppk_contract: {
    name: 'Kontrol Kontrak',
    icon: 'fas fa-file-contract',
    color: 'success',
    items: [
      {
        id: 'ppk_contract_1',
        category: 'Serah Terima',
        item: 'Berita Acara Serah Terima Pekerjaan',
        description: 'BAST ditandatangani kedua belah pihak',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 1
      },
      {
        id: 'ppk_contract_2',
        category: 'Pelaksanaan',
        item: 'Mobilisasi pekerjaan',
        description: 'Personil dan peralatan sudah siap di lapangan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        isRequired: true,
        sortOrder: 2
      },
      {
        id: 'ppk_contract_3',
        category: 'Pelaksanaan',
        item: 'Progress pekerjaan sesuai jadwal',
        description: 'Fisik pekerjaan sesuai dengan rencana',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        isRequired: true,
        sortOrder: 3
      },
      {
        id: 'ppk_contract_4',
        category: 'Keuangan',
        item: 'Pembayaran termin tepat waktu',
        description: 'Pembayaran sesuai prestasi pekerjaan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        isRequired: true,
        sortOrder: 4
      },
      {
        id: 'ppk_contract_5',
        category: 'Laporan',
        item: 'Laporan bulanan progres pekerjaan',
        description: 'Laporan fisik dan keuangan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        isRequired: true,
        sortOrder: 5
      }
    ]
  },

  // ==================== Pokja - Penyusunan Dokumen Pemilihan ====================
  pokja_document_preparation: {
    name: 'Penyusunan Dokumen Pemilihan',
    icon: 'fas fa-file-alt',
    color: 'warning',
    items: [
      {
        id: 'pokja_doc_1',
        category: 'Dokumen Pemilihan',
        item: 'Draf Dokumen Pemilihan',
        description: 'Menyusun draf dokumen pemilihan sesuai paket yang ditugaskan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 1
      },
      {
        id: 'pokja_doc_2',
        category: 'Dokumen Pemilihan',
        item: 'Lembar Data Pemilihan (LDP)',
        description: 'Menyusun LDP yang berisi informasi khusus paket',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 2
      },
      {
        id: 'pokja_doc_3',
        category: 'Kriteria',
        item: 'Kriteria Kualifikasi',
        description: 'Menentukan persyaratan kualifikasi peserta',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 3
      },
      {
        id: 'pokja_doc_4',
        category: 'Kriteria',
        item: 'Kriteria Evaluasi Teknis',
        description: 'Menentukan metode dan parameter evaluasi teknis',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 4
      },
      {
        id: 'pokja_doc_5',
        category: 'Kriteria',
        item: 'Kriteria Evaluasi Harga',
        description: 'Menentukan metode evaluasi harga',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 5
      },
      {
        id: 'pokja_doc_6',
        category: 'Dokumen Pemilihan',
        item: 'Rencana Kontrak',
        description: 'Menyusun draf kontrak yang akan ditandatangani',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 6
      },
      {
        id: 'pokja_doc_7',
        category: 'Administrasi',
        item: 'Jadwal Pemilihan',
        description: 'Menyusun jadwal lengkap proses pemilihan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 7
      },
      {
        id: 'pokja_doc_8',
        category: 'Administrasi',
        item: 'Undangan Pemilihan',
        description: 'Menyusun undangan untuk peserta',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 8
      },
      {
        id: 'pokja_doc_9',
        category: 'Dokumen Pemilihan',
        item: 'Instruksi Kepada Peserta (IKP)',
        description: 'Menyusun IKP untuk tata cara pengisian dokumen',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 9
      },
      {
        id: 'pokja_doc_10',
        category: 'Verifikasi',
        item: 'Verifikasi Dokumen Pemilihan',
        description: 'Memastikan dokumen pemilihan sudah lengkap',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 10
      }
    ]
  },

  // ==================== Pokja - Evaluasi Penawaran ====================
  pokja_evaluation: {
    name: 'Evaluasi Penawaran',
    icon: 'fas fa-chart-line',
    color: 'primary',
    items: [
      {
        id: 'pokja_eval_1',
        category: 'Pembukaan',
        item: 'Pembukaan dokumen penawaran',
        description: 'Dokumen penawaran dibuka sesuai jadwal',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 1
      },
      {
        id: 'pokja_eval_2',
        category: 'Administrasi',
        item: 'Evaluasi Administrasi',
        description: 'Kelengkapan dokumen administrasi',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 2
      },
      {
        id: 'pokja_eval_3',
        category: 'Teknis',
        item: 'Evaluasi Teknis',
        description: 'Penilaian teknis penawaran',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 3
      },
      {
        id: 'pokja_eval_4',
        category: 'Harga',
        item: 'Evaluasi Harga',
        description: 'Koreksi aritmatik dan analisis harga',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 4
      },
      {
        id: 'pokja_eval_5',
        category: 'Kualifikasi',
        item: 'Evaluasi Kualifikasi',
        description: 'Cek SBU, tenaga ahli, pengalaman',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 5
      },
      {
        id: 'pokja_eval_6',
        category: 'Penetapan',
        item: 'Penetapan pemenang',
        description: 'SK Penetapan Pemenang',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 6
      }
    ]
  },

  // ==================== Vendor - Penyiapan Dokumen ====================
  vendor_bid: {
    name: 'Penyiapan Dokumen Penawaran',
    icon: 'fas fa-file-alt',
    color: 'info',
    items: [
      {
        id: 'vendor_bid_1',
        category: 'Administrasi',
        item: 'Surat Penawaran',
        description: 'Format sesuai ketentuan, ditandatangani pimpinan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 1
      },
      {
        id: 'vendor_bid_2',
        category: 'Administrasi',
        item: 'Jaminan Penawaran',
        description: 'Bank garansi / asuransi',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 2
      },
      {
        id: 'vendor_bid_3',
        category: 'Administrasi',
        item: 'Daftar Kuantitas dan Harga',
        description: 'Terisi lengkap sesuai permintaan',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 3
      },
      {
        id: 'vendor_bid_4',
        category: 'Legalitas',
        item: 'Izin Usaha (SIUP, TDP, NIB)',
        description: 'Masih berlaku dan sesuai bidang',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 4
      },
      {
        id: 'vendor_bid_5',
        category: 'Teknis',
        item: 'SBU (Sertifikat Badan Usaha)',
        description: 'SBU sesuai dengan sub bidang paket',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://lpjk.org',
        isRequired: true,
        sortOrder: 5
      },
      {
        id: 'vendor_bid_6',
        category: 'Teknis',
        item: 'Pengalaman sejenis',
        description: 'Kontrak sejenis minimal 5 tahun terakhir',
        reference: 'Perpres No. 16 Tahun 2018 beserta turunan dan perubahannya',
        referenceLink: 'https://jdih.lkpp.go.id/peraturan/perpres-no-16-tahun-2018',
        isRequired: true,
        sortOrder: 6
      }
    ]
  }
};

// Helper functions
export const getChecklistByRoleAndModule = (role, module) => {
  const key = `${role}_${module}`;
  return CHECKLIST_TEMPLATES[key] || null;
};

export const getAllModules = () => {
  return {
    ppk: [
      { id: 'preparation', name: 'Persiapan Pengadaan', icon: 'fas fa-clipboard-list' },
      { id: 'contract', name: 'Kontrol Kontrak', icon: 'fas fa-file-contract' }
    ],
    pokja: [
      { id: 'document_preparation', name: 'Penyusunan Dokumen Pemilihan', icon: 'fas fa-file-alt' },
      { id: 'evaluation', name: 'Evaluasi Penawaran', icon: 'fas fa-chart-line' }
    ],
    vendor: [
      { id: 'bid', name: 'Penyiapan Dokumen Penawaran', icon: 'fas fa-file-alt' }
    ]
  };
};