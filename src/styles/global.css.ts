import { globalStyle } from "@vanilla-extract/css";
import { vars } from "./theme.css";

globalStyle("*", {
  boxSizing: "border-box",
});

globalStyle("html, body", {
  margin: 0,
  padding: 0,
  fontFamily: vars.fontFamily,
  fontWeight: 300,
  lineHeight: 1.6,
  letterSpacing: "0.02em",
  color: vars.color.gray["5"],
  backgroundColor: vars.color.gray["80"],
});

globalStyle("button", {
  fontFamily: "inherit",
  cursor: "pointer",
});
