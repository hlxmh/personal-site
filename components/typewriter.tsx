"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import style from "styles/app.module.css";

type Segment =
  | { text: string; href?: string }
  | { iconPath: string; href: string; label: string };

const segments: Segment[] = [
  { text: "HELLO. I AM A DEVELOPER FROM THE UNIVERSITY OF WATERLOO. I MAKE " },
  { text: "projects", href: "/project/" },
  { text: " WHEN I CAN. I ALSO LISTEN TO A LOT OF " },
  { text: "music", href: "/sound/" },
  { text: "AND WATCH A LOT OF " },
  { text: "movies", href: "/img/" },
  { text: ". YOU CAN READ MY " },
  { text: "thoughts", href: "/txt/" },
  { text: " ON THOSE TOPICS. " },
  { text: "OR, YOU CAN " },
  { text: "ask", href: "#ask" },
  { text: " ME ANYTHING. " },
  {
    iconPath:
      "M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.05-.02-1.9-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.49-1.11-1.49-.91-.63.07-.62.07-.62 1 .08 1.53 1.06 1.53 1.06.89 1.57 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.36-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.3 9.3 0 0 1 12 7.17a9.3 9.3 0 0 1 2.5.35c1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.47-.01 2.81 0 .27.18.59.69.49A10.25 10.25 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z",
    href: "https://github.com/hlxmh",
    label: "GitHub profile",
  },
  {
    iconPath:
      "M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8.75 6.75a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0ZM6 9.5h2.5V18H6Zm4.5 0H13v1.15A3 3 0 0 1 15.55 9c2.42 0 3.2 1.4 3.2 3.9V18h-2.5v-4.65c0-1.25-.28-2.1-1.5-2.1-1.2 0-1.75.85-1.75 2.1V18h-2.5Z",
    href: "https://www.linkedin.com/in/huang-michael/",
    label: "LinkedIn profile",
  },
];

function segmentTextLength(segment: Segment) {
  return "text" in segment ? segment.text.length : 0;
}

const completeText = segments
  .map((segment) => ("text" in segment ? segment.text : ""))
  .join("");

const homeVisitKey = "home-intro-visited";
let visitedInThisPage = false;

let segmentStart = 0;
const positionedSegments = segments.map((segment) => {
  const positionedSegment = { ...segment, start: segmentStart };
  segmentStart += segmentTextLength(segment);
  return positionedSegment;
});

export function useTypedLength(erasing: boolean) {
  const [length, setLength] = useState(0);
  const currentLength = useRef(0);

  useEffect(() => {
    const totalLength = completeText.length;
    function showCharacters(count: number) {
      currentLength.current = count;
      setLength(count);
    }

    if (erasing) {
      const startLength = currentLength.current;
      if (startLength === 0) return;

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const duration = reduceMotion ? 0 : 450;
      const startedAt = performance.now();
      let frame: number;

      function eraseCharacters(now: number) {
        const progress = duration === 0 ? 1 : Math.max(0, Math.min((now - startedAt) / duration, 1));
        showCharacters(Math.ceil(startLength * (1 - progress)));
        if (progress < 1) frame = window.requestAnimationFrame(eraseCharacters);
      }

      frame = window.requestAnimationFrame(eraseCharacters);
      return () => window.cancelAnimationFrame(frame);
    }

    let timer: number;

    function typeNextCharacter(position: number) {
      if (position >= totalLength) return;
      const delay = completeText[position] === " " ? 0 : 50 + Math.random() * 100;
      timer = window.setTimeout(() => {
        showCharacters(position + 1);
        typeNextCharacter(position + 1);
      }, delay);
    }

    // Defer recording the visit so a development effect replay cancels it first.
    timer = window.setTimeout(() => {
      let returning = visitedInThisPage;
      try {
        returning ||= window.localStorage.getItem(homeVisitKey) === "1";
        if (!returning) window.localStorage.setItem(homeVisitKey, "1");
      } catch {
        // In-page navigation can still remember the visit if storage is blocked.
      }
      visitedInThisPage = true;

      if (returning) showCharacters(totalLength);
      else typeNextCharacter(0);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [erasing]);

  return { visibleLength: length, introComplete: length === completeText.length };
}

export function TypewriterCursor() {
  return <span aria-hidden="true" className="after:content-['│'] motion-safe:after:animate-blink" />;
}

export default function Typewriter({ visibleLength }: { visibleLength: number }) {
  return (
    <p className={["overflow-x-hidden", style.text].join(" ")}>
      <span className="bg-black">
        {positionedSegments.map((segment, index) => {
          if ("iconPath" in segment) {
            if (visibleLength < segment.start) return null;

            return (
              <a
                aria-label={segment.label}
                className={[style.socialLink, "animate-glow"].join(" ")}
                href={segment.href}
                key={segment.href}
                rel="noopener noreferrer"
                target="_blank"
              >
                <svg
                  aria-hidden="true"
                  className={style.socialIcon}
                  viewBox="0 0 24 24"
                >
                  <path
                    fill="currentColor"
                    fillRule="evenodd"
                    d={segment.iconPath}
                  />
                </svg>
              </a>
            );
          }

          const visibleText = segment.text.slice(
            0,
            Math.max(0, Math.min(segment.text.length, visibleLength - segment.start)),
          );

          if (!visibleText) return null;
          if (!segment.href) return <span key={index}>{visibleText}</span>;

          const isFragmentLink = segment.href.startsWith("#");
          const TextLink = isFragmentLink ? "a" : Link;
          return (
            <TextLink
              className={`${style.link} animate-glow`}
              href={segment.href}
              key={segment.href}
            >
              <span>{visibleText}</span>
            </TextLink>
          );
        })}
        <TypewriterCursor />
      </span>
    </p>
  );
}
