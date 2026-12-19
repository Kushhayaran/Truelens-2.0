import os
import io
import csv
import random
import numpy as np
from PIL import Image
import torch
import torch.nn as nn
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms, models
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    roc_curve,
    auc,
)
import matplotlib.pyplot as plt
from tqdm import tqdm

PRIMARY_DIR = "processed_data"
DIFFUSION_DIR = "diffusion_processed"
IMG_SIZE = 224
BATCH_SIZE = 32
EPOCHS = 6
LR = 1e-4
MAX_PRIMARY_TRAIN_PER_CLASS = 12000
MAX_PRIMARY_EVAL_PER_CLASS = 2500
SEED = 42

IMAGENET_MEAN = [0.485, 0.456, 0.406]
IMAGENET_STD = [0.229, 0.224, 0.225]
VALID_EXTS = {".jpg", ".jpeg", ".png", ".webp"}


def set_seed(seed):
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def find_class_root(base_dir):
    for root, dirs, _ in os.walk(base_dir):
        lower_dirs = {d.lower() for d in dirs}
        if "real" in lower_dirs and "fake" in lower_dirs:
            return root
    raise FileNotFoundError(f"Could not find 'real' and 'fake' folders inside {base_dir}")


def list_images(folder):
    return [
        os.path.join(folder, f)
        for f in os.listdir(folder)
        if os.path.splitext(f)[1].lower() in VALID_EXTS
    ]


def collect_split_samples(split_dir, max_per_class=None):
    root = find_class_root(split_dir)
    real_dir = next(os.path.join(root, d) for d in os.listdir(root) if d.lower() == "real")
    fake_dir = next(os.path.join(root, d) for d in os.listdir(root) if d.lower() == "fake")

    real_files = list_images(real_dir)
    fake_files = list_images(fake_dir)
    random.shuffle(real_files)
    random.shuffle(fake_files)

    if max_per_class is not None:
        real_files = real_files[:max_per_class]
        fake_files = fake_files[:max_per_class]

    samples = [(p, 0) for p in real_files] + [(p, 1) for p in fake_files]
    random.shuffle(samples)
    return samples


def split_diffusion_samples(diff_dir):
    root = find_class_root(diff_dir)
    real_dir = next(os.path.join(root, d) for d in os.listdir(root) if d.lower() == "real")
    fake_dir = next(os.path.join(root, d) for d in os.listdir(root) if d.lower() == "fake")

    real_files = list_images(real_dir)
    fake_files = list_images(fake_dir)
    random.shuffle(real_files)
    random.shuffle(fake_files)

    def make_splits(files, label):
        n = len(files)
        n_train = int(0.8 * n)
        n_val = int(0.1 * n)
        tr = [(p, label) for p in files[:n_train]]
        va = [(p, label) for p in files[n_train:n_train + n_val]]
        te = [(p, label) for p in files[n_train + n_val:]]
        return tr, va, te

    r_tr, r_va, r_te = make_splits(real_files, 0)
    f_tr, f_va, f_te = make_splits(fake_files, 1)
    return r_tr + f_tr, r_va + f_va, r_te + f_te


class RandomJPEGCompression:
    def __init__(self, min_q=65, max_q=95, p=0.5):
        self.min_q = min_q
        self.max_q = max_q
        self.p = p

    def __call__(self, pil_img):
        if random.random() > self.p:
            return pil_img
        buf = io.BytesIO()
        pil_img.save(buf, format="JPEG", quality=random.randint(self.min_q, self.max_q))
        buf.seek(0)
        return Image.open(buf).convert("RGB")


class BinaryFaceDataset(Dataset):
    def __init__(self, samples, transform=None):
        self.samples = samples
        self.transform = transform

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, idx):
        path, label = self.samples[idx]
        img = Image.open(path).convert("RGB")
        if self.transform:
            img = self.transform(img)
        return img, torch.tensor(label, dtype=torch.float32)


def build_model(name):
    if name == "ResNet18":
        model = models.resnet18(weights="DEFAULT")
        model.fc = nn.Sequential(nn.Dropout(0.3), nn.Linear(model.fc.in_features, 1))
    elif name == "EfficientNet-B0":
        model = models.efficientnet_b0(weights="DEFAULT")
        in_f = model.classifier[1].in_features
        model.classifier = nn.Sequential(nn.Dropout(0.3), nn.Linear(in_f, 1))
    elif name == "MobileNetV2":
        model = models.mobilenet_v2(weights="DEFAULT")
        in_f = model.classifier[1].in_features
        model.classifier = nn.Sequential(nn.Dropout(0.3), nn.Linear(in_f, 1))
    else:
        raise ValueError(f"Unsupported architecture: {name}")
    return model


def evaluate_model(model, loader, criterion, device):
    model.eval()
    y_true, y_prob = [], []
    total_loss = 0.0
    total_items = 0

    with torch.no_grad():
        for images, targets in loader:
            images = images.to(device, non_blocking=True)
            targets_gpu = targets.to(device, non_blocking=True)
            with torch.amp.autocast("cuda"):
                logits = model(images).squeeze(1)
                loss = criterion(logits, targets_gpu)
                probs = torch.sigmoid(logits)

            batch_size = targets.size(0)
            total_loss += loss.item() * batch_size
            total_items += batch_size
            y_true.extend(targets.numpy().astype(int))
            y_prob.extend(probs.cpu().numpy())

    y_true = np.array(y_true)
    y_prob = np.array(y_prob)
    y_pred = (y_prob >= 0.5).astype(int)
    avg_loss = total_loss / max(1, total_items)
    return y_true, y_pred, y_prob, avg_loss


def save_figure4(y_true, y_pred, y_prob, model_name, out_path="confusion_matrix_roc.png"):
    cm = confusion_matrix(y_true, y_pred)
    fpr, tpr, _ = roc_curve(y_true, y_prob)
    roc_auc = auc(fpr, tpr)

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(11, 4.5), dpi=220)

    ax1.imshow(cm, interpolation="nearest", cmap=plt.cm.Blues)
    ax1.set_title(f"Confusion Matrix\n({model_name})", fontsize=11, fontweight="bold", pad=10)
    classes = ["Real (0)", "Fake (1)"]
    ax1.set_xticks([0, 1])
    ax1.set_yticks([0, 1])
    ax1.set_xticklabels(classes, fontsize=10)
    ax1.set_yticklabels(classes, fontsize=10)
    ax1.set_ylabel("Actual Label", fontsize=10)
    ax1.set_xlabel("Predicted Label", fontsize=10)

    thresh = cm.max() / 2.0
    for i in range(2):
        for j in range(2):
            ax1.text(
                j, i, f"{cm[i, j]:,}",
                ha="center", va="center", fontsize=12, fontweight="bold",
                color="white" if cm[i, j] > thresh else "black",
            )

    ax2.plot(fpr, tpr, color="#1D4ED8", lw=2.2, label=f"ROC Curve (AUC = {roc_auc:.4f})")
    ax2.plot([0, 1], [0, 1], color="#9CA3AF", lw=1.4, linestyle="--", label="Random Classifier")
    ax2.set_xlim([0.0, 1.0])
    ax2.set_ylim([0.0, 1.02])
    ax2.set_xlabel("False Positive Rate", fontsize=10)
    ax2.set_ylabel("True Positive Rate", fontsize=10)
    ax2.set_title(f"ROC Curve (AUC)\n({model_name})", fontsize=11, fontweight="bold", pad=10)
    ax2.legend(loc="lower right", fontsize=9.5)
    ax2.grid(alpha=0.3, linestyle="--")

    plt.tight_layout()
    plt.savefig(out_path, dpi=220, bbox_inches="tight", facecolor="white")
    plt.close()
    print(f"Saved Figure 4 -> {out_path}")


def main():
    set_seed(SEED)
    if not torch.cuda.is_available():
        raise RuntimeError("CUDA GPU not detected. Verify your NVIDIA CUDA PyTorch installation first.")

    device = torch.device("cuda")
    print(f"Training on GPU: {torch.cuda.get_device_name(0)}")

    gan_train = collect_split_samples(os.path.join(PRIMARY_DIR, "train"), MAX_PRIMARY_TRAIN_PER_CLASS)
    gan_val = collect_split_samples(os.path.join(PRIMARY_DIR, "val"), MAX_PRIMARY_EVAL_PER_CLASS)
    gan_test = collect_split_samples(os.path.join(PRIMARY_DIR, "test"), MAX_PRIMARY_EVAL_PER_CLASS)

    diff_train, diff_val, diff_test = split_diffusion_samples(DIFFUSION_DIR)

    train_samples = gan_train + diff_train
    val_samples = gan_val + diff_val
    test_samples = gan_test + diff_test
    random.shuffle(train_samples)

    print(f"Dataset totals -> Train: {len(train_samples)} | Val: {len(val_samples)} | Test: {len(test_samples)}")

    train_tf = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        RandomJPEGCompression(min_q=65, max_q=95, p=0.5),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(10),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])

    eval_tf = transforms.Compose([
        transforms.Resize((IMG_SIZE, IMG_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD),
    ])

    train_loader = DataLoader(BinaryFaceDataset(train_samples, train_tf), batch_size=BATCH_SIZE, shuffle=True, num_workers=0, pin_memory=True)
    val_loader = DataLoader(BinaryFaceDataset(val_samples, eval_tf), batch_size=BATCH_SIZE, shuffle=False, num_workers=0, pin_memory=True)
    test_loader = DataLoader(BinaryFaceDataset(test_samples, eval_tf), batch_size=BATCH_SIZE, shuffle=False, num_workers=0, pin_memory=True)

    architectures = ["ResNet18", "EfficientNet-B0", "MobileNetV2"]
    results = []
    best_overall_f1 = -1.0
    best_eval_pack = None

    for arch in architectures:
        print(f"\n================ Training {arch} ================")
        model = build_model(arch).to(device)
        criterion = nn.BCEWithLogitsLoss()
        optimizer = torch.optim.AdamW(model.parameters(), lr=LR, weight_decay=1e-4)
        scheduler = torch.optim.lr_scheduler.ReduceLROnPlateau(optimizer, mode="min", factor=0.5, patience=1)
        scaler = torch.amp.GradScaler("cuda")

        best_val_f1 = -1.0
        best_weights = None
        final_train_acc = 0.0

        for epoch in range(1, EPOCHS + 1):
            model.train()
            correct, total = 0, 0
            pbar = tqdm(train_loader, desc=f"{arch} | Epoch {epoch}/{EPOCHS}")
            for images, targets in pbar:
                images = images.to(device, non_blocking=True)
                targets = targets.to(device, non_blocking=True)

                optimizer.zero_grad()
                with torch.amp.autocast("cuda"):
                    logits = model(images).squeeze(1)
                    loss = criterion(logits, targets)

                scaler.scale(loss).backward()
                scaler.step(optimizer)
                scaler.update()

                preds = (torch.sigmoid(logits) >= 0.5).float()
                correct += (preds == targets).sum().item()
                total += targets.size(0)
                pbar.set_postfix(loss=f"{loss.item():.4f}", acc=f"{correct / total * 100:.2f}%")

            final_train_acc = correct / total * 100.0
            vy_true, vy_pred, _, val_loss = evaluate_model(model, val_loader, criterion, device)
            val_acc = accuracy_score(vy_true, vy_pred) * 100.0
            val_f1 = f1_score(vy_true, vy_pred)
            scheduler.step(val_loss)
            print(f"Validation -> Acc: {val_acc:.2f}% | F1: {val_f1:.4f}")

            if val_f1 > best_val_f1:
                best_val_f1 = val_f1
                best_weights = {k: v.cpu() for k, v in model.state_dict().items()}

        model.load_state_dict(best_weights)
        ty_true, ty_pred, ty_prob, _ = evaluate_model(model, test_loader, criterion, device)
        test_acc = accuracy_score(ty_true, ty_pred) * 100.0
        prec = precision_score(ty_true, ty_pred)
        rec = recall_score(ty_true, ty_pred)
        f1 = f1_score(ty_true, ty_pred)

        results.append([f"{arch} (Pretrained)", f"{final_train_acc:.2f}%", f"{test_acc:.2f}%", f"{prec:.4f}", f"{rec:.4f}", f"{f1:.4f}"])

        if f1 > best_overall_f1:
            best_overall_f1 = f1
            best_eval_pack = (ty_true, ty_pred, ty_prob, arch)
            torch.save({"model_name": arch, "state_dict": best_weights}, "best_truelens_model.pt")

    print("\n================ TABLE 2: MODEL PERFORMANCE COMPARISON ================")
    print(f"{'Model':<28} | {'Train Acc':<10} | {'Test Acc':<10} | {'Precision':<9} | {'Recall':<9} | {'F1-Score':<9}")
    print("-" * 86)
    for row in results:
        print(f"{row[0]:<28} | {row[1]:<10} | {row[2]:<10} | {row[3]:<9} | {row[4]:<9} | {row[5]:<9}")

    with open("results_table2.csv", "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f)
        writer.writerow(["Model", "Train Accuracy", "Test Accuracy", "Precision", "Recall", "F1-Score"])
        writer.writerows(results)

    if best_eval_pack:
        save_figure4(*best_eval_pack)


if __name__ == "__main__":
    main()