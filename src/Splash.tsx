export const SPLASH_MS = 1500

/** Plain splash: logo, tagline and a spinner. */
export default function Splash() {
  return (
    <div className="fullscreen" role="status" aria-label="Loading Threadora">
      <div className="logo xl">Threadora<span className="dot">.</span></div>
      <p className="tagline">Sell from one connected place</p>
      <span className="spinner lg" />
    </div>
  )
}
