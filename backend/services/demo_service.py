"""
Demo service for fallback data
"""
from typing import List, Dict

class DemoService:
    @staticmethod
    def generate_rekanan_results(vendor_name: str, tahun: str, mode: str = 'pu') -> List[Dict]:
        """Generate demo results untuk rekanan"""
        demo_data = []
        
        vendors_data = {
            'Adhi Karya': [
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
                    'verifikasi_status': 'demo_data',
                    'vendor': vendor_name
                }
            ],
            'Rafindo': [
                {
                    'kode_tender': f'PU-{tahun}-003',
                    'nama_paket': f'Pembangunan Gedung Perkantoran Tahun {tahun}',
                    'nama_pemenang': f'PT {vendor_name}',
                    'nilai_pagu': f'Rp {350 + (int(tahun)-2023)*50:.1f} M',
                    'tanggal': f'10 Februari {tahun}',
                    'tahun': tahun,
                    'lpse': 'pu',
                    'lpse_nama': 'Kementerian PU',
                    'satuan_kerja': 'Ditjen Cipta Karya',
                    'url_detail': f'https://spse.inaproc.id/pu/lelang/PU-{tahun}-003/pengumumanlelang',
                    'url_pemenang': f'https://spse.inaproc.id/pu/evaluasi/PU-{tahun}-003/pemenang',
                    'confidence': 'demo',
                    'verifikasi_status': 'demo_data',
                    'vendor': vendor_name
                }
            ]
        }
        
        if vendor_name in vendors_data:
            demo_data = vendors_data[vendor_name]
        else:
            demo_data = [
                {
                    'kode_tender': f'PU-{tahun}-007',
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
                    'verifikasi_status': 'demo_data',
                    'vendor': vendor_name
                }
            ]
        
        formatted = []
        for i, item in enumerate(demo_data, 1):
            formatted.append({
                'no': i,
                **item
            })
        
        return formatted[:10]