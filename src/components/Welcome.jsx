import React, { useRef, useState } from "react";
import { Capacitor } from "@capacitor/core";

const css = `
  .wl-screen {
    --wl-navy: #091a3f;
    --wl-paper: #fafbfd;
    width: 100%;
    min-height: 100vh;
    min-height: 100svh;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    background: var(--wl-paper);
    color: #0b1b3f;
    font-family: Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
  }
  .wl-screen *, .wl-screen *::before, .wl-screen *::after { box-sizing: border-box; }
  .wl-hero {
    background: var(--wl-navy);
    padding-top: env(safe-area-inset-top, 0px);
    line-height: 0;
  }
  .wl-hero img, .wl-foot img { display: block; width: 100%; height: auto; }
  .wl-main {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-start;
    padding: clamp(4px, 2.2vh, 22px) 24px 14px;
    text-align: center;
  }
  .wl-main h1 {
    margin: 0 0 8px;
    font-size: clamp(24px, 6.4vw, 32px);
    line-height: 1.15;
    letter-spacing: -0.5px;
    font-weight: 800;
    color: #00001a;
  }
  .wl-main h1 span { color: #0c5cfd; }
  .wl-main p {
    margin: 0 0 22px;
    font-size: clamp(14px, 3.9vw, 17px);
    color: #4e6584;
  }
  .wl-form { width: 100%; max-width: 320px; display: flex; flex-direction: column; align-items: center; }
  .wl-field {
    width: 100%;
    height: 54px;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 0 20px;
    border: 1.5px solid #cdd8ea;
    border-radius: 999px;
    background: #fff;
    box-shadow: 0 4px 14px #1b3a7a14;
  }
  .wl-field:focus-within { border-color: #0c5cfd; box-shadow: 0 0 0 3px #0c5cfd26; }
  .wl-field.err { border-color: #e5484d; }
  .wl-field svg { width: 22px; height: 22px; flex: none; color: #253856; }
  .wl-field input {
    flex: 1;
    min-width: 0;
    height: 100%;
    border: 0;
    outline: 0;
    background: transparent;
    font: inherit;
    font-size: 17px;
    color: #0b1b3f;
  }
  .wl-field input::placeholder { color: #7f8fa8; }
  .wl-error { margin: 8px 0 0; font-size: 13px; color: #c62828; }
  .wl-go {
    margin-top: 20px;
    min-width: 220px;
    height: 54px;
    padding: 0 28px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border: 0;
    border-radius: 999px;
    background: #0c5cfd;
    color: #fff;
    font: inherit;
    font-size: 18px;
    font-weight: 700;
    cursor: pointer;
  }
  .wl-go:active { transform: scale(.98); }
  .wl-go svg { width: 22px; height: 22px; }
  .wl-download {
    margin-top: 12px;
    width: 100%;
    max-width: 320px;
    min-width: 220px;
    min-height: 50px;
    padding: 0 22px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    border: 1.5px solid #0c5cfd;
    border-radius: 999px;
    background: #fff;
    color: #0c5cfd;
    font: inherit;
    font-size: 15px;
    font-weight: 750;
    text-decoration: none;
  }
  .wl-download svg { width: 20px; height: 20px; }
  .wl-download-note { margin: 10px 0 0; font-size: 11px; color: #71819a; }
  .wl-foot {
    margin-top: -2px;
    line-height: 0;
    background: var(--wl-paper);
  }
  .wl-safe { height: env(safe-area-inset-bottom, 0px); background: #0a1d47; }
  .wl-foot img {
    -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 26px);
    mask-image: linear-gradient(to bottom, transparent 0, #000 26px);
  }
`;

export default function Welcome({ onStart }) {
  const [name, setName] = useState("");
  const [error, setError] = useState(false);
  const inputRef = useRef(null);
  const isNativePlatform = Capacitor.isNativePlatform();

  const submit = event => {
    event.preventDefault();
    const clean = name.replace(/\\s+/g, " ").trim();
    if (!clean) {
      setError(true);
      if (inputRef.current) inputRef.current.focus();
      return;
    }
    onStart(clean);
  };

  return (
    <div className="wl-screen">
      <style>{css}</style>

      <header className="wl-hero">
        <img src="/welcome-hero.png" width="1024" height="718" alt="Hoya — Apprends aujourd’hui, parle demain" />
      </header>

      <main className="wl-main">
        <h1>Bienvenue sur <span>Hoya</span> !</h1>
        <p>Pour commencer, comment t’appelles-tu ?</p>
        <form className="wl-form" onSubmit={submit} noValidate>
          <label className={"wl-field" + (error ? " err" : "")}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="4" />
              <path d="M4.5 20c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5z" />
            </svg>
            <input
              ref={inputRef}
              value={name}
              onChange={e => { setName(e.target.value); setError(false); }}
              maxLength={30}
              placeholder="Ton nom"
              autoComplete="given-name"
              enterKeyHint="go"
              aria-label="Ton nom"
            />
          </label>
          {error && <p className="wl-error" role="alert">Entre ton prénom pour continuer.</p>}
          <button className="wl-go" type="submit">
            Commencer
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </form>
        {!isNativePlatform && (
          <>
            <a className="wl-download" href="https://github.com/mohamedzeba2025-hue/Hoya-/releases/latest/download/app-release.apk" aria-label="Télécharger l'application Hoya pour Android">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <path d="m7 10 5 5 5-5M12 15V3" />
              </svg>
              Télécharger Hoya APK
            </a>
            <p className="wl-download-note">Application Android · Téléchargement officiel</p>
          </>
        )}
      </main>

      <footer className="wl-foot">
        <img src="/welcome-footer.png" width="1024" height="280" alt="" aria-hidden="true" />
        <div className="wl-safe" />
      </footer>
    </div>
  );
}
