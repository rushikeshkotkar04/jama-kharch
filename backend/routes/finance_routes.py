# backend/routes/finance_routes.py
from flask import Blueprint, request, jsonify
from backend.services.drive_service import DriveService
from backend.services.file_service import FileService
from backend.config import LOCAL_TEMP_DIR
import requests
import os

finance_bp = Blueprint("finance", __name__)

def get_user_email(access_token):
    r = requests.get(
        "https://www.googleapis.com/oauth2/v3/userinfo",
        headers={"Authorization": f"Bearer {access_token}"}
    )
    data = r.json()
    return data.get("email")

@finance_bp.route("/sync", methods=["POST"])
def sync():
    data = request.json or {}
    access_token = data.get("access_token")
    if not access_token:
        return jsonify({"error": "access_token missing"}), 400

    email = get_user_email(access_token)
    if not email:
        return jsonify({"error": "Invalid Google token"}), 401

    drive = DriveService(access_token)
    file_id = drive.get_or_create_user_file(email)

    local_dir = LOCAL_TEMP_DIR
    os.makedirs(local_dir, exist_ok=True)
    local_path = f"{local_dir}/{email}.json"

    try:
        drive.download_user_file(file_id, local_path)
    except Exception:
        # if download fails, ensure file exists locally
        FileService.write_json(local_path, {"records": []})

    local_data = FileService.read_json(local_path)
    return jsonify(local_data)


@finance_bp.route("/save", methods=["POST"])
def save():
    data = request.json or {}
    access_token = data.get("access_token")
    records = data.get("records")
    if not access_token or records is None:
        return jsonify({"error": "access_token or records missing"}), 400

    email = get_user_email(access_token)
    if not email:
        return jsonify({"error": "Invalid Google token"}), 401

    drive = DriveService(access_token)
    file_id = drive.get_or_create_user_file(email)

    local_dir = LOCAL_TEMP_DIR
    os.makedirs(local_dir, exist_ok=True)
    local_path = f"{local_dir}/{email}.json"

    FileService.write_json(local_path, {"records": records})
    drive.upload_user_file(file_id, local_path)

    return jsonify({"status": "success"})
