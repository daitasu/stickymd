import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const card = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "160px",
  borderRadius: vars.radius["12"],
  border: `1px dashed ${vars.color.gray["50"]}`,
  backgroundColor: vars.color.gray["80"],
  fontSize: vars.text["32"],
  color: vars.color.gray["30"],
});
