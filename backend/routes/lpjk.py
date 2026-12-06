"""
LPJK routes untuk SBU search
"""
from flask import Blueprint, request, jsonify, Response
import csv
from io import StringIO
from datetime import datetime
from services.sbu_service import SBUService

lpjk_bp = Blueprint('lpjk', __name__)
sbu_service = SBUService()

@lpjk_bp.route('/sbu/search', methods=['GET'])
def api_search_sbu():
    """API endpoint untuk pencarian data SBU dari LPJK"""
    try:
        keyword = request.args.get('keyword', '').strip()
        search_type = request.args.get('type', 'nama')  # 'nama' atau 'npwp'
        limit = int(request.args.get('limit', '10'))
        
        if not keyword:
            return jsonify({
                'status': 'error',
                'message': 'Parameter keyword diperlukan'
            }), 400
        
        print(f"\n📋 [LPJK API] Mencari SBU: '{keyword}' (type: {search_type})")
        
        # Selalu gunakan demo data karena Cloudflare protection
        results = sbu_service.search_sbu(keyword, search_type, limit)
        
        # Format response
        formatted_results = []
        for i, result in enumerate(results, 1):
            formatted_results.append({
                'no': i,
                'id_sbu': result.get('id_sbu', f"DEMO-{i}"),
                'nama_perusahaan': result.get('nama_perusahaan', ''),
                'npwp': result.get('npwp', ''),
                'alamat': result.get('alamat', ''),
                'kota': result.get('kota', ''),
                'provinsi': result.get('provinsi', ''),
                'telepon': result.get('telepon', ''),
                'email': result.get('email', ''),
                'kualifikasi': result.get('kualifikasi', ''),
                'klasifikasi': result.get('klasifikasi', ''),
                'bidang_usaha': result.get('bidang_usaha', ''),
                'sub_bidang': result.get('sub_bidang', ''),
                'no_sertifikat': result.get('no_sertifikat', ''),
                'tgl_terbit': result.get('tgl_terbit', ''),
                'tgl_expired': result.get('tgl_expired', ''),
                'masa_berlaku': result.get('masa_berlaku', ''),
                'status': result.get('status', ''),
                'grade': result.get('grade', ''),
                'nilai_kontrak': result.get('nilai_kontrak', ''),
                'url_detail': result.get('url_detail', ''),
                'sumber': result.get('sumber', 'LPJK PU'),
                'timestamp': result.get('timestamp', datetime.now().isoformat()),
                'is_demo_data': result.get('is_demo_data', True)
            })
        
        return jsonify({
            'status': 'success',
            'data': formatted_results,
            'total': len(formatted_results),
            'keyword': keyword,
            'search_type': search_type,
            'has_real_data': False,
            'is_demo': True,
            'message': f'Menampilkan {len(formatted_results)} data SBU untuk "{keyword}"',
            'note': '⚠️ Data demo - Cloudflare protection aktif di LPJK. Untuk data real, klik link di bawah.',
            'direct_url': f'https://lpjk.pu.go.id/pencarian-bu-index?key={keyword}'
        })
        
    except Exception as e:
        print(f"❌ [LPJK API] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

@lpjk_bp.route('/sbu/batch', methods=['POST'])
def api_batch_search_sbu():
    """API endpoint untuk batch search SBU"""
    try:
        data = request.get_json()
        keywords = data.get('keywords', [])
        
        if not keywords or not isinstance(keywords, list):
            return jsonify({
                'status': 'error',
                'message': 'Keywords harus berupa array'
            }), 400
        
        if len(keywords) > 50:
            return jsonify({
                'status': 'error',
                'message': 'Maksimal 50 keyword per batch'
            }), 400
        
        print(f"\n📋 [LPJK Batch API] Mencari {len(keywords)} keywords")
        
        all_results = sbu_service.batch_search_sbu(keywords, 'nama')
        
        return jsonify({
            'status': 'success',
            'data': all_results,
            'total': len(all_results),
            'keywords_searched': len(keywords),
            'keywords_found': len(set(r['search_keyword'] for r in all_results if 'search_keyword' in r)),
            'is_demo_data': True,
            'message': f'Batch search selesai: {len(all_results)} data ditemukan dari {len(keywords)} keyword'
        })
        
    except Exception as e:
        print(f"❌ [LPJK Batch API] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

@lpjk_bp.route('/sbu/export', methods=['GET'])
def api_export_sbu():
    """API endpoint untuk export CSV data SBU"""
    try:
        keyword = request.args.get('keyword', '').strip()
        search_type = request.args.get('type', 'nama')
        
        if not keyword:
            return jsonify({
                'status': 'error',
                'message': 'Parameter keyword diperlukan'
            }), 400
        
        print(f"📊 [LPJK Export] Export SBU untuk: '{keyword}'")
        
        # Get data
        results = sbu_service.search_sbu(keyword, search_type, limit=50)
        
        if not results:
            return jsonify({'status': 'error', 'message': 'Tidak ada data untuk diexport'}), 404
        
        # Create CSV
        output = StringIO()
        writer = csv.writer(output)
        
        # Write header
        writer.writerow([
            'No', 'ID SBU', 'Nama Perusahaan', 'NPWP', 'Alamat', 'Kota', 
            'Provinsi', 'Telepon', 'Email', 'Kualifikasi', 'Klasifikasi',
            'Bidang Usaha', 'Sub Bidang', 'No Sertifikat', 'Tanggal Terbit',
            'Tanggal Expired', 'Status', 'Grade', 'Nilai Kontrak', 'Sumber'
        ])
        
        # Write data
        for i, result in enumerate(results, 1):
            writer.writerow([
                i,
                result.get('id_sbu', ''),
                result.get('nama_perusahaan', ''),
                result.get('npwp', ''),
                result.get('alamat', ''),
                result.get('kota', ''),
                result.get('provinsi', ''),
                result.get('telepon', ''),
                result.get('email', ''),
                result.get('kualifikasi', ''),
                result.get('klasifikasi', ''),
                result.get('bidang_usaha', ''),
                result.get('sub_bidang', ''),
                result.get('no_sertifikat', ''),
                result.get('tgl_terbit', ''),
                result.get('tgl_expired', ''),
                result.get('status', ''),
                result.get('grade', ''),
                result.get('nilai_kontrak', ''),
                result.get('sumber', '')
            ])
        
        output.seek(0)
        
        filename = f"sbu-{keyword.replace(' ', '-')}-{datetime.now().strftime('%Y%m%d')}.csv"
        
        return Response(
            output.getvalue(),
            mimetype="text/csv",
            headers={"Content-disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ [LPJK Export] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': f'Export error: {str(e)}'}), 500


@lpjk_bp.route('/sbu/detail/<id_sbu>', methods=['GET'])
def api_get_sbu_detail(id_sbu):
    """Get detail SBU by ID"""
    results = sbu_service.search_sbu(id_sbu, 'nama', limit=10)
    for item in results:
        if item.get('id_sbu', '').lower() == id_sbu.lower():
            return jsonify({'status': 'success', 'data': item})
    if results:
        return jsonify({'status': 'success', 'data': results[0]})
    return jsonify({'status': 'error', 'message': 'Data SBU tidak ditemukan'}), 404