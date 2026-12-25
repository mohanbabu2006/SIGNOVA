import numpy as np
from ai.datasets import greetings as ds
from ai.evaluation.metrics import classification_metrics, word_error_rate
from ai.preprocessing.greetings import augment, features, normalise, split_points
import pytest

def test_dataset_loads_and_is_valid():
    d = ds.load()
    assert d["x"].shape == (190, 30, 150) and len(set(d["signer"])) == 6 and len(d["labels"]) == 9

def test_signer_folds_never_leak():
    d = ds.load()
    for s, tr, te in ds.signer_folds(d["signer"]):
        assert s not in set(d["signer"][tr]) and set(d["signer"][te]) == {s}

def test_validate_rejects_bad_clips():
    with pytest.raises(ValueError): ds.validate_clip(np.zeros((30, 150), np.float32))
    with pytest.raises(ValueError): ds.validate_clip(np.full((30, 150), np.nan, np.float32))
    with pytest.raises(ValueError): ds.validate_clip(np.ones((10, 150), np.float32))

def test_features_shape_and_finite_and_augment():
    d = ds.load(); p = normalise(split_points(d["x"][0]))
    f = features(p); assert f.shape == (30, 280) and np.isfinite(f).all()
    a = augment(p, np.random.default_rng(0)); assert a.shape == p.shape

def test_normalisation_is_shift_and_scale_invariant():
    d = ds.load(); p = split_points(d["x"][5])
    q = p * 0.7 + 0.1
    assert np.allclose(np.nan_to_num(normalise(p, 1.0)), np.nan_to_num(normalise(q, 1.0)), atol=1e-4)

def test_metrics_and_wer():
    m = classification_metrics([0, 1, 1], [0, 1, 0], ["a", "b"])
    assert m["accuracy"] == pytest.approx(2 / 3) and m["confusion_matrix"] == [[1, 0], [1, 1]]
    assert word_error_rate(["a", "b", "c"], ["a", "x", "c"]) == pytest.approx(1 / 3)
    assert word_error_rate(["a"], []) == 1.0

def test_saved_evaluation_report_is_consistent_with_its_own_confusion_matrix():
    import json
    r = json.load(open("ai/saved_models/greetings9/evaluation.json"))
    for name, m in r["models"].items():
        cm = np.array(m["pooled"]["confusion_matrix"]); assert cm.sum() > 0
        assert np.trace(cm) / cm.sum() == pytest.approx(m["pooled"]["accuracy"])
