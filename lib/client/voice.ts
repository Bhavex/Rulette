"use client";

import { useCallback, useRef, useState } from "react";

let player: HTMLAudioElement | null = null;
let speechErrorHandler: ((message: string) => void) | null = null;
let speechRequest = 0;
let phoneVoiceOnly = false;

import { STYLE_VOICE, type RefereeStyle } from "@/lib/referee";

let voiceStyle: RefereeStyle = "dramatic";

export function setVoiceStyle(style: RefereeStyle) {
  voiceStyle = style;
}

export function setPhoneVoice(value: boolean) {
  phoneVoiceOnly = value;
}

export function onSpeechError(handler: ((message: string) => void) | null) {
  speechErrorHandler = handler;
}

function audioElement() {
  if (!player) player = new Audio();
  return player;
}

function silentWav() {
  const sampleRate = 8000;
  const samples = 400;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((character, index) => view.setUint8(offset + index, character.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples * 2, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, samples * 2, true);
  return URL.createObjectURL(new Blob([buffer], { type: "audio/wav" }));
}

export function unlockAudio() {
  const element = audioElement();
  element.src = silentWav();
  element.play().catch(() => undefined);
  if ("speechSynthesis" in window) window.speechSynthesis.getVoices();
}

export function stopSpeaking() {
  speechRequest += 1;
  audioElement().pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function speakLocal(text: string) {
  stopSpeaking();
  speakInBrowser(text);
}

type Clip = { audio: Blob } | { problem: string | null };

async function fetchClip(text: string): Promise<Clip> {
  let response: Response;
  try {
    response = await fetch("/api/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, style: voiceStyle }),
    });
    if (response.status === 204) return { problem: null };
    if (response.ok) return { audio: await response.blob() };
  } catch {
    return { problem: "The referee's voice couldn't reach the server, so the phone voice is reading it instead." };
  }
  const data = await response.json().catch(() => ({}));
  return { problem: `OpenAI speech failed (${data.error ?? `error ${response.status}`}), so the phone voice is reading it instead.` };
}

const ready = new Map<string, Promise<Clip>>();

function clipKey(text: string) {
  return `${voiceStyle}|${text}`;
}

export function preloadSpeech(text: string) {
  if (phoneVoiceOnly || ready.has(clipKey(text))) return;
  ready.clear();
  ready.set(clipKey(text), fetchClip(text));
}

async function getClip(text: string): Promise<Clip> {
  const early = await ready.get(clipKey(text));
  return early && "audio" in early ? early : fetchClip(text);
}

function finished(element: HTMLAudioElement) {
  return new Promise<void>((resolve) => {
    const done = () => {
      element.removeEventListener("ended", done);
      element.removeEventListener("pause", done);
      element.removeEventListener("error", done);
      resolve();
    };
    element.addEventListener("ended", done);
    element.addEventListener("pause", done);
    element.addEventListener("error", done);
  });
}

export function speak(text: string) {
  return speakParts([text]);
}

export async function speakParts(parts: string[], onStart?: () => void) {
  stopSpeaking();
  const request = ++speechRequest;
  if (phoneVoiceOnly) {
    speakInBrowser(parts.join(" "));
    onStart?.();
    return;
  }
  const clips = parts.map(getClip);
  for (const [index, pending] of clips.entries()) {
    const clip = await pending;
    if (request !== speechRequest) return;
    if (!("audio" in clip)) {
      speakInBrowser(parts.slice(index).join(" "));
      onStart?.();
      if (clip.problem) speechErrorHandler?.(clip.problem);
      return;
    }
    const element = audioElement();
    const url = URL.createObjectURL(clip.audio);
    element.src = url;
    try {
      await element.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      speechErrorHandler?.("The phone blocked the referee's voice. Tap to try again.");
      return;
    }
    if (index === 0) onStart?.();
    await finished(element);
    URL.revokeObjectURL(url);
    if (request !== speechRequest) return;
  }
}

function speakInBrowser(text: string) {
  if (!("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const voice = voices.find((item) => item.lang === "en-IN") ?? voices.find((item) => item.lang.startsWith("en"));
  if (voice) utterance.voice = voice;
  utterance.rate = STYLE_VOICE[voiceStyle].rate;
  utterance.pitch = STYLE_VOICE[voiceStyle].pitch;
  window.speechSynthesis.speak(utterance);
}

export function useRecorder() {
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const starting = useRef<Promise<void> | null>(null);
  const [recording, setRecording] = useState(false);

  const start = useCallback(() => {
    stopSpeaking();
    const run = (async () => {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"].find((candidate) =>
        MediaRecorder.isTypeSupported(candidate),
      );
      const instance = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      instance.ondataavailable = (event) => {
        if (event.data.size > 0) chunks.current.push(event.data);
      };
      instance.start();
      recorder.current = instance;
      setRecording(true);
    })();
    starting.current = run;
    return run.finally(() => {
      if (starting.current === run) starting.current = null;
    });
  }, []);

  const stop = useCallback(async () => {
    if (starting.current) await starting.current.catch(() => undefined);
    return new Promise<Blob | null>((resolve) => {
      const instance = recorder.current;
      if (!instance || instance.state === "inactive") {
        setRecording(false);
        resolve(null);
        return;
      }
      instance.onstop = () => {
        instance.stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        recorder.current = null;
        const blob = new Blob(chunks.current, { type: instance.mimeType || "audio/webm" });
        resolve(blob.size > 1500 ? blob : null);
      };
      instance.stop();
    });
  }, []);

  return { recording, start, stop };
}
