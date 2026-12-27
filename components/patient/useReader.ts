"use client";

import { useEffect, useRef, useState } from "react";

const NO_VOICE = "Walang boses ang device na ito. Basahin muna natin dito.";

/** iPhones and Android phones name the Filipino voice differently. */
const filipino = (voice: SpeechSynthesisVoice) => /^(fil|tl)\b/i.test(voice.lang);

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
    const voice = speech.getVoices().find(filipino);
    setPlaying(true);
    parts.forEach((text, i) => {
      const words = new SpeechSynthesisUtterance(text);
      words.lang = voice?.lang ?? "fil-PH";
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
