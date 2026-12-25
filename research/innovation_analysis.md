# Innovation analysis (no novelty is claimed)

Each direction: what exists → remaining gap → what SIGNOVA does → status.

| | Exists | Gap | SIGNOVA | Status |
|---|---|---|---|---|
| A. Few-shot new signs | aJoshiG: 3-example prototype enrolment in browser, evaluated offline (~78–88% with other-signer prototypes; 97–99% same-signer) | tested on near-duplicate same-session clips; competing with 262 classes | Same technique, server-side per account | **Reimplementation, not novel.** Not evaluated by us |
| B/H. Signer adaptation without retraining | prototype matching (above) | no measurement that adaptation doesn't hurt others | Per-account prototypes + isolation test | Isolation **tested**; accuracy effect **unmeasured** |
| C. Continuous sequences | sliding window + open-set class (aJoshiG) | no CSLR on real continuous ISL here | window+smoothing+dedupe+pause pipeline | Works on isolated clips joined; **no continuous-ISL evaluation** |
| D. Context-aware translation | none found for ISL in the sources read | no sentence-aligned data used | rules + uncertainty flags | Minimal; no gain claimed |
| E. Multimodal (hands+face+body) | 262-sign model uses lips/eyes/brows points | grammar-bearing face signals unmodelled | uses the third-party features | Not investigated |
| F. Lighting/angle robustness | aJoshiG offline perturbation tests | no real-camera tests | none | **Not done** |
| G. Confidence-aware output | open-set thresholds (aJoshiG) | not propagated into text | similarity threshold per sign + per-word score → "uncertain" flag, bracketed untranslated words, low-confidence warnings | Implemented; **usefulness not user-tested** |

**Assessment:** the engineering combination (browser landmarks → server stream → uncertainty-aware text → speech, plus per-user prototypes) is useful but built from published ideas. A defensible research contribution would need, e.g., (1) a signer-independent test of prototype adaptation on real ISL users and (2) a user study of uncertainty display with deaf/hearing pairs. Neither was done. No patentability or novelty claim is made.

**Highest-potential next experiment:** adaptation evaluated across signers with a before/after protocol (train prototypes on signer X's corrections, measure on signer Y); needs more signers per sign than the 6 available here (e.g. CISLR's 71).
