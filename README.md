# TrueLens 2.0 - Deepfake Facial Image Detector

Local deep learning pipeline for binary deepfake detection (Real vs. Fake facial images), pairing forensic-safe OpenCV preprocessing with PyTorch transfer learning and a FastAPI + Next.js web interface.

## Highlights
- **Preprocessing (`backend/preprocess.py`):** In-memory `.zip` streaming, Laplacian variance blur filtering (`< 35.0` discarded), Bilateral denoising (`d=5, sigma=25`), LAB-CLAHE (`clipLimit=1.5` on L-channel), and `224x224` `INTER_AREA` resizing.
- **Model Benchmark (`backend/results_table2.csv`):** Trained locally on an RTX 3050 (4 GB VRAM) using FP16 AMP on the *Deepfake and Real Images* dataset (190,335 images).
  - **ResNet18 (Selected):** `92.63%` Test Acc | `0.8938` Precision | `0.9677` Recall | `0.9293` F1 | `0.9745` ROC-AUC *(6,000-image balanced test subset)*
  - **MobileNetV2:** `90.75%` Test Acc | `0.9124` F1
  - **EfficientNet-B0:** `90.68%` Test Acc | `0.9129` F1 *(highest Recall: `0.9763`)*
- **Current Scope:** Still facial images only (`JPG`, `PNG`, `WebP`). Cross-dataset evaluation on StyleGAN-StyleGAN2 and real Grad-CAM heatmaps are planned future work.

## Run Locally

### 1. Backend (Port 8000)

    cd backend
    pip install -r requirements.txt
    python server.py

### 2. Frontend (Port 3000)

    cd frontend
    npm install
    npx next dev --webpack

Open `http://localhost:3000` in your browser.
