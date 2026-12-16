import { describe, expect, test, vi } from "vitest";
import { macroIndex, macroKeyCode, macroKeyInfo, reindexedMacroKey, replacedMacroKey } from "./unintMacroCodes";
import { KeymapDB } from ".";

vi.mock("@Renderer/utils/Store", () => ({ default: { getStore: () => ({ get: (): unknown => undefined }) } }));
vi.mock("../../renderer/utils/Store", () => ({ default: { getStore: () => ({ get: (): unknown => undefined }) } }));

describe("uninterrupting macro key codes", () => {
  test("code_for_each_playback", () => {
    expect(macroKeyCode(3, "toggle")).toBe(56323);
    expect(macroKeyCode(3, "hold")).toBe(56451);
    expect(macroKeyCode(3, "once")).toBe(56579);
    expect(macroKeyCode(3, "normal")).toBe(53855);
  });

  test("info_for_each_range", () => {
    expect(macroKeyInfo(56451)).toEqual({ macro: 3, playback: "hold" });
    expect(macroKeyInfo(56320)).toEqual({ macro: 0, playback: "toggle" });
    expect(macroKeyInfo(56579)).toEqual({ macro: 3, playback: "once" });
    expect(macroKeyInfo(53852 + 127)).toEqual({ macro: 127, playback: "normal" });
    expect(macroKeyInfo(56576 + 128)).toBeNull();
    expect(macroKeyInfo(4)).toBeNull();
  });

  test("macro_index", () => {
    expect(macroIndex(56323)).toBe(3);
    expect(macroIndex(53860)).toBe(8);
    expect(macroIndex(53980)).toBe(-1);
  });

  test("keymap_db_labels", () => {
    const db = new KeymapDB();
    const loop = db.parse(56323);
    expect(loop.keyCode).toBe(56323);
    expect(loop.label).toBe("4");
    expect(loop.extraLabel).toBe("LOOP");
    expect(db.parse(56451).extraLabel).toBe("HOLD");
    expect(db.parse(56579).extraLabel).toBe("ONCE");
    expect(db.parse(53855).extraLabel).toBe("MACRO");
    expect(db.keySegmentor(56451)).toEqual({ base: 3, modified: 56448 });
    expect(db.keySegmentor(56579)).toEqual({ base: 3, modified: 56576 });
  });

  test("reindex_keeps_playback", () => {
    // macro 5 moves down to 4 when an earlier macro is deleted
    expect(reindexedMacroKey(56320 + 5, 4)).toBe(56320 + 4);
    expect(reindexedMacroKey(56448 + 5, 4)).toBe(56448 + 4);
    expect(reindexedMacroKey(53852 + 5, 4)).toBe(53852 + 4);
  });

  test("replaced_key_for_deleted_macro", () => {
    // keys of a deleted macro get the replacement macro, same playback, or no key
    expect(replacedMacroKey(56576 + 2, 7)).toBe(56576 + 7);
    expect(replacedMacroKey(56576 + 2, -1)).toBe(0);
    expect(replacedMacroKey(53852 + 2, 7)).toBe(53852 + 7);
  });
});
