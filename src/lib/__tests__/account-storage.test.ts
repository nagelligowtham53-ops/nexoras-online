import { afterEach, describe, expect, it } from "vitest";
import { accountStorageKey, setDraftOwner } from "../account-storage";
import { activeKey, loadSettings, saveSettings } from "../presentation-settings";

afterEach(() => { setDraftOwner(null); delete (globalThis as unknown as Record<string, unknown>)["window"]; delete (globalThis as unknown as Record<string, unknown>)["localStorage"]; });

describe("account draft safety", () => {
  it("keeps browser draft keys separate for different students", () => {
    setDraftOwner("first-student");
    const first = accountStorageKey("resume");
    setDraftOwner("second-student");
    expect(accountStorageKey("resume")).not.toBe(first);
  });
  it("never persists BYO keys and clears them when the account changes", () => {
    const values = new Map<string, string>();
    Object.assign(globalThis, { window: {}, localStorage: { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => values.set(key, value) } });
    setDraftOwner("first-student");
    saveSettings({ provider: "openai", openaiKey: "test-private-credential", anthropicKey: "", geminiKey: "forbidden-gemini-key", dailyLimit: 20 });
    expect([...values.values()].join()).not.toContain("test-private-credential");
    expect([...values.values()].join()).not.toContain("forbidden-gemini-key");
    expect(activeKey(loadSettings())).toBe("test-private-credential");
    setDraftOwner("second-student");
    expect(activeKey(loadSettings())).toBe("");
    expect(loadSettings().geminiKey).toBe("");
  });
});