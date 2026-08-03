import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const button = style({
  alignSelf: "flex-end",
  margin: vars.space["1"],
  padding: `${vars.space["0.5"]} ${vars.space["1"]}`,
  borderRadius: vars.radius["4"],
  border: "none",
  backgroundColor: "transparent",
  fontSize: vars.text["12"],
  color: vars.color.gray["30"],
});

export const confirmButton = style([
  button,
  {
    backgroundColor: vars.color.red["70"],
    color: vars.color.red["5"],
  },
]);
