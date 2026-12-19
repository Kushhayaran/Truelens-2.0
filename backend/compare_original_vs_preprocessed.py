import os
import random
import zipfile
import cv2
import numpy as np
import matplotlib.pyplot as plt

ZIP_PATH = r"C:\Users\KUSH\Downloads\archive (1).zip"
IMG_SIZE = 224
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

clahe = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8))

def preprocess_img(img_bgr):
    denoised = cv2.bilateralFilter(img_bgr, d=5, sigmaColor=25, sigmaSpace=25)
    lab = cv2.cvtColor(denoised, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    enhanced = cv2.cvtColor(cv2.merge((clahe.apply(l), a, b)), cv2.COLOR_LAB2BGR)
    resized = cv2.resize(enhanced, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_AREA)
    return resized

def main():
    real_files, fake_files = [], []

    with zipfile.ZipFile(ZIP_PATH, "r") as zf:
        for info in zf.infolist():
            if info.is_dir() or os.path.splitext(info.filename)[1].lower() not in VALID_EXTS:
                continue
            parts = [p.lower() for p in info.filename.replace("\\", "/").split("/")[:-1]]
            if "real" in parts:
                real_files.append(info.filename)
            elif "fake" in parts:
                fake_files.append(info.filename)

        chosen = [
            ("Real", random.choice(real_files)),
            ("Fake", random.choice(fake_files)),
            ("Real", random.choice(real_files)),
        ]

        fig, axes = plt.subplots(3, 2, figsize=(8, 10.5))

        for row, (label, member_path) in enumerate(chosen):
            data = zf.read(member_path)
            orig_bgr = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
            proc_bgr = preprocess_img(orig_bgr)

            orig_rgb = cv2.cvtColor(orig_bgr, cv2.COLOR_BGR2RGB)
            proc_rgb = cv2.cvtColor(proc_bgr, cv2.COLOR_BGR2RGB)

            oh, ow = orig_rgb.shape[:2]
            ph, pw = proc_rgb.shape[:2]

            axes[row, 0].imshow(orig_rgb)
            axes[row, 0].set_title(f"{label} | Original {ow}x{oh}", fontsize=10, pad=6)
            axes[row, 0].axis("off")

            axes[row, 1].imshow(proc_rgb)
            axes[row, 1].set_title(f"{label} | Preprocessed {pw}x{ph}", fontsize=10, pad=6)
            axes[row, 1].axis("off")

    plt.subplots_adjust(wspace=0.2, hspace=0.28, left=0.05, right=0.95, top=0.95, bottom=0.03)
    plt.savefig("original_vs_preprocessed.png", dpi=200, bbox_inches="tight", pad_inches=0.2, facecolor="white")
    plt.show()
    print("Saved -> original_vs_preprocessed.png")

if __name__ == "__main__":
    main()