"""
Search routes
"""
from flask import Blueprint, request, jsonify, Response
import csv
from io import StringIO
from services.search_service import SearchService
from config import Config
from models.search import SavedSearch
from utils.auth import token_required

import json

search_bp = Blueprint('search', __name__)
search_service = SearchService()

@search_bp.route('/search/vendor', methods=['GET'])
def api_search_vendor():
    """API endpoint untuk pencarian rekanan/vendor"""
    try:
        vendor = request.args.get('vendor', '').strip()
        tahun = request.args.get('tahun', '2026')
        mode = request.args.get('mode', 'pu')
        fallback = request.args.get('fallback', 'true')
        
        if not vendor:
            return jsonify({'status': 'error', 'message': 'Parameter vendor diperlukan'}), 400
        
        # Validasi tahun
        if tahun not in Config.SUPPORTED_YEARS:
            return jsonify({
                'status': 'error',
                'message': f'Tahun {tahun} tidak didukung. Gunakan: {", ".join(Config.SUPPORTED_YEARS)}'
            }), 400
        
        print(f"\n🔍 [API] Search Rekanan: {vendor}, Tahun: {tahun}, Mode: {mode}")
        
        results = search_service.search_rekanan(vendor, tahun, mode)
        
        # Jika tidak ada hasil dan fallback=true, berikan demo data
        if not results and fallback.lower() == 'true':
            print(f"   ⚠️ Tidak ada hasil dari API, memberikan demo data")
            results = _generate_demo_rekanan_results(vendor, tahun, mode)
        
        return jsonify({
            'status': 'success',
            'data': results,
            'total': len(results),
            'vendor': vendor,
            'tahun': tahun,
            'mode': mode,
            'message': f'Ditemukan {len(results)} tender untuk rekanan {vendor}',
            'data_type': 'real' if results and results[0].get('confidence') == 'high' else 'demo'
        })
        
    except Exception as e:
        print(f"❌ [API] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

@search_bp.route('/search/paket', methods=['GET'])
def api_search_paket():
    """API endpoint untuk pencarian paket nasional"""
    try:
        keyword = request.args.get('keyword', '').strip()
        tahun = request.args.get('tahun', '2026')
        limit = int(request.args.get('limit', '5'))
        
        # Validasi tahun
        if tahun not in Config.SUPPORTED_YEARS:
            return jsonify({
                'status': 'error',
                'message': f'Tahun {tahun} tidak didukung. Gunakan: {", ".join(Config.SUPPORTED_YEARS)}'
            }), 400
        
        print(f"\n📦 [API - Paket] Search: '{keyword}', Tahun: {tahun}")
        
        results = search_service.search_paket(keyword, tahun, limit)
        
        return jsonify({
            'status': 'success',
            'data': results,
            'total': len(results),
            'keyword': keyword,
            'tahun': tahun,
            'limit': limit,
            'year_valid': True
        })
        
    except Exception as e:
        print(f"❌ [API - Paket] Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({
            'status': 'error',
            'message': f'Server error: {str(e)}'
        }), 500

@search_bp.route('/export/csv', methods=['GET'])
def api_export_csv():
    """API endpoint untuk export CSV"""
    try:
        export_type = request.args.get('type', 'paket')
        keyword = request.args.get('keyword', '').strip()
        tahun = request.args.get('tahun', '2026')
        vendor = request.args.get('vendor', '').strip()
        mode = request.args.get('mode', 'pu')
        
        # Validasi tahun
        if tahun not in Config.SUPPORTED_YEARS:
            return jsonify({
                'status': 'error',
                'message': f'Tahun {tahun} tidak didukung. Gunakan: {", ".join(Config.SUPPORTED_YEARS)}'
            }), 400
        
        print(f"📊 [API] Export CSV - Type: {export_type}, Vendor: {vendor}, Tahun: {tahun}")
        
        results = []
        filename = ""
        
        if export_type == 'vendor':
            if not vendor:
                return jsonify({'status': 'error', 'message': 'Parameter vendor diperlukan'}), 400
            
            results = search_service.search_rekanan(vendor, tahun, mode)
            if not results:
                results = _generate_demo_rekanan_results(vendor, tahun, mode)
            
            filename = f"rekanan-{vendor}-{tahun}-{mode}.csv"
            
        else:  # type == 'paket'
            if not keyword:
                return jsonify({'status': 'error', 'message': 'Parameter keyword diperlukan'}), 400
            
            results = search_service.search_paket(keyword, tahun, limit=20)
            filename = f"paket-{keyword}-{tahun}.csv"
        
        if not results:
            return jsonify({'status': 'error', 'message': 'Tidak ada data untuk diexport'}), 404
        
        # Buat CSV
        output = StringIO()
        writer = csv.writer(output)
        
        if export_type == 'vendor':
            writer.writerow(['No', 'Tahun', 'LPSE', 'Kode Tender', 'Nama Paket', 'Rekanan/Pemenang', 
                           'Nilai Pagu', 'Tanggal', 'Satuan Kerja', 'Confidence', 'Status'])
            for i, result in enumerate(results, 1):
                writer.writerow([
                    i, 
                    tahun,
                    result.get('lpse_nama', result.get('lpse', 'LPSE')), 
                    result.get('kode_tender', ''), 
                    result.get('nama_paket', ''),
                    result.get('nama_pemenang', result.get('vendor', '')), 
                    result.get('nilai_pagu', result.get('pagu', 'Tidak tersedia')), 
                    result.get('tanggal', tahun), 
                    result.get('satuan_kerja', ''), 
                    result.get('confidence', 'medium'),
                    result.get('verifikasi_status', '')
                ])
        else:
            writer.writerow(['No', 'Tahun', 'LPSE', 'Kode Tender', 'Nama Paket', 'Nilai Pagu', 'Tanggal', 'Satuan Kerja'])
            for i, result in enumerate(results, 1):
                writer.writerow([
                    i, 
                    tahun,
                    result.get('lpse_nama', result.get('lpse', 'LPSE')), 
                    result.get('kode_tender', ''), 
                    result.get('nama_paket', ''),
                    result.get('nilai_pagu', result.get('pagu', 'Tidak tersedia')), 
                    result.get('tanggal', tahun), 
                    result.get('satuan_kerja', '')
                ])
        
        output.seek(0)
        return Response(
            output.getvalue(),
            mimetype="text/csv",
            headers={"Content-disposition": f"attachment; filename={filename}"}
        )
        
    except Exception as e:
        print(f"❌ [API] Export CSV Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': f'Export error: {str(e)}'}), 500
    
@search_bp.route('/saved-searches', methods=['GET'])
@token_required
def api_get_saved_searches(current_user):
    """Get user's saved searches"""
    try:
        conn = get_db_connection()
        searches = conn.execute(
            '''SELECT * FROM saved_searches 
               WHERE user_id = ? 
               ORDER BY created_at DESC''',
            (current_user['id'],)
        ).fetchall()
        conn.close()
        
        searches_list = []
        for search in searches:
            searches_list.append({
                'id': search['id'],
                'search_type': search['search_type'],
                'query': search['query'],
                'parameters': json.loads(search['parameters']) if search['parameters'] else {},
                'result_count': search['result_count'],
                'created_at': search['created_at']
            })
        
        return jsonify({
            'status': 'success',
            'data': searches_list,
            'total': len(searches_list)
        })
        
    except Exception as e:
        print(f"❌ [Saved Searches] Get error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

@search_bp.route('/saved-searches', methods=['POST'])
@token_required
def api_save_search(current_user):
    """Save a search"""
    try:
        data = request.get_json()
        search_type = data.get('search_type', 'vendor')  # 'vendor' or 'package'
        query = data.get('query', '')
        parameters = data.get('parameters', {})
        result_count = data.get('result_count', 0)
        
        if not query:
            return jsonify({'status': 'error', 'message': 'Query diperlukan'}), 400
        
        # Save to database
        search_id = SavedSearch.create(
            current_user['id'], 
            search_type, 
            query, 
            parameters, 
            result_count
        )
        
        return jsonify({
            'status': 'success',
            'message': 'Pencarian disimpan',
            'search_id': search_id
        })
        
    except Exception as e:
        print(f"❌ [Saved Searches] Save error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500

@search_bp.route('/saved-searches/<int:search_id>', methods=['DELETE'])
@token_required
def api_delete_saved_search(current_user, search_id):
    """Delete a saved search"""
    try:
        rows_deleted = SavedSearch.delete(search_id, current_user['id'])
        
        if rows_deleted == 0:
            return jsonify({'status': 'error', 'message': 'Pencarian tidak ditemukan'}), 404
        
        return jsonify({
            'status': 'success',
            'message': 'Pencarian dihapus'
        })
        
    except Exception as e:
        print(f"❌ [Saved Searches] Delete error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': 'Server error'}), 500
    
@search_bp.route('/debug/spse', methods=['GET'])
def api_debug_spse():
    """API untuk debugging struktur data SPSE"""
    from scrapers.spse_rekanan_scraper import SPSERekananScraper
    
    lpse_code = request.args.get('lpse', 'pu')
    tahun = request.args.get('tahun', '2026')
    
    try:
        searcher = SPSERekananScraper()
        auth_token = searcher.get_authenticity_token(lpse_code)
        
        if not auth_token:
            return jsonify({'status': 'error', 'message': 'Gagal mendapatkan token'})
        
        url = f"{searcher.base_url}/{lpse_code}/dt/lelang"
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
            'length': '3',
            'search[value]': 'jalan',
            'authenticityToken': auth_token,
        }
        
        response = searcher.session.post(url, params=params, data=payload, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            
            debug_info = {
                'status': 'success',
                'lpse': lpse_code,
                'tahun': tahun,
                'response_keys': list(data.keys()),
                'records_total': data.get('recordsTotal', 0),
                'records_filtered': data.get('recordsFiltered', 0),
                'data_count': len(data.get('data', [])),
                'sample_items': []
            }
            
            # Ambil 2 item pertama untuk sample
            for i, item in enumerate(data.get('data', [])[:2]):
                if isinstance(item, list):
                    debug_info['sample_items'].append({
                        'index': i,
                        'length': len(item),
                        'items': [str(val)[:100] for val in item]
                    })
                else:
                    debug_info['sample_items'].append({
                        'index': i,
                        'type': type(item).__name__,
                        'value': str(item)[:200]
                    })
            
            return jsonify(debug_info)
        else:
            return jsonify({'status': 'error', 'message': f'HTTP {response.status_code}', 'response': response.text[:500]})
            
    except Exception as e:
        import traceback
        return jsonify({'status': 'error', 'message': str(e), 'traceback': traceback.format_exc()})

def _generate_demo_rekanan_results(vendor_name: str, tahun: str, mode: str):
    """Generate demo results untuk rekanan"""
    demo_data = []
    
    vendors_data = {
        'Adhi Karya': [
            {
                'kode_tender': f'PU-{tahun}-001',
                'nama_paket': f'Pembangunan Jalan Tol Trans Jawa Seksi 3 Tahun {tahun}',
                'nama_pemenang': f'PT {vendor_name} Tbk',
                'pagu': f'Rp {2.5 + (int(tahun)-2023)*0.5:.1f} T',
                'tanggal': f'15 Januari {tahun}',
                'lpse_kode': 'pu',
                'lpse_nama': 'Kementerian PU',
                'satuan_kerja': 'Ditjen Bina Marga',
                'confidence': 'demo',
                'verifikasi_status': 'demo_data'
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
                'pagu': f'Rp {500 + (int(tahun)-2023)*100:.1f} M',
                'tanggal': f'15 {tahun}',
                'lpse_kode': 'pu',
                'lpse_nama': 'Kementerian PU',
                'satuan_kerja': 'Satuan Kerja',
                'confidence': 'demo',
                'verifikasi_status': 'demo_data'
            }
        ]
    
    formatted = []
    for i, item in enumerate(demo_data, 1):
        formatted.append({
            'no': i,
            **item,
            'tahun': tahun,
            'url_detail': '#',
            'url_pemenang': '#',
            'vendor': vendor_name
        })
    
    return formatted[:10]