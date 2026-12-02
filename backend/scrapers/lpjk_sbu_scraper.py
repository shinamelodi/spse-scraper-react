"""
LPJK SBU Scraper
"""
import logging
from datetime import datetime
from typing import List, Dict
from .base_scraper import BaseScraper

logger = logging.getLogger(__name__)

class LPJKSBUScraper(BaseScraper):
    """Scraper for LPJK SBU (Sertifikat Badan Usaha) data"""
    
    def __init__(self):
        super().__init__(base_url="https://lpjk.pu.go.id")
    
    def search(self, keyword: str, search_type: str = 'nama') -> List[Dict]:
        """Search SBU data - menggunakan demo data karena Cloudflare protection"""
        print(f"\n📋 [LPJK SBU] Searching: '{keyword}' (type: {search_type})")
        print("   ⚠️ Menggunakan demo data karena Cloudflare protection di LPJK")
        
        return self.generate_demo_sbu_results(keyword, search_type)
    
    def generate_demo_sbu_results(self, keyword: str, search_type: str) -> List[Dict]:
        """Generate demo data SBU untuk testing"""
        print(f"   📝 Menghasilkan demo data untuk: {keyword}")
        
        results = []
        keyword_lower = keyword.lower()
        
        # Database demo perusahaan konstruksi
        demo_companies = [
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
                'sumber': 'LPJK PU (Demo Data)',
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
                'sumber': 'LPJK PU (Demo Data)',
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
                'sumber': 'LPJK PU (Demo Data)',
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
                'sumber': 'LPJK PU (Demo Data)',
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
                'sumber': 'LPJK PU (Demo Data)',
                'keywords': ['waskita', 'karya']
            }
        ]
        
        # Filter berdasarkan keyword
        for company in demo_companies:
            match = False
            
            # Cek berdasarkan nama perusahaan
            if keyword_lower in company['nama_perusahaan'].lower():
                match = True
            
            # Cek berdasarkan keywords
            elif 'keywords' in company:
                for kw in company['keywords']:
                    if keyword_lower in kw.lower():
                        match = True
                        break
            
            # Jika search_type adalah npwp, cek npwp
            elif search_type == 'npwp' and keyword in company['npwp']:
                match = True
            
            if match:
                # Format ulang untuk konsistensi
                formatted_company = {
                    'id_sbu': company['id_sbu'],
                    'nama_perusahaan': company['nama_perusahaan'],
                    'npwp': company['npwp'],
                    'alamat': company['alamat'],
                    'kota': company['kota'],
                    'provinsi': company['provinsi'],
                    'telepon': company['telepon'],
                    'email': company['email'],
                    'kualifikasi': company['kualifikasi'],
                    'klasifikasi': company['klasifikasi'],
                    'bidang_usaha': company['bidang_usaha'],
                    'sub_bidang': company['sub_bidang'],
                    'no_sertifikat': company['no_sertifikat'],
                    'tgl_terbit': company['tgl_terbit'],
                    'tgl_expired': company['tgl_expired'],
                    'masa_berlaku': f"{company['tgl_terbit']} - {company['tgl_expired']}",
                    'status': company['status'],
                    'grade': company['grade'],
                    'nilai_kontrak': company['nilai_kontrak'],
                    'url_detail': f"{self.base_url}/search-badan-usaha-detail/{company['id_sbu']}",
                    'sumber': company['sumber'],
                    'timestamp': datetime.now().isoformat(),
                    'is_demo_data': True
                }
                results.append(formatted_company)
        
        # Jika tidak ada match, buat data umum
        if not results:
            results.append({
                'id_sbu': f"DEMO-{keyword.replace(' ', '-').upper()}",
                'nama_perusahaan': f"PT {keyword.upper()}",
                'npwp': 'XX.XXX.XXX.X-XXX.000',
                'alamat': 'Jl. Contoh No. 123',
                'kota': 'Jakarta',
                'provinsi': 'DKI Jakarta',
                'telepon': '(021) 1234567',
                'email': f'info@{keyword.lower().replace(" ", "")}.co.id',
                'kualifikasi': 'KONTRAKTOR',
                'klasifikasi': 'MENENGAH',
                'bidang_usaha': 'JASA KONSTRUKSI',
                'sub_bidang': 'BANGUNAN GEDUNG',
                'no_sertifikat': f'S-XXXXX/LPJK/XI/2024',
                'tgl_terbit': '01 Januari 2024',
                'tgl_expired': '31 Desember 2026',
                'masa_berlaku': '01 Januari 2024 - 31 Desember 2026',
                'status': 'AKTIF',
                'grade': '5',
                'nilai_kontrak': 'Rp 10.000.000.000',
                'url_detail': f"{self.base_url}/search-badan-usaha-detail/DEMO-{keyword.replace(' ', '-').upper()}",
                'sumber': 'LPJK PU (Demo Data)',
                'timestamp': datetime.now().isoformat(),
                'is_demo_data': True
            })
        
        print(f"   📊 Menghasilkan {len(results)} demo data")
        return results