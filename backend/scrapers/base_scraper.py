"""
Base scraper class
"""
import requests
import re
import time
import traceback
from typing import Optional
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from config import Config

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
                    else:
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