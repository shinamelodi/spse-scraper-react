"""Scraper service"""
import time
import traceback
from typing import List, Dict, Optional
from scrapers.spse_paket_scraper import SPSEPaketScraper
from scrapers.spse_rekanan_scraper import SPSERekananScraper
from scrapers.multi_lpse_scraper import MultiLPSEScraper
from scrapers.lpjk_sbu_scraper import LPJKSBUScraper

class ScraperService:
    def __init__(self):
        self.paket_scraper = SPSEPaketScraper()
        self.rekanan_scraper = SPSERekananScraper()
        self.multi_scraper = MultiLPSEScraper()
        self.sbu_scraper = LPJKSBUScraper()
    
    def search_vendor(self, vendor_name: str, tahun: str = "2026",
                     mode: str = "pu", limit: int = 10) -> Dict:
        """Search vendor across multiple LPSE"""
        try:
            print(f"🔍 [ScraperService] Searching vendor: {vendor_name}")
            
            results = self.multi_scraper.search_rekanan_nasional(
                rekanan_nama=vendor_name,
                tahun=tahun,
                limit_per_lpse=limit,
                mode=mode
            )
            
            return {
                'status': 'success',
                'data': results,
                'total': len(results),
                'vendor': vendor_name,
                'tahun': tahun,
                'mode': mode
            }
            
        except Exception as e:
            print(f"❌ [ScraperService] Error: {str(e)}")
            traceback.print_exc()
            return {
                'status': 'error',
                'message': str(e),
                'data': []
            }
    
    def search_package(self, keyword: str, tahun: str = "2026",
                      limit: int = 5) -> Dict:
        """Search package across multiple LPSE"""
        try:
            print(f"📦 [ScraperService] Searching package: {keyword}")
            
            results = self.multi_scraper.search_national(
                keyword=keyword,
                tahun=tahun,
                limit_per_lpse=limit
            )
            
            return {
                'status': 'success',
                'data': results,
                'total': len(results),
                'keyword': keyword,
                'tahun': tahun
            }
            
        except Exception as e:
            print(f"❌ [ScraperService] Error: {str(e)}")
            traceback.print_exc()
            return {
                'status': 'error',
                'message': str(e),
                'data': []
            }
    
    def search_sbu(self, keyword: str, search_type: str = 'nama',
                  limit: int = 10) -> Dict:
        """Search SBU from LPJK"""
        try:
            print(f"🏢 [ScraperService] Searching SBU: {keyword}")
            
            results = self.sbu_scraper.search(
                keyword=keyword,
                search_type=search_type,
                limit=limit
            )
            
            return {
                'status': 'success',
                'data': results,
                'total': len(results),
                'keyword': keyword,
                'search_type': search_type,
                'is_demo_data': all(r.get('is_demo_data', False) for r in results)
            }
            
        except Exception as e:
            print(f"❌ [ScraperService] Error: {str(e)}")
            traceback.print_exc()
            return {
                'status': 'error',
                'message': str(e),
                'data': []
            }
    
    def get_lpse_list(self) -> List[Dict]:
        """Get list of available LPSE"""
        return self.multi_scraper.get_lpse_database()
    
    def get_supported_years(self) -> List[str]:
        """Get supported years"""
        return self.multi_scraper.get_supported_years()