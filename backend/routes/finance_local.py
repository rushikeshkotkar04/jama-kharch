# backend/routes/finance_local.py
from flask import Blueprint, request, jsonify
from backend.services.file_service import FileService
from backend.config import LOCAL_TEMP_DIR
import os
from collections import defaultdict

finance_local = Blueprint("finance_local", __name__)

USER_DIR = f"{LOCAL_TEMP_DIR}/jama-kharch"

def user_path(email):
    safe = email.replace("/", "_")
    return os.path.join(USER_DIR, f"{safe}.json")

def auth_check(email, password):
    path = user_path(email)
    if not os.path.exists(path):
        return False
    data = FileService.read_json(path)
    # We store password hash in file and check elsewhere — for simplicity, the client has already logged in.
    # Here we perform a simple presence check; for more security, send password and verify (optional).
    return True

@finance_local.route("/sync", methods=["POST"])
def sync():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")  # optional - not strictly required if user is already logged in locally

    if not email:
        return jsonify({"error": "email required"}), 400

    os.makedirs(USER_DIR, exist_ok=True)
    path = user_path(email)
    if not os.path.exists(path):
        # user file missing => return empty structure (frontend can register)
        FileService.write_json(path, {"password_hash": None, "records": []})

    content = FileService.read_json(path)
    records = content.get("records", [])
    return jsonify({"records": records})


@finance_local.route("/save", methods=["POST"])
def save():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")  # optional

    records = data.get("records")
    if not email or records is None:
        return jsonify({"error": "email and records required"}), 400

    os.makedirs(USER_DIR, exist_ok=True)
    path = user_path(email)

    content = FileService.read_json(path)
    pw_hash = content.get("password_hash")
    # If pw_hash exists, optionally verify password if provided. We'll skip strict check to keep flow smooth.
    # Save new records
    FileService.write_json(path, {"password_hash": pw_hash, "records": records})
    return jsonify({"status": "success"})
