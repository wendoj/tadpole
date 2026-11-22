"use client";
import {
  blur,
  ReducedMotionConfig,
  scale,
  spring,
  transition,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Lockup } from "@/components/brand/mark";
import { buttonClasses, cx, Icon } from "@/components/ui";

const MotionLink = motion.create(Link);

// The nav is 64px tall. The button appears once the upload has gone under it, and goes only once the
// upload's last 96px are back in view. The gap between the two stops a trackpad's small back-and-forth
// near one line from showing and hiding the button on every frame.
const SHOW_BELOW = 64;
const HIDE_ABOVE = 160;

/**
 * The landing nav, sticky and frosted (after Firecrawl). Its bottom line appears once the page has
 * scrolled, and "Drop your CV" pops in only once the hero's upload is out of view, so the first screen
 * keeps one action. Sign in slides over to make room, and slides back only once the button has gone.
 */
export function SiteNav() {
  const pop = useTempoTransition(spring.pop);
  const out = useTempoTransition(transition.popOut);
  const [scrolled, setScrolled] = useState(false);
  const [uploadHidden, setUploadHidden] = useState(false);

  useEffect(() => {
    // Looked up on every scroll: the hero's entrance remounts the upload, so a held node goes stale.
    const onScroll = () => {
      setScrolled(window.scrollY > 4);
      const upload = document.getElementById("start");
      if (!upload) return setUploadHidden(false);
      const bottom = upload.getBoundingClientRect().bottom;
      setUploadHidden((hidden) => (hidden ? bottom < HIDE_ABOVE : bottom < SHOW_BELOW));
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
        <ReducedMotionConfig>
          <div className="flex items-center gap-1">
            {/* layout="position" moves Sign in without stretching its text. */}
            <MotionLink
              layout="position"
              transition={pop}
              href="/login"
              className={buttonClasses({ variant: "ghost" })}
            >
              Sign in
            </MotionLink>
            <AnimatePresence initial={false}>
              {uploadHidden && (
                <motion.a
                  key="drop"
                  href="#start"
                  initial={{ opacity: 0, scale: scale.menu, filter: blur.icon }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)", transition: { ...pop, delay: 0.12 } }}
                  exit={{ opacity: 0, scale: scale.menu, filter: blur.icon, transition: out }}
                  className={buttonClasses({ variant: "primary", icon: true, className: "origin-right" })}
                >
                  <Icon name="upload" />
                  Drop your CV
                </motion.a>
              )}
            </AnimatePresence>
          </div>
        </ReducedMotionConfig>
      </nav>
    </div>
  );
}
