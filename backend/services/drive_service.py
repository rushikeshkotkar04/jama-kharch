# backend/services/drive_service.py
import requests
import os

GOOGLE_DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files"
GOOGLE_DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files"

class DriveService:
    def __init__(self, access_token):
        self.access_token = access_token
        self.headers = {
            "Authorization": f"Bearer {self.access_token}"
        }

    def get_or_create_user_folder(self, folder_name):
        url = GOOGLE_DRIVE_FILES_URL
        params = {
            "q": f"name='{folder_name}' and mimeType='application/vnd.google-apps.folder' and trashed=false",
            "fields": "files(id, name)"
        }
        resp = requests.get(url, headers=self.headers, params=params).json()
        if resp.get("files"):
            return resp["files"][0]["id"]

        metadata = {"name": folder_name, "mimeType": "application/vnd.google-apps.folder"}
        create_resp = requests.post(GOOGLE_DRIVE_FILES_URL, headers={**self.headers, "Content-Type":"application/json"}, json=metadata).json()
        return create_resp["id"]

    def get_or_create_user_file(self, email):
        folder_id = self.get_or_create_user_folder("jama-kharch")
        url = GOOGLE_DRIVE_FILES_URL
        params = {
            "q": f"name='{email}.json' and '{folder_id}' in parents and trashed=false",
            "fields": "files(id, name)"
        }
        resp = requests.get(url, headers=self.headers, params=params).json()
        if resp.get("files"):
            return resp["files"][0]["id"]

        # create empty file using multipart/related simplest way (media upload)
        metadata = {"name": f"{email}.json", "parents": [folder_id], "mimeType": "application/json"}
        # create an empty file first
        create_resp = requests.post(GOOGLE_DRIVE_FILES_URL, headers={**self.headers, "Content-Type":"application/json"}, json=metadata).json()
        return create_resp["id"]

    def download_user_file(self, file_id, local_path):
        url = GOOGLE_DRIVE_FILES_URL + f"/{file_id}?alt=media"
        resp = requests.get(url, headers=self.headers)
        resp.raise_for_status()
        os.makedirs(os.path.dirname(local_path), exist_ok=True)
        with open(local_path, "wb") as f:
            f.write(resp.content)

    def upload_user_file(self, file_id, local_path):
        url = GOOGLE_DRIVE_UPLOAD_URL + f"/{file_id}?uploadType=media"
        with open(local_path, "rb") as f:
            data = f.read()
        # use PATCH to update existing file
        resp = requests.patch(url, headers=self.headers, data=data)
        resp.raise_for_status()
