import { style } from "@vanilla-extract/css";
import { vars } from "@/styles/theme.css";

export const card = style({
  display: "flex",
  flexDirection: "column",
  minHeight: "160px",
  borderRadius: vars.radius["12"],
  border: `1px solid ${vars.color.gray["60"]}`,
  backgroundColor: vars.color.gray["90"],
  boxShadow: vars.shadow.default,
  overflow: "hidden",
});

export const body = style({
  flex: 1,
  display: "flex",
  flexDirection: "column",
  gap: vars.space["1"],
  padding: vars.space["2"],
  color: "inherit",
  textDecoration: "none",
});

export const title = style({
  margin: 0,
  fontSize: vars.text["16"],
  fontWeight: 600,
  color: vars.color.gray["5"],
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const excerpt = style({
  margin: 0,
  flex: 1,
  fontSize: vars.text["14"],
  color: vars.color.gray["30"],
  overflow: "hidden",
  display: "-webkit-box",
  WebkitLineClamp: 4,
  WebkitBoxOrient: "vertical",
});
