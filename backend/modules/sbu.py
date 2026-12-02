# modules/sbu.py
import json
import re
from datetime import datetime
from typing import List, Dict, Optional
import requests
from urllib3.util.retry import Retry
from requests.adapters import HTTPAdapter

class SBUService:
    def __init__(self):
        self.base_url = "https://lpjk.pu.go.id"
        self.session = self._create_session()
    
    def _create_session(self):
        """Create HTTP session with retry"""
        session = requests.Session()
        retry = Retry(
            total=3,
            backoff_factor=0.5,
            status_forcelist=[500, 502, 503, 504]
        )
        adapter = HTTPAdapter(max_retries=retry)
        session.mount('https://', adapter)
        session.mount('http://', adapter)
        
        session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
        })
        
        return session
    
    def search_sbu(self, keyword: str, search_type: str = 'nama') -> List[Dict]:
        """Search SBU data - returns demo data"""
        print(f"\n🔍 [SBU Service] Searching: {keyword} ({search_type})")
        
        # Always return demo data for now (Cloudflare protection)
        return self._get_demo_data(keyword, search_type)
    
    def _get_demo_data(self, keyword: str, search_type: str) -> List[Dict]:
        """Generate demo SBU data"""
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
            }
        ]
        
        results = []
        keyword_lower = keyword.lower()
        
        for company in demo_companies:
            if (keyword_lower in company['nama_perusahaan'].lower() or
                any(kw in keyword_lower for kw in company.get('keywords', []))):
                
                company_copy = company.copy()
                company_copy.update({
                    'timestamp': datetime.now().isoformat(),
                    'is_demo_data': True,
                    'url_detail': f"{self.base_url}/search-badan-usaha-detail/{company['id_sbu']}",
                    'masa_berlaku': f"{company['tgl_terbit']} - {company['tgl_expired']}"
                })
                results.append(company_copy)
        
        # If no match, create generic demo
        if not results:
            results.append(self._create_generic_demo(keyword))
        
        return results
    
    def _create_generic_demo(self, keyword: str) -> Dict:
        """Create generic demo data"""
        return {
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
            'sumber': 'LPJK PU (Demo Data)',
            'is_demo_data': True,
            'timestamp': datetime.now().isoformat(),
            'url_detail': f"{self.base_url}/search-badan-usaha-detail/DEMO-{keyword.replace(' ', '-').upper()}"
        }
    
    def export_to_csv(self, results: List[Dict]) -> str:
        """Convert results to CSV"""
        import csv
        from io import StringIO
        
        output = StringIO()
        writer = csv.writer(output)
        
        # Header
        writer.writerow([
            'No', 'Nama Perusahaan', 'NPWP', 'Alamat', 'Kota', 'Provinsi',
            'Telepon', 'Email', 'Kualifikasi', 'Klasifikasi', 'Bidang Usaha',
            'Sub Bidang', 'No Sertifikat', 'Masa Berlaku', 'Status',
            'Nilai Kontrak', 'Sumber'
        ])
        
        # Data
        for i, item in enumerate(results, 1):
            writer.writerow([
                i,
                item.get('nama_perusahaan', ''),
                item.get('npwp', ''),
                item.get('alamat', ''),
                item.get('kota', ''),
                item.get('provinsi', ''),
                item.get('telepon', ''),
                item.get('email', ''),
                item.get('kualifikasi', ''),
                item.get('klasifikasi', ''),
                item.get('bidang_usaha', ''),
                item.get('sub_bidang', ''),
                item.get('no_sertifikat', ''),
                item.get('masa_berlaku', ''),
                item.get('status', ''),
                item.get('nilai_kontrak', ''),
                item.get('sumber', '')
            ])
        
        return output.getvalue()

# Singleton instance
sbu_service = SBUService()