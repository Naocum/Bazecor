/* Uninterrupting macro keys (custom Neuron firmware): toggle loop, hold loop
 * and play once. Labelled like Bazecor's macro keys, with the playback type on
 * top instead of "MACRO".
 *
 * This program is free software: you can redistribute it and/or modify it under
 * the terms of the GNU General Public License as published by the Free Software
 * Foundation, version 3.
 */
import { MACRO_RANGE, PLAYBACK_FIRST, Playback } from "../unintMacroCodes";

const makeTable = (playback: Exclude<Playback, "normal">, groupName: string, top: string) => ({
  groupName,
  keys: Array(MACRO_RANGE)
    .fill(0)
    .map((_, index) => ({
      code: PLAYBACK_FIRST[playback] + index,
      labels: {
        primary: (index + 1).toString(),
        top,
      },
    })),
});

export const UnintToggleTable = makeTable("toggle", "Toggle loop macros", "LOOP");
export const UnintHoldTable = makeTable("hold", "Hold loop macros", "HOLD");
export const UnintOnceTable = makeTable("once", "Play once macros", "ONCE");
