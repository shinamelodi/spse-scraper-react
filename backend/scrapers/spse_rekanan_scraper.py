"""
SPSE Rekanan Scraper
"""
import re
import time
import traceback
from typing import List, Dict, Optional
from .base_scraper import BaseScraper
from config import Config, LPSE_DATABASE

class SPSERekananScraper(BaseScraper):
    def parse_spse_data_item(self, item: list, tahun: str, lpse_code: str, rekanan_nama: str = "") -> Dict:
        """Parse item data dari SPSE"""
        if not isinstance(item, list) or len(item) < 2:
            return None
        
        print(f"   📊 Parsing item: {[str(x)[:50] + '...' if len(str(x)) > 50 else str(x) for x in item]}")
        
        # Default values
        kode_tender = ""
        nama_paket = ""
        satuan_kerja = ""
        pagu = ""
        tanggal = tahun
        nama_pemenang = rekanan_nama
        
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
        
        # 6. Cari nama pemenang
        if rekanan_nama:
            nama_pemenang = rekanan_nama
        else:
            for i in range(min(len(item), 8)):
                val = str(item[i]).strip()
                if (len(val) > 10 and 
                    not re.search(r'[\d.,]+\s*(?:juta|miliar|m|t|rp)', val.lower()) and
                    not re.search(r'\d{2}[-/]\d{2}[-/]\d{4}', val) and
                    not any(keyword in val.lower() for keyword in ['dinas', 'badan', 'direktorat', 'kantor'])):
                    nama_pemenang = val
                    break
        
        # Fallback
        if not satuan_kerja and len(item) > 4:
            satuan_kerja = str(item[4]).strip()
        if not pagu and len(item) > 5:
            pagu = str(item[5]).strip()
        if tanggal == tahun and len(item) > 2:
            tanggal = str(item[2]).strip()
        
        # URL
        url_detail = f"{self.base_url}/{lpse_code}/lelang/{kode_tender}/pengumumanlelang" if kode_tender else "#"
        url_pemenang = f"{self.base_url}/{lpse_code}/evaluasi/{kode_tender}/pemenang" if kode_tender else "#"
        
        return {
            'kode_tender': kode_tender,
            'nama_paket': nama_paket,
            'satuan_kerja': satuan_kerja,
            'pagu': pagu if pagu else 'Tidak tersedia',
            'tahun': tahun,
            'tanggal': tanggal,
            'url_detail': url_detail,
            'url_pemenang': url_pemenang,
            'lpse_kode': lpse_code,
            'lpse_nama': LPSE_DATABASE.get(lpse_code, {}).get('nama', lpse_code.upper()),
            'rekanan': rekanan_nama,
            'nama_pemenang': nama_pemenang,
            'confidence': 'high',
            'verifikasi_status': 'api_rekanan'
        }
    
    def cari_rekanan(self, rekanan_nama: str, tahun: str = "2026",
                     limit: int = 25, lpse_code: str = "pu", max_retries: int = 2) -> List[Dict]:
        """Mencari paket berdasarkan rekanan/vendor"""
        
        print(f"\n🏢 MENCARI REKANAN di {lpse_code}:")
        print(f"   Nama Rekanan: {rekanan_nama}")
        print(f"   Tahun: {tahun}")
        print(f"   Limit: {limit}")
        
        # Validasi tahun
        if tahun not in Config.SUPPORTED_YEARS:
            print(f"   ⚠️ Tahun {tahun} tidak didukung, menggunakan 2026")
            tahun = "2026"
        
        results = []
        
        for attempt in range(max_retries + 1):
            try:
                print(f"   🔄 Attempt {attempt + 1}/{max_retries + 1}")
                
                auth_token = self.get_authenticity_token(lpse_code)
                
                if not auth_token:
                    print("   ⚠️ Tidak dapat mendapatkan token, menggunakan fallback")
                    auth_token = "default_token_123"
                
                print(f"   🔑 Token: {auth_token[:15]}..." if len(auth_token) > 15 else f"   🔑 Token: {auth_token}")
                
                url = f"{self.base_url}/{lpse_code}/dt/lelang"
                
                params = {
                    'tahun': tahun,
                    'rekanan': rekanan_nama,
                    'instansiId': '',
                }
                
                payload = self._create_payload(auth_token, limit)
                
                post_headers = self.headers.copy()
                post_headers.update({
                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Origin': self.base_url,
                    'Referer': f'{self.base_url}/{lpse_code}/lelang',
                })
                
                print("   📤 Mengirim request pencarian rekanan...")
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
                    
                    print(f"   🔍 Data keys: {list(data.keys())}")
                    print(f"   📈 Records total: {data.get('recordsTotal', 0)}")
                    
                    if 'data' in data and isinstance(data['data'], list):
                        print(f"   📊 Jumlah item data: {len(data['data'])}")
                        
                        for idx, item in enumerate(data['data']):
                            parsed_item = self.parse_spse_data_item(item, tahun, lpse_code, rekanan_nama)
                            if parsed_item:
                                results.append(parsed_item)
                        
                        print(f"   ✅ Ditemukan {len(results)} paket untuk rekanan {rekanan_nama}")
                        break
                    
                elif response.status_code == 404:
                    print(f"   ℹ️ Endpoint tidak ditemukan (404) untuk {lpse_code}")
                    break
                    
                else:
                    print(f"   ⚠️ Request gagal: {response.status_code}")
                    if attempt < max_retries:
                        wait_time = 2 ** attempt
                        print(f"   ⏱️ Menunggu {wait_time} detik sebelum retry...")
                        time.sleep(wait_time)
                        continue
            
            except requests.exceptions.Timeout as e:
                print(f"   ⏱️ Timeout terjadi: {e}")
                if attempt < max_retries:
                    wait_time = 1 ** attempt
                    time.sleep(wait_time)
                    continue
                    
            except Exception as e:
                print(f"   ❌ Error: {type(e).__name__}: {e}")
                if attempt < max_retries:
                    wait_time = 2 ** attempt
                    time.sleep(wait_time)
                    continue
        
        return results
    
    def _create_payload(self, auth_token, limit):
        """Create payload for POST request"""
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
            'search[value]': '',
            'search[regex]': 'false',
            'authenticityToken': auth_token,
        }