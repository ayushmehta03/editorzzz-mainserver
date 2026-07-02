"use client";

import { useEffect, useRef } from "react";

export default function DodgeTheLowballPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLSpanElement>(null);
  const streakRef = useRef<HTMLSpanElement>(null);
  const bestRef = useRef<HTMLSpanElement>(null);
  const startOverlayRef = useRef<HTMLDivElement>(null);
  const overOverlayRef = useRef<HTMLDivElement>(null);
  const finalScoreRef = useRef<HTMLDivElement>(null);
  const overMsgRef = useRef<HTMLParagraphElement>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);
  const retryBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const frame = frameRef.current!;
    const flashEl = flashRef.current!;
    const scoreEl = scoreRef.current!;
    const streakEl = streakRef.current!;
    const bestEl = bestRef.current!;
    const startOverlay = startOverlayRef.current!;
    const overOverlay = overOverlayRef.current!;
    const finalScoreEl = finalScoreRef.current!;
    const overMsgEl = overMsgRef.current!;
    const startBtn = startBtnRef.current!;
    const retryBtn = retryBtnRef.current!;

    const ASPECT = 812 / 440;
    let W = 812,
      H = 440,
      DPR = 1;

    function sizeCanvas() {
      const cssW = frame.clientWidth;
      const cssH = Math.round(cssW / ASPECT);
      DPR = Math.min(window.devicePixelRatio || 1, 2.5);

      W = cssW;
      H = cssH;

      canvas.style.width = cssW + "px";
      canvas.style.height = cssH + "px";
      canvas.width = Math.round(cssW * DPR);
      canvas.height = Math.round(cssH * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    let best = 0;
    try {
      best = parseInt(localStorage.getItem("ez_best") || "0", 10);
    } catch (e) {
      best = 0;
    }
    bestEl.textContent = String(best);

    let playerW: number, playerH: number;
    let player: { x: number; y: number };
    let items: any[] = [];
    let particles: any[] = [];
    let score = 0,
      streak = 0,
      lives = 3,
      speedMult = 1,
      spawnTimer = 0,
      running = false,
      raf = 0,
      lastLevel = 0;
    const keys: Record<string, boolean> = {};

    const NEGATIVE_TYPES = [
      { label: "LOWBALL", sub: "₹200 GIG", color: "#111111" },
      { label: "SCAMMER", sub: "FAKE BRIEF", color: "#8a1f1f" },
      { label: "GHOSTED", sub: "NO REPLY", color: "#555555" },
      { label: "EXPOSURE", sub: '"GREAT PORTFOLIO PIECE"', color: "#3a3a3a" },
    ];

    function resetState() {
      sizeCanvas();
      playerW = Math.max(60, Math.round(W * 0.15));
      playerH = Math.max(20, Math.round(playerW * 0.3));
      player = { x: W / 2 - playerW / 2, y: H - 50 };
      items = [];
      particles = [];
      score = 0;
      streak = 0;
      lives = 3;
      speedMult = 1;
      spawnTimer = 0;
      running = false;
      lastLevel = 0;
    }
    resetState();

    const messages = [
      "That's the freelance grind. No roadmap, no fair rate, just noise.",
      "Five DMs, one ghost, one lowball offer. Sound familiar?",
      "Token paywalls, fake clients, endless scrolling.",
      "The hustle without a roadmap always runs out.",
    ];

    function spawnParticles(x: number, y: number, color: string, count: number) {
      for (let i = 0; i < count; i++) {
        particles.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 1.5) * 5,
          life: 30,
          color,
        });
      }
    }

    const SHAPES = ["rect", "circle", "triangle", "diamond"];

    function spawnItem() {
      const isFair = Math.random() < 0.42;
      const scale = 0.8 + Math.random() * 0.6;
      const baseW = W * 0.12,
        baseH = baseW * 0.34;
      const w = Math.round(baseW * scale),
        h = Math.round(baseH * scale);
      const x = Math.random() * (W - w);
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      let type = null;
      if (!isFair) {
        type = NEGATIVE_TYPES[Math.floor(Math.random() * NEGATIVE_TYPES.length)];
      }
      items.push({
        x,
        y: -h,
        w,
        h,
        fair: isFair,
        type,
        scale,
        shape,
        speed:
          (2.3 * speedMult + Math.random() * 1.3) *
          (1.15 - (scale - 0.7) * 0.2) *
          (W / 812),
      });
    }

    function pulseStat(el: HTMLElement) {
      el.classList.remove("ez-stat-pulse");
      void el.offsetWidth;
      el.classList.add("ez-stat-pulse");
    }

    function triggerLevelFlash() {
      flashEl.classList.remove("ez-flash-active");
      void flashEl.offsetWidth;
      flashEl.classList.add("ez-flash-active");
    }

    function triggerShake() {
      frame.classList.remove("ez-shake");
      void frame.offsetWidth;
      frame.classList.add("ez-shake");
    }

    function update() {
      if (keys["ArrowLeft"] || keys["a"]) player.x -= 7.5;
      if (keys["ArrowRight"] || keys["d"]) player.x += 7.5;
      player.x = Math.max(0, Math.min(W - playerW, player.x));

      spawnTimer++;
      const spawnRate = Math.max(20, 55 - Math.floor(score * 1.6));
      if (spawnTimer > spawnRate) {
        spawnTimer = 0;
        spawnItem();
      }

      for (let i = items.length - 1; i >= 0; i--) {
        const it = items[i];
        it.y += it.speed;

        const hit =
          it.y + it.h > player.y &&
          it.y < player.y + playerH &&
          it.x + it.w > player.x &&
          it.x < player.x + playerW;

        if (hit) {
          items.splice(i, 1);
          if (it.fair) {
            score++;
            streak++;
            speedMult = 1 + score * 0.045;
            spawnParticles(it.x + it.w / 2, it.y, "#fafac8", 14);
            pulseStat(scoreEl);
            pulseStat(streakEl);
            if (Math.floor(score / 5) > lastLevel) {
              lastLevel = Math.floor(score / 5);
              triggerLevelFlash();
            }
          } else {
            streak = 0;
            lives--;
            spawnParticles(it.x + it.w / 2, it.y, it.type.color, 18);
            triggerShake();
            if (lives <= 0) {
              endGame();
              return;
            }
          }
          continue;
        }

        if (it.y > H) {
          if (it.fair) streak = 0;
          items.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25;
        p.life--;
        if (p.life <= 0) particles.splice(i, 1);
      }

      scoreEl.textContent = String(score);
      streakEl.textContent = String(streak);
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#f0ede8";
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "#111";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, H - 20);
      ctx.lineTo(W, H - 20);
      ctx.stroke();

      ctx.font = '11px "Space Mono", monospace';
      ctx.fillStyle = "#555";
      ctx.textAlign = "right";
      ctx.fillText(
        "LIVES: " + "●".repeat(Math.max(0, lives)) + "○".repeat(3 - Math.max(0, lives)),
        W - 12,
        20
      );
      ctx.textAlign = "left";
      ctx.fillText("SPEED x" + speedMult.toFixed(2), 12, 20);

      ctx.fillStyle = "#111";
      ctx.fillRect(player.x, player.y, playerW, playerH);
      ctx.fillStyle = "#f0ede8";
      ctx.font = 'bold 10px "Space Grotesk", sans-serif';
      ctx.textAlign = "center";
      ctx.fillText("YOU", player.x + playerW / 2, player.y + playerH / 2 + 4);

      items.forEach((it) => {
        const s = it.scale || 1;
        const cx = it.x + it.w / 2;
        const cy = it.y + it.h / 2;
        const fillColor = it.fair ? "#fafac8" : it.type.color;
        const textColor = it.fair ? "#111" : "#f0ede8";

        ctx.fillStyle = fillColor;
        ctx.strokeStyle = "#111";
        ctx.lineWidth = 2;

        switch (it.shape) {
          case "circle": {
            const r = Math.min(it.w, it.h) / 2;
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          }
          case "triangle": {
            ctx.beginPath();
            ctx.moveTo(cx, it.y);
            ctx.lineTo(it.x + it.w, it.y + it.h);
            ctx.lineTo(it.x, it.y + it.h);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          case "diamond": {
            ctx.beginPath();
            ctx.moveTo(cx, it.y);
            ctx.lineTo(it.x + it.w, cy);
            ctx.lineTo(cx, it.y + it.h);
            ctx.lineTo(it.x, cy);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          default: {
            ctx.fillRect(it.x, it.y, it.w, it.h);
            ctx.strokeRect(it.x, it.y, it.w, it.h);
          }
        }

        ctx.fillStyle = textColor;
        ctx.textAlign = "center";
        if (it.fair) {
          ctx.font = "bold " + Math.max(9, Math.round(11 * s)) + 'px "Space Grotesk", sans-serif';
          ctx.fillText("FAIR", cx, cy + 3 * s);
        } else {
          ctx.font = "bold " + Math.max(8, Math.round(9.5 * s)) + 'px "Space Grotesk", sans-serif';
          ctx.fillText(it.type.label, cx, cy + 3 * s);
        }

        ctx.fillStyle = "#111";
        ctx.font = Math.max(7.5, Math.round(8.5 * s)) + 'px "Space Mono", monospace';
        ctx.fillText(it.fair ? "FAIR OFFER" : it.type.sub, cx, it.y + it.h + 11 * s);
      });

      particles.forEach((p) => {
        ctx.globalAlpha = Math.max(p.life / 30, 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        ctx.globalAlpha = 1;
      });
    }

    function loop() {
      if (!running) return;
      update();
      if (running) {
        draw();
        raf = requestAnimationFrame(loop);
      }
    }

    function startGame() {
      resetState();
      running = true;
      startOverlay.style.display = "none";
      overOverlay.style.display = "none";
      scoreEl.textContent = "0";
      streakEl.textContent = "0";
      raf = requestAnimationFrame(loop);
    }

    function endGame() {
      running = false;
      cancelAnimationFrame(raf);
      if (score > best) {
        best = score;
        bestEl.textContent = String(best);
        try {
          localStorage.setItem("ez_best", String(best));
        } catch (e) {}
      }
      finalScoreEl.textContent = score + " PTS";
      overMsgEl.textContent = messages[Math.floor(Math.random() * messages.length)];
      overOverlay.style.display = "flex";
      draw();
    }

    function onKeyDown(e: KeyboardEvent) {
      keys[e.key] = true;
    }
    function onKeyUp(e: KeyboardEvent) {
      keys[e.key] = false;
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let touchX: number | null = null;
    function touchToCanvasX(clientX: number) {
      const rect = canvas.getBoundingClientRect();
      const scale = W / rect.width;
      return (clientX - rect.left) * scale;
    }
    function onTouchStart(e: TouchEvent) {
      touchX = e.touches[0].clientX;
      const cx = touchToCanvasX(e.touches[0].clientX);
      player.x = Math.max(0, Math.min(W - playerW, cx - playerW / 2));
    }
    function onTouchMove(e: TouchEvent) {
      if (touchX === null) return;
      const cx = touchToCanvasX(e.touches[0].clientX);
      player.x = Math.max(0, Math.min(W - playerW, cx - playerW / 2));
      touchX = e.touches[0].clientX;
      e.preventDefault();
    }
    canvas.addEventListener("touchstart", onTouchStart);
    canvas.addEventListener("touchmove", onTouchMove, { passive: false });

    function onResize() {
      if (!running) {
        resetState();
        draw();
      }
    }
    window.addEventListener("resize", onResize);

    startBtn.addEventListener("click", startGame);
    retryBtn.addEventListener("click", startGame);

    draw();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchmove", onTouchMove);
      startBtn.removeEventListener("click", startGame);
      retryBtn.removeEventListener("click", startGame);
    };
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Space+Grotesk:wght@700;900&display=swap');

        .ez-wrap {
          background: #f0ede8;
          color: #111111;
          font-family: 'Space Mono', monospace;
          padding: 24px;
          max-width: 860px;
          margin: 0 auto;
          box-sizing: border-box;
        }
        .ez-wrap * { box-sizing: border-box; }

        .ez-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid #111;
          padding-bottom: 12px;
          margin-bottom: 16px;
        }

        .ez-badge {
          background: #111;
          color: #f0ede8;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          padding: 8px 12px;
          border-radius: 0;
        }

        .ez-stats {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          border: 1.5px solid #111;
          margin-bottom: 16px;
        }

        .ez-stat {
          padding: 10px 12px;
          border-right: 1.5px solid #111;
        }
        .ez-stat:last-child { border-right: none; }

        .ez-stat-label {
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #555555;
          display: block;
          margin-bottom: 4px;
        }

        .ez-stat-value {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 20px;
        }

        .ez-stat-pulse {
          animation: ezPulse 0.25s ease;
        }
        @keyframes ezPulse {
          0% { transform: scale(1); }
          40% { transform: scale(1.25); color: #a08f00; }
          100% { transform: scale(1); }
        }

        .ez-game-frame {
          position: relative;
          border: 3px solid #111;
          background: #fff;
          overflow: hidden;
          touch-action: none;
        }

        .ez-game-frame.ez-shake {
          animation: ezShake 0.35s;
        }
        @keyframes ezShake {
          0% { transform: translate(0,0); }
          20% { transform: translate(-6px,3px); }
          40% { transform: translate(5px,-4px); }
          60% { transform: translate(-4px,4px); }
          80% { transform: translate(3px,-2px); }
          100% { transform: translate(0,0); }
        }

        .ez-canvas {
          display: block;
          width: 100%;
          background: #f0ede8;
        }

        .ez-overlay {
          position: absolute;
          inset: 0;
          background: #111111;
          color: #f0ede8;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 24px;
        }

        .ez-overlay-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 26px;
          text-transform: uppercase;
          margin: 0 0 12px 0;
        }

        .ez-overlay p {
          font-size: 13px;
          line-height: 1.6;
          max-width: 420px;
          margin: 0 0 20px 0;
          color: #f0ede8;
        }

        .ez-overlay .ez-score-line {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          font-size: 34px;
          margin-bottom: 4px;
          color: #fafac8;
        }

        .ez-btn {
          background: #f0ede8;
          color: #111;
          border: 2px solid #f0ede8;
          border-radius: 0;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 900;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          font-size: 13px;
          padding: 12px 24px;
          cursor: pointer;
          margin: 4px;
        }
        .ez-btn:hover {
          background: #111;
          color: #f0ede8;
          border-color: #f0ede8;
        }
        .ez-btn:active {
          transform: translate(2px, 2px);
        }

        .ez-btn-primary {
          background: #fafac8;
          color: #111;
          border: 2px solid #fafac8;
        }
        .ez-btn-primary:hover {
          background: #111;
          color: #fafac8;
          border-color: #fafac8;
        }

        .ez-controls-hint {
          text-align: center;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #888888;
          margin-top: 12px;
        }

        .ez-legend {
          display: flex;
          flex-wrap: wrap;
          gap: 16px;
          justify-content: center;
          margin-top: 14px;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .ez-legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ez-swatch {
          width: 12px;
          height: 12px;
          border: 2px solid #111;
          display: inline-block;
        }

        .ez-level-flash {
          position: absolute;
          inset: 0;
          background: #fafac8;
          opacity: 0;
          pointer-events: none;
        }
        .ez-level-flash.ez-flash-active {
          animation: ezFlash 0.4s ease;
        }
        @keyframes ezFlash {
          0% { opacity: 0.6; }
          100% { opacity: 0; }
        }

        @media (max-width: 640px) {
          .ez-wrap { padding: 14px; }
          .ez-badge { font-size: 8px; padding: 6px 8px; }
          .ez-stat { padding: 8px 6px; }
          .ez-stat-label { font-size: 8px; }
          .ez-stat-value { font-size: 15px; }
          .ez-overlay-title { font-size: 19px; }
          .ez-overlay p { font-size: 11.5px; }
          .ez-btn { font-size: 11px; padding: 10px 16px; }
          .ez-legend { gap: 8px 12px; font-size: 9px; }
          .ez-controls-hint { font-size: 9px; }
        }
      `}</style>

      <div className="ez-wrap">
        <div className="ez-header">
          <span className="ez-badge">Freelance Survival</span>
        </div>

        <div className="ez-stats">
          <div className="ez-stat">
            <span className="ez-stat-label">Score</span>
            <span className="ez-stat-value" ref={scoreRef}>0</span>
          </div>
          <div className="ez-stat">
            <span className="ez-stat-label">Combo</span>
            <span className="ez-stat-value" ref={streakRef}>0</span>
          </div>
          <div className="ez-stat">
            <span className="ez-stat-label">High Score</span>
            <span className="ez-stat-value" ref={bestRef}>0</span>
          </div>
        </div>

        <div className="ez-game-frame" ref={frameRef}>
          <canvas ref={canvasRef} className="ez-canvas" width={812} height={440} />
          <div className="ez-level-flash" ref={flashRef} />

          <div className="ez-overlay" ref={startOverlayRef}>
            <h2 className="ez-overlay-title">Every Freelancer&apos;s Been Here</h2>
            <p>
              Offers fly in fast. Some pay fair. Most don&apos;t. Catch the good ones. Dodge the
              lowballs, the scammers, the ghosting clients and the fake &quot;exposure&quot; deals.
              It only gets faster.
            </p>
            <button className="ez-btn ez-btn-primary" ref={startBtnRef}>
              Start →
            </button>
            <div className="ez-controls-hint">Arrow keys / A D to move · Tap left-right on mobile</div>
          </div>

          <div className="ez-overlay" ref={overOverlayRef} style={{ display: "none" }}>
            <h2 className="ez-overlay-title">Game Over</h2>
            <div className="ez-score-line" ref={finalScoreRef}>0</div>
            <p ref={overMsgRef}>That&apos;s the freelance grind. No roadmap, no fair rate, just noise.</p>
            <div>
              <button className="ez-btn ez-btn-primary" ref={retryBtnRef}>
                Run It Back
              </button>
            </div>
          </div>
        </div>

        <div className="ez-legend">
          <div className="ez-legend-item">
            <span className="ez-swatch" style={{ background: "#fafac8" }} /> Fair Offer (+1)
          </div>
          <div className="ez-legend-item">
            <span className="ez-swatch" style={{ background: "#111" }} /> Lowball
          </div>
          <div className="ez-legend-item">
            <span className="ez-swatch" style={{ background: "#8a1f1f" }} /> Scammer
          </div>
          <div className="ez-legend-item">
            <span className="ez-swatch" style={{ background: "#555" }} /> Ghost Client
          </div>
          <div className="ez-legend-item">
            <span className="ez-swatch" style={{ background: "#3a3a3a" }} /> &quot;Exposure&quot; Deal
          </div>
        </div>
      </div>
    </>
  );
}