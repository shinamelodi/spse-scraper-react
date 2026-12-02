# test_api.py
import requests

BASE_URL = "http://127.0.0.1:5000"

def test_endpoints():
    endpoints = [
        "/",
        "/health",
        "/api/test",
        "/api/lpse/list",
        "/api/search/packages?keyword=jalan&year=2024",
        "/api/search/vendors?keyword=wika",
        "/api/sbu/search?keyword=wika"
    ]
    
    for endpoint in endpoints:
        print(f"\n🔍 Testing: {endpoint}")
        try:
            response = requests.get(f"{BASE_URL}{endpoint}", timeout=5)
            print(f"   Status: {response.status_code}")
            if response.status_code == 200:
                print(f"   ✅ Success")
                if endpoint != "/":
                    data = response.json()
                    print(f"   Data keys: {list(data.keys())}")
            else:
                print(f"   ❌ Failed")
        except Exception as e:
            print(f"   ❌ Error: {e}")

if __name__ == "__main__":
    print("🧪 API Testing")
    test_endpoints()