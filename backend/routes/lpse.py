"""
LPSE routes
"""
from datetime import datetime
from flask import Blueprint, jsonify
from config import Config, LPSE_DATABASE

lpse_bp = Blueprint('lpse', __name__)

@lpse_bp.route('/filters', methods=['GET'])
def api_lpse_filters():
    """API untuk mendapatkan filter kategori dan provinsi"""
    try:
        kategori_set = set()
        provinsi_set = set()
        
        for data in LPSE_DATABASE.values():
            if 'kategori' in data:
                kategori_set.add(data['kategori'])
            if 'provinsi' in data:
                provinsi_set.add(data['provinsi'])
        
        return jsonify({
            'status': 'success',
            'kategori': sorted(list(kategori_set)),
            'provinsi': sorted([p for p in provinsi_set if p]),
            'total_lpse': len(LPSE_DATABASE),
            'working_lpse': Config.WORKING_LPSE,
            'supported_years': Config.SUPPORTED_YEARS,
            'lpse_list': [
                {'kode': k, 'nama': v['nama'], 'kategori': v['kategori'], 'provinsi': v['provinsi']}
                for k, v in LPSE_DATABASE.items()
            ]
        })
        
    except Exception as e:
        print(f"❌ [LPSE API] Filters Error: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'status': 'error', 'message': f'Server error: {str(e)}'}), 500

@lpse_bp.route('/years', methods=['GET'])
def api_get_years():
    """API untuk mendapatkan daftar tahun yang didukung"""
    return jsonify({
        'status': 'success',
        'years': Config.SUPPORTED_YEARS,
        'current_year': datetime.now().year,
        'default_year': '2026',
        'message': f'Support tahun {Config.SUPPORTED_YEARS[0]} hingga {Config.SUPPORTED_YEARS[-1]}'
    })