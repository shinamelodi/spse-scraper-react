"""
Multi-LPSE Scraper
"""
import time
from typing import List, Dict
from .spse_paket_scraper import SPSEPaketScraper
from .spse_rekanan_scraper import SPSERekananScraper
from config import Config, LPSE_DATABASE

class MultiLPSEScraper:
    def __init__(self):
        self.searcher = SPSEPaketScraper()
        
    def search_national(self, keyword: str = "", tahun: str = "2026",
                       limit_per_lpse: int = 3) -> List[Dict]:
        """Search paket di semua LPSE yang bekerja"""
        all_results = []
        
        print(f"\n🌏 Mencari paket nasional: '{keyword}' tahun {tahun}")
        
        for lpse_code in Config.WORKING_LPSE:
            try:
                print(f"  🔎 Searching {lpse_code}...")
                
                results = self.searcher.cari_paket(
                    keyword=keyword,
                    tahun=tahun,
                    limit=limit_per_lpse,
                    lpse_code=lpse_code
                )
                
                all_results.extend(results)
                print(f"    ✅ Found {len(results)} paket")
                
                time.sleep(0.5)
                
            except Exception as e:
                print(f"    ⚠️ Error pada {lpse_code}: {type(e).__name__}")
                continue
        
        print(f"\n✅ Total ditemukan: {len(all_results)} paket dari {len(Config.WORKING_LPSE)} LPSE")
        return all_results

class MultiLPSERekananScraper:
    def __init__(self):
        self.searcher = SPSERekananScraper()
        
    def search_rekanan_nasional(self, rekanan_nama: str, tahun: str = "2026",
                               limit_per_lpse: int = 10, mode: str = "nasional") -> List[Dict]:
        """Search rekanan di semua LPSE yang bekerja dengan mode tertentu"""
        all_results = []
        
        print(f"\n🌏 MENCARI REKANAN NASIONAL: '{rekanan_nama}' tahun {tahun} mode {mode}")
        
        if mode == 'pu':
            lpse_codes = ['pu']
        elif mode == 'kementerian':
            lpse_codes = ['pu', 'kemenkeu', 'kemenperin', 'pertanian']
        elif mode == 'provinsi_jawa':
            lpse_codes = ['jabarprov', 'jatengprov', 'jatimprov']
        else:  # 'nasional'
            lpse_codes = Config.WORKING_LPSE
        
        for lpse_code in lpse_codes:
            try:
                print(f"  🔎 Searching rekanan di {lpse_code}...")
                
                results = self.searcher.cari_rekanan(
                    rekanan_nama=rekanan_nama,
                    tahun=tahun,
                    limit=limit_per_lpse,
                    lpse_code=lpse_code,
                    max_retries=1
                )
                
                all_results.extend(results)
                print(f"    ✅ Found {len(results)} paket")
                
                time.sleep(0.5)
                
            except Exception as e:
                print(f"    ⚠️ Error pada {lpse_code}: {type(e).__name__}")
                continue
        
        print(f"\n✅ Total ditemukan: {len(all_results)} paket untuk rekanan {rekanan_nama}")
        return all_results