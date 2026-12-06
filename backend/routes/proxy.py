"""
Proxy routes untuk mengatasi CORS
"""
from flask import Blueprint, request, jsonify, Response
import html
import json
from urllib.parse import quote_plus
import requests

proxy_bp = Blueprint('proxy', __name__)

@proxy_bp.route('/spse', methods=['GET'])
def api_proxy_spse():
    """Proxy endpoint untuk mengakses SPSE tanpa CORS error"""
    try:
        url = request.args.get('url')
        
        if not url:
            return jsonify({'status': 'error', 'message': 'URL parameter required'}), 400
        
        # Validasi URL (hanya izinkan domain SPSE)
        if not url.startswith('https://spse.inaproc.id/'):
            return jsonify({'status': 'error', 'message': 'Invalid domain'}), 400
        
        print(f"🌐 [Proxy] Mengakses: {url}")
        
        # Setup session untuk meniru browser
        session = requests.Session()
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'Accept-Language': 'id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7',
            'Accept-Encoding': 'gzip, deflate, br',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Sec-Fetch-User': '?1',
            'Cache-Control': 'max-age=0'
        }
        
        # Simulasikan referrer dari SPSE itu sendiri
        referrer = '/'.join(url.split('/')[:3]) + '/'
        headers['Referer'] = referrer
        
        # Tambahkan headers untuk melewati proteksi
        session.headers.update(headers)
        
        # Kirim request
        response = session.get(url, timeout=10)
        
        if response.status_code == 200:
            # Return HTML content
            return Response(
                response.content,
                mimetype='text/html',
                headers={
                    'Access-Control-Allow-Origin': '*',
                    'Cache-Control': 'no-cache'
                }
            )
        else:
            return jsonify({
                'status': 'error',
                'message': f'Proxy error: HTTP {response.status_code}'
            }), response.status_code
            
    except Exception as e:
        print(f"❌ [Proxy] Error: {str(e)}")
        return jsonify({
            'status': 'error',
            'message': f'Proxy error: {str(e)}'
        }), 500

@proxy_bp.route('/open', methods=['GET'])
def api_proxy_open():
    """Endpoint untuk membuka URL SPSE di tab baru (menggunakan redirect)"""
    try:
        url = request.args.get('url')
        
        if not url:
            return jsonify({'status': 'error', 'message': 'URL parameter required'}), 400
        
        # Validasi URL SPSE
        if not url.startswith('https://spse.inaproc.id/'):
            return jsonify({'status': 'error', 'message': 'Invalid SPSE URL'}), 400
        
        print(f"🔗 [Proxy Open] Redirect ke: {url}")
        
        # Redirect langsung ke URL SPSE
        safe_url_html = html.escape(url, quote=True)
        safe_url_js = json.dumps(url)
        return f'''
        <!DOCTYPE html>
        <html>
        <head>
            <meta http-equiv="refresh" content="0; url={safe_url_html}">
            <script>
                window.location.href = {safe_url_js};
            </script>
        </head>
        <body>
            <p>Redirecting to SPSE...</p>
            <a href="{safe_url_html}">Click here if not redirected</a>
        </body>
        </html>
        '''
        
    except Exception as e:
        print(f"❌ [Proxy Open] Error: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500

@proxy_bp.route('/lpjk', methods=['GET'])
def api_proxy_lpjk():
    """Proxy untuk LPJK (tapi karena Cloudflare, kita redirect saja)"""
    try:
        keyword = request.args.get('keyword', '')
        
        if not keyword:
            return jsonify({'status': 'error', 'message': 'Keyword parameter required'}), 400
        
        url = f'https://lpjk.pu.go.id/pencarian-bu-index?key={quote_plus(keyword)}'
        safe_url_html = html.escape(url, quote=True)
        safe_url_js = json.dumps(url)

        print(f"🔗 [Proxy LPJK] Redirect ke: {url}")

        return f'''
        <!DOCTYPE html>
        <html>
        <head>
            <meta http-equiv="refresh" content="0; url={safe_url_html}">
            <script>
                window.location.href = {safe_url_js};
            </script>
        </head>
        <body>
            <p>Redirecting to LPJK PU...</p>
            <a href="{safe_url_html}">Click here if not redirected</a>
            <p><small>Note: LPJK website menggunakan Cloudflare protection, data tidak bisa di-scrape langsung.</small></p>
        </body>
        </html>
        '''
        
    except Exception as e:
        print(f"❌ [Proxy LPJK] Error: {str(e)}")
        return jsonify({'status': 'error', 'message': str(e)}), 500