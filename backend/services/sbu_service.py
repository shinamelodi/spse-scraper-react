"""
SBU Service untuk LPJK
"""
import re
from datetime import datetime
from typing import List, Dict
from config import Config

class SBUService:
    def __init__(self):
        self.demo_companies = Config.LPJK_DEMO_COMPANIES
    
    def search_sbu(self, keyword: str, search_type: str = 'nama', limit: int = 10) -> List[Dict]:
        """Search SBU data - selalu return demo data karena Cloudflare"""
        
        print(f"\n🔍 [SBU Service] Mencari: '{keyword}' (type: {search_type})")
        print(f"   ⚠️ Menggunakan demo data karena Cloudflare protection di LPJK")
        
        return self._generate_demo_results(keyword, search_type, limit)
    
    def batch_search_sbu(self, keywords: List[str], search_type: str = 'nama') -> List[Dict]:
        """Batch search untuk multiple keywords"""
        print(f"\n📋 [SBU Batch Service] Mencari {len(keywords)} keywords")
        
        all_results = []
        
        for i, keyword in enumerate(keywords):
            print(f"   🔍 [{i+1}/{len(keywords)}] Searching: {keyword}")
            
            try:
                results = self._generate_demo_results(keyword, search_type, 5)
                
                for result in results:
                    result['search_keyword'] = keyword
                    all_results.append(result)
                    
            except Exception as e:
                print(f"   ⚠️ Error searching {keyword}: {e}")
                continue
        
        return all_results
    
    def _generate_demo_results(self, keyword: str, search_type: str, limit: int) -> List[Dict]:
        """Generate demo data SBU"""
        keyword_lower = keyword.lower()
        results = []
        
        # Filter berdasarkan keyword
        for company in self.demo_companies:
            match = False
            
            # Cari berdasarkan nama perusahaan
            if keyword_lower in company['nama_perusahaan'].lower():
                match = True
            
            # Cari berdasarkan keywords
            elif 'keywords' in company:
                for kw in company['keywords']:
                    if keyword_lower in kw.lower():
                        match = True
                        break
            
            # Jika search_type adalah npwp, cek npwp
            elif search_type == 'npwp' and keyword in company['npwp']:
                match = True
            
            if match:
                formatted_company = self._format_company(company)
                results.append(formatted_company)
        
        # Jika tidak ada match, buat data umum
        if not results:
            results.append(self._create_general_company(keyword))
        
        # Batasi hasil
        if len(results) > limit:
            results = results[:limit]
        
        print(f"   📊 Menghasilkan {len(results)} demo data")
        return results
    
    def _format_company(self, company: Dict) -> Dict:
        """Format company data untuk response"""
        return {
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
            'url_detail': f"https://lpjk.pu.go.id/search-badan-usaha-detail/{company['id_sbu']}",
            'sumber': 'LPJK PU (Demo Data)',
            'timestamp': datetime.now().isoformat(),
            'is_demo_data': True
        }
    
    def _create_general_company(self, keyword: str) -> Dict:
        """Create general company data for unmatched keywords"""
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
            'url_detail': f"https://lpjk.pu.go.id/search-badan-usaha-detail/DEMO-{keyword.replace(' ', '-').upper()}",
            'sumber': 'LPJK PU (Demo Data)',
            'timestamp': datetime.now().isoformat(),
            'is_demo_data': True
        }