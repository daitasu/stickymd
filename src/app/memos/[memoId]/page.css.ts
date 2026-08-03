import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const backLink = style({
  fontSize: vars.text["14"],
  color: vars.color.blue["10"],
  textDecoration: "none",
});
