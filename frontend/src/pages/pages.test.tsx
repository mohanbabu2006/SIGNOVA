import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AuthProvider } from "../hooks/useAuth";
import evaluation from "../fixtures_eval.json";   // real responses captured from the running backend
import signs from "../fixtures_signs.json";
import About from "./About"; import Dashboard from "./Dashboard"; import History from "./History"; import Landing from "./Landing";
import Live from "./Live"; import Login from "./Login"; import ModelInfo from "./ModelInfo"; import Settings from "./Settings";
import SpeechToSign from "./SpeechToSign"; import TextToSign from "./TextToSign";

const routes: Record<string, unknown> = {
  "/api/health": { status: "ok", models: {}, reference_signs: 9, training_clips: 190 },
  "/api/models": [{ key: "include262", signs: 262, sha256: "a", origin: "x", threshold: 0.4, score_type: "similarity" }, { key: "greetings9", signs: 9, sha256: "b", origin: "y", threshold: 0.7, score_type: "probability" }],
  "/api/models/greetings9/evaluation": evaluation, "/api/signs": signs,
};
beforeEach(() => vi.stubGlobal("fetch", vi.fn(async (u: string) => ({ ok: u in routes, status: u in routes ? 200 : 404, json: async () => routes[u] ?? { detail: "nope" } }))));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const show = (el: JSX.Element) => render(<MemoryRouter><AuthProvider>{el}</AuthProvider></MemoryRouter>);

describe("every page renders", () => {
  it.each([["Landing", Landing, /Two-way communication/], ["Login", Login, /Sign in/], ["Live", Live, /Live sign recognition/], ["SpeechToSign", SpeechToSign, /Speech to sign/],
    ["TextToSign", TextToSign, /Text to sign/], ["History", History, /Translation history/], ["Settings", Settings, /Settings/], ["About", About, /What does not work/]])
    ("%s", async (_n, C: any, text) => { show(<C />); expect((await screen.findAllByText(text)).length).toBeGreaterThan(0); });
  it("Dashboard shows live server data", async () => { show(<Dashboard />); expect(await screen.findByText("262")).toBeTruthy(); });
  it("Model page shows the selected model and unseen-signer table from the real report", async () => {
    show(<ModelInfo />); expect(await screen.findByText(/tcn \(selected\)/)).toBeTruthy();
    await waitFor(() => expect(screen.getByText(/Confusion matrix/)).toBeTruthy());
  });
  it("Live page has start button, and camera-off state", async () => { show(<Live />); expect(screen.getByRole("button", { name: "Start camera" })).toBeTruthy(); expect(screen.getByText(/Camera off/)).toBeTruthy(); });
});
