import numpy as np
from sklearn.metrics import accuracy_score, confusion_matrix, precision_recall_fscore_support


def classification_metrics(y_true, y_pred, labels) -> dict:
    ids = list(range(len(labels)))
    p, r, f, s = precision_recall_fscore_support(y_true, y_pred, labels=ids, zero_division=0)
    return {"accuracy": float(accuracy_score(y_true, y_pred)),
            "precision_macro": float(p.mean()), "recall_macro": float(r.mean()), "f1_macro": float(f.mean()),
            "per_class": {l: {"precision": float(p[i]), "recall": float(r[i]), "f1": float(f[i]), "n": int(s[i])}
                          for i, l in enumerate(labels)},
            "confusion_matrix": confusion_matrix(y_true, y_pred, labels=ids).tolist()}


def word_error_rate(reference: list[str], hypothesis: list[str]) -> float:
    """(substitutions + insertions + deletions) / len(reference)."""
    if not reference:
        return float(bool(hypothesis))
    row = np.arange(len(hypothesis) + 1)
    for i, ref in enumerate(reference, 1):
        prev, row[0] = row[0], i
        for j, hyp in enumerate(hypothesis, 1):
            prev, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, prev + (ref != hyp))
    return float(row[-1]) / len(reference)
