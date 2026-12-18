import React, { useEffect, useRef, useState } from "react";
import { Radio, Square } from "lucide-react";

type Phase = "closed" | "opening" | "open" | "closing";
type Clip = "opening" | "closing";
const settled = (phase: Phase): Phase => phase === "opening" ? "open" : phase === "closing" ? "closed" : phase;
const isMoving = (phase: Phase): phase is Clip => phase === "opening" || phase === "closing";

export default function BallExplainer() {
  const [phase, setPhase] = useState<Phase>("closed");
  const phaseRef = useRef<Phase>("closed");
  const [visibleClip, setVisibleClip] = useState<Clip | null>(null);
  const [endFrameShown, setEndFrameShown] = useState(false);
  const closedPoster = useRef<HTMLImageElement>(null);
  const openPoster = useRef<HTMLImageElement>(null);
  const [playing, setPlaying] = useState(false);
  const [status, setStatus] = useState("");
  const [failed, setFailed] = useState(false);
  const openVideo = useRef<HTMLVideoElement>(null);
  const bowlVideo = useRef<HTMLVideoElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const playbackId = useRef(0);
  const watchdog = useRef<ReturnType<typeof setTimeout> | null>(null);
  const audioId = useRef(0);

  function clearWatchdog() {
    if (watchdog.current !== null) clearTimeout(watchdog.current);
    watchdog.current = null;
  }

  function changePhase(next: Phase) {
    phaseRef.current = next;
    setPhase(next);
  }

  function stopAudio() {
    audioId.current++;
    audio.current?.pause();
    if (audio.current) audio.current.currentTime = 0;
    setPlaying(false);
  }

  function finish(clip: Clip, message?: string) {
    if (phaseRef.current !== clip) return;
    playbackId.current++;
    clearWatchdog();
    changePhase(settled(clip));
    activeVideoFor(clip)?.pause();
    setVisibleClip(null);
    setEndFrameShown(false);
    if (clip === "closing") setPlaying(false);
    setStatus(message ?? (clip === "opening" ? "Ball open. Loose steel ball bearings are illustrated." : "Ball closed."));
    setFailed(Boolean(message));
  }

  function activeVideoFor(clip: Clip) {
    return clip === "opening" ? openVideo.current : bowlVideo.current;
  }

  function armWatchdog(clip: Clip) {
    clearWatchdog();
    watchdog.current = setTimeout(() => {
      finish(clip, "The animation could not finish loading. The ball is shown in its final position. Hear the ball is still available.");
    }, 7000);
  }

  function playAudio() {
    if (!audio.current) return;
    const id = ++audioId.current;
    audio.current.currentTime = 0;
    setFailed(false);
    setPlaying(true);
    setStatus("Playing the recording of a ball being bowled and hit.");
    audio.current.play().catch(() => {
      if (audioId.current !== id) return;
      setPlaying(false);
      setFailed(true);
      setStatus("Sound could not be played. Try Hear the ball again.");
    });
  }

  function toggle() {
    if (isMoving(phaseRef.current)) return;
    const clip = phaseRef.current === "closed" ? "opening" : "closing";
    stopAudio();
    setFailed(false);
    setEndFrameShown(false);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      changePhase(settled(clip));
      setStatus(clip === "opening" ? "Ball open. Loose steel ball bearings are illustrated." : "Ball closed.");
      if (clip === "closing") playAudio();
      return;
    }
    const video = activeVideoFor(clip);
    changePhase(clip);
    setVisibleClip(null);
    setStatus(clip === "opening" ? "The ball turns and separates into two halves." : "The ball closes and bowls down the pitch. The batter hits it back.");
    if (!video) {
      finish(clip, "The animation is unavailable. Hear the ball is still available.");
      return;
    }
    const id = ++playbackId.current;
    video.currentTime = 0;
    video.muted = clip === "opening";
    armWatchdog(clip);
    // Start directly from the user gesture, including on iOS. Do not use a
    // JavaScript timer or a second audio clock to control the native video.
    video.play().catch(() => {
      if (playbackId.current !== id || phaseRef.current !== clip) return;
      finish(clip, "The animation could not play. Hear the ball is still available.");
    });
  }

  function videoPlaying(clip: Clip) {
    if (phaseRef.current !== clip) return;
    setVisibleClip(clip);
    if (clip === "closing") setPlaying(!bowlVideo.current?.muted);
    armWatchdog(clip);
  }

  // Both endpoint images stay mounted and decoded. Reveal the destination
  // during the encoded final-frame hold, before iOS tears down an ended video.
  // If timing events are delayed, finish() still reveals the same ready image.
  function revealEndFrame(clip: Clip) {
    if (phaseRef.current !== clip) return;
    const video = activeVideoFor(clip);
    const poster = clip === "opening" ? openPoster.current : closedPoster.current;
    if (!video || !Number.isFinite(video.duration) || !poster?.complete || !poster.naturalWidth) return;
    if (video.currentTime >= video.duration - 0.4) setEndFrameShown(true);
  }

  function toggleAudio() {
    if (phaseRef.current === "closing" && bowlVideo.current) {
      const video = bowlVideo.current;
      video.muted = !video.muted;
      setPlaying(!video.muted);
      setStatus(video.muted ? "Recording muted." : "Recording playing.");
      return;
    }
    if (audio.current && !audio.current.paused) {
      stopAudio();
      setStatus("Recording stopped.");
    } else {
      playAudio();
    }
  }

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stopWhenHidden = () => {
      if (!document.hidden) return;
      const current = phaseRef.current;
      if (isMoving(current)) finish(current);
      stopAudio();
    };
    const onMotionChange = () => {
      const current = phaseRef.current;
      if (motion.matches && isMoving(current)) finish(current);
    };
    document.addEventListener("visibilitychange", stopWhenHidden);
    motion.addEventListener("change", onMotionChange);
    return () => {
      playbackId.current++;
      audioId.current++;
      clearWatchdog();
      document.removeEventListener("visibilitychange", stopWhenHidden);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  const busy = isMoving(phase);
  const posterOpen = phase === "open" || (phase === "closing" && !endFrameShown) || (phase === "opening" && endFrameShown);
  const action = phase === "closed" ? "Open the ball" : phase === "open" ? "Close and bowl the ball" : phase === "opening" ? "Opening the ball…" : "Closing and bowling…";

  return (
    <div className="ball-explainer">
      <button type="button" className="ball-explainer-trigger"
        aria-describedby="ball-explainer-description" aria-disabled={busy} onClick={toggle}>
        <span className="ball-explainer-scene" aria-hidden="true">
          <img ref={closedPoster} className={!posterOpen ? "ball-poster-active" : "ball-poster"} src="/images/ball/closed.webp" alt="Illustrative closed blind cricket ball on a cricket pitch" width={960} height={540} decoding="sync" />
          <img ref={openPoster} className={posterOpen ? "ball-poster-active" : "ball-poster"} src="/images/ball/open-bearings.webp" alt="Illustrative open blind cricket ball with four bearings" width={960} height={540} decoding="sync" />
          <video ref={openVideo} className={visibleClip === "opening" && !endFrameShown ? "ball-clip-active" : "ball-clip"} src="/images/ball/open.mp4?v=bearings-smooth" preload="metadata" playsInline muted disablePictureInPicture
            onPlaying={() => videoPlaying("opening")} onWaiting={() => { if (phaseRef.current === "opening") armWatchdog("opening"); }}
            onTimeUpdate={() => revealEndFrame("opening")} onEnded={() => finish("opening")} onError={() => finish("opening", "The opening animation could not play. Hear the ball is still available.")}/>
          <video ref={bowlVideo} className={visibleClip === "closing" && !endFrameShown ? "ball-clip-active" : "ball-clip"} src="/images/ball/bowl.mp4?v=bearings-smooth" preload="metadata" playsInline disablePictureInPicture
            onPlaying={() => videoPlaying("closing")} onWaiting={() => { if (phaseRef.current === "closing") armWatchdog("closing"); }}
            onTimeUpdate={() => revealEndFrame("closing")} onEnded={() => finish("closing")} onError={() => finish("closing", "The bowling animation could not play. Hear the ball is still available.")}/>
        </span>
        <span className="ball-explainer-action">{action}</span>
      </button>
      <p id="ball-explainer-description">
        Loose metal pieces, such as ball bearings, inside the white plastic ball create a rattle as it moves.
        The animation shows illustrative ball bearings, not their exact number or size; our batter hits it back.
      </p>
      <button type="button" className="ball-sound" aria-describedby="ball-sound-description" onClick={toggleAudio}>
        {playing ? <Square size={19} aria-hidden="true" /> : <Radio size={21} aria-hidden="true" />}
        {playing ? "Stop sound" : "Hear the ball"}
      </button>
      <span id="ball-sound-description" className="sr-only">A recording of a blind cricket ball being bowled and hit at training.</span>
      <audio ref={audio} src="/audio/blind-cricket-ball.mp3" preload="none"
        onPlaying={() => setPlaying(true)} onEnded={() => setPlaying(false)}
        onPause={() => { if (phaseRef.current !== "closing") setPlaying(false); }} />
      <p className={failed ? "sound-error" : "sr-only"} role="status" aria-live="polite">{status}</p>
      <noscript>
        <p>JavaScript is needed for the animation. You can still hear the ball.</p>
        <audio controls aria-label="Hear the ball recording" src="/audio/blind-cricket-ball.mp3" preload="none" />
      </noscript>
    </div>
  );
}
