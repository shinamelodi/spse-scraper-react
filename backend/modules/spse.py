# modules/spse.py
import requests
import re
import time
from typing import List, Dict
from datetime import datetime

class SPSEService:
    def __init__(self):
        self.base_url = "https://spse.inaproc.id"
        self.supported_years = ['2023', '2024', '2025', '2026']
    
    def search_vendor(self, vendor_name: str, tahun: str = "2026", 
                     mode: str = "pu", limit: int = 10) -> List[Dict]:
        """Search vendor in SPSE"""
        print(f"\n🏢 [SPSE Service] Searching vendor: {vendor_name}")
        
        # Return demo data for now
        return self._get_demo_vendor_results(vendor_name, tahun, mode, limit)
    
    def search_package(self, keyword: str, tahun: str = "2026", 
                      limit: int = 10) -> List[Dict]:
        """Search packages in SPSE"""
        print(f"\n📦 [SPSE Service] Searching package: {keyword}")
        
        # Return demo data for now
        return self._get_demo_package_results(keyword, tahun, limit)
    
    def _get_demo_vendor_results(self, vendor_name: str, tahun: str, 
                               mode: str, limit: int) -> List[Dict]:
        """Generate demo vendor results"""
        demo_results = []
        
        vendors_demo = {
            'adhi karya': [
                {
                    'kode_tender': f'PU-{tahun}-001',
                    'nama_paket': f'Pembangunan Jalan Tol Trans Jawa Seksi 3 Tahun {tahun}',
                    'nama_pemenang': f'PT {vendor_name} Tbk',
                    'nilai_pagu': f'Rp {2.5 + (int(tahun)-2023)*0.5:.1f} T',
                    'tanggal': f'15 Januari {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Ditjen Bina Marga',
                    'url_detail': f'https://spse.inaproc.id/pu/lelang/PU-{tahun}-001/pengumumanlelang',
                    'url_pemenang': f'https://spse.inaproc.id/pu/evaluasi/PU-{tahun}-001/pemenang',
                    'confidence': 'demo',
                    'verifikasi_status': 'demo_data'
                }
            ],
            'wijaya karya': [
                {
                    'kode_tender': f'PU-{tahun}-002',
                    'nama_paket': f'Pembangunan Gedung Kantor Tahun {tahun}',
                    'nama_pemenang': f'PT {vendor_name} (Persero) Tbk',
                    'nilai_pagu': f'Rp {350 + (int(tahun)-2023)*50:.1f} M',
                    'tanggal': f'20 Februari {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Ditjen Cipta Karya',
                    'url_detail': f'https://spse.inaproc.id/pu/lelang/PU-{tahun}-002/pengumumanlelang',
                    'url_pemenang': f'https://spse.inaproc.id/pu/evaluasi/PU-{tahun}-002/pemenang',
                    'confidence': 'demo',
                    'verifikasi_status': 'demo_data'
                }
            ]
        }
        
        vendor_lower = vendor_name.lower()
        
        for vendor_key, results in vendors_demo.items():
            if vendor_key in vendor_lower:
                for i, result in enumerate(results[:limit], 1):
                    result['no'] = i
                    demo_results.append(result)
                break
        
        # If no match, create generic demo
        if not demo_results:
            for i in range(min(3, limit)):
                demo_results.append({
                    'no': i + 1,
                    'kode_tender': f'PU-{tahun}-{100+i:03d}',
                    'nama_paket': f'Proyek Konstruksi {vendor_name} Tahun {tahun}',
                    'nama_pemenang': f'PT {vendor_name}',
                    'nilai_pagu': f'Rp {500 + (int(tahun)-2023)*100:.1f} M',
                    'tanggal': f'15 {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Satuan Kerja',
                    'url_detail': '#',
                    'confidence': 'demo',
                    'verifikasi_status': 'demo_data'
                })
        
        return demo_results
    
    def _get_demo_package_results(self, keyword: str, tahun: str, 
                                limit: int) -> List[Dict]:
        """Generate demo package results"""
        demo_results = []
        
        packages_demo = {
            'jalan': [
                {
                    'kode_tender': f'PU-{tahun}-JLN-001',
                    'nama_paket': f'Peningkatan Jalan Provinsi Tahun {tahun}',
                    'nilai_pagu': f'Rp 25.5 M',
                    'tanggal': f'10 Maret {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Dinas Bina Marga'
                },
                {
                    'kode_tender': f'PU-{tahun}-JLN-002',
                    'nama_paket': f'Pembangunan Jalan Lingkungan',
                    'nilai_pagu': f'Rp 3.2 M',
                    'tanggal': f'15 April {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Dinas PUPR'
                }
            ],
            'gedung': [
                {
                    'kode_tender': f'PU-{tahun}-GDG-001',
                    'nama_paket': f'Pembangunan Gedung Sekolah Tahun {tahun}',
                    'nilai_pagu': f'Rp 15.8 M',
                    'tanggal': f'5 Mei {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Dinas Pendidikan'
                }
            ]
        }
        
        keyword_lower = keyword.lower()
        
        for package_key, results in packages_demo.items():
            if package_key in keyword_lower:
                for i, result in enumerate(results[:limit], 1):
                    result['no'] = i
                    result['url_detail'] = f'https://spse.inaproc.id/pu/lelang/{result["kode_tender"]}/pengumumanlelang'
                    demo_results.append(result)
                break
        
        # If no match, create generic demo
        if not demo_results:
            for i in range(min(3, limit)):
                demo_results.append({
                    'no': i + 1,
                    'kode_tender': f'PU-{tahun}-GEN-{100+i:03d}',
                    'nama_paket': f'Pengadaan {keyword} Tahun {tahun}',
                    'nilai_pagu': f'Rp {10 + i*5:.1f} M',
                    'tanggal': f'1 Januari {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Satuan Kerja',
                    'url_detail': '#'
                })
        
        return demo_results

# Singleton instance
spse_service = SPSEService()