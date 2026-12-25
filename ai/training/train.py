"""Train and compare models on Greetings-9 with leave-one-signer-out evaluation.

    python -m ai.training.train            # full run: 3 models x 3 seeds x 6 held-out signers
    python -m ai.training.train --quick    # one seed, few epochs (smoke test, results not saved)

Epoch count is fixed in advance, so the held-out signer never influences training.
"""
from __future__ import annotations

import argparse, json, time
from pathlib import Path

import numpy as np
import torch
from sklearn.linear_model import LogisticRegression

from ai.architectures.models import MODELS
from ai.datasets import greetings as ds
from ai.evaluation.metrics import classification_metrics
from ai.preprocessing.greetings import augment, features, normalise, split_points

OUT = Path(__file__).resolve().parents[1] / "saved_models" / "greetings9"


def fit(name, pts, y, n_classes, seed, epochs):
    torch.manual_seed(seed)
    rng = np.random.default_rng(seed)
    model = MODELS[name](features(pts[0]).shape[1], n_classes)
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=0.05)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, epochs)
    yt = torch.from_numpy(y)
    model.train()
    for _ in range(epochs):
        x = torch.from_numpy(np.stack([features(augment(p, rng)) for p in pts]))
        for b in torch.randperm(len(y)).split(32):
            opt.zero_grad()
            torch.nn.functional.cross_entropy(model(x[b]), yt[b], label_smoothing=0.05).backward()
            opt.step()
        sched.step()
    return model.eval()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--quick", action="store_true")
    args = ap.parse_args()
    torch.set_num_threads(2)
    seeds, epochs = ([0], 3) if args.quick else ([0, 1, 2], 60)
    data = ds.load()
    labels = [str(l) for l in data["labels"]]
    y = data["y"].astype(np.int64)
    pts = [normalise(split_points(c)) for c in data["x"]]
    x_all = np.stack([features(p) for p in pts])
    report = {"dataset": ds.class_distribution(data), "protocol": "leave-one-signer-out, 6 signers",
              "epochs": epochs, "seeds": seeds, "models": {}}

    # Non-temporal-learning baseline for reference.
    pred = np.zeros_like(y)
    for _, tr, te in ds.signer_folds(data["signer"]):
        clf = LogisticRegression(max_iter=2000, C=0.05).fit(x_all[tr].reshape(len(tr), -1), y[tr])
        pred[te] = clf.predict(x_all[te].reshape(len(te), -1))
    report["models"]["logistic_regression"] = {"pooled": classification_metrics(y, pred, labels)}

    for name in MODELS:
        all_true, all_pred, seed_acc, per_signer = [], [], [], {}
        for seed in seeds:
            pred = np.zeros_like(y)
            for signer, tr, te in ds.signer_folds(data["signer"]):
                model = fit(name, [pts[i] for i in tr], y[tr], len(labels), seed, epochs)
                with torch.no_grad():
                    pred[te] = model(torch.from_numpy(x_all[te])).argmax(1).numpy()
                per_signer.setdefault(signer, []).append(float((pred[te] == y[te]).mean()))
            all_true += y.tolist(); all_pred += pred.tolist()
            seed_acc.append(float((pred == y).mean()))
            print(name, "seed", seed, round(seed_acc[-1], 4), flush=True)
        probe = torch.from_numpy(x_all[:1])
        m = MODELS[name](x_all.shape[2], len(labels)).eval()
        with torch.no_grad():
            t0 = time.perf_counter()
            for _ in range(200):
                m(probe)
        report["models"][name] = {
            "accuracy_mean": float(np.mean(seed_acc)), "accuracy_std_over_seeds": float(np.std(seed_acc)),
            "per_signer_accuracy": {k: float(np.mean(v)) for k, v in sorted(per_signer.items())},
            "parameters": sum(p.numel() for p in m.parameters()),
            "cpu_latency_ms": (time.perf_counter() - t0) * 5,
            "pooled": classification_metrics(all_true, all_pred, labels)}
    if args.quick:
        print("quick run finished, nothing saved")
        return
    best = max(MODELS, key=lambda n: report["models"][n]["accuracy_mean"])
    report["selected"] = best
    report["selection_note"] = ("Selected on the same leave-one-signer-out scores it is reported with, "
                                "so the selected figure is slightly optimistic.")
    final = fit(best, pts, y, len(labels), 0, epochs)  # all signers
    OUT.mkdir(parents=True, exist_ok=True)
    torch.save({"arch": best, "state_dict": final.state_dict(), "labels": labels,
                "feature_dim": x_all.shape[2]}, OUT / "model.pt")
    torch.onnx.export(final, torch.from_numpy(x_all[:1]), str(OUT / "model.onnx"), input_names=["x"],
                      output_names=["logits"], opset_version=17, dynamo=False)
    (OUT / "evaluation.json").write_text(json.dumps(report, indent=1))
    print("selected", best)


if __name__ == "__main__":
    main()
