import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const container = style({
  display: "flex",
  flexDirection: "column",
  height: "100vh",
  backgroundColor: vars.color.gray["90"],
});

export const header = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: vars.space["2"],
  padding: `${vars.space["2"]} ${vars.space["3"]}`,
  borderBottom: `1px solid ${vars.color.gray["60"]}`,
});

export const modeToggle = style({
  display: "flex",
  gap: vars.space["0.5"],
});

const modeButtonBase = style({
  padding: `${vars.space["0.5"]} ${vars.space["2"]}`,
  borderRadius: vars.radius["8"],
  border: `1px solid ${vars.color.gray["60"]}`,
  backgroundColor: vars.color.gray["80"],
  fontSize: vars.text["14"],
  color: vars.color.gray["10"],
});

export const modeButton = modeButtonBase;

export const modeButtonActive = style([
  modeButtonBase,
  {
    backgroundColor: vars.color.blue["70"],
    borderColor: vars.color.blue["30"],
    color: vars.color.blue["5"],
    fontWeight: 600,
  },
]);

export const statusBar = style({
  margin: 0,
  padding: `${vars.space["0.5"]} ${vars.space["3"]}`,
  fontSize: vars.text["12"],
  color: vars.color.gray["30"],
});

export const textarea = style({
  flex: 1,
  border: "none",
  outline: "none",
  resize: "none",
  padding: vars.space["3"],
  fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
  fontSize: vars.text["14"],
  lineHeight: 1.6,
  backgroundColor: vars.color.gray["90"],
  color: vars.color.gray["5"],
});

export const preview = style({
  flex: 1,
  overflowY: "auto",
  padding: vars.space["3"],
  backgroundColor: vars.color.gray["90"],
});
