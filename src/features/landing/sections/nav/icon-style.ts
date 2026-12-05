export function iconBtn(fg: string, border: string, override?: React.CSSProperties): React.CSSProperties {
  return {
    background: "transparent",
    border: `1px solid ${border}`,
    borderRadius: 10,
    width: 38,
    height: 38,
    padding: 0,
    color: fg,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    ...override,
  };
}
