"use client";

import { useEffect, useState, type ReactNode } from "react";
import AutoHeight from "embla-carousel-auto-height";
import {
  Carousel,
  CarouselContent,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel";
import story from "./story.module.css";

const PLUGINS = [AutoHeight()];

/** Where the wall of quotes has room for two columns. Keep in step with story.module.css. */
const WALL = "(min-width: 632px)";

/** shadcn places the arrows beside the slides. Here they sit in a row above them. */
const ARROW = "liquid-glass top-auto right-auto left-auto static size-11 translate-y-0 border-0";

/**
 * The reviews. On phones it is one review at a time, moved by swiping or by the buttons.
 * On wider screens the carousel is off: the whole wall shows and the buttons are hidden.
 */
export default function ReviewCarousel({ count, children }: { count: number; children: ReactNode }) {
  const [api, setApi] = useState<CarouselApi>();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!api) return;
    const update = () => setIndex(api.selectedScrollSnap());
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  return (
    <Carousel
      aria-label="Reviews"
      setApi={setApi}
      plugins={PLUGINS}
      opts={{
        align: "start",
        breakpoints: {
          [WALL]: { active: false },
          "(prefers-reduced-motion: reduce)": { duration: 0 },
        },
      }}
    >
      <div className={story.reviewControls}>
        <CarouselPrevious className={ARROW} />
        <p aria-live="polite">
          {index + 1} of {count}
        </p>
        <CarouselNext className={ARROW} />
      </div>
      <CarouselContent className={story.reviewTrack}>{children}</CarouselContent>
    </Carousel>
  );
}
