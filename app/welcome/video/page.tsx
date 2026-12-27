import transcript from "@/data/one-dsd-welcome-transcript.json";

export const metadata = { title: "One DSD welcome video" };

export default function WelcomeVideoPage() {
  return <article>
    <h1>One DSD welcome video</h1>
    <p>This video uses an avatar.</p>
    <video controls playsInline preload="none" style={{ width: "100%" }} aria-label="One DSD welcome video" src="/media/one-dsd-welcome/v1/video.mp4">
      <track src="/captions/one-dsd-welcome.vtt" kind="captions" srcLang="en" label="English" default />
    </video>
    <h2>Transcript</h2>
    <p style={{ whiteSpace: "pre-line" }}>{transcript}</p>
  </article>;
}
