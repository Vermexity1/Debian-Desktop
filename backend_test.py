import requests
import sys
from datetime import datetime
import json

class DebianDesktopAPITester:
    def __init__(self, base_url="https://debian-desktop-1.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api{endpoint}"
        
        test_headers = {'Content-Type': 'application/json'}
        if headers:
            test_headers.update(headers)
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"  URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)

            print(f"  Response Status: {response.status_code}")
            
            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, response.text
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"  Response: {response.text}")

            return success, {}

        except requests.exceptions.RequestException as e:
            print(f"❌ Failed - Network Error: {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test(
            "Root API Endpoint",
            "GET",
            "/",
            200
        )
        return success

    def test_register_user(self, username, password):
        """Test user registration"""
        success, response = self.run_test(
            f"User Registration ({username})",
            "POST",
            "/auth/register",
            200,
            data={"username": username, "password": password}
        )
        if success and isinstance(response, dict) and 'token' in response:
            self.token = response['token']
            print(f"  ✓ Token received: {self.token[:20]}...")
            return True, response
        return False, response

    def test_login_user(self, username, password):
        """Test user login"""
        success, response = self.run_test(
            f"User Login ({username})",
            "POST", 
            "/auth/login",
            200,
            data={"username": username, "password": password}
        )
        if success and isinstance(response, dict) and 'token' in response:
            self.token = response['token']
            print(f"  ✓ Token received: {self.token[:20]}...")
            return True, response
        return False, response

    def test_login_invalid_credentials(self, username, password):
        """Test login with invalid credentials"""
        success, response = self.run_test(
            f"Invalid Login Test ({username})",
            "POST",
            "/auth/login", 
            401,
            data={"username": username, "password": password}
        )
        return success

    def test_get_me(self):
        """Test authenticated user info endpoint"""
        success, response = self.run_test(
            "Get User Info (/auth/me)",
            "GET",
            "/auth/me",
            200
        )
        if success and isinstance(response, dict):
            print(f"  ✓ User info: {response}")
        return success

    def test_get_me_without_token(self):
        """Test /auth/me without authorization"""
        old_token = self.token
        self.token = None
        success, response = self.run_test(
            "Get User Info (No Auth)",
            "GET", 
            "/auth/me",
            403  # Should be forbidden without auth
        )
        self.token = old_token
        return success

def main():
    print("🧪 Starting Debian Desktop API Tests")
    print("="*50)
    
    # Setup
    tester = DebianDesktopAPITester("https://debian-desktop-1.preview.emergentagent.com")
    test_timestamp = datetime.now().strftime('%H%M%S')
    test_username = f"testuser{test_timestamp}"
    test_password = "testpass123"
    
    # Test sequence
    print("\n📋 Test Plan:")
    print("1. Test root API endpoint")
    print("2. Register new test user")
    print("3. Test login with registered user") 
    print("4. Test authenticated endpoints")
    print("5. Test error cases")
    print("6. Test with specific testuser2/testpass")
    
    # 1. Test root endpoint
    if not tester.test_root_endpoint():
        print("\n❌ Root endpoint failed - API may be down")
        return 1

    # 2. Test registration
    reg_success, reg_response = tester.test_register_user(test_username, test_password)
    if not reg_success:
        print(f"\n❌ Registration failed for {test_username}")
        return 1

    # 3. Test authentication endpoints
    if not tester.test_get_me():
        print("\n❌ Get user info failed with valid token")
        return 1

    if not tester.test_get_me_without_token():
        print("\n❌ Should have failed without token, but didn't")

    # 4. Test login with registered user
    if not tester.test_login_user(test_username, test_password):
        print(f"\n❌ Login failed for registered user {test_username}")
        return 1

    # 5. Test invalid credentials
    if not tester.test_login_invalid_credentials("nonexistent", "wrongpass"):
        print("\n❌ Should have failed with invalid credentials")

    # 6. Test specific testuser2/testpass combo
    print("\n🎯 Testing specific credentials: testuser2/testpass")
    
    # First try to register testuser2 (may fail if already exists)
    tester.test_register_user("testuser2", "testpass")
    
    # Then try to login 
    login_success, login_response = tester.test_login_user("testuser2", "testpass")
    if login_success:
        print("✅ testuser2/testpass login successful")
        if not tester.test_get_me():
            print("❌ Failed to get user info for testuser2")
    else:
        print("❌ testuser2/testpass login failed")

    # Print results
    print(f"\n📊 Final Results")
    print("="*50)
    print(f"Tests passed: {tester.tests_passed}/{tester.tests_run}")
    
    if tester.tests_passed >= tester.tests_run * 0.8:
        print("✅ Backend API tests mostly successful")
        return 0
    else:
        print("❌ Too many backend API tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())