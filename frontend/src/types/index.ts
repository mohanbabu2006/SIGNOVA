export interface Candidate { label: string; name: string; probability: number; similarity: number | null }
export interface SignEvent { id: number; label: string; name: string; score: number; custom: boolean; top: Candidate[] }
export interface Prefs { speech_language: "en-IN" | "hi-IN" | "mr-IN"; history_consent: boolean; adaptation_consent: boolean }
export interface Me { username: string; preferences: Prefs }
export interface Translation { text: string; gloss: string[]; language: string; uncertain: boolean; complete: boolean; method: string; warnings: string[] }
export interface SignItem { label: string; name: string; matched: string; frames: ([number, number] | null)[][]; fps: number; signer: string; source: string }
export interface TextToSign { status: "supported" | "partial" | "unsupported"; items: SignItem[]; unsupported: string[]; notice: string }
export interface ModelInfo { key: string; signs: number; sha256: string; origin: string; threshold: number; score_type: string }
export interface Health { status: string; models: Record<string, string>; reference_signs: number; training_clips: number }
export interface HistoryItem { id: number; direction: string; source: string; result: string; uncertain: boolean; created_at: string }
export interface VocabSign { label: string; name: string; category: string; has_reference: boolean }
export type Status = "idle" | "loading" | "no_hands" | "signing" | "uncertain" | "error";
