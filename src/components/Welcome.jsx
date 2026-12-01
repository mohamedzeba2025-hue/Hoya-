import React, { useState } from "react";

const styles = `
  .welcome-screen {
    min-height: 100vh;
    min-height: 100svh;
    width: 100%;
    overflow: hidden;
    color: #10264d;
    background: #071a42;
    font-family: 'DM Sans', Arial, sans-serif;
    display: flex;
    flex-direction: column;
    align-items: stretch;
  }
  .welcome-hero {
    min-height: 43vh;
    min-height: 43svh;
    padding: max(30px, env(safe-area-inset-top)) 22px 0;
    color: #fff;
    text-align: center;
    background: radial-gradient(ellipse at 50% 80%, #0d54bc 0%, #092c70 38%, #071a42 78%);
    position: relative;
  }
  .welcome-logo {
    margin: 34px auto 5px;
    font: 800 clamp(58px, 15vw, 88px)/1 'Manrope', Arial, sans-serif;
    letter-spacing: -5px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .welcome-logo .globe-o { color: #fff; position: relative; display: inline-grid; place-items: center; }
  .welcome-logo .globe-o svg { width: .83em; height: .83em; margin: 0 -2px; }
  .welcome-cap { position: absolute; width: 1.05em; height: .48em; top: -.24em; left: 50%; transform: translateX(-50%); }
  .welcome-tagline { color: #d9e9ff; font-size: clamp(16px, 4.2vw, 22px); line-height: 1.35; margin: 22px 0 0; }
  .welcome-rule { display: inline-block; width: 48px; height: 2px; vertical-align: middle; margin: 0 17px 5px; background: #438dff; }
  .welcome-art { display: block; width: min(100%, 460px); height: auto; margin: 16px auto -1px; position: relative; z-index: 1; }
  .welcome-panel {
    flex: 1;
    min-height: 0;
    margin-top: -1px;
    padding: 22px 26px 30px;
    text-align: center;
    background: #fff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    position: relative;
    z-index: 2;
    border-radius: 0 0 48% 48% / 0 0 5% 5%;
  }
  .welcome-panel h1 {
    font: 800 clamp(27px, 7.1vw, 38px)/1.2 'Manrope', Arial, sans-serif;
    letter-spacing: -1.2px;
    margin: 0 0 22px;
    color: #10264d;
  }
  .welcome-panel h1 span { color: #1262f5; }
  .welcome-subtitle { color: #8390a7; font-size: clamp(16px, 4.5vw, 21px); margin: 0 0 38px; }
  .welcome-input-wrap {
    width: min(100%, 520px);
    min-height: 64px;
    display: flex;
    align-items: center;
    gap: 17px;
    padding: 0 22px;
    border: 1.5px solid #c7d2e2;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 2px 5px #142e5710;
  }
  .welcome-input-wrap svg { width: 26px; height: 26px; flex: 0 0 auto; color: #52647d; }
  .welcome-input-wrap input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    color: #172b4d;
    background: transparent;
    font: 400 20px 'DM Sans', Arial, sans-serif;
  }
  .welcome-input-wrap input::placeholder { color: #8793a7; opacity: 1; }
  .welcome-start {
    width: min(76%, 310px);
    min-height: 68px;
    margin-top: 30px;
    border: 0;
    border-radius: 999px;
    color: #fff;
    background: linear-gradient(105deg, #1767f7, #0754ed);
    box-shadow: 0 14px 28px #1262f544;
    font: 700 21px 'DM Sans', Arial, sans-serif;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 18px;
  }
  .welcome-start:disabled { opacity: .48; box-shadow: none; cursor: not-allowed; }
  .welcome-start svg { width: 25px; height: 25px; }
  .welcome-footer {
    min-height: 118px;
    padding: 18px 20px max(22px, env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    background: #071a42;
  }
  .welcome-initials {
    width: 76px;
    height: 76px;
    border: 3px solid #1262f5;
    border-radius: 50%;
    color: #fff;
    display: grid;
    place-items: center;
    font: 700 27px 'Manrope', Arial, sans-serif;
  }
  .welcome-footer-line { width: 65px; height: 2px; background: #367cf0; }
  @media (max-height: 700px) {
    .welcome-hero { min-height: 38vh; min-height: 38svh; }
    .welcome-logo { margin-top: 12px; font-size: 58px; }
    .welcome-tagline { margin-top: 10px; }
    .welcome-art { max-height: 190px; }
    .welcome-panel { padding-top: 15px; padding-bottom: 18px; }
    .welcome-panel h1 { margin-bottom: 12px; }
    .welcome-subtitle { margin-bottom: 20px; }
    .welcome-start { min-height: 54px; margin-top: 18px; }
    .welcome-footer { min-height: 85px; }
    .welcome-initials { width: 58px; height: 58px; font-size: 22px; }
  }
`;

function Welcome({ onStart }) {
  const [name, setName] = useState("");
  const cleanName = name.trim().replace(/\\s+/g, " ").slice(0, 40);

  function handleSubmit(event) {
    event.preventDefault();
    if (cleanName) onStart(cleanName);
  }

  return (
    <div className="welcome-screen">
      <style>{styles}</style>
      <section className="welcome-hero" aria-label="Bienvenue dans Hoya">
        <div className="welcome-logo" aria-label="Hoya">
          H
          <span className="globe-o">
            <svg viewBox="0 0 64 64" role="img" aria-label="Globe">
              <defs>
                <radialGradient id="welcomeEarth" cx="32%" cy="25%" r="75%">
                  <stop offset="0%" stopColor="#8bd3ff" />
                  <stop offset="55%" stopColor="#1677e8" />
                  <stop offset="100%" stopColor="#063d9d" />
                </radialGradient>
              </defs>
              <circle cx="32" cy="32" r="29" fill="url(#welcomeEarth)" />
              <path d="M13 18l8-7 8 3 2 7-5 5-1 8-7 2-5-8-5-2zm25-8 9 4 5 8-5 4-7-3-4-7zm-1 25 8-4 9 5-2 10-9 8-7-4-3-8z" fill="#d7edff" opacity=".94"/>
              <path d="M4 32h56M32 3c-10 9-14 19-14 29s4 20 14 29m0-58c10 9 14 19 14 29S42 53 32 61" fill="none" stroke="#b5e0ff" strokeWidth="1.2" opacity=".65"/>
            </svg>
            <svg className="welcome-cap" viewBox="0 0 80 36" aria-hidden="true">
              <path d="M2 13L39 1l39 12-39 13z" fill="#1877fa"/>
              <path d="M20 20v9c11 7 28 7 39 0v-9L39 27z" fill="#0758cf"/>
              <path d="M68 15v12" stroke="#a8d5ff" strokeWidth="2"/>
              <circle cx="68" cy="29" r="3" fill="#a8d5ff"/>
            </svg>
          </span>
          ya
        </div>
        <p className="welcome-tagline">
          <span className="welcome-rule" />Apprends aujourd’hui,
          <br />parle demain<span className="welcome-rule" />
        </p>
        <svg className="welcome-art" viewBox="0 0 440 260" role="img" aria-label="Globe entouré des drapeaux britannique, espagnol et italien">
          <defs>
            <radialGradient id="welcomeGlobe" cx="35%" cy="25%" r="78%">
              <stop offset="0%" stopColor="#8edbff"/>
              <stop offset="48%" stopColor="#1679f5"/>
              <stop offset="100%" stopColor="#063a9e"/>
            </radialGradient>
            <filter id="welcomeGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="8"/>
            </filter>
            <clipPath id="welcomeClip"><circle cx="220" cy="139" r="91"/></clipPath>
          </defs>
          <ellipse cx="220" cy="142" rx="103" ry="101" fill="#0875ff" opacity=".38" filter="url(#welcomeGlow)"/>
          <path d="M82 159C100 225 321 231 361 127" fill="none" stroke="#8bd5ff" strokeWidth="5" opacity=".9"/>
          <path d="M83 159l-2 17m2-17 15 7M361 127l-14-9m14 9-15 7" fill="none" stroke="#8bd5ff" strokeWidth="4" strokeLinecap="round"/>
          <circle cx="220" cy="139" r="94" fill="url(#welcomeGlobe)" stroke="#69c8ff" strokeWidth="3"/>
          <g clipPath="url(#welcomeClip)" fill="#d9f0ff" opacity=".96">
            <path d="M162 62l18-7 14 9-4 11 11 7-3 12-15 5-8 18-15-4-7-18-13-9 8-13z"/>
            <path d="M207 91l18-9 20 7 6 14-11 10-2 18-13 12-10-10-2-17-14-7z"/>
            <path d="M258 75l24 4 15 17-7 13-19-2-11-12z"/>
            <path d="M254 135l18-7 19 9 4 18-14 13-5 25-16 10-9-17-10-22z"/>
            <path d="M184 158l12 6 7 18-9 19-11-7-8-20z"/>
          </g>
          <path d="M220 46v186M127 139h186M157 73c-23 37-23 95 0 132m126-132c23 37 23 95 0 132" fill="none" stroke="#bde7ff" strokeWidth="1.2" opacity=".42"/>
          <g transform="translate(92 75)">
            <circle r="37" fill="#fff" opacity=".18"/><circle r="32" fill="#fff"/><circle r="27" fill="#e9f4ff"/>
            <clipPath id="ukClip"><circle r="23"/></clipPath>
            <g clipPath="url(#ukClip)"><rect x="-24" y="-24" width="48" height="48" fill="#17468d"/><path d="M-24-24L24 24M24-24L-24 24" stroke="#fff" strokeWidth="10"/><path d="M-24-24L24 24M24-24L-24 24" stroke="#d7283e" strokeWidth="4"/><path d="M0-25V25M-25 0H25" stroke="#fff" strokeWidth="15"/><path d="M0-25V25M-25 0H25" stroke="#d7283e" strokeWidth="7"/></g>
          </g>
          <g transform="translate(64 184)">
            <circle r="37" fill="#fff" opacity=".18"/><circle r="32" fill="#fff"/><circle r="26" fill="#f7f7f7"/>
            <clipPath id="esClip"><circle r="23"/></clipPath><g clipPath="url(#esClip)"><rect x="-24" y="-24" width="48" height="48" fill="#c92735"/><rect x="-24" y="-10" width="48" height="20" fill="#f7c832"/></g>
          </g>
          <g transform="translate(360 142)">
            <circle r="37" fill="#fff" opacity=".18"/><circle r="32" fill="#fff"/><circle r="26" fill="#f7f7f7"/>
            <clipPath id="itClip"><circle r="23"/></clipPath><g clipPath="url(#itClip)"><rect x="-24" y="-24" width="16" height="48" fill="#159b61"/><rect x="-8" y="-24" width="16" height="48" fill="#fff"/><rect x="8" y="-24" width="16" height="48" fill="#e33b4c"/></g>
          </g>
        </svg>
      </section>
      <form className="welcome-panel" onSubmit={handleSubmit}>
        <h1>Bienvenue sur <span>Hoya</span> !</h1>
        <p className="welcome-subtitle">Pour commencer, comment t’appelles-tu ?</p>
        <label className="welcome-input-wrap">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/>
          </svg>
          <input
            type="text"
            value={name}
            onChange={event => setName(event.target.value)}
            placeholder="Ton nom"
            aria-label="Ton nom"
            autoComplete="given-name"
            maxLength={40}
            required
          />
        </label>
        <button className="welcome-start" type="submit" disabled={!cleanName}>
          Commencer
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6"/>
          </svg>
        </button>
      </form>
      <footer className="welcome-footer">
        {cleanName && <>
          <span className="welcome-footer-line" />
          <span className="welcome-initials">MZ</span>
          <span className="welcome-footer-line" />
        </>}
      </footer>
    </div>
  );
}

export default Welcome;
