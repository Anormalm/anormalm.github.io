import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion as Motion } from 'framer-motion';
import { FiRefreshCw } from 'react-icons/fi';
import { useLanguage } from '../context/LanguageContext';
import { resizeCanvas } from '../lib/browserInteractions';

const EXPERIMENTS = [
  {
    id: 'hamiltonian-flow',
    title: 'Hamiltonian Flow Field',
    titleZh: '哈密顿流场',
    description: 'Divergence-free particle advection from a stream function.',
    descriptionZh: '由流函数驱动的无散粒子平流。',
    mode: 'canvas',
    math: 'RK2 + incompressible field',
    mathZh: 'RK2 + 不可压缩流场',
  },
  {
    id: 'cursor-vector',
    title: 'Cursor Vector Field',
    titleZh: '光标向量场',
    description: 'Arrow lattice with local vector attraction toward cursor.',
    descriptionZh: '局部向量会被光标吸引的箭头格点。',
    mode: 'canvas',
    math: 'Discrete vector dynamics',
    mathZh: '离散向量动力学',
  },
  {
    id: 'kalman-tracker',
    title: 'Kalman Target Tracker',
    titleZh: '卡尔曼目标追踪器',
    description: '2D constant-velocity filter under noisy observations.',
    descriptionZh: '噪声观测下的二维恒速滤波。',
    mode: 'canvas',
    math: 'Linear Gaussian estimation',
    mathZh: '线性高斯估计',
  },
  {
    id: 'gravity-well',
    title: 'Pointer Gravity Well',
    titleZh: '指针引力井',
    description: 'Particles fall into a cursor-controlled moving potential.',
    descriptionZh: '粒子落入由指针控制的移动势阱。',
    mode: 'pointer',
    math: 'Inverse-distance attraction',
    mathZh: '反距离吸引力',
  },
  {
    id: 'spring-mesh',
    title: 'Elastic Spring Mesh',
    titleZh: '弹性弹簧网格',
    description: 'A connected lattice ripples, repels, and stretches under touch.',
    descriptionZh: '相连的格点会在触碰下产生波动、排斥和拉伸。',
    mode: 'pointer',
    math: 'Hooke network + damping',
    mathZh: '胡克网络 + 阻尼',
  },
  {
    id: 'magnetic-field',
    title: 'Magnetic Particle Field',
    titleZh: '磁性粒子场',
    description: 'Opposite charges curl around the pointer; press to flip polarity.',
    descriptionZh: '异号粒子围绕指针旋转；按下即可反转极性。',
    mode: 'pointer',
    math: 'Tangential force field',
    mathZh: '切向力场',
  },
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

const defaultParams = {
  hamiltonian: { particles: 520, speed: 1.0, intensity: 28 },
  cursor: { spacing: 28, influence: 210, arrowLength: 14 },
  kalman: { sigma: 13, processNoise: 0.4, trail: 240 },
  gravity: { particles: 380, pull: 1050, swirl: 0.7 },
  spring: { spacing: 42, stiffness: 0.08, damping: 0.9 },
  magnetic: { particles: 420, field: 1.2, drag: 0.992 },
};

const randomInRange = (min, max, step = 1) => {
  const span = Math.floor((max - min) / step);
  return min + Math.floor(Math.random() * (span + 1)) * step;
};

const createChaosParams = () => ({
  hamiltonian: {
    particles: randomInRange(120, 1200, 20),
    speed: Number(randomInRange(2, 25, 1) / 10),
    intensity: randomInRange(10, 50, 1),
  },
  cursor: {
    spacing: randomInRange(16, 44, 2),
    influence: randomInRange(80, 360, 10),
    arrowLength: randomInRange(6, 24, 1),
  },
  kalman: {
    sigma: randomInRange(4, 24, 1),
    processNoise: Number(randomInRange(1, 24, 1) / 20),
    trail: randomInRange(80, 360, 10),
  },
  gravity: {
    particles: randomInRange(140, 800, 20),
    pull: randomInRange(400, 1800, 50),
    swirl: Number(randomInRange(0, 20, 1) / 10),
  },
  spring: {
    spacing: randomInRange(28, 60, 4),
    stiffness: Number(randomInRange(3, 16, 1) / 100),
    damping: Number(randomInRange(80, 96, 1) / 100),
  },
  magnetic: {
    particles: randomInRange(160, 900, 20),
    field: Number(randomInRange(4, 25, 1) / 10),
    drag: Number(randomInRange(960, 998, 1) / 1000),
  },
});

const Lab = () => {
  const { isChinese, t } = useLanguage();
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [activeId, setActiveId] = useState(EXPERIMENTS[0].id);
  const [params, setParams] = useState(defaultParams);
  const [statusMessage, setStatusMessage] = useState('');
  const [supportsCanvas, setSupportsCanvas] = useState(true);
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    []
  );

  const applyChaosSeed = useCallback(() => {
    setParams(createChaosParams());
    setStatusMessage(isChinese ? '已应用混沌种子。' : 'Chaos seed applied.');
  }, [isChinese]);

  useEffect(() => {
    const test = document.createElement('canvas');
    setSupportsCanvas(Boolean(test.getContext && test.getContext('2d')));
  }, []);

  useEffect(() => {
    const runChaos = () => {
      applyChaosSeed();
      try {
        sessionStorage.removeItem('anormalm-chaos-on-arrival');
      } catch {
        // The command still works without storage.
      }
    };

    try {
      if (sessionStorage.getItem('anormalm-chaos-on-arrival') === '1') runChaos();
    } catch {
      // The keyboard command can still trigger the event listener below.
    }

    window.addEventListener('anormalm:chaos', runChaos);
    return () => window.removeEventListener('anormalm:chaos', runChaos);
  }, [applyChaosSeed]);

  useEffect(() => {
    if (!supportsCanvas) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const experiment = EXPERIMENTS.find((item) => item.id === activeId);
    if (!experiment) return undefined;

    if (reducedMotion) setStatusMessage(isChinese ? '已启用减少动态效果模式。' : 'Reduced-motion mode active.');
    let running = true;
    let dpr = window.devicePixelRatio || 1;
    const parent = canvas.parentElement;
    if (!parent) return undefined;

    window.__labRenderMode = 'canvas';

    const resize = () => {
      dpr = resizeCanvas(canvas, parent.getBoundingClientRect(), window.devicePixelRatio);
    };
    resize();
    window.addEventListener('resize', resize);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(parent);

    const stop = () => {
      running = false;
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
    let disposeExperiment = () => {};

    const createPointer = () => {
      const pointer = {
        x: canvas.width / dpr / 2,
        y: canvas.height / dpr / 2,
        active: false,
        down: false,
      };
      const locate = (event) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active = true;
      };
      const onMove = (event) => locate(event);
      const onEnter = (event) => locate(event);
      const onLeave = () => {
        pointer.active = false;
        pointer.down = false;
      };
      const onDown = (event) => {
        locate(event);
        pointer.down = true;
      };
      const onUp = () => {
        pointer.down = false;
      };

      canvas.style.touchAction = 'none';
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerenter', onEnter);
      canvas.addEventListener('pointerleave', onLeave);
      canvas.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      disposeExperiment = () => {
        canvas.style.touchAction = '';
        canvas.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointerenter', onEnter);
        canvas.removeEventListener('pointerleave', onLeave);
        canvas.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
      };
      return pointer;
    };

    const drawHamiltonian = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;

      const cfg = params.hamiltonian;
      const particleCount = reducedMotion ? Math.floor(cfg.particles * 0.35) : cfg.particles;
      const speed = reducedMotion ? cfg.speed * 0.35 : cfg.speed;
      const intensity = cfg.intensity;
      let time = 0;

      const particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width(),
        y: Math.random() * height(),
      }));

      const field = (x, y, t) => {
        const xn = (x / width()) * (2 * Math.PI) - Math.PI;
        const yn = (y / height()) * (2 * Math.PI) - Math.PI;
        const a = 1.6 + 0.2 * Math.sin(t * 0.00025);
        const b = 1.2 + 0.15 * Math.cos(t * 0.00019);
        const vx = b * Math.sin(a * xn) * Math.cos(b * yn);
        const vy = -a * Math.cos(a * xn) * Math.sin(b * yn);
        return { vx: vx * intensity, vy: vy * intensity };
      };

      ctx.fillStyle = '#080f1b';
      ctx.fillRect(0, 0, width(), height());

      const tick = () => {
        if (!running) return;
        ctx.fillStyle = 'rgba(8, 15, 27, 0.08)';
        ctx.fillRect(0, 0, width(), height());
        ctx.strokeStyle = 'rgba(76, 144, 255, 0.42)';
        ctx.lineWidth = 0.9;

        for (const p of particles) {
          const k1 = field(p.x, p.y, time);
          const mx = p.x + 0.5 * k1.vx * 0.016 * speed;
          const my = p.y + 0.5 * k1.vy * 0.016 * speed;
          const k2 = field(mx, my, time + 8);
          const nx = p.x + k2.vx * 0.016 * speed;
          const ny = p.y + k2.vy * 0.016 * speed;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          p.x = nx;
          p.y = ny;
          if (p.x < 0 || p.x > width() || p.y < 0 || p.y > height()) {
            p.x = Math.random() * width();
            p.y = Math.random() * height();
          }
        }

        time += 16;
        animationRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const drawCursorVector = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;
      const cfg = params.cursor;
      const spacing = reducedMotion ? cfg.spacing + 10 : cfg.spacing;
      const influence = cfg.influence;
      const arrowLength = cfg.arrowLength;
      const mouse = { x: width() * 0.5, y: height() * 0.5, active: false };
      let phase = 0;

      const onMove = (event) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = event.clientX - rect.left;
        mouse.y = event.clientY - rect.top;
        mouse.active = true;
      };
      const onLeave = () => {
        mouse.active = false;
      };

      window.addEventListener('mousemove', onMove);
      window.addEventListener('mouseleave', onLeave);
      disposeExperiment = () => {
        window.removeEventListener('mousemove', onMove);
        window.removeEventListener('mouseleave', onLeave);
      };

      const drawArrow = (x, y, angle, length, color) => {
        const x2 = x + Math.cos(angle) * length;
        const y2 = y + Math.sin(angle) * length;
        const head = 4;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - Math.cos(angle - 0.42) * head, y2 - Math.sin(angle - 0.42) * head);
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - Math.cos(angle + 0.42) * head, y2 - Math.sin(angle + 0.42) * head);
        ctx.stroke();
      };

      const tick = () => {
        if (!running) return;
        ctx.fillStyle = 'rgba(8, 15, 27, 0.2)';
        ctx.fillRect(0, 0, width(), height());

        for (let y = spacing * 0.6; y < height(); y += spacing) {
          for (let x = spacing * 0.6; x < width(); x += spacing) {
            let angle = Math.sin((x + phase) * 0.01) * 0.6 + Math.cos((y - phase) * 0.011) * 0.6;
            if (mouse.active) {
              const dx = mouse.x - x;
              const dy = mouse.y - y;
              const dist = Math.hypot(dx, dy);
              const attract = clamp(1 - dist / influence, 0, 1);
              const target = Math.atan2(dy, dx);
              angle = (1 - attract) * angle + attract * target;
            }
            const mag = mouse.active
              ? clamp(1 + (influence - Math.hypot(mouse.x - x, mouse.y - y)) / influence, 0.7, 1.8)
              : 1;
            drawArrow(x, y, angle, arrowLength * mag, 'rgba(76, 144, 255, 0.78)');
          }
        }
        phase += reducedMotion ? 0.7 : 1.4;
        animationRef.current = requestAnimationFrame(tick);
      };
      ctx.fillStyle = '#080f1b';
      ctx.fillRect(0, 0, width(), height());
      tick();
    };

    const drawKalman = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;

      const dt = 1 / 60;
      const cfg = params.kalman;
      const sigma = reducedMotion ? cfg.sigma * 0.7 : cfg.sigma;
      const q = cfg.processNoise;
      const trailCap = cfg.trail;
      let t = 0;
      let xTrue = width() * 0.25;
      let yTrue = height() * 0.5;
      let xPrev = xTrue;
      let yPrev = yTrue;

      let x = [xTrue, yTrue, 0, 0];
      let P = [
        [100, 0, 0, 0],
        [0, 100, 0, 0],
        [0, 0, 25, 0],
        [0, 0, 0, 25],
      ];

      const F = [
        [1, 0, dt, 0],
        [0, 1, 0, dt],
        [0, 0, 1, 0],
        [0, 0, 0, 1],
      ];
      const Ft = [
        [1, 0, 0, 0],
        [0, 1, 0, 0],
        [dt, 0, 1, 0],
        [0, dt, 0, 1],
      ];
      const R = [
        [sigma * sigma, 0],
        [0, sigma * sigma],
      ];
      const q11 = 0.25 * dt * dt * dt * dt * q;
      const q13 = 0.5 * dt * dt * dt * q;
      const q33 = dt * dt * q;
      const Q = [
        [q11, 0, q13, 0],
        [0, q11, 0, q13],
        [q13, 0, q33, 0],
        [0, q13, 0, q33],
      ];

      const matMul4 = (A, B) => {
        const out = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
        for (let i = 0; i < 4; i += 1) {
          for (let j = 0; j < 4; j += 1) {
            out[i][j] = A[i][0] * B[0][j] + A[i][1] * B[1][j] + A[i][2] * B[2][j] + A[i][3] * B[3][j];
          }
        }
        return out;
      };
      const matVec4 = (A, v) => [
        A[0][0] * v[0] + A[0][1] * v[1] + A[0][2] * v[2] + A[0][3] * v[3],
        A[1][0] * v[0] + A[1][1] * v[1] + A[1][2] * v[2] + A[1][3] * v[3],
        A[2][0] * v[0] + A[2][1] * v[1] + A[2][2] * v[2] + A[2][3] * v[3],
        A[3][0] * v[0] + A[3][1] * v[1] + A[3][2] * v[2] + A[3][3] * v[3],
      ];
      const gaussian = () => {
        const u1 = Math.max(Math.random(), 1e-10);
        const u2 = Math.max(Math.random(), 1e-10);
        return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      };
      const invert2 = (M) => {
        const det = M[0][0] * M[1][1] - M[0][1] * M[1][0];
        if (Math.abs(det) < 1e-9) return null;
        const inv = 1 / det;
        return [
          [M[1][1] * inv, -M[0][1] * inv],
          [-M[1][0] * inv, M[0][0] * inv],
        ];
      };

      const trueTrail = [];
      const estimateTrail = [];
      const measurementTrail = [];
      let rmseAccum = 0;
      let rmseCount = 0;

      const polyline = (pts, stroke, widthPx) => {
        if (pts.length < 2) return;
        ctx.strokeStyle = stroke;
        ctx.lineWidth = widthPx;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i += 1) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.stroke();
      };

      ctx.fillStyle = '#0a111d';
      ctx.fillRect(0, 0, width(), height());

      const tick = () => {
        if (!running) return;
        t += dt;
        const xt = width() * 0.5 + width() * 0.34 * Math.cos(0.55 * t) + width() * 0.09 * Math.cos(1.8 * t);
        const yt = height() * 0.52 + height() * 0.3 * Math.sin(0.72 * t);
        xPrev = xTrue;
        yPrev = yTrue;
        xTrue = xt;
        yTrue = yt;
        const vxTrue = (xTrue - xPrev) / dt;
        const vyTrue = (yTrue - yPrev) / dt;

        const z = [xTrue + sigma * gaussian(), yTrue + sigma * gaussian()];
        x = matVec4(F, x);
        P = matMul4(matMul4(F, P), Ft);
        for (let i = 0; i < 4; i += 1) for (let j = 0; j < 4; j += 1) P[i][j] += Q[i][j];

        const residual = [z[0] - x[0], z[1] - x[1]];
        const S = [
          [P[0][0] + R[0][0], P[0][1] + R[0][1]],
          [P[1][0] + R[1][0], P[1][1] + R[1][1]],
        ];
        const invS = invert2(S);
        if (!invS) return;

        const PHt = [
          [P[0][0], P[0][1]],
          [P[1][0], P[1][1]],
          [P[2][0], P[2][1]],
          [P[3][0], P[3][1]],
        ];
        const K = Array.from({ length: 4 }, () => [0, 0]);
        for (let i = 0; i < 4; i += 1) {
          K[i][0] = PHt[i][0] * invS[0][0] + PHt[i][1] * invS[1][0];
          K[i][1] = PHt[i][0] * invS[0][1] + PHt[i][1] * invS[1][1];
        }

        x = [
          x[0] + K[0][0] * residual[0] + K[0][1] * residual[1],
          x[1] + K[1][0] * residual[0] + K[1][1] * residual[1],
          x[2] + K[2][0] * residual[0] + K[2][1] * residual[1],
          x[3] + K[3][0] * residual[0] + K[3][1] * residual[1],
        ];

        const KH = [
          [K[0][0], K[0][1], 0, 0],
          [K[1][0], K[1][1], 0, 0],
          [K[2][0], K[2][1], 0, 0],
          [K[3][0], K[3][1], 0, 0],
        ];
        const IminusKH = [
          [1 - KH[0][0], -KH[0][1], 0, 0],
          [-KH[1][0], 1 - KH[1][1], 0, 0],
          [-KH[2][0], -KH[2][1], 1, 0],
          [-KH[3][0], -KH[3][1], 0, 1],
        ];
        P = matMul4(IminusKH, P);

        const err = Math.hypot(x[0] - xTrue, x[1] - yTrue);
        rmseAccum += err * err;
        rmseCount += 1;
        trueTrail.push([xTrue, yTrue]);
        measurementTrail.push([z[0], z[1]]);
        estimateTrail.push([x[0], x[1]]);
        if (trueTrail.length > trailCap) trueTrail.shift();
        if (measurementTrail.length > Math.floor(trailCap * 0.5)) measurementTrail.shift();
        if (estimateTrail.length > trailCap) estimateTrail.shift();

        ctx.fillStyle = 'rgba(10, 17, 29, 0.18)';
        ctx.fillRect(0, 0, width(), height());
        polyline(trueTrail, 'rgba(44, 208, 157, 0.85)', 2.2);
        polyline(estimateTrail, 'rgba(76, 144, 255, 0.92)', 2.2);

        ctx.fillStyle = 'rgba(245, 189, 76, 0.45)';
        for (let i = 0; i < measurementTrail.length; i += 4) {
          const m = measurementTrail[i];
          ctx.beginPath();
          ctx.arc(m[0], m[1], 1.8, 0, Math.PI * 2);
          ctx.fill();
        }

        const uncertainty = Math.sqrt(Math.max(P[0][0] + P[1][1], 1));
        ctx.strokeStyle = 'rgba(76, 144, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(x[0], x[1], clamp(uncertainty * 0.7, 6, 42), 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'rgba(234, 241, 255, 0.92)';
        ctx.font = '12px "Space Grotesk", sans-serif';
        ctx.fillText(`RMSE: ${Math.sqrt(rmseAccum / Math.max(rmseCount, 1)).toFixed(2)} px`, 14, 24);
        ctx.fillText(`|v_true|: ${Math.hypot(vxTrue, vyTrue).toFixed(1)} px/s`, 14, 42);
        animationRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const drawGravityWell = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;
      const cfg = params.gravity;
      const particleCount = reducedMotion ? Math.floor(cfg.particles * 0.4) : cfg.particles;
      const pointer = createPointer();
      const particles = Array.from({ length: particleCount }, () => ({
        x: Math.random() * width(),
        y: Math.random() * height(),
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        hue: Math.random(),
      }));
      let time = 0;

      ctx.fillStyle = '#080f1b';
      ctx.fillRect(0, 0, width(), height());

      const tick = () => {
        if (!running) return;
        time += reducedMotion ? 0.003 : 0.012;
        const wellX = pointer.active ? pointer.x : width() * (0.5 + Math.cos(time) * 0.12);
        const wellY = pointer.active ? pointer.y : height() * (0.5 + Math.sin(time * 1.3) * 0.12);
        const forceScale = reducedMotion ? 0.3 : 1;

        ctx.fillStyle = 'rgba(8, 15, 27, 0.1)';
        ctx.fillRect(0, 0, width(), height());

        for (const particle of particles) {
          const previousX = particle.x;
          const previousY = particle.y;
          const dx = wellX - particle.x;
          const dy = wellY - particle.y;
          const distance = Math.max(Math.hypot(dx, dy), 8);
          const radial = (cfg.pull / (distance + 38)) * forceScale;
          const tangentX = -dy / distance;
          const tangentY = dx / distance;

          particle.vx += ((dx / distance) * radial + tangentX * radial * cfg.swirl) * 0.022;
          particle.vy += ((dy / distance) * radial + tangentY * radial * cfg.swirl) * 0.022;
          particle.vx *= 0.997;
          particle.vy *= 0.997;

          const speed = Math.hypot(particle.vx, particle.vy);
          if (speed > 7) {
            particle.vx = (particle.vx / speed) * 7;
            particle.vy = (particle.vy / speed) * 7;
          }

          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -25) particle.x = width() + 25;
          if (particle.x > width() + 25) particle.x = -25;
          if (particle.y < -25) particle.y = height() + 25;
          if (particle.y > height() + 25) particle.y = -25;

          ctx.strokeStyle = particle.hue > 0.72 ? 'rgba(255, 128, 87, 0.52)' : 'rgba(76, 144, 255, 0.4)';
          ctx.lineWidth = particle.hue > 0.72 ? 1.2 : 0.8;
          ctx.beginPath();
          ctx.moveTo(previousX, previousY);
          ctx.lineTo(particle.x, particle.y);
          ctx.stroke();
        }

        ctx.strokeStyle = 'rgba(35, 211, 155, 0.5)';
        ctx.lineWidth = 1;
        for (const radius of [18, 34, 54]) {
          ctx.beginPath();
          ctx.arc(wellX, wellY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(35, 211, 155, 0.9)';
        ctx.beginPath();
        ctx.arc(wellX, wellY, 3.5, 0, Math.PI * 2);
        ctx.fill();

        animationRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const drawSpringMesh = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;
      const cfg = params.spring;
      const spacing = reducedMotion ? cfg.spacing + 8 : cfg.spacing;
      const pointer = createPointer();
      const columns = Math.ceil(width() / spacing) + 1;
      const rows = Math.ceil(height() / spacing) + 1;
      const nodes = [];
      const links = [];

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          nodes.push({
            x: column * spacing,
            y: row * spacing,
            ox: column * spacing,
            oy: row * spacing,
            vx: 0,
            vy: 0,
          });
          const index = row * columns + column;
          if (column > 0) links.push([index - 1, index]);
          if (row > 0) links.push([index - columns, index]);
        }
      }

      const tick = () => {
        if (!running) return;
        ctx.fillStyle = '#080f1b';
        ctx.fillRect(0, 0, width(), height());

        for (const [fromIndex, toIndex] of links) {
          const from = nodes[fromIndex];
          const to = nodes[toIndex];
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          const distance = Math.max(Math.hypot(dx, dy), 0.01);
          const force = (distance - spacing) * cfg.stiffness * 0.38;
          const fx = (dx / distance) * force;
          const fy = (dy / distance) * force;
          from.vx += fx;
          from.vy += fy;
          to.vx -= fx;
          to.vy -= fy;
        }

        for (const node of nodes) {
          node.vx += (node.ox - node.x) * cfg.stiffness * 0.15;
          node.vy += (node.oy - node.y) * cfg.stiffness * 0.15;

          if (pointer.active) {
            const dx = node.x - pointer.x;
            const dy = node.y - pointer.y;
            const distance = Math.max(Math.hypot(dx, dy), 1);
            const radius = spacing * 4.4;
            if (distance < radius) {
              const strength = (1 - distance / radius) ** 2;
              const direction = pointer.down ? -1 : 1;
              node.vx += (dx / distance) * strength * 3.4 * direction;
              node.vy += (dy / distance) * strength * 3.4 * direction;
            }
          }

          node.vx *= cfg.damping;
          node.vy *= cfg.damping;
          node.x += node.vx;
          node.y += node.vy;
        }

        for (const [fromIndex, toIndex] of links) {
          const from = nodes[fromIndex];
          const to = nodes[toIndex];
          const stretch = Math.abs(Math.hypot(to.x - from.x, to.y - from.y) - spacing);
          ctx.strokeStyle = stretch > spacing * 0.18 ? 'rgba(255, 128, 87, 0.58)' : 'rgba(76, 144, 255, 0.28)';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }

        ctx.fillStyle = 'rgba(170, 205, 255, 0.76)';
        for (const node of nodes) {
          ctx.beginPath();
          ctx.arc(node.x, node.y, 1.25, 0, Math.PI * 2);
          ctx.fill();
        }

        if (pointer.active) {
          ctx.setLineDash([4, 5]);
          ctx.strokeStyle = pointer.down ? 'rgba(255, 128, 87, 0.72)' : 'rgba(35, 211, 155, 0.58)';
          ctx.beginPath();
          ctx.arc(pointer.x, pointer.y, spacing * 1.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        animationRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    const drawMagneticField = () => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const width = () => canvas.width / dpr;
      const height = () => canvas.height / dpr;
      const cfg = params.magnetic;
      const particleCount = reducedMotion ? Math.floor(cfg.particles * 0.4) : cfg.particles;
      const pointer = createPointer();
      const particles = Array.from({ length: particleCount }, (_, index) => ({
        x: Math.random() * width(),
        y: Math.random() * height(),
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        charge: index % 2 === 0 ? 1 : -1,
      }));
      let time = 0;

      ctx.fillStyle = '#080f1b';
      ctx.fillRect(0, 0, width(), height());

      const tick = () => {
        if (!running) return;
        time += reducedMotion ? 0.1 : 0.35;
        const centreX = pointer.active ? pointer.x : width() * 0.5;
        const centreY = pointer.active ? pointer.y : height() * 0.5;
        const polarity = pointer.down ? -1 : 1;
        const fieldScale = reducedMotion ? 0.3 : 1;

        ctx.fillStyle = 'rgba(8, 15, 27, 0.09)';
        ctx.fillRect(0, 0, width(), height());

        for (const particle of particles) {
          const previousX = particle.x;
          const previousY = particle.y;
          const dx = centreX - particle.x;
          const dy = centreY - particle.y;
          const distance = Math.max(Math.hypot(dx, dy), 12);
          const tangentX = -dy / distance;
          const tangentY = dx / distance;
          const tangentForce = cfg.field * particle.charge * polarity * fieldScale * (0.035 + 5 / (distance + 55));
          const radialForce = (distance - 145) * 0.0018 * fieldScale;

          particle.vx += tangentX * tangentForce + (dx / distance) * radialForce;
          particle.vy += tangentY * tangentForce + (dy / distance) * radialForce;
          particle.vx *= cfg.drag;
          particle.vy *= cfg.drag;

          const speed = Math.hypot(particle.vx, particle.vy);
          if (speed > 5.5) {
            particle.vx = (particle.vx / speed) * 5.5;
            particle.vy = (particle.vy / speed) * 5.5;
          }

          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < 0) particle.x += width();
          if (particle.x > width()) particle.x -= width();
          if (particle.y < 0) particle.y += height();
          if (particle.y > height()) particle.y -= height();

          ctx.strokeStyle = particle.charge > 0 ? 'rgba(76, 144, 255, 0.5)' : 'rgba(255, 128, 87, 0.5)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(previousX, previousY);
          ctx.lineTo(particle.x, particle.y);
          ctx.stroke();
        }

        ctx.setLineDash([4, 9]);
        ctx.lineDashOffset = -time;
        ctx.strokeStyle = pointer.down ? 'rgba(255, 128, 87, 0.38)' : 'rgba(118, 182, 255, 0.34)';
        for (const radius of [48, 92, 138]) {
          ctx.beginPath();
          ctx.arc(centreX, centreY, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.fillStyle = pointer.down ? '#ff8057' : '#76b6ff';
        ctx.beginPath();
        ctx.arc(centreX, centreY, 4, 0, Math.PI * 2);
        ctx.fill();

        animationRef.current = requestAnimationFrame(tick);
      };
      tick();
    };

    if (activeId === 'hamiltonian-flow') drawHamiltonian();
    if (activeId === 'cursor-vector') drawCursorVector();
    if (activeId === 'kalman-tracker') drawKalman();
    if (activeId === 'gravity-well') drawGravityWell();
    if (activeId === 'spring-mesh') drawSpringMesh();
    if (activeId === 'magnetic-field') drawMagneticField();

    return () => {
      stop();
      disposeExperiment();
      window.removeEventListener('resize', resize);
      resizeObserver.disconnect();
    };
  }, [activeId, isChinese, params, supportsCanvas, reducedMotion]);

  const current = EXPERIMENTS.find((item) => item.id === activeId);

  const activeControls = useMemo(() => {
    if (activeId === 'hamiltonian-flow') {
      return [
        { key: 'particles', label: isChinese ? '粒子数量' : 'Particles', min: 120, max: 1200, step: 20, group: 'hamiltonian' },
        { key: 'speed', label: isChinese ? '速度' : 'Speed', min: 0.2, max: 2.5, step: 0.1, group: 'hamiltonian' },
        { key: 'intensity', label: isChinese ? '强度' : 'Intensity', min: 10, max: 50, step: 1, group: 'hamiltonian' },
      ];
    }
    if (activeId === 'cursor-vector') {
      return [
        { key: 'spacing', label: isChinese ? '网格间距' : 'Grid spacing', min: 16, max: 44, step: 2, group: 'cursor' },
        { key: 'influence', label: isChinese ? '影响半径' : 'Influence radius', min: 80, max: 360, step: 10, group: 'cursor' },
        { key: 'arrowLength', label: isChinese ? '箭头长度' : 'Arrow length', min: 6, max: 24, step: 1, group: 'cursor' },
      ];
    }
    if (activeId === 'kalman-tracker') {
      return [
        { key: 'sigma', label: isChinese ? '测量噪声' : 'Measurement noise', min: 4, max: 24, step: 1, group: 'kalman' },
        { key: 'processNoise', label: isChinese ? '过程噪声' : 'Process noise', min: 0.05, max: 1.2, step: 0.05, group: 'kalman' },
        { key: 'trail', label: isChinese ? '轨迹长度' : 'Trail length', min: 80, max: 360, step: 10, group: 'kalman' },
      ];
    }
    if (activeId === 'gravity-well') {
      return [
        { key: 'particles', label: isChinese ? '轨道粒子' : 'Orbiting particles', min: 140, max: 800, step: 20, group: 'gravity' },
        { key: 'pull', label: isChinese ? '引力强度' : 'Gravity strength', min: 400, max: 1800, step: 50, group: 'gravity' },
        { key: 'swirl', label: isChinese ? '轨道旋流' : 'Orbital swirl', min: 0, max: 2, step: 0.1, group: 'gravity' },
      ];
    }
    if (activeId === 'spring-mesh') {
      return [
        { key: 'spacing', label: isChinese ? '网格间距' : 'Mesh spacing', min: 28, max: 60, step: 4, group: 'spring' },
        { key: 'stiffness', label: isChinese ? '弹簧刚度' : 'Spring stiffness', min: 0.03, max: 0.16, step: 0.01, group: 'spring' },
        { key: 'damping', label: isChinese ? '阻尼' : 'Damping', min: 0.8, max: 0.96, step: 0.01, group: 'spring' },
      ];
    }
    return [
      { key: 'particles', label: isChinese ? '带电粒子' : 'Charged particles', min: 160, max: 900, step: 20, group: 'magnetic' },
      { key: 'field', label: isChinese ? '磁场强度' : 'Field strength', min: 0.4, max: 2.5, step: 0.1, group: 'magnetic' },
      { key: 'drag', label: isChinese ? '粒子阻力' : 'Particle drag', min: 0.96, max: 0.998, step: 0.002, group: 'magnetic' },
    ];
  }, [activeId, isChinese]);

  const updateParam = (group, key, value) => {
    setParams((prev) => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: Number(value),
      },
    }));
  };

  if (!supportsCanvas) {
    return (
      <div className="min-h-screen">
        <section className="section">
          <div className="glass-card p-8">
            <div className="text-xs uppercase tracking-[0.25em] text-[var(--muted)]">{isChinese ? '实验室备用模式' : 'Lab Fallback'}</div>
            <h1 className="font-display mt-3 text-4xl">{isChinese ? '交互渲染不可用。' : 'Interactive rendering unavailable.'}</h1>
            <p className="mt-3 max-w-2xl text-sm text-[var(--muted)]">
              {isChinese ? '当前环境不支持 Canvas，因此改为显示静态实验说明。' : 'Canvas is not available in this environment. Static descriptions are shown as a progressive fallback layer.'}
            </p>
            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {EXPERIMENTS.map((item) => (
                <div key={item.id} className="surface rounded-2xl border border-[var(--line)] p-4">
                  <div className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">{isChinese ? (item.mode === 'pointer' ? '指针' : '画布') : item.mode}</div>
                  <div className="font-display mt-2 text-xl">{isChinese ? item.titleZh : item.title}</div>
                  <p className="mt-2 text-sm text-[var(--muted)]">{isChinese ? item.descriptionZh : item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="lab-page min-h-screen">
      <section className="lab-section section">
        <div className="lab-ambient lab-ambient-one" aria-hidden="true" />
        <div className="lab-ambient lab-ambient-two" aria-hidden="true" />

        <header className="lab-masthead">
          <Motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="lab-live-label"><span className="live-dot" /> {isChinese ? '交互游乐场 / 06' : 'Interactive playground / 06'}</div>
            <h1 className="lab-display-title">LAB<span>.exe</span></h1>
          </Motion.div>

          <Motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lab-masthead-side"
          >
            <p>{isChinese ? '移动它，调节它，玩坏它。' : 'Move it. Tune it. Break it.'}</p>
          </Motion.div>
        </header>

        <div className="lab-signal-strip" aria-hidden="true">
          <span>{isChinese ? '实时动力学' : 'REAL-TIME DYNAMICS'}</span><i /><span>{isChinese ? '指针响应' : 'POINTER REACTIVE'}</span><i /><span>{isChinese ? '参数实验' : 'PARAMETRIC PLAY'}</span>
        </div>

        <Motion.div
          initial={{ opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="lab-console"
        >
          <div className="lab-experiment-rail" role="tablist" aria-label="Lab experiments">
            {EXPERIMENTS.map((experiment, index) => {
              const isActive = experiment.id === activeId;
              return (
                <button
                  key={experiment.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveId(experiment.id);
                    setStatusMessage(isChinese ? `${experiment.titleZh}已上线。` : `${experiment.title} online.`);
                  }}
                  className={`lab-experiment-tab ${isActive ? 'is-active' : ''}`}
                >
                  <span className="lab-experiment-index">0{index + 1}</span>
                  <span className="lab-experiment-copy">
                    <strong>{isChinese ? experiment.titleZh : experiment.title}</strong>
                    <small>{isChinese ? experiment.mathZh : experiment.math}</small>
                  </span>
                  <span className="lab-experiment-state">{isChinese ? (isActive ? '运行中' : '载入') : (isActive ? 'Live' : 'Load')}</span>
                </button>
              );
            })}
          </div>

          <div className="lab-workbench">
            <div className="lab-visual-stage">
              <div className="lab-screen-bar">
                <span><i className="status-pulse" /> {isChinese ? '信号在线' : 'Signal online'}</span>
                <span>{isChinese ? '画布 / 实时' : 'Canvas / live'}</span>
              </div>

              <div className="lab-canvas-viewport" data-cursor="pull">
                <canvas ref={canvasRef} />
                <span className="lab-corner lab-corner-tl" aria-hidden="true" />
                <span className="lab-corner lab-corner-tr" aria-hidden="true" />
                <span className="lab-corner lab-corner-bl" aria-hidden="true" />
                <span className="lab-corner lab-corner-br" aria-hidden="true" />
                <span className="lab-axis lab-axis-x" aria-hidden="true">X / 1.000</span>
                <span className="lab-axis lab-axis-y" aria-hidden="true">Y / 1.000</span>
                <span className="lab-scan-line" aria-hidden="true" />
                <span className="lab-reticle" aria-hidden="true"><i /><i /></span>

                <AnimatePresence>
                  {statusMessage && (
                    <Motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      className="lab-status-message"
                      role="status"
                    >
                      {statusMessage}
                    </Motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="lab-screen-footer">
                <AnimatePresence mode="wait">
                  <Motion.div
                    key={current?.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    <strong>{isChinese ? current?.titleZh : current?.title}</strong>
                    <p>{isChinese ? current?.descriptionZh : current?.description}</p>
                  </Motion.div>
                </AnimatePresence>
                <span>{isChinese ? current?.mathZh : current?.math}</span>
              </div>
            </div>

            <aside className="lab-control-dock" aria-label={isChinese ? `${current?.titleZh}控制项` : `${t(current?.title)} controls`}>
              <div className="lab-control-heading">
                <span>{isChinese ? '调节信号' : 'Tune signal'}</span>
                <strong>{isChinese ? '控制' : 'CTRL'}</strong>
              </div>

              <div className="lab-control-list">
                {activeControls.map((control, index) => {
                  const value = params[control.group][control.key];
                  const progress = ((value - control.min) / (control.max - control.min)) * 100;
                  return (
                    <label key={control.key} className="lab-control">
                      <span className="lab-control-index">0{index + 1}</span>
                      <span className="lab-control-name">{control.label}</span>
                      <output>{value}</output>
                      <input
                        type="range"
                        min={control.min}
                        max={control.max}
                        step={control.step}
                        value={value}
                        onChange={(event) => updateParam(control.group, control.key, event.target.value)}
                        style={{ '--range-progress': `${progress}%` }}
                        aria-label={control.label}
                      />
                    </label>
                  );
                })}
              </div>

              <button type="button" className="lab-chaos-button" onClick={applyChaosSeed}>
                <span>{isChinese ? '随机化系统' : 'Shuffle the system'}</span>
                <FiRefreshCw aria-hidden="true" />
              </button>
            </aside>
          </div>
        </Motion.div>
      </section>
    </div>
  );
};

export default Lab;
