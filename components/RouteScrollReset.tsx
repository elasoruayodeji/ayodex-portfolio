"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

function scrollPageToTopInstant() {
  const html = document.documentElement;
  if (document.body.style.overflow === "hidden") {
    document.body.style.overflow = "";
  }
  const prevBehavior = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  html.scrollTop = 0;
  document.body.scrollTop = 0;
  html.style.scrollBehavior = prevBehavior;
}

export function RouteScrollReset() {
  const pathname = usePathname();
  const prevPathRef = useRef(pathname);
  const isPopStateRef = useRef(false);

  useEffect(() => {
    const onPopState = () => {
      isPopStateRef.current = true;
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useLayoutEffect(() => {
    if (prevPathRef.current === pathname) return;
    prevPathRef.current = pathname;

    const wasPop = isPopStateRef.current;
    isPopStateRef.current = false;

    if (wasPop || window.location.hash) return;

    scrollPageToTopInstant();

    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      if (!window.location.hash && window.scrollY > 0) {
        scrollPageToTopInstant();
      }
      raf2 = window.requestAnimationFrame(() => {
        if (!window.location.hash && window.scrollY > 0) {
          scrollPageToTopInstant();
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      if (raf2) window.cancelAnimationFrame(raf2);
    };
  }, [pathname]);

  return null;
}
