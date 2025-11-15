# backend/routes/auth_routes.py
from flask import Blueprint, redirect, request
import requests
import urllib.parse
import json
from backend.config import CLIENT_ID, CLIENT_SECRET, REDIRECT_URI

auth_routes = Blueprint("auth_routes", __name__)

SCOPE = "https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email"

@auth_routes.route("/oauth/start")
def oauth_start():
    params = {
        "client_id": CLIENT_ID,
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "access_type": "offline",
        "prompt": "consent",
        "scope": SCOPE
    }
    url = "https://accounts.google.com/o/oauth2/v2/auth?" + urllib.parse.urlencode(params)
    return redirect(url)


@auth_routes.route("/oauth/callback")
def oauth_callback():
    code = request.args.get("code")
    if not code:
        return "Missing code", 400

    token_url = "https://oauth2.googleapis.com/token"
    data = {
        "code": code,
        "client_id": CLIENT_ID,
        "client_secret": CLIENT_SECRET,
        "redirect_uri": REDIRECT_URI,
        "grant_type": "authorization_code",
    }

    response = requests.post(token_url, data=data)
    tokens = response.json()

    # Return tokens to the popup's opener (frontend receives via message event)
    # tokens is a JSON object with access_token, refresh_token (maybe), expires_in, scope, token_type
    escaped = json.dumps(tokens)
    html = f"""
    <html><body>
    <script>
      try {{
        window.opener.postMessage({escaped}, "*");
      }} catch (e) {{
        console.error(e);
      }}
      window.close();
    </script>
    <p>Authentication complete. You can close this window.</p>
    </body></html>
    """
    return html
