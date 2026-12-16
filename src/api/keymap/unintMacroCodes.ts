/* Key codes for macro keys and their playback type.
 *
 * "normal" keys are Dygma's macro keys (53852 + n). The other three are the
 * uninterrupting macro keys of the custom Neuron firmware (UnintMacros):
 * they play macro n without freezing the keyboard, as a toggle loop, a hold
 * loop or once. The numbers must match the firmware (src/unint_player.h).
 */

export type Playback = "normal" | "toggle" | "hold" | "once";

export const PLAYBACK_FIRST: Record<Playback, number> = {
  normal: 53852,
  toggle: 56320,
  hold: 56448,
  once: 56576,
};

export const MACRO_RANGE = 128;

const PLAYBACKS = Object.keys(PLAYBACK_FIRST) as Playback[];

export function macroKeyCode(macro: number, playback: Playback): number {
  return PLAYBACK_FIRST[playback] + macro;
}

export function macroKeyInfo(code: number): { macro: number; playback: Playback } | null {
  for (const playback of PLAYBACKS) {
    const first = PLAYBACK_FIRST[playback];
    if (code >= first && code < first + MACRO_RANGE) return { macro: code - first, playback };
  }
  return null;
}

export function macroIndex(code: number): number {
  const info = macroKeyInfo(code);
  return info === null ? -1 : info.macro;
}

// A macro key moved to macro newIndex, keeping its playback type.
export function reindexedMacroKey(code: number, newIndex: number): number {
  const info = macroKeyInfo(code);
  return info === null ? code : macroKeyCode(newIndex, info.playback);
}

// A key of a deleted macro: the replacement macro with the same playback, or no key (0).
export function replacedMacroKey(code: number, replacement: number): number {
  return replacement === -1 ? 0 : reindexedMacroKey(code, replacement);
}
