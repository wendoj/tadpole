"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Icon } from "@/components/ui";

/**
 * The landing nav, sticky and frosted (after Firecrawl). Its bottom line appears once the page has
 * scrolled, and "Drop your CV" appears only once the hero's upload is out of view, so the first screen
 * keeps one action.
 */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [uploadHidden, setUploadHidden] = useState(false);

  useEffect(() => {
    // Looked up on every scroll: the hero's entrance remounts the upload, so a held node goes stale.
    const onScroll = () => {
      setScrolled(window.scrollY > 4);
      const upload = document.getElementById("start");
      setUploadHidden(upload ? upload.getBoundingClientRect().bottom < 64 : false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={cx(
        "sticky top-0 z-30 border-b bg-surface-page/80 backdrop-blur-md transition-colors duration-micro",
        scrolled ? "border-line" : "border-transparent",
      )}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 md:border-x md:border-line md:px-12">
        <Link href="/" className="flex items-center text-fg no-underline" aria-label="tadpole home">
          <Lockup className="text-heading" />
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/login" className={buttonClasses({ variant: "ghost" })}>
            Sign in
          </Link>
          {uploadHidden && (
            <a href="#start" className={buttonClasses({ variant: "primary", icon: true })}>
              <Icon name="upload" />
              Drop your CV
            </a>
          )}
        </div>
      </nav>
    </div>
  );
}
