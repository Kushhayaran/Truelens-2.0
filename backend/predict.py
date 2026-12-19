import os
import sys
import random
import cv2
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torchvision import transforms, models
import matplotlib.pyplot as plt

MODEL_PATH = "best_truelens_model.pt"
IMG_SIZE = 224
IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

FACE_CASCADE = cv2.CascadeClassifier(
    cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
)
CLAHE = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8))

def build_model(name):
    if name == "ResNet18":
        model = models.resnet18(weights=None)
        model.fc = nn.Sequential(nn.Dropout(0.3), nn.Linear(model.fc.in_features, 1))
    elif name == "EfficientNet-B0":
        model = models.efficientnet_b0(weights=None)
        in_f = model.classifier[1].in_features
        model.classifier = nn.Sequential(nn.Dropout(0.3), nn.Linear(in_f, 1))
    elif name == "MobileNetV2":
        model = models.mobilenet_v2(weights=None)
        in_f = model.classifier[1].in_features
        model.classifier = nn.Sequential(nn.Dropout(0.3), nn.Linear(in_f, 1))
    else:
        raise ValueError(f"Unsupported architecture: {name}")
    return model

def preprocess_image(pil_img):
    rgb = np.array(pil_img.convert("RGB"))
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    h, w = bgr.shape[:2]
    if max(h, w) > 300:
        gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
        faces = FACE_CASCADE.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=5, minSize=(60, 60))
        if len(faces) > 0:
            x, y, fw, fh = max(faces, key=lambda f: f[2] * f[3])
            pad_x, pad_y = int(fw * 0.25), int(fh * 0.25)
            x1, y1 = max(0, x - pad_x), max(0, y - pad_y)
            x2, y2 = min(w, x + fw + pad_x), min(h, y + fh + pad_y)
            bgr = bgr[y1:y2, x1:x2]
    denoised = cv2.bilateralFilter(bgr, d=5, sigmaColor=25, sigmaSpace=25)
    lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    enhanced = cv2.cvtColor(cv2.merge((CLAHE.apply(l), a, b)), cv2.COLOR_LAB2BGR)
    resized = cv2.resize(enhanced, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_AREA)
    return Image.fromarray(cv2.cvtColor(resized, cv2.COLOR_BGR2RGB))

def load_detector(device):
    ckpt = torch.load(MODEL_PATH, map_location=device, weights_only=True)
    model = build_model(ckpt["model_name"])
    model.load_state_dict(ckpt["state_dict"])
    model.to(device)
    model.eval()
    print(f"Loaded winning model: {ckpt['model_name']}")
    return model

def predict_one(model, tf, image_path, device):
    raw_pil = Image.open(image_path).convert("RGB")
    clean_pil = preprocess_image(raw_pil)
    tensor = tf(clean_pil).unsqueeze(0).to(device)
    with torch.no_grad():
        prob_fake = torch.sigmoid(model(tensor)).item()
    if prob_fake >= 0.5:
        return clean_pil, "FAKE", prob_fake * 100.0
    return clean_pil, "REAL", (1.0 - prob_fake) * 100.0

def find_class_dirs(base_dir):
    if not os.path.exists(base_dir):
        raise FileNotFoundError(f"Folder not found: {base_dir}")
    for root, dirs, _ in os.walk(base_dir):
        lower_map = {d.lower(): d for d in dirs}
        if "real" in lower_map and "fake" in lower_map:
            return os.path.join(root, lower_map["real"]), os.path.join(root, lower_map["fake"])
    raise FileNotFoundError(f"Could not find 'real' and 'fake' folders inside {base_dir}")

def pick_random_file(folder):
    files = [os.path.join(folder, f) for f in os.listdir(folder) if os.path.splitext(f)[1].lower() in VALID_EXTS]
    if not files:
        raise FileNotFoundError(f"No images found inside {folder}")
    return random.choice(files)

def main():
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model = load_detector(device)
    tf = transforms.Compose([transforms.ToTensor(), transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD)])
    if len(sys.argv) > 1:
        img_path = sys.argv[1]
        _, label, conf = predict_one(model, tf, img_path, device)
        print(f"{os.path.basename(img_path)} -> Prediction: {label} | Confidence: {conf:.2f}%")
        return
    test_real_dir, test_fake_dir = find_class_dirs(os.path.join("processed_data", "test"))
    diff_real_dir, diff_fake_dir = find_class_dirs("diffusion_processed")
    samples = [
        ("Test Real", pick_random_file(test_real_dir)),
        ("GAN Fake", pick_random_file(test_fake_dir)),
        ("Diffusion Real", pick_random_file(diff_real_dir)),
        ("Diffusion Fake", pick_random_file(diff_fake_dir)),
    ]
    fig, axes = plt.subplots(1, 4, figsize=(13, 3.8))
    for ax, (tag, fpath) in zip(axes, samples):
        clean_pil, label, conf = predict_one(model, tf, fpath, device)
        print(f"{tag:<15} | {os.path.basename(fpath)} -> {label} ({conf:.2f}%)")
        ax.imshow(clean_pil)
        ax.set_title(f"{tag}\nPred: {label} ({conf:.1f}%)", fontsize=9.5, fontweight="bold", color="#DC2626" if label == "FAKE" else "#16A34A")
        ax.axis("off")
    plt.tight_layout()
    plt.savefig("verification_grid.png", dpi=200, bbox_inches="tight", facecolor="white")
    print("Saved -> verification_grid.png")
    plt.show()

if __name__ == "__main__":
    main()