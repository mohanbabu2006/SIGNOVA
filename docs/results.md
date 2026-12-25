# Results (all produced by `python -m ai.training.train`, saved in `ai/saved_models/greetings9/evaluation.json`)

**Data:** 190 real clips, 9 greeting signs, 6 signers (S1, S2, S3, S4, S13, S30), from INCLUDE.
**Protocol:** leave-one-signer-out (train on 5 signers, test on the 6th, repeat for all 6). 60 epochs fixed beforehand; 3 seeds; the held-out signer never influences training or stopping. Pooled over all 190 test predictions.

| Model | Params | Accuracy (mean of 3 seeds) | ± std seeds | Macro F1 (pooled) | CPU ms / clip |
|---|---|---|---|---|---|
| Logistic regression (flattened features) | – | 71.6% (1 seed) | – | 0.713 | – |
| BiGRU | 134,025 | 93.3% | 0.9 | 0.935 | 0.92 |
| Transformer encoder | 87,433 | 91.9% | 2.4 | 0.921 | 0.44 |
| **TCN (selected)** | 79,497 | **95.8%** | 0.4 | 0.958 | 0.37 |

Per held-out signer (mean of seeds):

| Model | S1 | S2 | S3 | S4 | S13 | S30 |
|---|---|---|---|---|---|---|
| BiGRU | 75.7 | 93.8 | 100 | 96.3 | 98.1 | 99.1 |
| TCN | 87.4 | 92.6 | 100 | 96.3 | 100 | 99.1 |
| Transformer | 76.6 | 95.1 | 100 | 95.1 | 96.3 | 92.6 |

**Reading this honestly**
- Differences between TCN, BiGRU and Transformer are of the order of the seed variation on only 190 clips; TCN is selected because it is best here and smallest, not because it is proven better in general.
- Selection used the same scores that are reported, so 95.8% is slightly optimistic.
- Worst class (selected model): "hello", recall 0.81, mostly confused with "good afternoon". Full confusion matrices are on the Models page.
- Latency is the model forward pass only on 2 CPU cores, not including hand tracking (≈30 ms/frame in the author's browser test).
- The final shipped TCN is trained on all 6 signers and has no test set of its own.
- The pretrained 262-sign model: see its author's figures in `ai/saved_models/include262/reported_results.json`; not reproduced here.
- Sequence tests: three-sign sequences (real clips) streamed over the WebSocket produced the correct signs in order followed by a pause event for the 9-greeting model. For the 262-sign model the same input produced the right three signs plus one repeated sign because of a gap. This checks the pipeline on training-set clips; it is not an accuracy result.
