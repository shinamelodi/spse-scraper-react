"""
SPSE Rekanan Scraper
"""
import time
from typing import Dict, List
import requests
from .base_scraper import BaseScraper
from config import Config


class SPSERekananScraper(BaseScraper):
    def parse_spse_data_item(self, item: list, tahun: str, lpse_code: str, rekanan_nama: str = "") -> Dict:
        """Parse item data dari SPSE untuk pencarian rekanan"""
        parsed = self.parse_lelang_item(item, tahun, lpse_code)
        if not parsed:
            return None

        kode_tender = parsed['kode_tender']
        parsed['url_pemenang'] = (
            f"{self.base_url}/{lpse_code}/evaluasi/{kode_tender}/pemenang"
            if kode_tender else "#"
        )
        parsed['rekanan'] = rekanan_nama
        parsed['nama_pemenang'] = rekanan_nama or parsed.get('nama_paket', '')
        parsed['confidence'] = 'high'
        parsed['verifikasi_status'] = 'api_rekanan'
        return parsed

    def cari_rekanan(self, rekanan_nama: str, tahun: str = "2026",
                     limit: int = 25, lpse_code: str = "pu", max_retries: int = 2) -> List[Dict]:
        """Mencari paket berdasarkan rekanan/vendor"""
        print(f"\n🏢 MENCARI REKANAN di {lpse_code}:")
        print(f"   Nama Rekanan: {rekanan_nama}, Tahun: {tahun}, Limit: {limit}")

        if tahun not in Config.SUPPORTED_YEARS:
            print(f"   ⚠️ Tahun {tahun} tidak didukung, menggunakan 2026")
            tahun = "2026"

        results = []

        for attempt in range(max_retries + 1):
            try:
                auth_token = self.get_authenticity_token(lpse_code)
                if not auth_token:
                    auth_token = "default_token_123"

                url = f"{self.base_url}/{lpse_code}/dt/lelang"
                params = {
                    'tahun': tahun,
                    'rekanan': rekanan_nama,
                    'instansiId': '',
                }
                payload = self.build_datatables_payload(auth_token, limit)

                post_headers = self.headers.copy()
                post_headers.update({
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': self.base_url,
                    'Referer': f'{self.base_url}/{lpse_code}/lelang',
                })

                response = self.session.post(
                    url,
                    params=params,
                    data=payload,
                    headers=post_headers,
                    timeout=(3, 8)
                )

                print(f"   📊 Status: {response.status_code}")

                if response.status_code == 200:
                    data = response.json()
                    if 'data' in data and isinstance(data['data'], list):
                        for item in data['data']:
                            parsed_item = self.parse_spse_data_item(item, tahun, lpse_code, rekanan_nama)
                            if parsed_item:
                                results.append(parsed_item)
                        print(f"   ✅ Ditemukan {len(results)} paket untuk rekanan {rekanan_nama}")
                        break

                elif response.status_code == 404:
                    print(f"   ℹ️ Endpoint tidak ditemukan (404) untuk {lpse_code}")
                    break

                elif attempt < max_retries:
                    time.sleep(2 ** attempt)
                    continue

            except requests.exceptions.Timeout as e:
                print(f"   ⏱️ Timeout terjadi: {e}")
                if attempt < max_retries:
                    time.sleep(1)
                    continue

            except Exception as e:
                print(f"   ❌ Error: {type(e).__name__}: {e}")
                if attempt < max_retries:
                    time.sleep(2 ** attempt)
                    continue

        return results
