export default function Button({
  variant = "primary",
  type = "button",
  disabled = false,
  onClick,
  children,
}) {
  const cls =
    variant === "secondary"
      ? "btn btn-secondary"
      : variant === "danger"
      ? "btn btn-danger"
      : "btn btn-primary";

  return (
    <button type={type} className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  );
}
