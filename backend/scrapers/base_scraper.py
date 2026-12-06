"""
Base scraper class
"""
import html
import re
import time
from typing import Dict, Optional
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from config import Config, LPSE_DATABASE


class BaseScraper:
    def __init__(self):
        self.session = self._create_session_with_retry()
        self.base_url = Config.BASE_URL
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'application/json, text/plain, */*',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            'Accept-Encoding': 'gzip, deflate',
            'Connection': 'keep-alive',
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
        }
        self.session.headers.update(self.headers)

    def _create_session_with_retry(self):
        """Membuat session dengan retry mechanism"""
        session = requests.Session()

        retry_strategy = Retry(
            total=1,
            backoff_factor=0.3,
            status_forcelist=[429, 500, 502, 503, 504],
            allowed_methods=["HEAD", "GET", "POST"],
            raise_on_status=False
        )

        adapter = HTTPAdapter(
            max_retries=retry_strategy,
            pool_connections=5,
            pool_maxsize=5,
            pool_block=False
        )

        session.mount("https://", adapter)
        session.mount("http://", adapter)

        return session

    def get_authenticity_token(self, lpse_code='pu', retry_count=2) -> Optional[str]:
        """Mengambil token autentikasi dari halaman SPSE"""
        for attempt in range(retry_count + 1):
            try:
                url = f"{self.base_url}/{lpse_code}/lelang"
                print(f"   🔐 [Attempt {attempt+1}] Mengambil token dari {url}")

                response = self.session.get(url, headers=self.headers, timeout=15)

                if response.status_code == 200:
                    spse_cookie = self.session.cookies.get('SPSE_SESSION', '')
                    if spse_cookie:
                        token_match = re.search(r'___AT=([a-f0-9]+)', spse_cookie)
                        if token_match:
                            token = token_match.group(1)
                            print(f"   ✅ Token ditemukan: {token[:15]}...")
                            return token
                    token_match = re.search(r'authenticityToken["\']?\s*:\s*["\']([a-f0-9]+)', response.text)
                    if token_match:
                        token = token_match.group(1)
                        print(f"   ✅ Token ditemukan di HTML: {token[:15]}...")
                        return token

                print(f"   ⚠️ Token tidak ditemukan, status: {response.status_code}")

            except requests.exceptions.Timeout:
                print(f"   ⏱️ Timeout saat mengambil token (attempt {attempt+1})")
                if attempt < retry_count:
                    time.sleep(2 ** attempt)
                    continue

            except Exception as e:
                print(f"   ⚠️ Error mengambil token (attempt {attempt+1}): {e}")
                if attempt < retry_count:
                    time.sleep(2 ** attempt)
                    continue

        return None

    @staticmethod
    def clean_html_text(value: object) -> str:
        """Hapus tag HTML dan rapikan spasi berlebih."""
        text = html.unescape(str(value or ''))
        text = re.sub(r'<[^>]+>', ' ', text)
        return re.sub(r'\s+', ' ', text).strip()

    @staticmethod
    def build_datatables_payload(auth_token: str, limit: int, search_value: str = "") -> Dict[str, str]:
        """Bangun payload DataTables standar untuk endpoint /dt/lelang SPSE."""
        return {
            'draw': '1',
            'columns[0][data]': '0',
            'columns[0][name]': '',
            'columns[0][searchable]': 'true',
            'columns[0][orderable]': 'true',
            'columns[0][search][value]': '',
            'columns[0][search][regex]': 'false',
            'columns[1][data]': '1',
            'columns[1][name]': '',
            'columns[1][searchable]': 'true',
            'columns[1][orderable]': 'true',
            'columns[1][search][value]': '',
            'columns[1][search][regex]': 'false',
            'columns[2][data]': '2',
            'columns[2][name]': '',
            'columns[2][searchable]': 'true',
            'columns[2][orderable]': 'true',
            'columns[2][search][value]': '',
            'columns[2][search][regex]': 'false',
            'columns[3][data]': '3',
            'columns[3][name]': '',
            'columns[3][searchable]': 'false',
            'columns[3][orderable]': 'false',
            'columns[3][search][value]': '',
            'columns[3][search][regex]': 'false',
            'columns[4][data]': '4',
            'columns[4][name]': '',
            'columns[4][searchable]': 'true',
            'columns[4][orderable]': 'true',
            'columns[4][search][value]': '',
            'columns[4][search][regex]': 'false',
            'columns[5][data]': '5',
            'columns[5][name]': '',
            'columns[5][searchable]': 'true',
            'columns[5][orderable]': 'true',
            'columns[5][search][value]': '',
            'columns[5][search][regex]': 'false',
            'order[0][column]': '5',
            'order[0][dir]': 'desc',
            'start': '0',
            'length': str(limit),
            'search[value]': search_value,
            'search[regex]': 'false',
            'authenticityToken': auth_token,
        }

    def parse_lelang_item(self, item: list, tahun: str, lpse_code: str) -> Optional[Dict]:
        """Parse satu baris array DataTables dari endpoint /dt/lelang SPSE."""
        if not isinstance(item, list) or len(item) < 2:
            return None

        kode_tender = self.clean_html_text(item[0])
        nama_paket = self.clean_html_text(item[1])
        satuan_kerja = self.clean_html_text(item[2]) if len(item) > 2 else ''
        status_tahapan = self.clean_html_text(item[3]) if len(item) > 3 else ''

        pagu_pattern = re.compile(r'[\d.,]+\s*(?:jt|juta|miliar|m|triliun|t|ribu|rp)\b', re.IGNORECASE)
        pagu = ''
        if len(item) > 4:
            cand_pagu = self.clean_html_text(item[4])
            if pagu_pattern.search(cand_pagu) or 'rp' in cand_pagu.lower():
                pagu = cand_pagu
        if not pagu:
            for val in item[:8]:
                cleaned = self.clean_html_text(val)
                if pagu_pattern.search(cleaned):
                    pagu = cleaned
                    break

        tanggal = f"TA {tahun}"
        for val in item[:10]:
            cleaned = self.clean_html_text(val)
            if re.search(r'\d{2}[-/]\d{2}[-/]\d{4}', cleaned):
                tanggal = cleaned
                break

        nilai_kontrak = ''
        if len(item) > 10:
            cand_kontrak = self.clean_html_text(item[10])
            if cand_kontrak and cand_kontrak.lower() not in ('none', 'null', ''):
                nilai_kontrak = cand_kontrak

        url_detail = f"{self.base_url}/{lpse_code}/lelang/{kode_tender}/pengumumanlelang" if kode_tender else "#"

        return {
            'kode_tender': kode_tender,
            'nama_paket': nama_paket,
            'satuan_kerja': satuan_kerja,
            'status_tahapan': status_tahapan,
            'pagu': pagu if pagu else 'Tidak tersedia',
            'nilai_kontrak': nilai_kontrak,
            'tahun': tahun,
            'tanggal': tanggal,
            'url_detail': url_detail,
            'lpse_kode': lpse_code,
            'lpse_nama': LPSE_DATABASE.get(lpse_code, {}).get('nama', lpse_code.upper()),
        }
