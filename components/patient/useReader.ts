"use client";

import { useEffect, useRef, useState } from "react";

const NO_VOICE = "This device has no voice. Let’s read it here for now.";

/** A Philippine English voice first, then any other English one. */
const english = (voices: SpeechSynthesisVoice[]) => voices.find(({ lang }) => /^en[-_]PH/i.test(lang)) ?? voices.find(({ lang }) => /^en\b|^en_/i.test(lang));

/** Reads text aloud with the device's own voice. No AI is involved. */
export function useReader() {
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const round = useRef(0);

  useEffect(() => {
    const here = round;
    return () => {
      here.current += 1;
      window.speechSynthesis?.cancel();
    };
  }, []);

  function stop() {
    round.current += 1;
    window.speechSynthesis?.cancel();
    setPlaying(false);
  }

  function quiet() {
    stop();
    setNote(NO_VOICE);
  }

  function read(parts: string[]) {
    setNote(null);
    const speech = window.speechSynthesis;
    if (!speech) return quiet();
    speech.cancel();
    const mine = (round.current += 1);
    const voice = english(speech.getVoices());
    setPlaying(true);
    parts.forEach((text, i) => {
      const words = new SpeechSynthesisUtterance(text);
      words.lang = voice?.lang ?? "en-US";
      if (voice) words.voice = voice;
      words.rate = 0.95;
      words.onerror = () => mine === round.current && quiet();
      if (i === parts.length - 1) words.onend = () => mine === round.current && setPlaying(false);
      speech.speak(words);
    });
    // A device with no voice at all stays silent without saying why.
    setTimeout(() => {
      if (mine === round.current && !speech.speaking && !speech.getVoices().length) quiet();
    }, 1500);
  }

  return { playing, note, read, stop };
}
