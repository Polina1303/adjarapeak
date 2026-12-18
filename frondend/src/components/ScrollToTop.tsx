import { useEffect, useRef, useState } from "react";
import { useLocation } from "@tanstack/react-router";
import { ArrowUp } from "lucide-react";

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const pathname = useLocation({ select: (location) => location.pathname });

  useEffect(() => {
    const keepClear = Array.from(
      document.querySelectorAll("[data-scroll-top-clear]"),
    );
    const onScroll = () => {
      const target = button.current;
      if (!target) return;
      // Layout offsets stay fixed while the button animates in and out.
      const overlaps = (element: Element) => {
        const area = element.getBoundingClientRect();
        return (
          area.right > target.offsetLeft &&
          area.left < target.offsetLeft + target.offsetWidth &&
          area.top < target.offsetTop + target.offsetHeight &&
          area.bottom > target.offsetTop
        );
      };
      setVisible(window.scrollY > 400 && !keepClear.some(overlaps));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const scrollUp = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      ref={button}
      disabled={!visible}
      type="button"
      onClick={scrollUp}
      aria-label="Scroll to top"
      className={`fixed bottom-20 right-4 lg:bottom-6 lg:right-6 z-50 flex h-11 w-11 items-center justify-center rounded-full bg-ember text-ember-foreground shadow-lg transition-all duration-300 hover:scale-110 hover:shadow-xl ${
        visible
          ? "opacity-100 translate-y-0 pointer-events-auto"
          : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
