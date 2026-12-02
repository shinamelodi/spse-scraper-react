"""
Konfigurasi aplikasi SPSE Scraper
"""
import os
from datetime import timedelta

class Config:
    # ============================================================
    # BASIC CONFIGURATION
    # ============================================================
    
    # Secret keys untuk security (harus diganti di production)
    SECRET_KEY = os.environ.get('SECRET_KEY', 'spse-scraper-2026-secret-key-change-in-production')
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY', 'jwt-super-secret-key-2026-change-in-production')
    
    # Database configuration
    DATABASE = 'spse_scraper.db'
    
    # ============================================================
    # JWT CONFIGURATION
    # ============================================================
    
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(days=7)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=30)
    
    # ============================================================
    # SPSE CONFIGURATION
    # ============================================================
    
    # Base URL SPSE
    BASE_URL = "https://spse.inaproc.id"
    
    # Tahun yang didukung (2023-2026)
    SUPPORTED_YEARS = ['2023', '2024', '2025', '2026']
    
    # ============================================================
    # SEARCH CONFIGURATION
    # ============================================================
    
    # Default search limits
    DEFAULT_SEARCH_LIMIT = 25
    MAX_RETRIES = 2
    REQUEST_TIMEOUT = 10
    
    # ============================================================
    # CORS CONFIGURATION
    # ============================================================
    
    CORS_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000', '*']
    
    # ============================================================
    # LOGGING CONFIGURATION
    # ============================================================
    
    LOG_LEVEL = 'INFO'
    
    # ============================================================
    # LPSE CONFIGURATION
    # ============================================================
    
    # LPSE yang aktif untuk pencarian
    WORKING_LPSE = ['pu', 'kemenkeu', 'kemenperin', 'pertanian', 'jabarprov', 'nasional', 'jatengprov', 'jatimprov']
    
    # ============================================================
    # LPJK CONFIGURATION (Cloudflare Protection)
    # ============================================================
    
    # Flag untuk menggunakan demo data karena Cloudflare protection
    LPJK_USE_DEMO_DATA = True
    
    # Database demo perusahaan konstruksi untuk SBU
    LPJK_DEMO_COMPANIES = [
        {
            'id_sbu': 'WIKA001',
            'nama_perusahaan': 'PT WIJAYA KARYA (PERSERO) Tbk.',
            'npwp': '01.525.221.8-092.000',
            'alamat': 'Jl. D.I. Panjaitan Kav. 9, Cawang',
            'kota': 'Jakarta Timur',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 8583111',
            'email': 'corsec@wika.co.id',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'BANGUNAN SIPIL',
            'no_sertifikat': 'S-002/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 45.000.000.000',
            'keywords': ['wijaya', 'karya', 'wika']
        },
        {
            'id_sbu': 'ADHI001',
            'nama_perusahaan': 'PT ADHI KARYA (PERSERO) Tbk.',
            'npwp': '01.312.147.0-091.000',
            'alamat': 'Jl. Raya Pasar Minggu Km. 18',
            'kota': 'Jakarta Selatan',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 7973000',
            'email': 'corsec@adhikarya.com',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'JALAN, JEMBATAN DAN BANGUNAN SIPIL LAINNYA',
            'no_sertifikat': 'S-001/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 50.000.000.000',
            'keywords': ['adhi', 'karya']
        },
        {
            'id_sbu': 'CIRIA001',
            'nama_perusahaan': 'PT CIRIAJASA CIPTA MANDIRI',
            'npwp': '02.307.118.7-421.000',
            'alamat': 'Jl. Kopo No. 123',
            'kota': 'Bandung',
            'provinsi': 'Jawa Barat',
            'telepon': '(022) 1234567',
            'email': 'info@ciriajasa.co.id',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'KECIL',
            'bidang_usaha': 'JASA KONSTRUKSI',
            'sub_bidang': 'BANGUNAN GEDUNG',
            'no_sertifikat': 'S-12345/LPJK/XI/2024',
            'tgl_terbit': '01 November 2024',
            'tgl_expired': '31 Oktober 2027',
            'status': 'AKTIF',
            'grade': '4',
            'nilai_kontrak': 'Rp 5.000.000.000',
            'keywords': ['ciriajasa', 'cipta', 'mandiri']
        },
        {
            'id_sbu': 'PP001',
            'nama_perusahaan': 'PT PP (PERSERO) Tbk.',
            'npwp': '01.219.238.5-091.000',
            'alamat': 'Jl. Daan Mogot No. 29',
            'kota': 'Jakarta Barat',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 56958888',
            'email': 'corsec@ptpp.co.id',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'BANGUNAN GEDUNG DAN PERUMAHAN',
            'no_sertifikat': 'S-003/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 40.000.000.000',
            'keywords': ['pp', 'persero']
        },
        {
            'id_sbu': 'WASKITA001',
            'nama_perusahaan': 'PT WASKITA KARYA (PERSERO) Tbk.',
            'npwp': '01.126.309.6-092.000',
            'alamat': 'Jl. MT Haryono Kav. No. 10',
            'kota': 'Jakarta Selatan',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 83703030',
            'email': 'corsec@waskita.co.id',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'JALAN DAN JEMBATAN',
            'no_sertifikat': 'S-004/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 60.000.000.000',
            'keywords': ['waskita', 'karya']
        },
        {
            'id_sbu': 'JASAMARGA001',
            'nama_perusahaan': 'PT JASA MARGA (PERSERO) Tbk.',
            'npwp': '01.307.091.4-092.000',
            'alamat': 'Plaza Tol Taman Mini Indonesia Indah',
            'kota': 'Jakarta Timur',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 8413576',
            'email': 'corsec@jasmarga.co.id',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'JALAN TOL',
            'no_sertifikat': 'S-005/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 55.000.000.000',
            'keywords': ['jasa', 'marga']
        },
        {
            'id_sbu': 'PUPUK001',
            'nama_perusahaan': 'PT PUPUK INDONESIA (PERSERO)',
            'npwp': '01.121.271.5-092.000',
            'alamat': 'Jl. Medan Merdeka Selatan No. 13',
            'kota': 'Jakarta Pusat',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 3506666',
            'email': 'corsec@pupuk-indonesia.com',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'INDUSTRI KIMIA',
            'no_sertifikat': 'S-006/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 35.000.000.000',
            'keywords': ['pupuk', 'indonesia']
        },
        {
            'id_sbu': 'BUMI001',
            'nama_perusahaan': 'PT BUMI SERPONG DAMAI Tbk.',
            'npwp': '01.314.277.0-421.000',
            'alamat': 'BSD City, Sektor XI',
            'kota': 'Tangerang',
            'provinsi': 'Banten',
            'telepon': '(021) 53163333',
            'email': 'corsec@bsd-city.com',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'PERUMAHAN DAN PERMUKIMAN',
            'no_sertifikat': 'S-007/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 30.000.000.000',
            'keywords': ['bumi', 'serpong', 'damai', 'bsd']
        },
        {
            'id_sbu': 'LIPPO001',
            'nama_perusahaan': 'PT LIPPO CIKARANG Tbk.',
            'npwp': '01.315.219.6-421.000',
            'alamat': 'Lippo Cikarang, Jababeka',
            'kota': 'Cikarang',
            'provinsi': 'Jawa Barat',
            'telepon': '(021) 8970000',
            'email': 'corsec@lippo-cikarang.com',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'KAWASAN INDUSTRI',
            'no_sertifikat': 'S-008/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 25.000.000.000',
            'keywords': ['lippo', 'cikarang']
        },
        {
            'id_sbu': 'SINARMAS001',
            'nama_perusahaan': 'PT SINAR MAS AGRO RESOURCES AND TECHNOLOGY Tbk.',
            'npwp': '01.317.211.2-421.000',
            'alamat': 'Sinarmas Land Plaza',
            'kota': 'Jakarta Selatan',
            'provinsi': 'DKI Jakarta',
            'telepon': '(021) 3928888',
            'email': 'corsec@sinarmas-agro.com',
            'kualifikasi': 'KONTRAKTOR',
            'klasifikasi': 'BESAR',
            'bidang_usaha': 'JASA PELAKSANA KONSTRUKSI',
            'sub_bidang': 'PERKEBUNAN DAN PERTANIAN',
            'no_sertifikat': 'S-009/LPJK/I/2023',
            'tgl_terbit': '01 Januari 2023',
            'tgl_expired': '31 Desember 2025',
            'status': 'AKTIF',
            'grade': '7',
            'nilai_kontrak': 'Rp 20.000.000.000',
            'keywords': ['sinar', 'mas', 'agro']
        }
    ]
    
    # ============================================================
    # ANALYTICS CONFIGURATION
    # ============================================================
    
    # Analytics retention period (dalam hari)
    ANALYTICS_RETENTION_DAYS = 90
    
    # ============================================================
    # EXPORT CONFIGURATION
    # ============================================================
    
    # Maximum rows untuk export
    MAX_EXPORT_ROWS = 1000
    
    # ============================================================
    # SESSION CONFIGURATION
    # ============================================================
    
    # Session timeout (dalam menit)
    SESSION_TIMEOUT = 30
    
    # ============================================================
    # CLASS METHODS
    # ============================================================
    
    @classmethod
    def get_lpse_database(cls):
        """Return LPSE database"""
        return {
            'pu': {
                'kode': 'pu',
                'nama': 'Kementerian PU',
                'kategori': 'kementerian',
                'provinsi': 'DKI Jakarta',
                'url_spse': 'https://spse.inaproc.id/pu',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'kemenkeu': {
                'kode': 'kemenkeu',
                'nama': 'Kementerian Keuangan',
                'kategori': 'kementerian',
                'provinsi': 'DKI Jakarta',
                'url_spse': 'https://spse.inaproc.id/kemenkeu',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'kemenperin': {
                'kode': 'kemenperin',
                'nama': 'Kementerian Perindustrian',
                'kategori': 'kementerian',
                'provinsi': 'DKI Jakarta',
                'url_spse': 'https://spse.inaproc.id/kemenperin',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'pertanian': {
                'kode': 'pertanian',
                'nama': 'Kementerian Pertanian',
                'kategori': 'kementerian',
                'provinsi': 'DKI Jakarta',
                'url_spse': 'https://spse.inaproc.id/pertanian',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'jabarprov': {
                'kode': 'jabarprov',
                'nama': 'Pemerintah Provinsi Jawa Barat',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Jawa Barat',
                'url_spse': 'https://spse.inaproc.id/jabarprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'nasional': {
                'kode': 'nasional',
                'nama': 'SPSE Nasional',
                'kategori': 'nasional',
                'provinsi': 'Nasional',
                'url_spse': 'https://spse.inaproc.id/nasional',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'jatengprov': {
                'kode': 'jatengprov',
                'nama': 'Pemerintah Provinsi Jawa Tengah',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Jawa Tengah',
                'url_spse': 'https://spse.inaproc.id/jatengprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'jatimprov': {
                'kode': 'jatimprov',
                'nama': 'Pemerintah Provinsi Jawa Timur',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Jawa Timur',
                'url_spse': 'https://spse.inaproc.id/jatimprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'bantenprov': {
                'kode': 'bantenprov',
                'nama': 'Pemerintah Provinsi Banten',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Banten',
                'url_spse': 'https://spse.inaproc.id/bantenprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': False,  # API mungkin tidak bekerja
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'dki': {
                'kode': 'dki',
                'nama': 'Pemerintah Provinsi DKI Jakarta',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'DKI Jakarta',
                'url_spse': 'https://spse.inaproc.id/dki',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'sumutprov': {
                'kode': 'sumutprov',
                'nama': 'Pemerintah Provinsi Sumatera Utara',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Sumatera Utara',
                'url_spse': 'https://spse.inaproc.id/sumutprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'sulselprov': {
                'kode': 'sulselprov',
                'nama': 'Pemerintah Provinsi Sulawesi Selatan',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Sulawesi Selatan',
                'url_spse': 'https://spse.inaproc.id/sulselprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            },
            'kaltimprov': {
                'kode': 'kaltimprov',
                'nama': 'Pemerintah Provinsi Kalimantan Timur',
                'kategori': 'pemerintah_provinsi',
                'provinsi': 'Kalimantan Timur',
                'url_spse': 'https://spse.inaproc.id/kaltimprov',
                'status': 'aktif',
                'vendor_search': True,
                'api_works': True,
                'verified': True,
                'years_supported': cls.SUPPORTED_YEARS
            }
        }

# ============================================================
# GLOBAL VARIABLES
# ============================================================

# Export database sebagai variabel global
LPSE_DATABASE = Config.get_lpse_database()

# Print info saat import
print(f"✅ Config loaded: {len(LPSE_DATABASE)} LPSE, {len(Config.SUPPORTED_YEARS)} years ({Config.SUPPORTED_YEARS[0]}-{Config.SUPPORTED_YEARS[-1]})")
print(f"✅ LPJK Demo Data: {len(Config.LPJK_DEMO_COMPANIES)} companies")
print(f"✅ Working LPSE: {len(Config.WORKING_LPSE)} active LPSE")

if __name__ == '__main__':
    # Test print configuration
    print("\n📋 CONFIGURATION SUMMARY:")
    print(f"   Database: {Config.DATABASE}")
    print(f"   Base URL: {Config.BASE_URL}")
    print(f"   Supported Years: {Config.SUPPORTED_YEARS}")
    print(f"   CORS Origins: {Config.CORS_ORIGINS}")
    print(f"   LPJK Use Demo: {Config.LPJK_USE_DEMO_DATA}")
    
    # List LPSE
    print("\n🏛️  LPSE DATABASE:")
    for i, (kode, data) in enumerate(LPSE_DATABASE.items(), 1):
        status = "✅" if data.get('api_works', False) else "⚠️"
        print(f"   {i:2d}. {status} {data['nama']:40} ({kode:15}) - {data['provinsi']}")
    
    print("\n🏢 LPJK DEMO COMPANIES:")
    for i, company in enumerate(Config.LPJK_DEMO_COMPANIES[:5], 1):
        print(f"   {i}. {company['nama_perusahaan']}")
    
    if len(Config.LPJK_DEMO_COMPANIES) > 5:
        print(f"   ... and {len(Config.LPJK_DEMO_COMPANIES) - 5} more")