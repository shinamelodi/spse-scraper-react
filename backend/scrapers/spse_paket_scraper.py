"""
SPSE Paket Scraper
"""
import time
from typing import Dict, List
from .base_scraper import BaseScraper
from config import Config


class SPSEPaketScraper(BaseScraper):
    def parse_spse_data_item(self, item: list, tahun: str, lpse_code: str, keyword: str = "") -> Dict:
        """Parse item data dari SPSE untuk paket search"""
        return self.parse_lelang_item(item, tahun, lpse_code)

    def cari_paket(self, keyword: str = "", tahun: str = "2026",
                   limit: int = 25, lpse_code: str = "pu") -> List[Dict]:
        """Mencari paket pengadaan di LPSE dengan retry"""
        print(f"\n🔍 Mencari paket di {lpse_code}:")
        print(f"   Kata kunci: {keyword}")
        print(f"   Tahun: {tahun}")
        print(f"   Limit: {limit}")

        if tahun not in Config.SUPPORTED_YEARS:
            print(f"   ⚠️ Tahun {tahun} tidak didukung, menggunakan 2026")
            tahun = "2026"

        results = []

        for attempt in range(2):
            try:
                auth_token = self.get_authenticity_token(lpse_code)
                if not auth_token:
                    print("   ⚠️ Gagal mendapatkan token autentikasi!")
                    auth_token = "default_token"

                url = f"{self.base_url}/{lpse_code}/dt/lelang"
                params = {'tahun': tahun, 'rekanan': '', 'instansiId': ''}
                payload = self.build_datatables_payload(auth_token, limit, keyword)

                post_headers = self.headers.copy()
                post_headers.update({
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': self.base_url,
                    'Referer': f'{self.base_url}/{lpse_code}/lelang',
                })

                response = self.session.post(
                    url, params=params, data=payload,
                    headers=post_headers, timeout=20
                )

                print(f"   📊 Status: {response.status_code}")

                if response.status_code == 200:
                    data = response.json()
                    if 'data' in data and isinstance(data['data'], list):
                        for item in data['data']:
                            parsed_item = self.parse_spse_data_item(item, tahun, lpse_code, keyword)
                            if parsed_item:
                                results.append(parsed_item)
                        print(f"   ✅ Ditemukan {len(results)} paket")
                        break
                elif attempt == 0:
                    time.sleep(2)
                    continue

            except Exception as e:
                print(f"   ❌ Error: {e}")
                if attempt == 0:
                    time.sleep(2)
                    continue
                break

        return results
