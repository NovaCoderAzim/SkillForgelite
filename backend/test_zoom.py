import requests, base64, os
from dotenv import load_dotenv
load_dotenv(override=True)

aid = os.getenv("ZOOM_ACCOUNT_ID")
cid = os.getenv("ZOOM_CLIENT_ID")
cs = os.getenv("ZOOM_CLIENT_SECRET")

# Step 1: Get token
auth = base64.b64encode(f"{cid}:{cs}".encode()).decode()
r = requests.post(
    f"https://zoom.us/oauth/token?grant_type=account_credentials&account_id={aid}",
    headers={"Authorization": f"Basic {auth}", "Content-Type": "application/x-www-form-urlencoded"}
)
print(f"Token Status: {r.status_code}")
token = r.json().get("access_token")

# Step 2: Get current user email first
user_r = requests.get(
    "https://api.zoom.us/v2/users/me",
    headers={"Authorization": f"Bearer {token}"}
)
print(f"User Status: {user_r.status_code}")
print(f"User Response: {user_r.text[:300]}")
