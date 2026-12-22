@import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cinzel+Decorative:wght@700;900&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');

/* =====================================================================
   The Magic House — base visual compartilhada (login + aplicação)
   Noite azul-marinho, ouro velho, pergaminho e velas.
   ===================================================================== */

:root {
  --bg0: #060919;
  --bg1: #0c1230;
  --panel: rgba(10, 14, 38, .84);
  --panel-solid: #0b1030;
  --glass: rgba(6, 9, 28, .78);
  --field: rgba(4, 7, 26, .72);
  --ink: #f3e8cc;
  --muted: #b5ad99;
  --line: rgba(226, 184, 87, .38);
  --line-strong: rgba(226, 184, 87, .75);
  --gold: #e2b857;
  --gold-hi: #f8e2a0;
  --gold-lo: #9c7430;
  --metal: var(--gold);
  --accent: #e2b857;
  --on: #1a1206;
  --tint: rgba(226, 184, 87, 0);
  --parch: #e9d3a2;
  --parch-2: #d2b573;
  --parch-ink: #3b2810;
  --disp: 'Cinzel', 'Trajan Pro', Georgia, 'Times New Roman', serif;
  --deco: 'Cinzel Decorative', 'Cinzel', Georgia, serif;
  --serif: 'EB Garamond', 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
  --r: 14px;
  --shadow: 0 22px 60px rgba(0, 0, 0, .55);
  --f: 1;
  color-scheme: dark;
}

/* Casas: apenas o acento muda, a noite continua a mesma */
[data-theme=ember]  { --accent: #d94a55; --on: #fff;    --tint: rgba(190, 36, 48, .16); }
[data-theme=ocean]  { --accent: #e8b82e; --on: #1a1206; --tint: rgba(232, 184, 46, .12); }
[data-theme=violet] { --accent: #4f8be0; --on: #fff;    --tint: rgba(48, 98, 200, .18); }
[data-theme=forest] { --accent: #2fa56e; --on: #fff;    --tint: rgba(24, 132, 82, .18); }

[data-mode=light] {
  --bg0: #efe2bd; --bg1: #e5d19b;
  --panel: rgba(250, 241, 216, .93); --panel-solid: #f7ebc8;
  --glass: rgba(247, 235, 200, .92); --field: rgba(255, 249, 230, .95);
  --ink: #2a1d0c; --muted: #6b5a3a;
  --line: rgba(120, 84, 20, .45); --line-strong: rgba(120, 84, 20, .85);
  --gold: #9c6f1c; --gold-hi: #7a5410; --gold-lo: #5a3f12;
  color-scheme: light;
}

[data-contrast=high] {
  --bg0: #000; --bg1: #000; --panel: #000; --panel-solid: #000; --glass: #000; --field: #000;
  --ink: #fff; --muted: #ececec; --line: #ffd34d; --line-strong: #ffd34d;
  --gold: #ffd34d; --gold-hi: #fff2b0; --gold-lo: #ffd34d;
}

*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }

html { font-size: calc(100% * var(--f, 1)); scroll-behavior: smooth; }

body {
  margin: 0;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg0);
  color: var(--ink);
  font-family: var(--serif);
  font-size: 1.08rem;
  line-height: 1.55;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4 { font-family: var(--disp); font-weight: 600; margin: 0; letter-spacing: .03em; }
p { margin: 0 0 .8em; }
a { color: var(--gold-hi); }
img { max-width: 100%; }
button, input, select, textarea { font: inherit; color: inherit; }
button { cursor: pointer; }

:focus-visible { outline: 3px solid var(--gold-hi); outline-offset: 3px; border-radius: 6px; }

.visually-hidden {
  position: absolute !important; width: 1px; height: 1px; margin: -1px; padding: 0;
  overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0;
}

.skip-link {
  position: fixed; left: 12px; top: -60px; z-index: 100; padding: 10px 16px;
  background: var(--gold); color: #1a1206; font-family: var(--disp); border-radius: 8px;
  transition: top .2s;
}
.skip-link:focus { top: 12px; }

/* ---------------------------------------------------------------- cenário */
.forest-scene {
  position: fixed; inset: 0; z-index: -2; overflow: hidden; pointer-events: none;
  background:
      radial-gradient(ellipse 70% 45% at 52% 6%, rgba(78, 98, 215, .38), transparent 70%),
  radial-gradient(ellipse 100% 60% at 50% 110%, var(--tint), transparent 70%),
  linear-gradient(180deg, #04061a 0%, #0a1030 38%, #141a49 72%, #0d0f2c 100%);
}
[data-mode=light] .forest-scene {
  background: radial-gradient(ellipse 80% 50% at 50% 0%, #fff3cf, transparent 70%), linear-gradient(180deg, #f3e6c1, #e0c88f);
}

.forest-scene .stars {
  position: absolute; inset: 0 0 35% 0; opacity: .9;
  background-image:
  radial-gradient(1.4px 1.4px at 12% 18%, #fff, transparent), radial-gradient(1px 1px at 24% 8%, #cfd8ff, transparent),
  radial-gradient(1.6px 1.6px at 36% 26%, #fff, transparent), radial-gradient(1px 1px at 47% 12%, #ffe9b0, transparent),
  radial-gradient(1.2px 1.2px at 58% 30%, #fff, transparent), radial-gradient(1px 1px at 69% 6%, #cfd8ff, transparent),
  radial-gradient(1.6px 1.6px at 78% 22%, #fff, transparent), radial-gradient(1px 1px at 88% 14%, #ffe9b0, transparent),
  radial-gradient(1.2px 1.2px at 94% 34%, #fff, transparent), radial-gradient(1px 1px at 6% 38%, #cfd8ff, transparent),
  radial-gradient(1px 1px at 30% 40%, #fff, transparent), radial-gradient(1.2px 1.2px at 64% 44%, #fff, transparent);
  background-size: 640px 360px;
  animation: twinkle 7s ease-in-out infinite alternate;
}
[data-mode=light] .forest-scene .stars { opacity: 0; }

.forest-scene .moon {
  position: absolute; top: 2%; left: 51%; width: clamp(80px, 8vw, 128px); aspect-ratio: 1; border-radius: 50%;
  background: radial-gradient(circle at 38% 36%, #fffdf0, #f6ecc4 55%, #cfc08e 100%);
  box-shadow: 0 0 50px 16px rgba(255, 243, 200, .35), 0 0 150px 70px rgba(110, 140, 255, .22);
}
[data-mode=light] .forest-scene .moon { opacity: .5; }

.forest-scene .castle {
  position: absolute; left: 0; right: 0; bottom: 0; height: 66vh;
  background: url('/images/castle.svg') center bottom / cover no-repeat;
  opacity: .96;
}
[data-mode=light] .forest-scene .castle { opacity: .18; filter: sepia(1); }

.forest-scene .shelf {
  position: absolute; top: 0; bottom: 0; width: 26vw; min-width: 170px;
  background: url('/images/shelves.svg') 0 0 / 300px auto repeat;
  opacity: .5;
  -webkit-mask-image: linear-gradient(90deg, #000 0%, #000 25%, transparent 100%);
  mask-image: linear-gradient(90deg, #000 0%, #000 25%, transparent 100%);
}
.forest-scene .shelf-left { left: 0; }
.forest-scene .shelf-right { right: 0; transform: scaleX(-1); }
[data-mode=light] .forest-scene .shelf { opacity: .22; }

.forest-scene .mist {
  position: absolute; left: 0; right: 0; bottom: 0; height: 30vh;
  background: linear-gradient(180deg, transparent, rgba(40, 50, 120, .24));
}

body::before {
  content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
  background: radial-gradient(ellipse at 50% 35%, transparent 38%, rgba(0, 0, 8, .62) 100%);
}
[data-mode=light] body::before { background: radial-gradient(ellipse at 50% 35%, transparent 50%, rgba(90, 60, 10, .28) 100%); }
[data-contrast=high] .forest-scene > * { opacity: .12 !important; }

/* velas, faíscas e varinhas (criadas por scene.js) */
.hp-layer { position: absolute; inset: 0; overflow: hidden; }

.hp-candle {
  position: absolute; left: var(--x); top: calc(var(--y) - var(--rope));
  width: 12px; height: 38px; padding-top: var(--rope);
  box-sizing: content-box;
  animation: bob 6s ease-in-out infinite; animation-delay: var(--delay);
}
.hp-candle::before { /* corda */
  content: ""; position: absolute; left: 50%; top: 0; width: 1px; height: var(--rope);
  background: linear-gradient(180deg, transparent, rgba(226, 184, 87, .55));
}
.hp-candle i { /* cera */
  position: absolute; left: 0; bottom: 0; width: 12px; height: 28px; border-radius: 2px 2px 4px 4px;
  background: linear-gradient(90deg, #cdb98a, #fff3d2 45%, #b9a273);
  box-shadow: 0 0 30px 10px rgba(255, 190, 90, .16);
}
.hp-candle i::before { /* chama */
  content: ""; position: absolute; left: 50%; top: -17px; width: 8px; height: 17px; margin-left: -4px;
  border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%;
  background: radial-gradient(ellipse at 50% 70%, #fff7c8 0, #ffcf62 45%, #ff8a2a 80%, transparent 100%);
  filter: drop-shadow(0 0 8px #ffb54a);
  animation: flicker 1.4s ease-in-out infinite alternate; animation-delay: var(--delay);
}

.hp-spark {
  position: absolute; left: var(--x); top: var(--y); width: var(--s); height: var(--s); border-radius: 50%;
  background: radial-gradient(circle, #fff6cf 0, rgba(255, 224, 140, .7) 40%, transparent 70%);
  animation: drift var(--d) linear infinite; animation-delay: var(--delay); opacity: 0;
}
.hp-wand {
  position: absolute; left: var(--x); top: var(--y); width: clamp(110px, 12vw, 180px); opacity: .55;
  animation: wandfloat var(--d) ease-in-out infinite alternate; animation-delay: var(--delay);
  filter: drop-shadow(0 0 10px rgba(255, 230, 150, .5));
}

.login-page .forest-scene .moon { left: 30%; }
.shoot { position: absolute; top: var(--y); left: var(--x); width: 140px; height: 2px; opacity: 0; transform: rotate(28deg);
  background: linear-gradient(90deg, #fff, rgba(255, 233, 160, .6) 30%, transparent); border-radius: 2px;
  filter: drop-shadow(0 0 6px #ffe9a8); animation: shoot 9s ease-in infinite; animation-delay: var(--delay); }
@keyframes shoot { 0%, 92% { opacity: 0; transform: translate(0, 0) rotate(28deg); } 93% { opacity: 1; } 100% { opacity: 0; transform: translate(420px, 220px) rotate(28deg); } }
.cursor-spark { position: fixed; z-index: 90; width: 8px; height: 8px; margin: -4px 0 0 -4px; border-radius: 50%; pointer-events: none;
  background: radial-gradient(circle, #fff7d0, rgba(255, 210, 110, .8) 45%, transparent 70%); animation: cspark .9s ease-out forwards; }
@keyframes cspark { to { transform: translate(var(--dx), var(--dy)) scale(.2); opacity: 0; } }
.gold-text { background-size: 100% 220%; animation: shimmer 6s ease-in-out infinite alternate; }
@keyframes shimmer { from { background-position: 0 0; } to { background-position: 0 100%; } }
@keyframes twinkle { from { opacity: .55; } to { opacity: 1; } }
@keyframes flicker { from { transform: scale(1, 1) translateX(0); opacity: .92; } to { transform: scale(.9, 1.1) translateX(.6px); opacity: 1; } }
@keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(8px); } }
@keyframes drift {
  0% { transform: translate(0, 0); opacity: 0; } 15% { opacity: .9; }
  85% { opacity: .5; } 100% { transform: translate(24px, -150px); opacity: 0; }
}
@keyframes wandfloat { from { transform: translateY(0) rotate(-6deg); } to { transform: translateY(-26px) rotate(4deg); } }

/* ---------------------------------------------------------------- tipografia e ornamentos */
.eyebrow {
  display: block; font-family: var(--disp); font-size: .74rem; letter-spacing: .26em;
  text-transform: uppercase; color: var(--gold); margin-bottom: .5rem;
}

.gold-text {
  background: linear-gradient(180deg, #fff1bd 0%, #e8bf61 45%, #a37a2c 100%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  filter: drop-shadow(0 2px 14px rgba(226, 184, 87, .35));
}
[data-contrast=high] .gold-text { background: none; color: var(--gold); filter: none; }
[data-mode=light] .gold-text { background: linear-gradient(180deg, #7a5410, #3f2a08); -webkit-background-clip: text; background-clip: text; filter: none; }

.orn-line {
  display: flex; align-items: center; justify-content: center; gap: 14px; color: var(--gold); font-size: .8rem;
}
.orn-line::before, .orn-line::after {
  content: ""; flex: 0 1 150px; height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold) 60%, transparent);
}

/* ---------------------------------------------------------------- botões */
.primary-button, .submit-button {
  display: inline-flex; align-items: center; justify-content: center; gap: .55rem;
  padding: .72rem 1.3rem; border-radius: 12px; border: 1px solid var(--gold-hi);
  font-family: var(--disp); font-weight: 700; font-size: .86rem; letter-spacing: .06em; text-transform: uppercase;
  color: var(--on);
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 55%, #fff) 0%, var(--accent) 48%, color-mix(in srgb, var(--accent) 58%, #000) 100%);
  box-shadow: 0 6px 18px rgba(0, 0, 0, .4), inset 0 1px 0 rgba(255, 255, 255, .45);
  transition: transform .18s, filter .18s, box-shadow .18s;
}
.primary-button:hover, .submit-button:hover { transform: translateY(-2px); filter: brightness(1.08); box-shadow: 0 10px 26px rgba(0, 0, 0, .5), 0 0 22px color-mix(in srgb, var(--accent) 55%, transparent); }
.primary-button:active, .submit-button:active { transform: translateY(0); }
.primary-button:disabled { opacity: .55; cursor: not-allowed; transform: none; }
.primary-button.full-button, .submit-button { width: 100%; }

.ghost-button {
  display: inline-flex; align-items: center; gap: .5rem; padding: .5rem 1rem; border-radius: 999px;
  background: rgba(6, 9, 28, .55); border: 1px solid var(--line-strong); color: var(--gold-hi);
  font-family: var(--disp); font-size: .78rem; letter-spacing: .05em; text-decoration: none;
  transition: background .2s, box-shadow .2s, transform .2s;
}
.ghost-button:hover { background: rgba(226, 184, 87, .14); box-shadow: 0 0 18px rgba(226, 184, 87, .3); transform: translateY(-1px); }
[data-mode=light] .ghost-button { background: rgba(255, 248, 226, .7); color: var(--gold-lo); }

.icon-button, .tool-button {
  width: 42px; height: 42px; display: inline-grid; place-items: center; border-radius: 50%;
  background: rgba(6, 9, 28, .6); border: 1px solid var(--line-strong); color: var(--gold-hi); font-size: 1.1rem;
  transition: background .2s, box-shadow .2s;
}
.icon-button:hover, .tool-button:hover { background: rgba(226, 184, 87, .16); box-shadow: 0 0 16px rgba(226, 184, 87, .35); }

/* ---------------------------------------------------------------- campos */
label, .control-label {
  display: block; font-family: var(--disp); font-size: .72rem; letter-spacing: .16em; text-transform: uppercase;
  color: var(--gold); margin: 1rem 0 .4rem;
}
.label-hint { text-transform: none; letter-spacing: 0; font-family: var(--serif); font-style: italic; color: var(--muted); margin-left: .4rem; font-size: .9rem; }

input:not([type=checkbox]):not([type=radio]):not([type=file]), select, textarea {
  width: 100%; padding: .7rem .9rem; border-radius: 10px; border: 1px solid var(--line);
  background: var(--field); color: var(--ink);
  transition: border-color .2s, box-shadow .2s;
}
input::placeholder, textarea::placeholder { color: color-mix(in srgb, var(--muted) 75%, transparent); font-style: italic; }
input:focus, select:focus, textarea:focus { outline: none; border-color: var(--gold-hi); box-shadow: 0 0 0 3px rgba(226, 184, 87, .25), 0 0 18px rgba(226, 184, 87, .2); }
select option { background: #0b1030; color: #f3e8cc; }

.input-wrap { position: relative; }
.input-wrap input:not([type=checkbox]):not([type=radio]):not([type=file]) { padding-left: 2.7rem; padding-right: 2.9rem; }
.field-icon { position: absolute; left: .95rem; top: 50%; transform: translateY(-50%); color: var(--gold); pointer-events: none; }
.password-toggle {
  position: absolute; right: .55rem; top: 50%; transform: translateY(-50%); width: 34px; height: 34px; border-radius: 8px;
  background: transparent; border: 0; color: var(--gold); font-size: 1rem;
}
.password-toggle[aria-pressed=true] { color: var(--gold-hi); text-shadow: 0 0 10px var(--gold); }

.form-feedback { min-height: 1.4em; margin: .8rem 0 0; font-size: .98rem; color: var(--gold-hi); }
.form-feedback.is-error, .form-feedback.error { color: #ff9b9b; }
.form-feedback.is-success, .form-feedback.success { color: #9be3b2; }

/* ---------------------------------------------------------------- cabeçalho simples (login) + marca */
.topbar {
  position: sticky; top: 0; z-index: 30; display: flex; align-items: center; gap: 24px;
  padding: 10px max(24px, calc((100vw - 1500px) / 2));
  background: linear-gradient(180deg, rgba(4, 6, 22, .92), rgba(4, 6, 22, .55) 80%, transparent);
}
[data-mode=light] .topbar { background: linear-gradient(180deg, rgba(247, 235, 200, .96), rgba(247, 235, 200, .6) 80%, transparent); }

.brand { display: inline-flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; white-space: nowrap; }
.brand-mark { width: 62px; height: 52px; object-fit: contain; filter: drop-shadow(0 0 12px rgba(226, 184, 87, .5)); }
.brand-text { display: flex; flex-direction: column; line-height: 1; }
.brand-the { font-family: var(--deco); font-size: .95rem; color: var(--gold-hi); letter-spacing: .08em; margin-left: .3rem; }
.brand-name { font-family: var(--deco); font-weight: 900; font-size: 1.75rem; letter-spacing: .02em; margin-top: 2px; }

.topbar-actions { margin-left: auto; display: flex; align-items: center; gap: 14px; }
.realm-label { display: inline-flex; align-items: center; gap: 8px; font-family: var(--disp); font-size: .72rem; letter-spacing: .18em; text-transform: uppercase; color: var(--muted); }
.realm-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--gold); box-shadow: 0 0 10px var(--gold); }
.access-toggle {
  display: inline-flex; align-items: center; gap: .5rem; padding: .5rem 1rem; border-radius: 999px;
  background: rgba(6, 9, 28, .6); border: 1px solid var(--line-strong); color: var(--gold-hi); font-family: var(--disp); font-size: .78rem; letter-spacing: .05em;
}
.access-toggle:hover { background: rgba(226, 184, 87, .16); }

/* ---------------------------------------------------------------- painel de acessibilidade */
.access-panel {
  position: fixed; top: 84px; right: 18px; z-index: 60; width: min(400px, calc(100vw - 28px));
  max-height: calc(100vh - 104px); overflow: auto; padding: 22px;
  background: linear-gradient(160deg, rgba(18, 24, 66, .97), rgba(7, 10, 32, .98));
  border: 1px solid var(--line-strong); border-radius: 18px;
  box-shadow: var(--shadow), inset 0 0 0 4px rgba(226, 184, 87, .06);
  backdrop-filter: blur(14px);
}
[data-mode=light] .access-panel { background: linear-gradient(160deg, #fbf1d3, #efdfb0); }
.access-heading, .panel-heading { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
.access-panel h2 { font-size: 1.25rem; color: var(--gold-hi); }
.access-group { margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }
.access-group:first-of-type { border-top: 0; }
.access-group .control-label { margin-top: 0; }

.segmented { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 10px; overflow: hidden; }
.segmented button { padding: .5rem 1rem; background: transparent; border: 0; color: var(--ink); font-family: var(--disp); font-size: .78rem; }
.segmented button[aria-pressed=true] { background: var(--gold); color: #1a1206; }

.contrast-button, .reset-color-button {
  padding: .55rem 1rem; border-radius: 10px; background: transparent; border: 1px solid var(--line-strong);
  color: var(--ink); font-family: var(--disp); font-size: .78rem; letter-spacing: .04em;
}
.contrast-button:hover, .reset-color-button:hover { background: rgba(226, 184, 87, .14); }
.contrast-button[aria-pressed=true] { background: rgba(226, 184, 87, .22); border-color: var(--gold-hi); }
.reset-color-button { margin-top: 10px; }

.house-selection-hint { color: var(--muted); font-size: .96rem; margin: 0 0 12px; }
.house-choice-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
.house-card {
  display: grid; justify-items: center; gap: 2px; padding: 12px 8px 10px; text-align: center;
  background: rgba(4, 7, 26, .6); border: 1px solid var(--line); border-radius: 12px;
  transition: transform .2s, border-color .2s, box-shadow .2s;
}
.house-card:hover { transform: translateY(-2px); border-color: var(--gold-hi); }
.house-card[aria-pressed=true] { border-color: var(--gold-hi); box-shadow: 0 0 0 2px rgba(226, 184, 87, .35), 0 0 22px rgba(226, 184, 87, .3); background: rgba(226, 184, 87, .1); }
.house-card img { width: 46px; height: 46px; filter: drop-shadow(0 2px 6px rgba(0, 0, 0, .6)); }
.house-card strong { font-family: var(--disp); font-size: .9rem; color: var(--gold-hi); }
.house-card small { color: var(--muted); font-style: italic; font-size: .85rem; }
.house-card-default { grid-column: 1 / -1; padding: 10px; }

.generic-color-options { display: flex; flex-wrap: wrap; gap: 10px; }
.generic-color-swatch { width: 28px; height: 28px; border-radius: 50%; background: var(--swatch); border: 2px solid rgba(255, 255, 255, .35); }
.generic-color-swatch[aria-pressed=true] { outline: 3px solid var(--gold-hi); outline-offset: 2px; }

/* ---------------------------------------------------------------- página de login */
.page-content {
  flex: 1; width: min(1280px, calc(100% - 48px)); margin: 0 auto; padding: 24px 0 56px;
  display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr); gap: clamp(24px, 5vw, 70px); align-items: center;
}
.intro { text-align: center; }
.intro .intro-kicker { font-family: var(--serif); font-style: italic; font-size: 1.7rem; color: var(--gold-hi); margin: 0; }
.intro h1 { font-family: var(--deco); font-weight: 900; font-size: clamp(2.4rem, 5.4vw, 4.6rem); line-height: 1.08; margin: .1em 0 .3em; }
.intro-copy { max-width: 36ch; margin: 0 auto 1.1rem; font-style: italic; font-size: 1.25rem; color: #e6dcc0; }
[data-mode=light] .intro-copy { color: var(--ink); }
.intro .orn-line { margin: 1rem 0; }
.lore-note { max-width: 40ch; margin: 1.2rem auto 0; font-style: italic; color: var(--muted); }
.lore-note p { margin: 0; }
.login-banners { display: flex; justify-content: center; gap: clamp(6px, 1.4vw, 16px); margin-top: 1.6rem; }
.login-banners img { width: clamp(58px, 8vw, 104px); filter: drop-shadow(0 8px 14px rgba(0, 0, 0, .6)); animation: sway 7s ease-in-out infinite; transform-origin: top center; }
.login-banners img:nth-child(2) { animation-delay: -1.7s; } .login-banners img:nth-child(3) { animation-delay: -3.4s; } .login-banners img:nth-child(4) { animation-delay: -5s; }
@keyframes sway { 0%, 100% { transform: rotate(-1.4deg); } 50% { transform: rotate(1.4deg); } }

.auth-card {
  position: relative; padding: clamp(22px, 3vw, 38px); border-radius: 20px;
  background: linear-gradient(160deg, rgba(20, 28, 78, .86), rgba(7, 10, 32, .93));
  border: 1px solid var(--line-strong);
  box-shadow: var(--shadow), 0 0 0 6px rgba(226, 184, 87, .05), inset 0 0 0 5px rgba(226, 184, 87, .06);
  backdrop-filter: blur(10px);
}
[data-mode=light] .auth-card { background: linear-gradient(160deg, #fbf1d3, #efdfb0); }
.card-ornament { text-align: center; color: var(--gold); letter-spacing: .3em; font-size: .8rem; opacity: .8; }
.ornament-top { margin-bottom: 14px; } .ornament-bottom { margin-top: 18px; }

.form-switch { display: grid; grid-template-columns: 1fr 1fr; border: 1px solid var(--line-strong); border-radius: 12px; overflow: hidden; margin-bottom: 20px; }
.switch-tab { padding: .75rem; background: transparent; border: 0; font-family: var(--disp); font-size: .86rem; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
.switch-tab.active { background: linear-gradient(180deg, rgba(226, 184, 87, .3), rgba(226, 184, 87, .1)); color: var(--gold-hi); box-shadow: inset 0 -2px 0 var(--gold); }

.form-heading h2 { font-size: 1.7rem; color: var(--ink); }
.form-heading h2 em { font-style: normal; color: var(--gold-hi); }
.form-heading p { color: var(--muted); font-style: italic; margin-top: .3rem; }
.submit-button { margin-top: 1.3rem; }
.switch-hint { text-align: center; color: var(--muted); margin: 1.2rem 0 0; }
.switch-hint button { background: none; border: 0; color: var(--gold-hi); text-decoration: underline; text-underline-offset: 3px; font-family: var(--serif); font-size: 1em; }

.avatar-picker-row { display: flex; align-items: center; gap: 16px; margin-bottom: 4px; }
.avatar-picker { position: relative; width: 74px; height: 74px; border-radius: 50%; margin: 0; display: grid; place-items: center; overflow: visible; background: var(--field); border: 2px solid var(--gold); cursor: pointer; }
.avatar-picker img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }
.avatar-picker #avatar-placeholder { font-size: 1.8rem; color: var(--gold); }
.avatar-plus { position: absolute; right: -4px; bottom: -4px; width: 24px; height: 24px; border-radius: 50%; background: var(--gold); color: #1a1206; display: grid; place-items: center; font-weight: 700; font-family: var(--disp); }
.avatar-copy { display: grid; gap: 2px; }
.avatar-copy strong { font-family: var(--disp); color: var(--gold-hi); font-size: .95rem; }
.avatar-copy span { color: var(--muted); font-size: .9rem; }
.photo-link { margin: 4px 0 0; padding: 0; text-transform: none; letter-spacing: 0; font-family: var(--serif); font-size: 1rem; color: var(--gold-hi); text-decoration: underline; cursor: pointer; }

.page-footer, .footer {
  display: flex; justify-content: center; align-items: center; gap: 16px; padding: 22px 16px 28px;
  font-family: var(--disp); font-size: .72rem; letter-spacing: .3em; color: var(--muted);
}
.page-footer i, .footer i { color: var(--gold); font-style: normal; }

@media (max-width: 920px) {
.page-content { grid-template-columns: 1fr; }
.topbar { padding-inline: 16px; }
.realm-label { display: none; }
.brand-name { font-size: 1.35rem; }
}
@media (prefers-reduced-motion: reduce) {
*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }
}
