"""Controlled sign-sequence -> sentence translation. Rules only: it never adds a sign that was not recognised.
If no rule covers a sequence, the output says so and lists the recognised words as they are."""

LOW = {"similarity": 0.55, "probability": 0.85}

PHRASES = {  # fixed expressions: label -> {language: sentence}
    "hello": {"en": "Hello.", "hi": "नमस्ते।", "mr": "नमस्कार."},
    "howareyou": {"en": "How are you?", "hi": "आप कैसे हैं?", "mr": "तुम्ही कसे आहात?"},
    "thankyou": {"en": "Thank you.", "hi": "धन्यवाद।", "mr": "धन्यवाद."},
    "goodmorning": {"en": "Good morning.", "hi": "सुप्रभात।", "mr": "शुभ सकाळ."},
    "goodafternoon": {"en": "Good afternoon.", "hi": "शुभ दोपहर।", "mr": "शुभ दुपार."},
    "goodevening": {"en": "Good evening.", "hi": "शुभ संध्या।", "mr": "शुभ संध्याकाळ."},
    "goodnight": {"en": "Good night.", "hi": "शुभ रात्रि।", "mr": "शुभ रात्री."},
    "alright": {"en": "Alright.", "hi": "ठीक है।", "mr": "ठीक आहे."},
    "pleased": {"en": "Pleased.", "hi": "खुशी हुई।", "mr": "आनंद झाला."},
}
SUBJECTS = {"i": ("I", "am"), "you": ("You", "are"), "he": ("He", "is"), "she": ("She", "is"),
            "we": ("We", "are"), "they": ("They", "are"), "it": ("It", "is"),
            "youplural": ("You all", "are")}
STATES = {"happy", "sad", "sick", "healthy", "deaf", "blind", "rich", "poor", "famous", "old", "young",
          "tall", "short", "strong", "weak", "quiet", "beautiful", "ugly", "mean", "good", "bad"}


def translate(tokens: list[dict], language: str = "en", score_type: str = "similarity") -> dict:
    """tokens: [{label, name, score?}] in the order signed."""
    seq = []
    for tok in tokens:
        if not seq or seq[-1]["label"] != tok["label"]:
            seq.append(tok)
    weak = [t["name"] for t in seq if t.get("score") is not None and t["score"] < LOW[score_type]]
    parts, unmatched, interpreted = [], [], False
    i = 0
    while i < len(seq):
        a, b = seq[i]["label"], seq[i + 1]["label"] if i + 1 < len(seq) else None
        if a in PHRASES:
            parts.append(PHRASES[a].get(language) or PHRASES[a]["en"])
            i += 1
        elif a in SUBJECTS and b in STATES and language == "en":
            subject, verb = SUBJECTS[a]
            parts.append(f"{subject} {verb} {seq[i + 1]['name'].lower()}.")
            interpreted, i = True, i + 2
        else:
            parts.append(f"[{seq[i]['name']}]")
            unmatched.append(seq[i]["name"])
            i += 1
    warnings = []
    if interpreted:
        warnings.append("A sentence template was applied to a pronoun + description. Please check the meaning.")
    if unmatched:
        warnings.append("No sentence rule covers the words in [brackets]; they are shown as recognised, not translated.")
    if language != "en" and unmatched:
        warnings.append("Hindi and Marathi output exists only for the fixed greeting phrases.")
    if weak:
        warnings.append("Low-confidence recognition: " + ", ".join(weak) + ". Please confirm.")
    warnings.append("Facial grammar (questions, negation) is not detected.")
    return {"text": " ".join(parts), "gloss": [t["name"] for t in seq], "language": language,
            "uncertain": bool(weak or unmatched or interpreted), "complete": not unmatched,
            "method": "rules", "warnings": warnings}
