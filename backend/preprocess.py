import os
import cv2
import zipfile
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from tqdm import tqdm

ZIP_PATH = r"C:\Users\KUSH\Downloads\archive (1).zip"
OUT_DIR = "processed_data"
IMG_SIZE = 224
BLUR_THRESHOLD = 35.0
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}

IMAGENET_MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
IMAGENET_STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)

zf_worker = None
clahe_worker = None

def init_worker():
    global zf_worker, clahe_worker
    zf_worker = zipfile.ZipFile(ZIP_PATH, "r")
    clahe_worker = cv2.createCLAHE(clipLimit=1.5, tileGridSize=(8, 8))

def get_split_and_label(member_path):
    parts = [p.lower() for p in member_path.replace("\\", "/").split("/")[:-1]]

    split = None
    for p in parts:
        if p == "train":
            split = "train"
            break
        if p == "test":
            split = "test"
            break
        if p in ("val", "valid", "validation"):
            split = "val"
            break

    label = None
    for p in reversed(parts):
        if p == "fake":
            label = "fake"
            break
        if p == "real":
            label = "real"
            break

    if label is None:
        for p in reversed(parts):
            if "fake" in p and "real" not in p:
                label = "fake"
                break
            if "real" in p and "fake" not in p:
                label = "real"
                break

    return split, label

def read_image_from_zip(member_path):
    data = zf_worker.read(member_path)
    arr = np.frombuffer(data, np.uint8)
    return cv2.imdecode(arr, cv2.IMREAD_COLOR)

def is_blurry(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return cv2.Laplacian(gray, cv2.CV_64F).var() < BLUR_THRESHOLD

def remove_noise(img):
    return cv2.bilateralFilter(img, d=5, sigmaColor=25, sigmaSpace=25)

def enhance_image(img):
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    l_enhanced = clahe_worker.apply(l)
    merged = cv2.merge((l_enhanced, a, b))
    return cv2.cvtColor(merged, cv2.COLOR_LAB2BGR)

def convert_and_normalize(img_bgr):
    img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
    img_float = img_rgb.astype(np.float32) / 255.0
    img_norm = (img_float - IMAGENET_MEAN) / IMAGENET_STD
    return img_norm

def process_one(task):
    member_path, dst_path = task
    try:
        img = read_image_from_zip(member_path)
        if img is None:
            return "corrupt"

        if is_blurry(img):
            return "blurry"

        denoised = remove_noise(img)
        enhanced = enhance_image(denoised)
        resized = cv2.resize(enhanced, (IMG_SIZE, IMG_SIZE), interpolation=cv2.INTER_AREA)

        cv2.imwrite(dst_path, resized, [cv2.IMWRITE_JPEG_QUALITY, 95])
        return "saved"
    except Exception:
        return "corrupt"

def verify_normalization(sample_path):
    sample = cv2.imread(sample_path)
    if sample is None:
        return
    norm_tensor = convert_and_normalize(sample)
    print("\n--- Conversion & Normalization Check (Sample Image) ---")
    print(f"File: {sample_path}")
    print(f"Raw BGR -> Converted RGB Shape: {norm_tensor.shape} | Dtype: {norm_tensor.dtype}")
    print(f"Normalized Pixel Range: min={norm_tensor.min():.3f}, max={norm_tensor.max():.3f}")

def main():
    buckets = {}

    with zipfile.ZipFile(ZIP_PATH, "r") as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            if os.path.splitext(info.filename)[1].lower() not in VALID_EXTS:
                continue
            split, label = get_split_and_label(info.filename)
            if split and label:
                buckets.setdefault((split, label), []).append(info.filename)

    if not buckets:
        print("No matching train/val/test + real/fake images found inside zip.")
        return

    sample_saved_path = None

    for (split, label), members in sorted(buckets.items()):
        out_folder = os.path.join(OUT_DIR, split, label)
        os.makedirs(out_folder, exist_ok=True)

        tasks = [
            (member, os.path.join(out_folder, f"{label}_{idx:06d}.jpg"))
            for idx, member in enumerate(members)
        ]

        stats = {"saved": 0, "blurry": 0, "corrupt": 0}
        with ProcessPoolExecutor(initializer=init_worker) as executor:
            for status in tqdm(
                executor.map(process_one, tasks, chunksize=64),
                total=len(tasks),
                desc=f"{split.upper()}/{label.upper()}"
            ):
                stats[status] += 1

        if sample_saved_path is None and stats["saved"] > 0:
            for f in os.listdir(out_folder):
                sample_saved_path = os.path.join(out_folder, f)
                break

        print(
            f"{split.upper()}/{label.upper()} -> Saved: {stats['saved']} | "
            f"Blurry dropped: {stats['blurry']} | Corrupt dropped: {stats['corrupt']}"
        )

    if sample_saved_path:
        verify_normalization(sample_saved_path)

if __name__ == "__main__":
    main()