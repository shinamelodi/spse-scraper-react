"""
SPSE Paket Scraper
"""
import re
import time
from typing import List, Dict, Optional
from .base_scraper import BaseScraper
from config import Config, LPSE_DATABASE

class SPSEPaketScraper(BaseScraper):
    def parse_spse_data_item(self, item: list, tahun: str, lpse_code: str, keyword: str = "") -> Dict:
        """Parse item data dari SPSE untuk paket search"""
        if not isinstance(item, list) or len(item) < 2:
            return None
        
        print(f"   📊 Parsing paket item: {[str(x)[:30] + '...' if len(str(x)) > 30 else str(x) for x in item]}")
        
        # Default values
        kode_tender = ""
        nama_paket = ""
        satuan_kerja = ""
        pagu = ""
        tanggal = tahun
        
        # 1. Kode tender
        if len(item) > 0:
            kode_tender = str(item[0]).strip()
        
        # 2. Nama paket
        if len(item) > 1:
            nama_paket = str(item[1]).strip()
        
        # 3. Cari satuan kerja
        for i in range(min(len(item), 10)):
            val = str(item[i]).strip()
            if any(keyword in val.lower() for keyword in ['dinas', 'badan', 'direktorat', 'kantor', 'balai', 'pusat',
            'sekretariat', 'ditjen', 'kementerian', 'provinsi', 'kabupaten',
            'bpkp', 'bpn', 'bkn', 'bppt', 'bappenas']):
                if len(val) > 5 and len(val) < 100:
                    satuan_kerja = val
                    break
        
        # 4. Cari pagu
        for i in range(min(len(item), 8)):
            val = str(item[i]).strip()
            if any(keyword in val.lower() for keyword in ['rp', 'juta', 'miliar', 'm', 't', 'ribu']):
                if re.search(r'[\d.,]+\s*(?:juta|miliar|m|t|rp)', val.lower()):
                    pagu = val
                    break
        
        # 5. Cari tanggal
        for i in range(min(len(item), 8)):
            val = str(item[i]).strip()
            if re.search(r'\d{2}[-/]\d{2}[-/]\d{4}', val):
                tanggal = val
                break
        
        # Fallback ke index standard
        if not satuan_kerja and len(item) > 4:
            satuan_kerja = str(item[4]).strip()
        if not pagu and len(item) > 5:
            pagu = str(item[5]).strip()
        if tanggal == tahun and len(item) > 2:
            tanggal = str(item[2]).strip()
        
        # URL
        url_detail = f"{self.base_url}/{lpse_code}/lelang/{kode_tender}/pengumumanlelang" if kode_tender else "#"
        
        return {
            'kode_tender': kode_tender,
            'nama_paket': nama_paket,
            'satuan_kerja': satuan_kerja,
            'pagu': pagu if pagu else 'Tidak tersedia',
            'tahun': tahun,
            'tanggal': tanggal,
            'url_detail': url_detail,
            'lpse_kode': lpse_code,
            'lpse_nama': LPSE_DATABASE.get(lpse_code, {}).get('nama', lpse_code.upper())
        }
    
    def cari_paket(self, keyword: str = "", tahun: str = "2026",
                   limit: int = 25, lpse_code: str = "pu") -> List[Dict]:
        """Mencari paket pengadaan di LPSE dengan retry"""
        
        print(f"\n🔍 Mencari paket di {lpse_code}:")
        print(f"   Kata kunci: {keyword}")
        print(f"   Tahun: {tahun}")
        print(f"   Limit: {limit}")
        
        # Validasi tahun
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
                
                print(f"   🔑 Token: {auth_token[:15]}..." if len(auth_token) > 15 else f"   🔑 Token: {auth_token}")
                
                url = f"{self.base_url}/{lpse_code}/dt/lelang"
                params = {'tahun': tahun, 'rekanan': '', 'instansiId': ''}
                
                payload = {
                    'draw': '1',
                    'columns[0][data]': '0',
                    'columns[0][searchable]': 'true',
                    'columns[0][orderable]': 'true',
                    'columns[1][data]': '1',
                    'columns[1][searchable]': 'true',
                    'columns[2][data]': '2',
                    'columns[2][searchable]': 'true',
                    'columns[3][data]': '3',
                    'columns[3][searchable]': 'false',
                    'columns[4][data]': '4',
                    'columns[4][searchable]': 'true',
                    'columns[5][data]': '5',
                    'columns[5][searchable]': 'true',
                    'order[0][column]': '5',
                    'order[0][dir]': 'desc',
                    'start': '0',
                    'length': str(limit),
                    'search[value]': keyword,
                    'authenticityToken': auth_token,
                }
                
                post_headers = self.headers.copy()
                post_headers.update({
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': self.base_url,
                    'Referer': f'{self.base_url}/{lpse_code}/lelang',
                })
                
                print("   📤 Mengirim request pencarian...")
                response = self.session.post(
                    url, params=params, data=payload, 
                    headers=post_headers, timeout=20
                )
                
                print(f"   📊 Status: {response.status_code}")
                
                if response.status_code == 200:
                    data = response.json()
                    
                    print(f"   🔍 Data keys: {list(data.keys())}")
                    print(f"   📈 Records total: {data.get('recordsTotal', 0)}")
                    
                    if 'data' in data and isinstance(data['data'], list):
                        print(f"   📊 Jumlah item data: {len(data['data'])}")
                        
                        for idx, item in enumerate(data['data']):
                            print(f"   📝 Item {idx} length: {len(item) if isinstance(item, list) else 'N/A'}")
                            
                            parsed_item = self.parse_spse_data_item(item, tahun, lpse_code, keyword)
                            if parsed_item:
                                results.append(parsed_item)
                        
                        print(f"   ✅ Ditemukan {len(results)} paket")
                        break
                
                else:
                    print(f"   ⚠️ Request gagal: {response.status_code}")
                    if attempt == 0:
                        time.sleep(2)
                        continue
                        
            except Exception as e:
                print(f"   ❌ Error: {e}")
                if attempt == 0:
                    time.sleep(2)
                    continue
                break
        
        return results