import { afterEach, describe, expect, it, vi } from "vitest";
import { api, ApiError, errorText, token } from "./api";
import { toFrame } from "../hooks/useRecognition";

afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); });

describe("api client", () => {
  it("formats FastAPI validation errors", () => {
    expect(errorText([{ msg: "too short" }, { msg: "bad" }])).toBe("too short; bad");
    expect(errorText("Wrong username or password.")).toBe("Wrong username or password.");
  });
  it("sends the bearer token and surfaces server errors", async () => {
    token.set("abc");
    const f = vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({ detail: "Please sign in." }) });
    vi.stubGlobal("fetch", f);
    await expect(api.me()).rejects.toMatchObject({ status: 401, message: "Please sign in." });
    expect(f.mock.calls[0][1].headers.Authorization).toBe("Bearer abc");
  });
  it("reports an unreachable server clearly", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fail")));
    await expect(api.health()).rejects.toBeInstanceOf(ApiError);
    await expect(api.health()).rejects.toThrow(/backend running/);
  });
});

describe("landmark frame conversion", () => {
  it("maps holistic parts into the model layout and marks missing points null", () => {
    const pt = (x: number) => ({ x, y: x + 0.1, z: 0 });
    const result = { faceLandmarks: [[]], leftHandLandmarks: [], poseLandmarks: [Array.from({ length: 33 }, (_, i) => pt(i / 100))], rightHandLandmarks: [Array.from({ length: 21 }, () => pt(0.5))] };
    // absolute indices: 468 = left hand 0 (missing), 489 = pose 0, 522 = right hand 0
    const f = toFrame(result, [468, 489 + 5, 522]);
    expect(f.slice(0, 3)).toEqual([null, null, null]);
    expect(f[3]).toBeCloseTo(0.05); expect(f[4]).toBeCloseTo(0.15);
    expect(f.slice(6, 9)).toEqual([0.5, 0.6, 0]);
  });
});
