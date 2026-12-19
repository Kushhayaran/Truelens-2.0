import os
import random
import cv2
import matplotlib.pyplot as plt

DATA_DIR = "processed_data/train"
CLASSES = ["real", "fake"]
SAMPLES_PER_CLASS = 3

fig, axes = plt.subplots(len(CLASSES), SAMPLES_PER_CLASS, figsize=(13, 6.5))

for row, label in enumerate(CLASSES):
    folder = os.path.join(DATA_DIR, label)
    files = [f for f in os.listdir(folder) if f.lower().endswith((".jpg", ".jpeg", ".png"))]
    chosen = random.sample(files, min(SAMPLES_PER_CLASS, len(files)))

    for col, fname in enumerate(chosen):
        img_bgr = cv2.imread(os.path.join(folder, fname))
        img_rgb = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2RGB)
        h, w = img_rgb.shape[:2]
        avg_brightness = img_rgb.mean()

        ax = axes[row, col]
        ax.imshow(img_rgb)
        ax.set_title(f"{label} | {w}x{h} | Avg brightness: {avg_brightness:.1f}", fontsize=10, pad=8)
        ax.axis("off")

plt.subplots_adjust(wspace=0.35, hspace=0.25, left=0.04, right=0.96, top=0.92, bottom=0.04)
plt.savefig("sample_images_grid.png", dpi=200, bbox_inches="tight", pad_inches=0.25, facecolor="white")
plt.show()
print("Saved -> sample_images_grid.png")