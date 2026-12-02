// utils/constants.js (updated)
export const POPULAR_VENDORS = [
  'Adhi Karya',
  'Wijaya Karya',
  'Waskita Karya',
  'Pembangunan Perumahan',
  'Nindya Karya',
  'Total Bangun Persada',
  'Rafindo',
  'Pembangunan Jaya Ancol',
  'Istaka Karya',
  'Hutama Karya'
];

export const KEYWORD_EXAMPLES = [
  'Jalan',
  'Jembatan',
  'Gedung',
  'Konsultan',
  'Alat Berat',
  'Material',
  'Konstruksi',
  'Pengawasan',
  'Rehabilitasi',
  'Pembangunan'
];

export const SEARCH_MODES = [
  {
    value: 'pupr',
    label: 'PUPR Saja',
    description: 'Hanya LPSE Kementerian PUPR',
    icon: 'fas fa-hard-hat'
  },
  {
    value: 'kementerian',
    label: 'Semua Kementerian',
    description: 'Semua LPSE Kementerian',
    icon: 'fas fa-building'
  },
  {
    value: 'provinsi_jawa',
    label: 'Provinsi Jawa',
    description: 'LPSE Provinsi Jawa Barat, Tengah, Timur',
    icon: 'fas fa-map-marker-alt'
  },
  {
    value: 'nasional',
    label: 'Nasional',
    description: 'Semua LPSE yang tersedia',
    icon: 'fas fa-globe'
  }
];

export const COLOR_MAPPINGS = {
  'pu': 'primary',
  'kemenkeu': 'success',
  'kemenperin': 'warning',
  'pertanian': 'info',
  'jabarprov': 'danger',
  'nasional': 'secondary',
  'jatengprov': 'dark',
  'jatimprov': 'purple'
};

export const TAHUN_OPTIONS = [
  { value: '2023', label: '2023' },
  { value: '2024', label: '2024' },
  { value: '2025', label: '2025' },
  { value: '2026', label: '2026 🎉' }
];

export const LIMIT_OPTIONS = [
  { value: '5', label: '5 Data' },
  { value: '10', label: '10 Data' },
  { value: '20', label: '20 Data' },
  { value: '50', label: '50 Data' }
];