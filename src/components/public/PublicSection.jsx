/**
 * Consistent section wrapper for public pages with alternating surface tokens.
 */
export function PublicSection({
  id,
  children,
  surface = "app",
  bordered = true,
  narrow = false,
  className = "",
}) {
  const bgClass =
    surface === "surface"
      ? "bg-[var(--bg-surface)]"
      : surface === "elevated"
      ? "bg-[var(--bg-surface-elevated)]"
      : "bg-[var(--bg-app)]";

  const borderClass = bordered ? "border-b border-[var(--border-subtle)]" : "";
  const widthClass = narrow ? "max-w-4xl" : "max-w-7xl 2xl:max-w-[1440px]";

  return (
    <section id={id} className={`py-14 sm:py-20 ${bgClass} ${borderClass} ${className}`}>
      <div className={`${widthClass} mx-auto px-4 sm:px-6 lg:px-8`}>{children}</div>
    </section>
  );
}

export default PublicSection;
