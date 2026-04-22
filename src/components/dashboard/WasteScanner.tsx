/**
 * WasteScanner.jsx  —  EcoStream
 * Drop-in Vite + React component. Uses scoped CSS-in-JS (style tags)
 * so it never leaks into or conflicts with your existing stylesheets.
 *
 * Dependencies: axios  (npm i axios)
 */

import { useState, useRef, useCallback } from "react";
import axios from "axios";

// ── Scoped design tokens (injected once) ──────────────────────────
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;700;800&display=swap');

  .eco-root {
    --eco-bg:        #0d1a0e;
    --eco-surface:   #142416;
    --eco-border:    #1e3820;
    --eco-accent:    #39ff7a;
    --eco-accent2:   #00e5ff;
    --eco-warn:      #ff6b35;
    --eco-text:      #c8e6c9;
    --eco-muted:     #4a7a4e;
    --eco-radius:    12px;
    --eco-font-head: 'Syne', sans-serif;
    --eco-font-mono: 'Space Mono', monospace;
    font-family: var(--eco-font-mono);
    background: var(--eco-bg);
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: flex-start;
    padding: 2rem 1rem 4rem;
    box-sizing: border-box;
  }

  .eco-card {
    width: 100%;
    max-width: 560px;
    background: var(--eco-surface);
    border: 1px solid var(--eco-border);
    border-radius: var(--eco-radius);
    overflow: hidden;
    box-shadow: 0 0 60px rgba(57,255,122,0.06);
  }

  /* ── Header ── */
  .eco-header {
    padding: 1.6rem 2rem 1.4rem;
    border-bottom: 1px solid var(--eco-border);
    display: flex;
    align-items: center;
    gap: 0.9rem;
  }
  .eco-logo {
    width: 36px; height: 36px;
    background: var(--eco-accent);
    border-radius: 8px;
    display: flex; align-items: center; justify-content: center;
    font-size: 1.1rem;
    flex-shrink: 0;
  }
  .eco-title {
    font-family: var(--eco-font-head);
    font-size: 1.25rem;
    font-weight: 800;
    color: var(--eco-accent);
    letter-spacing: -0.5px;
    margin: 0;
  }
  .eco-subtitle {
    font-size: 0.65rem;
    color: var(--eco-muted);
    text-transform: uppercase;
    letter-spacing: 1.5px;
    margin: 0;
  }

  /* ── Drop zone ── */
  .eco-dropzone {
    margin: 1.8rem 2rem 0;
    border: 2px dashed var(--eco-border);
    border-radius: var(--eco-radius);
    padding: 2rem;
    text-align: center;
    cursor: pointer;
    transition: border-color .2s, background .2s;
    position: relative;
    background: rgba(57,255,122,0.02);
  }
  .eco-dropzone:hover, .eco-dropzone.dragover {
    border-color: var(--eco-accent);
    background: rgba(57,255,122,0.05);
  }
  .eco-dropzone input[type=file] {
    position: absolute; inset: 0; opacity: 0; cursor: pointer;
  }
  .eco-drop-icon { font-size: 2.4rem; display: block; margin-bottom: .5rem; }
  .eco-drop-text {
    font-size: 0.75rem; color: var(--eco-muted);
    text-transform: uppercase; letter-spacing: 1px;
  }
  .eco-drop-hint { font-size: 0.65rem; color: var(--eco-muted); margin-top: .3rem; opacity: .7; }

  /* ── Preview ── */
  .eco-preview {
    margin: 1.2rem 2rem 0;
    border-radius: var(--eco-radius);
    overflow: hidden;
    border: 1px solid var(--eco-border);
    position: relative;
  }
  .eco-preview img {
    display: block; width: 100%; max-height: 240px; object-fit: cover;
  }
  .eco-preview-badge {
    position: absolute; top: .5rem; right: .5rem;
    background: rgba(13,26,14,.8); border: 1px solid var(--eco-border);
    color: var(--eco-muted); font-size: .6rem;
    padding: .2rem .5rem; border-radius: 4px;
    text-transform: uppercase; letter-spacing: 1px;
  }

  /* ── Scan button ── */
  .eco-btn {
    display: block;
    width: calc(100% - 4rem);
    margin: 1.2rem 2rem;
    padding: .85rem 1rem;
    background: var(--eco-accent);
    color: #0d1a0e;
    border: none;
    border-radius: var(--eco-radius);
    font-family: var(--eco-font-head);
    font-size: 0.9rem;
    font-weight: 800;
    letter-spacing: .5px;
    cursor: pointer;
    text-transform: uppercase;
    transition: opacity .2s, transform .1s;
  }
  .eco-btn:hover:not(:disabled) { opacity: .88; }
  .eco-btn:active:not(:disabled) { transform: scale(.985); }
  .eco-btn:disabled { opacity: .35; cursor: not-allowed; }

  /* ── Loading bar ── */
  .eco-loading {
    margin: 0 2rem .5rem;
    height: 3px;
    background: var(--eco-border);
    border-radius: 99px;
    overflow: hidden;
  }
  .eco-loading-bar {
    height: 100%;
    background: linear-gradient(90deg, var(--eco-accent), var(--eco-accent2));
    animation: eco-scan 1.4s ease-in-out infinite;
    border-radius: 99px;
    width: 45%;
  }
  @keyframes eco-scan {
    0%   { transform: translateX(-100%); }
    100% { transform: translateX(320%); }
  }

  /* ── Result panel ── */
  .eco-result {
    margin: 0 2rem 2rem;
    border: 1px solid var(--eco-border);
    border-radius: var(--eco-radius);
    overflow: hidden;
    animation: eco-fadein .4s ease;
  }
  @keyframes eco-fadein {
    from { opacity:0; transform: translateY(8px); }
    to   { opacity:1; transform: translateY(0); }
  }

  .eco-result-header {
    padding: .8rem 1.2rem;
    background: rgba(57,255,122,0.07);
    border-bottom: 1px solid var(--eco-border);
    display: flex; align-items: center; gap: .6rem;
  }
  .eco-result-label {
    font-family: var(--eco-font-head);
    font-weight: 800;
    color: var(--eco-accent);
    font-size: .95rem;
    flex: 1;
    text-transform: capitalize;
  }
  .eco-confidence {
    font-size: .7rem;
    color: var(--eco-muted);
    background: var(--eco-surface);
    border: 1px solid var(--eco-border);
    padding: .2rem .5rem;
    border-radius: 4px;
  }

  .eco-metrics {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr;
    gap: 0;
  }
  .eco-metric {
    padding: 1rem .8rem;
    border-right: 1px solid var(--eco-border);
    text-align: center;
  }
  .eco-metric:last-child { border-right: none; }
  .eco-metric-val {
    font-family: var(--eco-font-head);
    font-size: 1.5rem;
    font-weight: 800;
    display: block;
  }
  .eco-metric-val.green  { color: var(--eco-accent); }
  .eco-metric-val.cyan   { color: var(--eco-accent2); }
  .eco-metric-val.orange { color: var(--eco-warn); }
  .eco-metric-lbl {
    font-size: .6rem;
    color: var(--eco-muted);
    text-transform: uppercase;
    letter-spacing: 1px;
    display: block;
    margin-top: .25rem;
  }

  /* credits pop */
  .eco-credits-pop {
    margin: 0 2rem 1.5rem;
    padding: .9rem 1.2rem;
    background: rgba(57,255,122,0.1);
    border: 1px solid var(--eco-accent);
    border-radius: var(--eco-radius);
    display: flex; align-items: center; gap: .8rem;
    animation: eco-pop .5s cubic-bezier(.34,1.56,.64,1);
  }
  @keyframes eco-pop {
    from { opacity:0; transform: scale(.9); }
    to   { opacity:1; transform: scale(1); }
  }
  .eco-credits-icon { font-size: 1.6rem; }
  .eco-credits-text { flex: 1; }
  .eco-credits-earned {
    font-family: var(--eco-font-head);
    font-size: 1.2rem;
    font-weight: 800;
    color: var(--eco-accent);
  }
  .eco-credits-caption {
    font-size: .65rem;
    color: var(--eco-muted);
    text-transform: uppercase;
    letter-spacing: 1px;
  }

  /* ── Error ── */
  .eco-error {
    margin: 0 2rem 1.5rem;
    padding: .8rem 1.2rem;
    background: rgba(255,107,53,.08);
    border: 1px solid rgba(255,107,53,.4);
    border-radius: var(--eco-radius);
    color: var(--eco-warn);
    font-size: .75rem;
  }

  /* ── Footer ── */
  .eco-footer {
    padding: .8rem 2rem;
    border-top: 1px solid var(--eco-border);
    font-size: .6rem;
    color: var(--eco-muted);
    text-transform: uppercase;
    letter-spacing: 1px;
    display: flex; justify-content: space-between;
  }
`;

// ── Util ─────────────────────────────────────────────────────────
function injectStyles(id: string, css: string) {
  if (document.getElementById(id)) return;
  const tag = document.createElement("style");
  tag.id = id;
  tag.textContent = css;
  document.head.appendChild(tag);
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result); // data-URI string
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const ECO_SCORE_COLOR = (score: number) =>
  score >= 70 ? "green" : score >= 45 ? "cyan" : "orange";

// ── Component ────────────────────────────────────────────────────
export default function WasteScanner() {
  injectStyles("ecostream-styles", STYLES);

  const [preview,  setPreview]  = useState<string | null>(null);   // data-URI for <img>
  const [b64Image, setB64Image] = useState<string | null>(null);   // sent to API
  const [result,   setResult]   = useState<any>(null);
  const [loading,  setLoading]  = useState<boolean>(false);
  const [error,    setError]    = useState<string | null>(null);
  const [dragOver, setDragOver] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(async (file: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setResult(null); setError(null);
    const dataUri = await fileToBase64(file);
    setPreview(dataUri);
    setB64Image(dataUri);   // CLIP backend accepts full data-URI
  }, []);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files[0]) handleFile(e.target.files[0]);
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleFile(e.dataTransfer.files[0]);
    }
  };

  const classify = async () => {
    if (!b64Image) return;
    setLoading(true); setResult(null); setError(null);
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/classify",
        { image: b64Image },
        { headers: { "Content-Type": "application/json" } }
      );
      setResult(data);
    } catch (err) {
      setError(
        err.response?.data?.error ?? "Could not reach EcoStream API. Is Flask running?"
      );
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview(null); setB64Image(null);
    setResult(null); setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="eco-root">
      <div className="eco-card">

        {/* Header */}
        <div className="eco-header">
          <div className="eco-logo">♻</div>
          <div>
            <p className="eco-title">EcoStream</p>
            <p className="eco-subtitle">CLIP · Waste Classifier · v1.0</p>
          </div>
        </div>

        {/* Drop zone */}
        <div
          className={`eco-dropzone${dragOver ? " dragover" : ""}`}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            onChange={onInputChange}
          />
          <span className="eco-drop-icon">📦</span>
          <p className="eco-drop-text">Drop packaging image here</p>
          <p className="eco-drop-hint">JPG · PNG · WEBP · max 10 MB</p>
        </div>

        {/* Preview */}
        {preview && (
          <div className="eco-preview">
            <img src={preview} alt="Waste preview" />
            <span className="eco-preview-badge">Loaded</span>
          </div>
        )}

        {/* Scan button */}
        <button
          className="eco-btn"
          onClick={preview ? classify : () => inputRef.current?.click()}
          disabled={loading}
        >
          {loading ? "Scanning…" : preview ? "⚡ Classify Waste" : "Select Image"}
        </button>

        {/* Loading bar */}
        {loading && (
          <div className="eco-loading">
            <div className="eco-loading-bar" />
          </div>
        )}

        {/* Error */}
        {error && <div className="eco-error">⚠ {error}</div>}

        {/* Result */}
        {result && (
          <>
            {/* Eco-Credits pop */}
            <div className="eco-credits-pop">
              <span className="eco-credits-icon">🌿</span>
              <div className="eco-credits-text">
                <span className="eco-credits-earned">+{result.eco_credits} Eco-Credits earned!</span>
                <br />
                <span className="eco-credits-caption">Credited to your EcoStream wallet</span>
              </div>
            </div>

            <div className="eco-result">
              <div className="eco-result-header">
                <span className="eco-result-label">{result.label}</span>
                <span className="eco-confidence">{result.confidence}% confidence</span>
              </div>

              <div className="eco-metrics">
                <div className="eco-metric">
                  <span className={`eco-metric-val ${ECO_SCORE_COLOR(result.eco_score)}`}>
                    {result.eco_score}
                  </span>
                  <span className="eco-metric-lbl">Eco Score</span>
                </div>
                <div className="eco-metric">
                  <span className="eco-metric-val cyan">
                    {(result.profit_margin * 100).toFixed(1)}%
                  </span>
                  <span className="eco-metric-lbl">Profit Margin</span>
                </div>
                <div className="eco-metric">
                  <span className="eco-metric-val green">{result.eco_credits}</span>
                  <span className="eco-metric-lbl">Credits</span>
                </div>
              </div>
            </div>

            <button
              className="eco-btn"
              style={{ background: "transparent", color: "var(--eco-muted)", border: "1px solid var(--eco-border)" }}
              onClick={reset}
            >
              ↺ Scan Another
            </button>
          </>
        )}

        {/* Footer */}
        <div className="eco-footer">
          <span>openai/clip-vit-base-patch32</span>
          <span>Zero-shot · CPU</span>
        </div>

      </div>
    </div>
  );
}
