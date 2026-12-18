export interface BallExplainerState {
  open: boolean;
  playing: boolean;
  failed: boolean;
  status: string;
  available: boolean;
}
export interface BallExplainerController {
  toggle(): void;
  toggleAudio(): void;
  dispose(): void;
}
export function mountBallExplainer(
  canvas: HTMLCanvasElement,
  recording: HTMLAudioElement,
  update: (state: BallExplainerState) => void
): BallExplainerController;
