import { useEffect, useState } from "react";

/**
 * The key of the element nearest the middle of the screen, or null when none crosses it.
 * Mark the elements with data-middle="key" inside `ref`. With `sideways`, the middle is
 * measured across the row, and the row itself has to be around the middle of the page.
 */
export function useMiddle(ref, sideways = false) {
  const [key, setKey] = useState(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const name = target.dataset.middle;
          if (isIntersecting) setKey(name);
          else setKey((current) => (current === name ? null : current));
        }
      },
      { rootMargin: sideways ? "-38% -49% -42% -49%" : "-50% 0px -49% 0px" }
    );
    for (const element of root.querySelectorAll("[data-middle]")) observer.observe(element);
    return () => observer.disconnect();
  }, [ref, sideways]);

  return key;
}
