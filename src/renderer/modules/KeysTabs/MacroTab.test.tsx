import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import { MacrosType } from "@Renderer/types/macros";
import MacroTab from "./MacroTab";

vi.mock("@Renderer/utils/Store", () => ({ default: { getStore: () => ({ get: (): unknown => undefined }) } }));
vi.mock("electron-log/renderer", () => ({ default: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));
vi.mock("react-router-dom", () => ({ useNavigate: () => vi.fn() }));

/* Radix Select does not run in jsdom: stand in a native <select> per Select,
 * identified by its `name`, so the tab's own logic is what gets tested. */
vi.mock("@Renderer/components/atoms/Select", () => ({
  Select: ({
    name,
    value,
    onValueChange,
    children,
  }: {
    name?: string;
    value?: string;
    onValueChange?: (v: string) => void;
    children: React.ReactNode;
  }) => (
    <select data-testid={name} value={value} onChange={e => onValueChange?.(e.target.value)}>
      <option value="-1">-</option>
      {children}
    </select>
  ),
  SelectTrigger: (): null => null,
  SelectValue: (): null => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children, disabled }: { value: string; children: React.ReactNode; disabled?: boolean }) => (
    <option value={value} disabled={disabled}>
      {children}
    </option>
  ),
}));

const macros = Array(5)
  .fill(0)
  .map((_, i) => ({ id: i, name: `m${i}`, macro: "", actions: [] }) as unknown as MacrosType);

test("shows_playback_of_loop_key", () => {
  render(
    <MacroTab macros={macros} selectedMacro={3} onMacrosPress={vi.fn()} actTab="editor" keyCode={{ base: 3, modified: 56320 }} />,
  );
  expect((screen.getByTestId("playback") as HTMLSelectElement).value).toBe("toggle");
  expect((screen.getByTestId("macro") as HTMLSelectElement).value).toBe("3");
  expect(screen.getByText("Toggle loop")).toBeTruthy();
});

test("changing_playback_assigns_loop_code", () => {
  const onMacrosPress = vi.fn();
  render(
    <MacroTab
      macros={macros}
      selectedMacro={3}
      onMacrosPress={onMacrosPress}
      actTab="editor"
      keyCode={{ base: 3, modified: 53852 }}
    />,
  );
  fireEvent.change(screen.getByTestId("playback"), { target: { value: "hold" } });
  expect(onMacrosPress).toHaveBeenCalledWith(56451);
});

test("playback_without_macro_does_nothing", () => {
  const onMacrosPress = vi.fn();
  render(
    <MacroTab
      macros={macros}
      selectedMacro={-1}
      onMacrosPress={onMacrosPress}
      actTab="editor"
      keyCode={{ base: 4, modified: 0 }}
    />,
  );
  fireEvent.change(screen.getByTestId("playback"), { target: { value: "toggle" } });
  expect(onMacrosPress).not.toHaveBeenCalled();
});

test("no_playback_in_super_tab", () => {
  render(
    <MacroTab macros={macros} selectedMacro={-1} onMacrosPress={vi.fn()} actTab="super" keyCode={{ base: 0, modified: 0 }} />,
  );
  expect(screen.queryByText("Playback")).toBeNull();
  expect(screen.queryByTestId("playback")).toBeNull();
});

test("normal_macro_unchanged", () => {
  const onMacrosPress = vi.fn();
  render(
    <MacroTab
      macros={macros}
      selectedMacro={-1}
      onMacrosPress={onMacrosPress}
      actTab="editor"
      keyCode={{ base: 0, modified: 0 }}
    />,
  );
  fireEvent.change(screen.getByTestId("macro"), { target: { value: "2" } });
  expect(onMacrosPress).toHaveBeenCalledWith(53854);
});

test("macro_change_keeps_loop_playback", () => {
  const onMacrosPress = vi.fn();
  render(
    <MacroTab
      macros={macros}
      selectedMacro={3}
      onMacrosPress={onMacrosPress}
      actTab="editor"
      keyCode={{ base: 3, modified: 56448 }}
    />,
  );
  fireEvent.change(screen.getByTestId("macro"), { target: { value: "1" } });
  expect(onMacrosPress).toHaveBeenCalledWith(56449);
});

test("no_playback_when_not_allowed", () => {
  // Superkey and combo editors render the picker with the macro tab in editor
  // mode, but loop codes are not supported there.
  render(
    <MacroTab
      macros={macros}
      selectedMacro={-1}
      onMacrosPress={vi.fn()}
      actTab="editor"
      allowPlayback={false}
      keyCode={{ base: 0, modified: 0 }}
    />,
  );
  expect(screen.queryByTestId("playback")).toBeNull();
});
