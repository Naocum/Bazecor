import React, { useEffect, useState } from "react";
import { i18n } from "@Renderer/i18n";
import log from "electron-log/renderer";

import { IconArrowInBoxUp } from "@Renderer/components/atoms/icons";
import { Button } from "@Renderer/components/atoms/Button";
import Heading from "@Renderer/components/atoms/Heading";
import Callout from "@Renderer/components/molecules/Callout/Callout";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@Renderer/components/atoms/Select";
import { SegmentedKeyType } from "@Renderer/types/layout";
import { MacrosType } from "@Renderer/types/macros";
import { useNavigate } from "react-router-dom";
import { Playback, macroKeyCode, macroKeyInfo } from "../../../api/keymap/unintMacroCodes";

interface MacroTabProps {
  macros: MacrosType[];
  selectedMacro: number;
  onMacrosPress: (value: number) => void;
  actTab: string;
  keyCode?: SegmentedKeyType;
  disabled?: boolean;
  // Loop codes only work on layout keys: the firmware doesn't play them from Superkeys or combos.
  allowPlayback?: boolean;
}

interface MacroItem {
  name: string;
  value: number;
  disabled: boolean;
}

const PLAYBACK_OPTIONS: { value: Playback; name: string }[] = [
  { value: "normal", name: "Normal" },
  { value: "toggle", name: "Toggle loop" },
  { value: "hold", name: "Hold loop" },
  { value: "once", name: "Play once (uninterrupting)" },
];

const MacroTab = (props: MacroTabProps) => {
  const { macros, selectedMacro, onMacrosPress, disabled, keyCode, actTab, allowPlayback = true } = props;
  const [oldKC, setOldKC] = useState(-1);
  const [selected, setSelected] = useState(-1);
  const [playback, setPlayback] = useState<Playback>("normal");
  const showPlayback = actTab === "editor" && allowPlayback;
  const navigate = useNavigate();

  // sendMacro function to props onMacrosPress function to send macro to MacroCreator
  const sendMacro = (sel: number, play: Playback = showPlayback ? playback : "normal") => {
    log.info("sending macro number", sel, play);
    onMacrosPress(macroKeyCode(sel, play));
  };

  // update value when dropdown is changed
  const changeSelected = (newValue: string) => {
    log.info("changing selected macro", newValue);
    const parseSelected = parseInt(newValue, 10);
    setSelected(parseSelected);
    if (actTab === "editor") sendMacro(parseSelected);
  };

  // update value when the playback type is changed; needs a macro to apply to
  const changePlayback = (newValue: string) => {
    const play = newValue as Playback;
    setPlayback(play);
    if (actTab === "editor" && selected >= 0) sendMacro(selected, play);
  };

  const macrosAux = macros.map((item: any, index: number) => {
    const macrosContainer: any = {};
    if (item.name === "") {
      macrosContainer.name = i18n.general.noname;
    } else {
      macrosContainer.name = item.name;
    }
    macrosContainer.value = index;
    macrosContainer.disabled = index === selectedMacro;
    return macrosContainer;
  });

  const goToMacroEditor = () => {
    const link = document.querySelector('a[href="/macros"]') as HTMLAnchorElement | null;
    if (link) {
      link.click();
      return;
    }
    navigate("/macros");
  };

  useEffect(() => {
    const info = keyCode ? macroKeyInfo(keyCode.base + keyCode.modified) : null;
    setSelected(macros.length > 0 && info ? info.macro : -1);
    setPlayback(info ? info.playback : "normal");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyCode]);

  useEffect(() => {
    if (keyCode && keyCode.base + keyCode.modified !== oldKC && macroKeyInfo(keyCode.base + keyCode.modified) === null) {
      setOldKC(keyCode.base + keyCode.modified);
      setSelected(-1);
    }
  }, [keyCode, oldKC]);

  return (
    <div className={`h-[inherit] tabsMacro ${disabled ? "opacity-50" : ""}`}>
      <div className="h-fit flex flex-wrap flex-initial">
        <Callout size="sm" className="mt-0 w-full">
          <p>{i18n.editor.macros.callout1}</p>
          <p>{i18n.editor.macros.callout2}</p>
        </Callout>
        <div className="w-full py-4">
          <Heading headingLevel={4} renderAs="h4" className="!mt-0 !mb-1 !text-base">
            {i18n.editor.macros.macroTab.label}
          </Heading>
          <div className="flex items-center gap-3">
            <Select name="macro" value={String(selected)} onValueChange={changeSelected}>
              <SelectTrigger className="w-[280px]">
                <SelectValue placeholder="Select Macro" />
              </SelectTrigger>
              <SelectContent>
                {macrosAux.map((item: MacroItem) => (
                  <SelectItem value={String(item.value)} disabled={item.disabled} key={`macroItem-${item.value}`}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="short"
              size="lg"
              onClick={goToMacroEditor}
              disabled={
                !!disabled ||
                (document.querySelector('a[href="/macros"]') as HTMLAnchorElement | null)?.classList.contains("disabled")
              }
            >
              Create and Edit Macros
            </Button>
          </div>
          {showPlayback ? (
            <>
              <Heading headingLevel={4} renderAs="h4" className="!mt-4 !mb-1 !text-base">
                Playback
              </Heading>
              <Select name="playback" value={playback} onValueChange={changePlayback}>
                <SelectTrigger className="w-[280px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PLAYBACK_OPTIONS.map(option => (
                    <SelectItem value={option.value} key={`playbackItem-${option.value}`}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          ) : (
            ""
          )}
        </div>
        {actTab === "super" ? (
          <div className="mt-auto ml-auto">
            <Button variant="secondary" onClick={() => sendMacro(selected)} iconDirection="right">
              <IconArrowInBoxUp /> {i18n.editor.macros.textTabs.buttonText}
            </Button>
          </div>
        ) : (
          ""
        )}
      </div>
    </div>
  );
};

export default MacroTab;
