from flask import Flask
from flask_cors import CORS

from backend.routes.auth_local import auth_bp
from backend.routes.finance_local import finance_local
from backend.routes.report_routes import report_bp   # if you added report

app = Flask(__name__)
CORS(app)

app.register_blueprint(auth_bp, url_prefix="/api")
app.register_blueprint(finance_local, url_prefix="/api")
app.register_blueprint(report_bp, url_prefix="/api")   # optional

if __name__ == "__main__":
    app.run(debug=True, port=5000)
