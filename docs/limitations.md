# Limitations

1. **Not ISL translation.** ISL grammar (word order, classifiers, spatial agreement) and non-manual markers (eyebrows for questions, head shake for negation, mouth patterns) are not modelled. "How are you" is recognised as one sign, not understood.
2. **Isolated signs only.** Both models classify one sign per window. Continuous handling (boundaries, pauses, de-duplication) is heuristic. No sentence-level ISL data was available to train or measure anything better, so no sentence accuracy or WER on real ISL sentences exists. `word_error_rate` is implemented and unit-tested only.
3. **Unseen-signer accuracy is much lower than headline numbers.** For the 262-sign model the author reports ≈79.5% on unseen signers vs 97% on the official split (same signers in train and test). Every sign shown is a guess; the interface shows confidence and a rejection threshold.
4. **Unknown signs are often answered anyway.** The author reports ≈71% of out-of-vocabulary signs still produce an answer. Anything outside the 262 words will often be mislabelled.
5. **Small, narrow data.** The training signers are students at one school in Chennai, filmed in one kind of setting. Different backgrounds, lighting, camera angles, clothing and regional sign variants are untested (research direction F not done).
6. **9-greeting model:** 190 clips, 6 signers. Held-out-signer accuracy 95.8% (TCN) is a small-sample estimate; one signer (S1) scores 87%, and "hello" is the weakest class (recall 0.81; 12 of 63 pooled predictions across 3 seeds went to "good afternoon"). The model was selected on the same scores it is reported with (optimistic). The 0.70 acceptance threshold was chosen by hand, not tuned.
7. **The 262-sign model on greeting clips scored 170/190** in our check, but those clips are inside its own training data, so that number says nothing about accuracy.
8. **Reverse direction:** 9 greetings, one recording each, displayed as a stick-figure landmark replay (hands and upper body, no face). This is not natural ISL production and has not been judged by fluent signers.
9. **Translation** is rules over a small phrase table plus a pronoun+state template. Hindi/Marathi are fixed greeting phrases.
10. **Personalisation** (taught signs, corrections) uses prototype matching on frozen embeddings. Per-account isolation is tested; accuracy gain/loss is unmeasured. Corrections made with an unfinished sign can teach a wrong prototype; delete in Settings.
11. **Hardware:** MediaPipe runs in the browser (GPU delegate, falls back to CPU). The server needs no GPU (ONNX on CPU). Slow laptops may drop frames.

## Privacy limits
- Video never leaves the browser; landmarks (21 hand points ×2, upper-body points, some face points) are streamed to the server over the WebSocket, buffered ~2 s in memory, not stored or logged. Over plain http on a shared network they are readable by others; use https if deploying.
- Landmarks can reveal movement patterns of the person; treat them as personal data.
- Browser speech recognition (Chrome/Edge) sends audio to the browser vendor. The MediaPipe model and WASM files are fetched from Google/jsDelivr CDNs on first use.
- Stored only on request: history text (opt-in), per-sign embeddings (opt-in), corrections log (account-bound), password hash (bcrypt). Account deletion cascades.
- Tokens live in sessionStorage; logout revokes all tokens of the account. Login/registration are rate limited per IP in memory (single-process only).
- No audit for shared/public deployment has been done.
