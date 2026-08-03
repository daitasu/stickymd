import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const main = style({
  minHeight: "100vh",
  padding: vars.space["4"],
  backgroundColor: vars.color.blue["90"],
});

export const grid = style({
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gridTemplateRows: "repeat(2, 1fr)",
  gap: vars.space["3"],
  maxWidth: "900px",
  margin: "0 auto",
});
