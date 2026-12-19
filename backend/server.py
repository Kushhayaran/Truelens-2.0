import io
import os
import sys
import tempfile
import cv2
import numpy as np
from PIL import Image
import torch
from torchvision import transforms
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from predict import (
    build_model,
    preprocess_image,
    IMG_SIZE,
    IMAGENET_MEAN,
    IMAGENET_STD,
    FACE_CASCADE,
    CLAHE,
)

MODEL_PATH = os.path.join(BASE_DIR, "best_truelens_model.pt")
MAX_VIDEO_FRAMES = 40
VIDEO_EXTS = {".mp4", ".mov", ".avi", ".mkv", ".webm"}
TRANSFORM = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
])


def load_detector():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    ckpt = torch.load(MODEL_PATH, map_location=device, weights_only=True)
    model = build_model(ckpt["model_name"])
    model.load_state_dict(ckpt["state_dict"])
    model.to(device)
    model.eval()
    return model, device, ckpt["model_name"]


def predict_pil(clean_pil):
    tensor = TRANSFORM(clean_pil).unsqueeze(0).to(DEVICE)
    with torch.no_grad():
        return float(torch.sigmoid(MODEL(tensor)).item())


def score_image_bytes(data):
    pil_img = Image.open(io.BytesIO(data)).convert("RGB")
    if pil_img.size == (IMG_SIZE, IMG_SIZE):
        clean_pil = pil_img
    else:
        clean_pil = preprocess_image(pil_img)
    return predict_pil(clean_pil)


def preprocess_video_frame(frame_bgr):
    h, w = frame_bgr.shape[:2]
    gray = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2GRAY)
    faces = FACE_CASCADE.detectMultiScale(
        gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60)
    )
    if len(faces) == 0:
        return None
    x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
    pad_x, pad_y = int(fw * 0.25), int(fh * 0.25)
    x1, y1 = max(0, x - pad_x), max(0, y - pad_y)
    x2, y2 = min(w, x + fw + pad_x), min(h, y + fh + pad_y)
    face = frame_bgr[y1:y2, x1:x2]
    denoised = cv2.bilateralFilter(face, d=5, sigmaColor=25, sigmaSpace=25)
    lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    enhanced = cv2.cvtColor(cv2.merge((CLAHE.apply(l), a, b)), cv2.COLOR_LAB2BGR)
    resized = cv2.resize(enhanced, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_AREA)
    return Image.fromarray(cv2.cvtColor(resized, cv2.COLOR_BGR2RGB))


def score_video_bytes(data, suffix):
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(data)
            tmp_path = tmp.name

        cap = cv2.VideoCapture(tmp_path)
        fps = cap.get(cv2.CAP_PROP_FPS)
        if not fps or fps <= 0:
            fps = 30.0
        step = max(1, int(round(fps)))

        frame_idx = 0
        probs = []
        while cap.isOpened() and len(probs) < MAX_VIDEO_FRAMES:
            ret, frame = cap.read()
            if not ret:
                break
            if frame_idx % step == 0:
                clean_pil = preprocess_video_frame(frame)
                if clean_pil is not None:
                    probs.append(predict_pil(clean_pil))
            frame_idx += 1
        cap.release()
    finally:
        if tmp_path and os.path.exists(tmp_path):
            os.remove(tmp_path)

    if not probs:
        raise HTTPException(status_code=400, detail="No face detected in the uploaded video.")
    return float(np.mean(probs))


MODEL, DEVICE, MODEL_NAME = load_detector()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health():
    return {"status": "ok", "model": MODEL_NAME}


@app.post("/verify")
async def verify_media(file: UploadFile = File(...)):
    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    content_type = (file.content_type or "").lower()
    ext = os.path.splitext(file.filename or "")[1].lower()

    if content_type.startswith("video/") or ext in VIDEO_EXTS:
        prob_fake = score_video_bytes(data, ext or ".mp4")
    else:
        try:
            prob_fake = score_image_bytes(data)
        except Exception:
            raise HTTPException(status_code=400, detail="Could not read uploaded image.")

    is_fake = bool(prob_fake >= 0.5)
    confidence = prob_fake * 100.0 if is_fake else (1.0 - prob_fake) * 100.0

    return {
        "status": "success",
        "is_fake": is_fake,
        "confidence": round(confidence, 2),
    }


if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)