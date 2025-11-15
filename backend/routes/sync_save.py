from flask import Blueprint, request, jsonify
from backend.services.file_service import FileService

sync_bp = Blueprint("sync", __name__)

@sync_bp.route("/sync", methods=["POST"])
def sync():
    data = request.json or {}
    email = data.get("email")
    if not email:
        return jsonify({"error":"email required"}), 400
    path = FileService.user_path(email)
    d = FileService.read_json(path)
    return jsonify(d)

@sync_bp.route("/save", methods=["POST"])
def save():
    data = request.json or {}
    email = data.get("email")
    records = data.get("records", [])
    if not email:
        return jsonify({"error":"email required"}), 400
    path = FileService.user_path(email)
    FileService.write_json(path, {"records": records})
    return jsonify({"status":"ok"})
