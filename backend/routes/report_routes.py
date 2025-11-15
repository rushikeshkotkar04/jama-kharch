from flask import Blueprint, request, jsonify
from backend.services.file_service import FileService
from backend.config import SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_SENDER
import os, smtplib
from email.message import EmailMessage

report_bp = Blueprint("report", __name__)

@report_bp.route("/report", methods=["POST"])
def send_report():
    data = request.json or {}
    user_email = data.get("email")
    to_email = data.get("toEmail")
    records = data.get("records")

    if not user_email or not to_email:
        return jsonify({"error":"email and toEmail required"}), 400

    if not records:
        path = FileService.user_path(user_email)
        if os.path.exists(path):
            content = FileService.read_json(path)
            records = content.get("records", [])
        else:
            records = []

    keys = ['date','type','method','amount','description','personName','bankName','bankNumber','ifsc','upiId']
    csv_lines = [",".join(keys)]
    for r in records:
        row = [str(r.get(k,"")).replace("\n"," ") for k in keys]
        csv_lines.append(",".join(['"{}"'.format(v.replace('"','""')) if ',' in v else v for v in row]))

    csv_data = "\n".join(csv_lines).encode("utf-8")

    try:
        if not SMTP_USER or not SMTP_PASS:
            return jsonify({"status":"no-smtp", "note":"SMTP not configured on server"}), 200

        msg = EmailMessage()
        msg['Subject'] = f'Jama-Kharch report for {user_email}'
        msg['From'] = EMAIL_SENDER
        msg['To'] = to_email
        msg.set_content(f'Attached report for {user_email}')
        msg.add_attachment(csv_data, maintype='text', subtype='csv', filename=f'report-{user_email}.csv')

        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as s:
            s.starttls()
            s.login(SMTP_USER, SMTP_PASS)
            s.send_message(msg)

        return jsonify({"status":"sent"})
    except Exception as e:
        return jsonify({"error":"send failed", "details": str(e)}), 500
