"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent, Ref } from "react";
import Typewriter, { TypewriterCursor, useTypedLength } from "components/typewriter";
import styles from "styles/home-terminal.module.css";

const previewStatus = "AI replies are unavailable in this preview.";
const replyCharacterDelay = 20;
const questionPlaceholder = "Type a question…";

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function isTerminalOpen() {
  return window.location.hash === "#ask";
}

function isTerminalOpenOnServer() {
  return false;
}

export default function Home() {
  const terminalRequested = useSyncExternalStore(
    subscribeToHash,
    isTerminalOpen,
    isTerminalOpenOnServer,
  );
  const { visibleLength, introComplete } = useTypedLength(terminalRequested);
  const terminalOpen = terminalRequested && visibleLength === 0;
  const introRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreIntroFocus = useRef(false);

  useEffect(() => {
    if (terminalRequested) restoreIntroFocus.current = true;

    if (terminalOpen) {
      inputRef.current?.focus();
    } else if (!terminalRequested && introComplete && restoreIntroFocus.current) {
      introRef.current?.querySelector<HTMLAnchorElement>('a[href="#ask"]')?.focus();
      restoreIntroFocus.current = false;
    }
  }, [introComplete, terminalOpen, terminalRequested]);

  return (
    <main className="flex h-full px-[2.5%]">
      <div className={`max-w-full max-h-[95%] shadow-lg bg-black px-8 py-3 relative bg-opacity-40 mt-4 h-fit${terminalRequested ? " w-full" : ""}`}>
        <div className="pointer-events-none absolute top-3 left-3 animate-slow_blink text-5xl" aria-hidden="true">
          &lceil;
        </div>
        <div className="pointer-events-none absolute bottom-3 right-3 animate-slow_blink text-5xl" aria-hidden="true">
          &rfloor;
        </div>
        <div className="animate-flicker">
          <div hidden={terminalOpen} inert={terminalRequested} ref={introRef}>
            <Typewriter visibleLength={visibleLength} />
          </div>
          <div hidden={!terminalOpen}>
            <HomeTerminal inputRef={inputRef} open={terminalOpen} />
          </div>
        </div>
      </div>
    </main>
  );
}

function HomeTerminal({ inputRef, open }: { inputRef: Ref<HTMLInputElement>; open: boolean }) {
  const [draft, setDraft] = useState("");
  const [questions, setQuestions] = useState<string[]>([]);
  const [replyLength, setReplyLength] = useState(previewStatus.length);
  const transcriptRef = useRef<HTMLDivElement>(null);
  const isTyping = replyLength < previewStatus.length;
  const questionCount = questions.length;

  useEffect(() => {
    if (!isTyping) return;

    const timer = window.setInterval(() => {
      setReplyLength((length) => Math.min(length + 1, previewStatus.length));
    }, replyCharacterDelay);
    return () => window.clearInterval(timer);
  }, [isTyping, questionCount]);

  useEffect(() => {
    if (!open) return;
    const transcript = transcriptRef.current;
    if (transcript) transcript.scrollTop = transcript.scrollHeight;
  }, [open, questionCount, replyLength]);

  function submitQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const question = draft.trim();
    if (!question) return;

    setQuestions((previous) => [...previous, question]);
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReplyLength(reduceMotion ? previewStatus.length : 0);
    setDraft("");
  }

  return (
    <section id="ask" className={styles.terminal} aria-labelledby="ask-title">
      <header className={styles.header}>
        <h1 id="ask-title">
          <span className="bg-black">
            Fire away, or return to{" "}
            <a href="#">index</a>
          </span>
        </h1>
      </header>

      <div
        className={styles.transcript}
        ref={transcriptRef}
        role="log"
        aria-label="Conversation"
        aria-relevant="additions text"
      >
        {questions.map((question, index) => {
          const typingReply = index === questionCount - 1 && isTyping;

          return (
            <div className={styles.exchange} key={index}>
              <p className={styles.question}>
                <span className={`${styles.marker} bg-black`} aria-hidden="true">&gt;</span>
                <span className="sr-only">You: </span>
                <span><span className="bg-black">{question}</span></span>
              </p>
              <p className={styles.reply}>
                <span className="bg-black">
                  {typingReply ? (
                    <span aria-hidden="true">
                      {previewStatus.slice(0, replyLength)}
                      <TypewriterCursor />
                    </span>
                  ) : previewStatus}
                </span>
              </p>
            </div>
          );
        })}
      </div>

      <form className={styles.composer} onSubmit={submitQuestion}>
        <span className={`${styles.marker} bg-black`} aria-hidden="true">&gt;</span>
        <label className="sr-only" htmlFor="ask-question">Your question</label>
        <input
          autoComplete="off"
          className="bg-black"
          enterKeyHint="send"
          id="ask-question"
          maxLength={1000}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={questionPlaceholder}
          ref={inputRef}
          style={{
            width: `calc(${draft.length || questionPlaceholder.length} * (1ch + var(--terminal-tracking)) + 0.25rem)`,
          }}
          value={draft}
        />
      </form>
    </section>
  );
}
