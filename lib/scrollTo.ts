/**
 * Scroll to an element via the global smooth-scroll driver
 * (falls back to native scrolling when the driver isn't mounted).
 */
export function scrollToSection(selector: string, offset = 0) {
  const el = document.querySelector(selector);
  if (!el) return;

  const top =
    el.getBoundingClientRect().top + window.scrollY - offset;

  const driver = (
    window as unknown as { __scrollTarget?: (y: number) => void }
  ).__scrollTarget;

  if (driver) {
    driver(top);
  } else {
    window.scrollTo({ top, behavior: "smooth" });
  }

  // keep the URL hash in sync without triggering a native jump
  if (selector.startsWith("#")) {
    history.replaceState(history.state, "", selector);
  }
}
