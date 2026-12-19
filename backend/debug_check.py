import cv2
import numpy as np
import torch
from PIL import Image
from torchvision import transforms
from predict import load_detector, preprocess_image, IMAGENET_MEAN, IMAGENET_STD

IMG_PATH = r"C:\Users\KUSH\Downloads\WhatsApp Image 2026-12-17 at 15.31.13.jpeg"

device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = load_detector(device)

raw = Image.open(IMG_PATH).convert("RGB")
clean = preprocess_image(raw)
clean.save("debug_crop.png")

gray = cv2.cvtColor(np.array(clean), cv2.COLOR_RGB2GRAY)
sharpness = cv2.Laplacian(gray, cv2.CV_64F).var()

tf = transforms.Compose([
    transforms.ToTensor(),
    transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
])
with torch.no_grad():
    prob_fake = torch.sigmoid(model(tf(clean).unsqueeze(0).to(device))).item()

print(f"prob_fake: {prob_fake:.4f} | Sharpness (Laplacian var): {sharpness:.1f}")