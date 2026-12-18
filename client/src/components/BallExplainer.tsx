import React, { useEffect, useRef, useState } from "react";
import { Radio, Square } from "lucide-react";
import {
  mountBallExplainer,
  type BallExplainerController,
  type BallExplainerState,
} from "../lib/ballExplainer";

const initial: BallExplainerState = {
  open: false,
  playing: false,
  failed: false,
  status: "",
  available: true,
};

export default function BallExplainer() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const controller = useRef<BallExplainerController | null>(null);
  const [state, setState] = useState(initial);
  useEffect(() => {
    if (!canvas.current || !audio.current) return;
    const instance = mountBallExplainer(canvas.current, audio.current, setState);
    controller.current = instance;
    return () => {
      controller.current = null;
      instance.dispose();
    };
  }, []);

  return (
    <div className="ball-explainer">
      <button
        type="button"
        className="ball-explainer-trigger"
        aria-describedby="ball-explainer-description"
        onClick={() => controller.current?.toggle()}
        disabled={!state.available}
      >
        <span className="ball-explainer-scene" aria-hidden="true">
          <img src="/images/ball/pitch.webp" alt="Illustrative cricket pitch viewed from the bowler’s end" loading="lazy" decoding="async" width={1200} height={600} />
          <canvas ref={canvas} aria-hidden="true" />
        </span>
        <span className="ball-explainer-action">
          {!state.available ? "Animation unavailable" : state.open ? "Close and bowl the ball" : "Open the ball"}
        </span>
      </button>
      <p id="ball-explainer-description">
        Loose metal pieces inside the white plastic ball create a rattle as it moves.
        The animation illustrates how the ball works; our batter hits it back.
      </p>
      <button
        type="button"
        className="ball-sound"
        aria-describedby="ball-sound-description"
        onClick={() => controller.current?.toggleAudio()}
      >
        {state.playing ? <Square size={19} aria-hidden="true" /> : <Radio size={21} aria-hidden="true" />}
        {state.playing ? "Stop sound" : "Hear the ball"}
      </button>
      <span id="ball-sound-description" className="sr-only">
        A recording of a blind cricket ball being bowled and hit at training.
      </span>
      <audio ref={audio} src="/audio/blind-cricket-ball.mp3" preload="none" />
      <p className={state.failed ? "sound-error" : "sr-only"} role="status" aria-live="polite">{state.status}</p>
      <noscript>
        <p>JavaScript is needed for the animation. You can still hear the ball.</p>
        <audio controls aria-label="Hear the ball recording" src="/audio/blind-cricket-ball.mp3" preload="none" />
      </noscript>
    </div>
  );
}
