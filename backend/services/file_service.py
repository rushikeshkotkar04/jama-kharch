import json, os
from backend.config import LOCAL_TEMP_DIR

os.makedirs(LOCAL_TEMP_DIR, exist_ok=True)

class FileService:
    @staticmethod
    def user_path(email):
        safe = email.replace("@", "_at_").replace(".", "_")
        return os.path.join(LOCAL_TEMP_DIR, f"{safe}.json")

    @staticmethod
    def read_json(path):
        try:
            with open(path, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            return {"records": []}

    @staticmethod
    def write_json(path, data):
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)
