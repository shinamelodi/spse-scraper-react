import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import app as app_module


class BackendAppTestCase(unittest.TestCase):
    def setUp(self):
        self.client = app_module.app.test_client()

    def test_public_endpoints(self):
        for endpoint in [
            '/',
            '/health',
            '/api/test',
            '/api/lpse/filters',
            '/api/lpse/years',
            '/api/analytics/stats',
            '/api/lpjk/sbu/search?keyword=wika',
            '/api/lpjk/sbu/detail/WIKA001',
        ]:
            resp = self.client.get(endpoint)
            self.assertEqual(resp.status_code, 200, f'{endpoint} failed: {resp.data}')

    def test_auth_and_checklist_flow(self):
        login_resp = self.client.post(
            '/api/auth/login',
            json={'email': 'ppk@demo.com', 'password': 'ppk123', 'role': 'ppk'},
        )
        self.assertEqual(login_resp.status_code, 200)
        token = login_resp.get_json()['token']
        headers = {'Authorization': f'Bearer {token}'}

        self.assertEqual(self.client.get('/api/auth/verify', headers=headers).status_code, 200)
        self.assertEqual(self.client.get('/api/auth/me', headers=headers).status_code, 200)

        save_resp = self.client.post(
            '/api/checklist/progress',
            headers=headers,
            json={
                'packageId': 'ci-pkg-1',
                'packageName': 'Paket CI Test',
                'role': 'ppk',
                'module': 'preparation',
                'items': {'item1': {'status': 'done'}},
            },
        )
        self.assertEqual(save_resp.status_code, 200)

        list_resp = self.client.get(
            '/api/checklist/packages?role=ppk&module=preparation',
            headers=headers,
        )
        self.assertEqual(list_resp.status_code, 200)
        packages = list_resp.get_json()['packages']
        self.assertTrue(any(p['id'] == 'ci-pkg-1' for p in packages))

        del_resp = self.client.delete(
            '/api/checklist/packages/ci-pkg-1?role=ppk&module=preparation',
            headers=headers,
        )
        self.assertEqual(del_resp.status_code, 200)

    def test_proxy_escapes_script_injection(self):
        resp = self.client.get('/api/proxy/lpjk?keyword="<script>alert(1)</script>')
        self.assertEqual(resp.status_code, 200)
        self.assertNotIn(b'<script>alert(1)</script>', resp.data)


if __name__ == '__main__':
    unittest.main()
