# test_api.py
import requests

BASE_URL = "http://127.0.0.1:5000"


def test_endpoints():
    endpoints = [
        "/",
        "/health",
        "/api/test",
        "/api/lpse/filters",
        "/api/lpse/years",
        "/api/analytics/stats",
        "/api/search/paket?keyword=jalan&tahun=2025&limit=2",
        "/api/search/vendor?vendor=WIJAYA%20KARYA&tahun=2025&mode=pu",
        "/api/lpjk/sbu/search?keyword=wika",
    ]

    for endpoint in endpoints:
        print(f"\n🔍 Testing: {endpoint}")
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=30)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                print("   ✅ Success")
                if endpoint != "/":
                    data = response.json()
                    print(f"   Data keys: {list(data.keys())}")
            else:
                print(f"   ❌ Failed: {response.text[:200]}")
        except Exception as e:
            print(f"   ❌ Error: {e}")


if __name__ == "__main__":
    print("🧪 API Testing")
    test_endpoints()
