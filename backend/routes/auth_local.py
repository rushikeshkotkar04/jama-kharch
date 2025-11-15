# backend/routes/auth_local.py
from flask import Blueprint, request, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
from backend.services.file_service import FileService
from backend.config import LOCAL_TEMP_DIR
import os

auth_bp = Blueprint("auth_local", __name__)

USER_DIR = f"{LOCAL_TEMP_DIR}/jama-kharch"

def user_path(email):
    safe = email.replace("/", "_")
    return os.path.join(USER_DIR, f"{safe}.json")


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "email and password required"}), 400

    os.makedirs(USER_DIR, exist_ok=True)
    path = user_path(email)

    if os.path.exists(path):
        return jsonify({"error": "user exists"}), 400

    # create file with password hash + empty records
    pw_hash = generate_password_hash(password)
    FileService.write_json(path, {"password_hash": pw_hash, "records": []})
    return jsonify({"status": "registered"}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.json or {}
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "email and password required"}), 400

    path = user_path(email)
    if not os.path.exists(path):
        return jsonify({"error": "no such user"}), 404

    content = FileService.read_json(path)
    pw_hash = content.get("password_hash")
    if not pw_hash or not check_password_hash(pw_hash, password):
        return jsonify({"error": "invalid credentials"}), 401

    # return user info (we do not give password)
    return jsonify({"status": "ok", "email": email}), 200
