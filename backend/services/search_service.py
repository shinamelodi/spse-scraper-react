"""
Search service
"""
from typing import List, Dict
from scrapers.spse_rekanan_scraper import SPSERekananScraper
from scrapers.spse_paket_scraper import SPSEPaketScraper
from scrapers.multi_lpse_scraper import MultiLPSEScraper, MultiLPSERekananScraper
from config import Config

class SearchService:
    def __init__(self):
        self.paket_searcher = SPSEPaketScraper()
        self.multi_paket_searcher = MultiLPSEScraper()
        self.rekanan_searcher = SPSERekananScraper()
        self.multi_rekanan_searcher = MultiLPSERekananScraper()
    
    def search_rekanan(self, vendor_name: str, tahun: str = "2026", mode: str = "pu") -> List[Dict]:
        """Search vendor across LPSE"""
        if tahun not in Config.SUPPORTED_YEARS:
            tahun = "2026"
            
        results = self.multi_rekanan_searcher.search_rekanan_nasional(
            rekanan_nama=vendor_name,
            tahun=tahun,
            limit_per_lpse=10,
            mode=mode
        )
        
        return self._format_rekanan_results(results, vendor_name, tahun)
    
    def search_paket(self, keyword: str, tahun: str = "2026", limit: int = 5) -> List[Dict]:
        """Search package across LPSE"""
        if tahun not in Config.SUPPORTED_YEARS:
            tahun = "2026"
            
        results = self.multi_paket_searcher.search_national(
            keyword=keyword,
            tahun=tahun,
            limit_per_lpse=limit
        )
        
        return self._format_paket_results(results, tahun)
    
    def _format_rekanan_results(self, results: List[Dict], vendor_name: str, tahun: str) -> List[Dict]:
        """Format rekanan results for API response"""
        formatted = []
        for i, result in enumerate(results, 1):
            url_detail = result.get('url_detail', '#')
            url_pemenang = result.get('url_pemenang', '#')
            
            # Fix URLs if needed
            if url_detail and not url_detail.endswith('/pengumumanlelang'):
                kode = result.get('kode_tender', '')
                lpse = result.get('lpse_kode', 'pu')
                url_detail = f"{Config.BASE_URL}/{lpse}/lelang/{kode}/pengumumanlelang"
            
            formatted.append({
                'no': i,
                'kode_tender': result.get('kode_tender', ''),
                'nama_paket': result.get('nama_paket', ''),
                'nama_pemenang': result.get('nama_pemenang', vendor_name),
                'nilai_pagu': result.get('pagu', 'Tidak tersedia'),
                'nilai_kontrak': result.get('nilai_kontrak', ''),
                'status_tahapan': result.get('status_tahapan', ''),
                'tanggal': result.get('tanggal', tahun),
                'tahun': result.get('tahun', tahun),
                'lpse': result.get('lpse_kode', 'pu'),
                'lpse_nama': result.get('lpse_nama', 'LPSE'),
                'satuan_kerja': result.get('satuan_kerja', ''),
                'url_detail': url_detail,
                'url_pemenang': url_pemenang,
                'confidence': result.get('confidence', 'high'),
                'verifikasi_status': result.get('verifikasi_status', 'api_rekanan'),
                'vendor': vendor_name
            })
        
        return formatted
    
    def _format_paket_results(self, results: List[Dict], tahun: str) -> List[Dict]:
        """Format paket results for API response"""
        formatted = []
        for i, result in enumerate(results, 1):
            url_detail = result.get('url_detail', '#')
            if not url_detail.endswith('/pengumumanlelang'):
                kode = result.get('kode_tender', '')
                lpse = result.get('lpse_kode', 'pu')
                url_detail = f"{Config.BASE_URL}/{lpse}/lelang/{kode}/pengumumanlelang"
            
            formatted.append({
                'no': i,
                'kode_tender': result.get('kode_tender', ''),
                'nama_paket': result.get('nama_paket', ''),
                'nilai_pagu': result.get('pagu', 'Tidak tersedia'),
                'nilai_kontrak': result.get('nilai_kontrak', ''),
                'status_tahapan': result.get('status_tahapan', ''),
                'tanggal': result.get('tanggal', f'{tahun}'),
                'tahun': result.get('tahun', tahun),
                'lpse': result.get('lpse_kode', 'pu'),
                'lpse_nama': result.get('lpse_nama', 'LPSE'),
                'satuan_kerja': result.get('satuan_kerja', ''),
                'url_detail': url_detail,
                'confidence': 'api'
            })
        
        return formatted