"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { MAX_VOICE_SECONDS } from "@/lib/limits";

const TYPES = ["audio/webm;codecs=opus", "audio/mp4", "audio/ogg;codecs=opus"];

const NO_MIC = "I can’t use the microphone. Please type for now.";
const NO_WORDS = "I didn’t hear anything.\nTry again, or type instead.";
const NOT_NOW = "I couldn’t write down what you said. Please type for now.";

export type Voice = {
  step: "ready" | "recording" | "writing";
  /** What to tell her when it did not work. Typing always does. */
  note: string | null;
  /** The microphone would not open, so typing is the way. */
  blocked: boolean;
  start: () => Promise<void>;
  stop: () => void;
  /** Puts away an old note. */
  clear: () => void;
};

const never = () => () => {};
/** False when this browser has no way to record. */
export const useCanRecord = () => useSyncExternalStore(never, () => "MediaRecorder" in window && !!navigator.mediaDevices?.getUserMedia, () => true);

/** Records up to a minute and hands back the words. The sound itself is dropped straight away. */
export function useVoice(patientKey: string, heard: (words: string) => void): Voice {
  const [step, setStep] = useState<Voice["step"]>("ready");
  const [note, setNote] = useState<string | null>(null);
  const [blocked, setBlocked] = useState(false);
  const recorder = useRef<MediaRecorder | null>(null);
  const here = useRef(true);
  const tell = useRef(heard);
  useEffect(() => {
    tell.current = heard;
  });

  const stop = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
  }, []);

  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      stop();
    };
  }, [stop]);

  useEffect(() => {
    if (step !== "recording") return;
    const timer = setTimeout(stop, MAX_VOICE_SECONDS * 1000);
    return () => clearTimeout(timer);
  }, [step, stop]);

  async function start() {
    if (step !== "ready") return;
    setNote(null);
    let mic: MediaStream | undefined;
    const release = () => mic?.getTracks().forEach((track) => track.stop());
    try {
      mic = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!here.current) return release();
      const type = TYPES.find((one) => MediaRecorder.isTypeSupported(one));
      if (!type) throw new Error();
      const made = new MediaRecorder(mic, { mimeType: type, audioBitsPerSecond: 32_000 });
      const pieces: Blob[] = [];
      made.ondataavailable = (event) => pieces.push(event.data);
      made.onstop = () => {
        release();
        recorder.current = null;
        if (here.current) void write(new Blob(pieces, { type: type.split(";")[0] }));
      };
      recorder.current = made;
      made.start();
      setStep("recording");
    } catch {
      release();
      if (!here.current) return;
      setNote(NO_MIC);
      setBlocked(true);
    }
  }

  async function write(sound: Blob) {
    setStep("writing");
    let words: string | null = null;
    try {
      const answer = await fetch(`/api/p/${patientKey}/voice`, { method: "POST", headers: { "Content-Type": sound.type }, body: sound });
      if (answer.ok) words = ((await answer.json()) as { text: string | null }).text;
    } catch {
      // The note below tells her to type instead.
    }
    if (!here.current) return;
    setStep("ready");
    if (words) tell.current(words);
    else setNote(words === "" ? NO_WORDS : NOT_NOW);
  }

  return { step, note, blocked, start, stop, clear: () => setNote(null) };
}
