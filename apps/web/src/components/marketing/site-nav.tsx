"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Icon } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

// The nav is 64px tall. The button shows once the hero has gone under it and hides only once the
// hero's last 96px are back, so a scroll resting near one line can't toggle it.
const SHOW_BELOW = 64;
const HIDE_ABOVE = 160;

/**
 * The landing nav, sticky and frosted (after Firecrawl). "Drop your CV" stays mounted and is revealed
 * with CSS (`.nav-cta`), so a state change never mounts, unmounts or re-lays-out the bar. Scroll is
 * read at most once a frame, against `#hero-end`, a static marker that no entrance animation remounts.
 */
export function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [past, setPast] = useState(false);
  // The page is cached for everyone, so the session is read here. Until it arrives the link is
  // held invisible at its width, so neither label flashes and the bar doesn't shift.
  const session = authClient.useSession();
  const member = Boolean(session.data && !(session.data.user as { isAnonymous?: boolean }).isAnonymous);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 4);
      const end = document.getElementById("hero-end");
      if (!end) return;
      const y = end.getBoundingClientRect().top;
      setPast((was) => (was ? y < HIDE_ABOVE : y < SHOW_BELOW));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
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
        <div className="flex items-center">
          <Link
            href={member ? "/matches" : "/login"}
            className={buttonClasses({ variant: "ghost", className: cx(session.isPending && "invisible") })}
          >
            {member ? "Your matches" : "Sign in"}
          </Link>
          {/* inert while closed: out of the tab order and the accessibility tree. */}
          <div className="nav-cta" data-shown={past || undefined} inert={!past}>
            <div className="min-w-0 overflow-hidden pl-1">
              <a
                href="#start"
                className={buttonClasses({
                  variant: "primary",
                  icon: true,
                  className: "nav-cta-button whitespace-nowrap",
                })}
              >
                <Icon name="upload" />
                Drop your CV
              </a>
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
}
