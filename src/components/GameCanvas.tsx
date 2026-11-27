import React, { useCallback, useEffect, useRef } from 'react';
import { Direction, FloatingText, Frog, Level, Particle, Position, SnakeColor, Strawberry } from '../game/types';
import { GRID_HEIGHT, GRID_WIDTH, SNAKE_THEMES, isValidDirectionChange } from '../game/rules';

interface GameCanvasProps {
  snake: Position[];
  prevSnake: Position[];
  moveProgress: number; // 0 to 1 between snake steps
  direction: Direction;
  snakeColor?: SnakeColor;
  level?: Level;
  frogs: Frog[];
  strawberries?: Strawberry[];
  isSpeedBoosted?: boolean;
  particles: Particle[];
  floatingTexts: FloatingText[];
  shakeIntensity: number;
  onDirectionInput?: (newDir: Direction) => void;
}

interface LotusPadCluster {
  x: number;
  y: number;
  size: number;
  rotation: number;
  petalCount: number;
  bloomOffset: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  snake,
  prevSnake,
  moveProgress,
  direction,
  snakeColor = 'brown',
  level = 1,
  frogs,
  strawberries = [],
  isSpeedBoosted = false,
  particles,
  floatingTexts,
  shakeIntensity,
  onDirectionInput,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isPointerActiveRef = useRef(false);

  const stateRef = useRef({
    snake,
    prevSnake,
    moveProgress,
    direction,
    snakeColor,
    level,
    frogs,
    strawberries,
    isSpeedBoosted,
    particles,
    floatingTexts,
    shakeIntensity,
  });

  stateRef.current = {
    snake,
    prevSnake,
    moveProgress,
    direction,
    snakeColor,
    level,
    frogs,
    strawberries,
    isSpeedBoosted,
    particles,
    floatingTexts,
    shakeIntensity,
  };

  // Exactly 4 flowers with leaves (no empty leaves!) in 4:3 pond
  const lotusClustersRef = useRef<LotusPadCluster[]>([
    { x: 4.2, y: 3.6, size: 1.0, rotation: 0.3, petalCount: 8, bloomOffset: 0 },
    { x: 19.5, y: 4.2, size: 1.05, rotation: 0.9, petalCount: 9, bloomOffset: 1.5 },
    { x: 4.8, y: 13.8, size: 0.95, rotation: 1.7, petalCount: 8, bloomOffset: 3.0 },
    { x: 19.0, y: 14.0, size: 1.1, rotation: 2.4, petalCount: 9, bloomOffset: 4.5 },
  ]);

  // Persistent water ripple rings
  const ripplesRef = useRef<
    { x: number; y: number; radius: number; alpha: number; color?: string }[]
  >([]);

  // Main render loop mounted ONCE
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const render = () => {
      const {
        snake: currentSnake,
        prevSnake: currentPrevSnake,
        moveProgress: currentProgress,
        direction: currentDir,
        snakeColor: currentSnakeColor,
        level: currentLevel = 1,
        frogs: currentFrogs,
        strawberries: currentStrawberries = [],
        isSpeedBoosted: currentSpeedBoosted = false,
        particles: currentParticles,
        floatingTexts: currentFloatingTexts,
        shakeIntensity: currentShake,
      } = stateRef.current;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      if (width === 0 || height === 0) {
        animId = requestAnimationFrame(render);
        return;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // Camera shake
      if (currentShake > 0) {
        const shakeX = (Math.random() - 0.5) * currentShake * 10;
        const shakeY = (Math.random() - 0.5) * currentShake * 10;
        ctx.translate(shakeX, shakeY);
      }

      // Safe Arena Margin inside canvas
      const arenaPadding = Math.max(10, Math.min(width, height) * 0.02);
      const playW = width - arenaPadding * 2;
      const playH = height - arenaPadding * 2;
      const cellW = playW / GRID_WIDTH;
      const cellH = playH / GRID_HEIGHT;

      const toScreenX = (gridX: number) => arenaPadding + gridX * cellW + cellW / 2;
      const toScreenY = (gridY: number) => arenaPadding + gridY * cellH + cellH / 2;

      const isGround = currentLevel === 4 || currentLevel === 5;

      if (isGround) {
        // --- LEVEL 4 & 5: GROUND ARENA (WARM EARTHEN SOIL WITH GRANULES & PEBBLES) ---
        ctx.fillStyle = '#0f0804';
        ctx.fillRect(0, 0, width, height);

        const groundGrad = ctx.createLinearGradient(arenaPadding, arenaPadding, arenaPadding + playW, arenaPadding + playH);
        groundGrad.addColorStop(0, '#2b170c');
        groundGrad.addColorStop(0.5, '#1e1008');
        groundGrad.addColorStop(1, '#150a04');

        ctx.fillStyle = groundGrad;
        ctx.fillRect(arenaPadding, arenaPadding, playW, playH);

        // Ground texture: subtle earth granules & pebbles
        ctx.fillStyle = 'rgba(217, 119, 6, 0.08)';
        for (let gx = 0; gx < 16; gx++) {
          for (let gy = 0; gy < 12; gy++) {
            const px = arenaPadding + gx * (playW / 16) + ((gx * 37 + gy * 13) % 17);
            const py = arenaPadding + gy * (playH / 12) + ((gy * 43 + gx * 19) % 13);
            ctx.beginPath();
            ctx.arc(px, py, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        // Earthy garden grid lines
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= GRID_WIDTH; x++) {
          const lineX = arenaPadding + x * cellW;
          ctx.beginPath();
          ctx.moveTo(lineX, arenaPadding);
          ctx.lineTo(lineX, arenaPadding + playH);
          ctx.stroke();
        }
        for (let y = 0; y <= GRID_HEIGHT; y++) {
          const lineY = arenaPadding + y * cellH;
          ctx.beginPath();
          ctx.moveTo(arenaPadding, lineY);
          ctx.lineTo(arenaPadding + playW, lineY);
          ctx.stroke();
        }
      } else {
        // --- LEVEL 1, 2, 3: LOTUS POND WATER BACKGROUND ---
        ctx.fillStyle = '#020610';
        ctx.fillRect(0, 0, width, height);

        // Deep aquatic pond gradient
        const bgGrad = ctx.createLinearGradient(arenaPadding, arenaPadding, arenaPadding + playW, arenaPadding + playH);
        bgGrad.addColorStop(0, '#03101c');
        bgGrad.addColorStop(0.5, '#051b2c');
        bgGrad.addColorStop(1, '#020d18');

        ctx.fillStyle = bgGrad;
        ctx.fillRect(arenaPadding, arenaPadding, playW, playH);

        // Subtle Water Grid Lines
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= GRID_WIDTH; x++) {
          const lineX = arenaPadding + x * cellW;
          ctx.beginPath();
          ctx.moveTo(lineX, arenaPadding);
          ctx.lineTo(lineX, arenaPadding + playH);
          ctx.stroke();
        }
        for (let y = 0; y <= GRID_HEIGHT; y++) {
          const lineY = arenaPadding + y * cellH;
          ctx.beginPath();
          ctx.moveTo(arenaPadding, lineY);
          ctx.lineTo(arenaPadding + playW, lineY);
          ctx.stroke();
        }
      }

      const timeSec = performance.now() / 1000;

      // Helper function to render a Rose Bush cluster
      const drawRoseBush = (cx: number, cy: number, baseRadius: number, idx: number, cluster: LotusPadCluster) => {
        const breeze = Math.sin(timeSec * 0.8 + idx * 1.8) * 1.8;
        ctx.save();
        ctx.translate(cx + breeze, cy);
        ctx.rotate(cluster.rotation + Math.sin(timeSec * 0.4 + idx) * 0.04);

        // Earthy soil/shadow patch under the rose bush
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        ctx.beginPath();
        ctx.ellipse(0, baseRadius * 0.25, baseRadius * 0.95, baseRadius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Green leafy foliage base (clusters of serrated rose leaflets)
        const leafAngles = [0, 0.9, 1.8, 2.7, 3.6, 4.5, 5.4];
        leafAngles.forEach((la, li) => {
          ctx.save();
          ctx.rotate(la + idx * 0.3);
          const dist = baseRadius * (0.55 + (li % 3) * 0.15);
          ctx.translate(dist, 0);

          ctx.fillStyle = li % 2 === 0 ? '#15803d' : '#166534';
          ctx.beginPath();
          ctx.ellipse(0, 0, baseRadius * 0.34, baseRadius * 0.16, 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#14532d';
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(-baseRadius * 0.25, 0);
          ctx.lineTo(baseRadius * 0.25, 0);
          ctx.stroke();
          ctx.restore();
        });

        // Thorny green stems
        ctx.strokeStyle = '#166534';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-baseRadius * 0.4, baseRadius * 0.2);
        ctx.quadraticCurveTo(0, -baseRadius * 0.2, baseRadius * 0.4, -baseRadius * 0.3);
        ctx.stroke();

        // Rose thorns
        ctx.fillStyle = '#881337';
        [-0.2, 0.1, 0.3].forEach((pos) => {
          ctx.beginPath();
          ctx.moveTo(baseRadius * pos, -baseRadius * 0.1);
          ctx.lineTo(baseRadius * pos + 2, -baseRadius * 0.1 - 4);
          ctx.lineTo(baseRadius * pos + 4, -baseRadius * 0.1);
          ctx.fill();
        });

        // BLOOMING ROSES
        const bloomTime = Math.sin(timeSec * 1.5 + cluster.bloomOffset) * 0.08 + 1;
        const roseRadius = baseRadius * 0.55 * bloomTime;

        ctx.save();
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 8;

        const petalLayers = [
          { count: 6, rad: roseRadius * 0.95, col: '#be123c', stroke: '#e11d48' },
          { count: 5, rad: roseRadius * 0.72, col: '#e11d48', stroke: '#f43f5e' },
          { count: 4, rad: roseRadius * 0.5, col: '#f43f5e', stroke: '#fda4af' },
        ];

        petalLayers.forEach((layer, lIdx) => {
          for (let p = 0; p < layer.count; p++) {
            const pAngle = (p * Math.PI * 2) / layer.count + lIdx * 0.4;
            ctx.save();
            ctx.rotate(pAngle);
            ctx.translate(layer.rad * 0.5, 0);

            const pGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, layer.rad * 0.5);
            pGrad.addColorStop(0, layer.stroke);
            pGrad.addColorStop(0.7, layer.col);
            pGrad.addColorStop(1, '#881337');

            ctx.fillStyle = pGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, layer.rad * 0.4, layer.rad * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = layer.stroke;
            ctx.lineWidth = 0.8;
            ctx.stroke();
            ctx.restore();
          }
        });

        // Swirling rose center
        ctx.fillStyle = '#9f1239';
        ctx.beginPath();
        ctx.arc(0, 0, roseRadius * 0.22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath();
        ctx.arc(1, -1, roseRadius * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Side rose bud
        ctx.save();
        ctx.translate(-baseRadius * 0.45, -baseRadius * 0.35);
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.moveTo(-3, 0);
        ctx.lineTo(0, -6);
        ctx.lineTo(3, 0);
        ctx.fill();
        ctx.fillStyle = '#e11d48';
        ctx.beginPath();
        ctx.arc(0, -4, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        ctx.restore();
      };

      // Helper function to render a Strawberry Plant cluster
      const drawStrawberryPlant = (cx: number, cy: number, baseRadius: number, idx: number) => {
        const breeze = Math.sin(timeSec * 0.7 + idx * 1.5) * 1.6;
        ctx.save();
        ctx.translate(cx + breeze, cy);

        // Earthy soil patch
        ctx.fillStyle = 'rgba(15, 23, 42, 0.4)';
        ctx.beginPath();
        ctx.ellipse(0, baseRadius * 0.25, baseRadius * 0.95, baseRadius * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();

        // Low spreading green runner vines
        ctx.strokeStyle = '#16a34a';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-baseRadius * 0.6, baseRadius * 0.2);
        ctx.quadraticCurveTo(0, -baseRadius * 0.25, baseRadius * 0.6, baseRadius * 0.1);
        ctx.stroke();

        // Trifoliate emerald strawberry leaves
        const leafAngles = [0.2, 1.3, 2.4, 3.5, 4.6, 5.7];
        leafAngles.forEach((ang) => {
          ctx.save();
          ctx.rotate(ang);
          const dist = baseRadius * 0.55;
          ctx.translate(dist, 0);

          [-0.28, 0, 0.28].forEach((subAng) => {
            ctx.save();
            ctx.rotate(subAng);
            ctx.fillStyle = '#15803d';
            ctx.beginPath();
            ctx.ellipse(baseRadius * 0.18, 0, baseRadius * 0.2, baseRadius * 0.14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#14532d';
            ctx.lineWidth = 0.8;
            ctx.stroke();

            ctx.strokeStyle = '#4ade80';
            ctx.lineWidth = 0.6;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(baseRadius * 0.3, 0);
            ctx.stroke();
            ctx.restore();
          });
          ctx.restore();
        });

        // White Strawberry Blossom Flowers (5 white petals + golden pistil)
        [
          { x: -baseRadius * 0.35, y: -baseRadius * 0.25 },
          { x: baseRadius * 0.3, y: baseRadius * 0.25 },
        ].forEach((flower) => {
          ctx.save();
          ctx.translate(flower.x, flower.y);
          for (let p = 0; p < 5; p++) {
            ctx.save();
            ctx.rotate((p * Math.PI * 2) / 5);
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.ellipse(baseRadius * 0.09, 0, baseRadius * 0.09, baseRadius * 0.06, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(0, 0, baseRadius * 0.07, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        // Ripe Red Strawberries on the plant
        [
          { x: -baseRadius * 0.1, y: baseRadius * 0.35, s: 0.85 },
          { x: baseRadius * 0.45, y: -baseRadius * 0.15, s: 1.0 },
          { x: -baseRadius * 0.45, y: baseRadius * 0.1, s: 0.75 },
        ].forEach((berry) => {
          ctx.save();
          ctx.translate(berry.x, berry.y);
          const bR = baseRadius * 0.22 * berry.s;

          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 6;
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.moveTo(0, bR * 0.8);
          ctx.bezierCurveTo(-bR * 0.8, 0, -bR * 0.7, -bR * 0.6, 0, -bR * 0.4);
          ctx.bezierCurveTo(bR * 0.7, -bR * 0.6, bR * 0.8, 0, 0, bR * 0.8);
          ctx.closePath();
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(-bR * 0.2, 0, 0.9, 0, Math.PI * 2);
          ctx.arc(bR * 0.2, 0, 0.9, 0, Math.PI * 2);
          ctx.arc(0, bR * 0.35, 0.9, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#22c55e';
          ctx.beginPath();
          ctx.moveTo(0, -bR * 0.4);
          ctx.lineTo(-bR * 0.4, -bR * 0.7);
          ctx.lineTo(-bR * 0.1, -bR * 0.4);
          ctx.lineTo(bR * 0.4, -bR * 0.7);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        });

        ctx.restore();
      };

      // 3. Draw Arena Flora by Level
      if (currentLevel === 4 || currentLevel === 5) {
        // --- LEVEL 4 & 5: ROSE PLANTS AND STRAWBERRY PLANTS ON GROUND ---
        lotusClustersRef.current.forEach((cluster, idx) => {
          const cx = toScreenX(cluster.x);
          const cy = toScreenY(cluster.y);
          const baseRadius = Math.min(cellW, cellH) * 0.72 * cluster.size;

          if (idx % 2 === 0) {
            drawRoseBush(cx, cy, baseRadius, idx, cluster);
          } else {
            drawStrawberryPlant(cx, cy, baseRadius, idx);
          }
        });
      } else if (currentLevel === 3) {
        // --- LEVEL 3: SMALL ROSE PLANTS ---
        lotusClustersRef.current.forEach((cluster, idx) => {
          const cx = toScreenX(cluster.x);
          const cy = toScreenY(cluster.y);
          const baseRadius = Math.min(cellW, cellH) * 0.72 * cluster.size;
          drawRoseBush(cx, cy, baseRadius, idx, cluster);
        });
      } else {
        // --- LEVEL 1 & 2: RED LOTUS FLOWERS WITH LILY PADS IN POND ---
        lotusClustersRef.current.forEach((cluster, idx) => {
          const cx = toScreenX(cluster.x);
          const cy = toScreenY(cluster.y);
          const baseRadius = Math.min(cellW, cellH) * 0.72 * cluster.size;

          const floatX = Math.sin(timeSec * 0.6 + idx * 1.5) * 2;
          const floatY = Math.cos(timeSec * 0.5 + idx * 1.2) * 2;

          ctx.save();
          ctx.translate(cx + floatX, cy + floatY);
          ctx.rotate(cluster.rotation + Math.sin(timeSec * 0.3 + idx) * 0.05);

          // Water shadow underneath the cluster
          ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
          ctx.beginPath();
          ctx.ellipse(2, baseRadius * 0.35, baseRadius * 1.05, baseRadius * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();

          // Lily pad leaf
          const leafRadius = baseRadius * 1.08;
          ctx.save();
          const leafGrad = ctx.createRadialGradient(0, 0, leafRadius * 0.2, 0, 0, leafRadius);
          leafGrad.addColorStop(0, '#047857');
          leafGrad.addColorStop(0.6, '#065f46');
          leafGrad.addColorStop(1, '#064e3b');

          ctx.fillStyle = leafGrad;
          ctx.beginPath();
          ctx.arc(0, 0, leafRadius, 0.28, Math.PI * 2 - 0.28, false);
          ctx.lineTo(0, 0);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
          ctx.lineWidth = 1.2;
          for (let v = 0; v < 7; v++) {
            const vAngle = 0.5 + (v * (Math.PI * 2 - 1.0)) / 6;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(vAngle) * (leafRadius * 0.9), Math.sin(vAngle) * (leafRadius * 0.9));
            ctx.stroke();
          }
          ctx.restore();

          // Red Lotus Flower
          const bloomCycle = Math.sin(timeSec * 1.6 + cluster.bloomOffset);
          const petalSpread = 1 + bloomCycle * 0.1;
          const flowerRadius = baseRadius * 0.72;

          ctx.save();
          ctx.shadowColor = '#e11d48';
          ctx.shadowBlur = 10;

          const outerCount = cluster.petalCount;
          for (let i = 0; i < outerCount; i++) {
            const angle = (i * Math.PI * 2) / outerCount;
            const petalLen = flowerRadius * 0.82 * petalSpread;
            const petalWidth = flowerRadius * 0.36;

            ctx.save();
            ctx.rotate(angle);
            ctx.translate(0, -petalLen * 0.5);

            const petalGrad = ctx.createLinearGradient(0, -petalLen * 0.5, 0, petalLen * 0.5);
            petalGrad.addColorStop(0, '#f43f5e');
            petalGrad.addColorStop(0.5, '#e11d48');
            petalGrad.addColorStop(1, '#9f1239');

            ctx.fillStyle = petalGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, petalWidth * 0.5, petalLen * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#fda4af';
            ctx.lineWidth = 0.9;
            ctx.stroke();
            ctx.restore();
          }

          const innerCount = outerCount - 1;
          for (let i = 0; i < innerCount; i++) {
            const angle = (i * Math.PI * 2) / innerCount + Math.PI / innerCount;
            const petalLen = flowerRadius * 0.6 * petalSpread;
            const petalWidth = flowerRadius * 0.28;

            ctx.save();
            ctx.rotate(angle);
            ctx.translate(0, -petalLen * 0.45);

            const innerGrad = ctx.createLinearGradient(0, -petalLen * 0.5, 0, petalLen * 0.5);
            innerGrad.addColorStop(0, '#fda4af');
            innerGrad.addColorStop(0.5, '#f43f5e');
            innerGrad.addColorStop(1, '#be123c');

            ctx.fillStyle = innerGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, petalWidth * 0.5, petalLen * 0.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          // Golden center
          ctx.shadowBlur = 5;
          ctx.shadowColor = '#fbbf24';

          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(0, 0, flowerRadius * 0.25, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(0, 0, flowerRadius * 0.16, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#d97706';
          for (let s = 0; s < 6; s++) {
            const sAngle = (s * Math.PI * 2) / 6;
            const sx = Math.cos(sAngle) * (flowerRadius * 0.14);
            const sy = Math.sin(sAngle) * (flowerRadius * 0.14);
            ctx.beginPath();
            ctx.arc(sx, sy, 1.2, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
          ctx.restore();
        });
      }

      // 4. Update & Draw Water Ripples
      ripplesRef.current = ripplesRef.current.filter((rp) => rp.alpha > 0.02);
      ripplesRef.current.forEach((rp) => {
        rp.radius += 0.6;
        rp.alpha *= 0.94;
        ctx.save();
        ctx.strokeStyle = rp.color || `rgba(74, 222, 128, ${rp.alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      // 5. Draw Targets (Ducklings in Lvl 2, Chicks in Lvl 3, Frogs in Lvl 1/4/5)
      currentFrogs.forEach((frog) => {
        let currentX = frog.x;
        let currentY = frog.y;
        let jumpHeight = 0;
        let scaleX = 1;
        let scaleY = 1;

        if (frog.isJumping) {
          const t = Math.max(0, Math.min(1, frog.jumpProgress));
          currentX = frog.prevX + (frog.x - frog.prevX) * t;
          currentY = frog.prevY + (frog.y - frog.prevY) * t;
          jumpHeight = Math.sin(t * Math.PI) * (cellH * 0.85);

          if (t < 0.6) {
            scaleX = 0.85;
            scaleY = 1.25;
          } else {
            scaleX = 1.25;
            scaleY = 0.8;
          }
        }

        const fx = toScreenX(currentX);
        const fy = toScreenY(currentY);

        // Shadow on surface
        ctx.save();
        ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
        const shadowScale = Math.max(0.4, 1 - jumpHeight / (cellH * 1.5));
        ctx.beginPath();
        ctx.ellipse(
          fx,
          fy + cellH * 0.28,
          cellW * 0.32 * shadowScale,
          cellH * 0.16 * shadowScale,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
        ctx.restore();

        // Target Body Render
        const targetRenderY = fy - jumpHeight;

        ctx.save();
        ctx.translate(fx, targetRenderY);
        ctx.scale(scaleX, scaleY);

        let angle = 0;
        if (frog.facing === 'UP') angle = -Math.PI / 2;
        else if (frog.facing === 'DOWN') angle = Math.PI / 2;
        else if (frog.facing === 'LEFT') angle = Math.PI;
        else if (frog.facing === 'RIGHT') angle = 0;
        ctx.rotate(angle);

        const isRedBonus = !!frog.isRed;
        const isDuckling = frog.entityType === 'duckling';
        const isChick = frog.entityType === 'chick';
        const isMouse = frog.entityType === 'mouse' || frog.entityType === 'lizard';
        const isTortoise = frog.entityType === 'tortoise';

        if (isDuckling) {
          // ==================== DUCKLING (LEVEL 2: YELLOW, WHITE, BLACK) ====================
          const dColor = frog.ducklingColor || 'yellow';
          const duckRadius = Math.min(cellW, cellH) * (isRedBonus ? 0.42 : 0.38);

          ctx.shadowColor = isRedBonus
            ? '#f43f5e'
            : dColor === 'white'
            ? 'rgba(255, 255, 255, 0.7)'
            : dColor === 'black'
            ? '#38bdf8'
            : '#facc15';
          ctx.shadowBlur = frog.isJumping ? 16 : 8;

          // Water ripple wake behind duckling
          ctx.save();
          ctx.strokeStyle = isRedBonus ? '#fda4af40' : 'rgba(56, 189, 248, 0.35)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.arc(-duckRadius * 0.7, 0, duckRadius * 0.5, 0.8, Math.PI * 2 - 0.8);
          ctx.stroke();
          ctx.restore();

          const bodyGrad = ctx.createRadialGradient(
            duckRadius * 0.1,
            -duckRadius * 0.1,
            duckRadius * 0.1,
            0,
            0,
            duckRadius * 1.1
          );

          let billColor = '#f97316'; // tangerine orange
          let eyeRingColor = '';

          if (isRedBonus) {
            bodyGrad.addColorStop(0, '#fecdd3');
            bodyGrad.addColorStop(0.4, '#f43f5e');
            bodyGrad.addColorStop(1, '#881337');
            billColor = '#fef08a';
          } else if (dColor === 'white') {
            bodyGrad.addColorStop(0, '#ffffff');
            bodyGrad.addColorStop(0.5, '#f8fafc');
            bodyGrad.addColorStop(1, '#cbd5e1');
            billColor = '#fb923c';
          } else if (dColor === 'black') {
            bodyGrad.addColorStop(0, '#64748b');
            bodyGrad.addColorStop(0.4, '#1e293b');
            bodyGrad.addColorStop(1, '#09090b');
            billColor = '#f59e0b'; // golden amber bill
            eyeRingColor = '#facc15';
          } else {
            // Yellow duckling
            bodyGrad.addColorStop(0, '#fef08a');
            bodyGrad.addColorStop(0.4, '#facc15');
            bodyGrad.addColorStop(1, '#ca8a04');
            billColor = '#f97316';
          }

          // Main Body (Plump duck body)
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.ellipse(-duckRadius * 0.1, 0, duckRadius * 0.75, duckRadius * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();

          // Perky tail feather at rear
          ctx.beginPath();
          ctx.moveTo(-duckRadius * 0.6, -duckRadius * 0.15);
          ctx.lineTo(-duckRadius * 1.05, -duckRadius * 0.25);
          ctx.lineTo(-duckRadius * 0.7, duckRadius * 0.1);
          ctx.closePath();
          ctx.fill();

          // Side Wing Contour
          ctx.fillStyle = isRedBonus
            ? '#be123c'
            : dColor === 'white'
            ? '#e2e8f0'
            : dColor === 'black'
            ? '#0f172a'
            : '#eab308';
          ctx.beginPath();
          ctx.ellipse(-duckRadius * 0.15, duckRadius * 0.1, duckRadius * 0.4, duckRadius * 0.22, 0.15, 0, Math.PI * 2);
          ctx.fill();

          // Round Duck Head
          const headX = duckRadius * 0.45;
          const headY = -duckRadius * 0.05;
          const headR = duckRadius * 0.42;

          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.arc(headX, headY, headR, 0, Math.PI * 2);
          ctx.fill();

          // Duck Beak / Bill
          ctx.fillStyle = billColor;
          ctx.beginPath();
          ctx.ellipse(headX + headR * 0.75, headY + 1, headR * 0.5, headR * 0.32, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#c2410c';
          ctx.lineWidth = 0.8;
          ctx.stroke();

          // Cute Duckling Eyes
          [-duckRadius * 0.22, duckRadius * 0.22].forEach((eyeSide) => {
            const eyeX = headX + headR * 0.1;
            const eyeY = headY + eyeSide * 0.7;
            const eyeR = headR * 0.28;

            if (eyeRingColor) {
              ctx.strokeStyle = eyeRingColor;
              ctx.lineWidth = 0.8;
              ctx.beginPath();
              ctx.arc(eyeX, eyeY, eyeR + 1, 0, Math.PI * 2);
              ctx.stroke();
            }

            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(eyeX + 1, eyeY - 1, eyeR * 0.35, 0, Math.PI * 2);
            ctx.fill();
          });

          // If bonus duckling, draw golden crest
          if (isRedBonus) {
            ctx.fillStyle = '#facc15';
            ctx.beginPath();
            ctx.moveTo(headX - 2, headY - headR);
            ctx.lineTo(headX + 2, headY - headR - 5);
            ctx.lineTo(headX + 6, headY - headR);
            ctx.fill();
          }
        } else if (isChick) {
          // ==================== CHICK (LEVEL 3: BABY CHICKEN) ====================
          const chickRadius = Math.min(cellW, cellH) * 0.38;

          ctx.shadowColor = '#facc15';
          ctx.shadowBlur = frog.isJumping ? 16 : 8;

          // Soft fluffy body gradient
          const chickGrad = ctx.createRadialGradient(
            0,
            -chickRadius * 0.1,
            chickRadius * 0.1,
            0,
            0,
            chickRadius
          );
          chickGrad.addColorStop(0, '#fef9c3'); // bright soft buttercup
          chickGrad.addColorStop(0.45, '#fde047'); // sunny golden down
          chickGrad.addColorStop(1, '#ca8a04'); // warm shadow

          // Round fluffy chick body
          ctx.fillStyle = chickGrad;
          ctx.beginPath();
          ctx.arc(0, 0, chickRadius * 0.75, 0, Math.PI * 2);
          ctx.fill();

          // Cute chick head (slightly larger relative to body for baby look)
          const headX = chickRadius * 0.35;
          const headY = -chickRadius * 0.1;
          const headR = chickRadius * 0.46;

          ctx.fillStyle = chickGrad;
          ctx.beginPath();
          ctx.arc(headX, headY, headR, 0, Math.PI * 2);
          ctx.fill();

          // 3 tiny upright head feather tufts / crest
          ctx.fillStyle = '#facc15';
          [-3, 0, 3].forEach((offset) => {
            ctx.beginPath();
            ctx.ellipse(headX + offset, headY - headR, 1.8, 3.5, offset * 0.1, 0, Math.PI * 2);
            ctx.fill();
          });

          // Little fluttering wings on sides (spread during jump)
          const wingSpread = frog.isJumping ? 1.3 : 1.0;
          ctx.fillStyle = '#eab308';
          [-chickRadius * 0.35, chickRadius * 0.35].forEach((wY) => {
            ctx.beginPath();
            ctx.ellipse(-chickRadius * 0.1, wY, chickRadius * 0.32 * wingSpread, chickRadius * 0.18, wY > 0 ? 0.3 : -0.3, 0, Math.PI * 2);
            ctx.fill();
          });

          // Cute tiny triangular chick beak
          ctx.fillStyle = '#f97316';
          ctx.beginPath();
          ctx.moveTo(headX + headR * 0.75, headY - 2);
          ctx.lineTo(headX + headR * 1.25, headY + 1);
          ctx.lineTo(headX + headR * 0.75, headY + 4);
          ctx.closePath();
          ctx.fill();

          // Big glossy baby chick eyes
          [-chickRadius * 0.22, chickRadius * 0.22].forEach((eyeSide) => {
            const eyeX = headX + headR * 0.1;
            const eyeY = headY + eyeSide * 0.65;
            const eyeR = headR * 0.28;

            ctx.fillStyle = '#09090b';
            ctx.beginPath();
            ctx.arc(eyeX, eyeY, eyeR, 0, Math.PI * 2);
            ctx.fill();

            // Shiny specular highlight
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(eyeX + 1, eyeY - 1, eyeR * 0.35, 0, Math.PI * 2);
            ctx.fill();
          });

          // Tiny orange feet visible during hop
          if (frog.isJumping) {
            ctx.fillStyle = '#ea580c';
            [-chickRadius * 0.3, chickRadius * 0.3].forEach((fY) => {
              ctx.beginPath();
              ctx.ellipse(-chickRadius * 0.2, fY, 3, 2, 0, 0, Math.PI * 2);
              ctx.fill();
            });
          }
        } else if (isMouse) {
          // ==================== WHITE MOUSE / RAT (LEVEL 4) ====================
          const mouseRadius = Math.min(cellW, cellH) * 0.38;
          ctx.shadowColor = 'rgba(255, 255, 255, 0.75)';
          ctx.shadowBlur = frog.isJumping ? 14 : 7;

          // 1. Long Sinuous Pink Tail (curling & wagging behind)
          const tailWag = Math.sin(timeSec * 15 + frog.x * 2) * 5.5;
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-mouseRadius * 0.55, 0);
          ctx.quadraticCurveTo(-mouseRadius * 1.1, tailWag * 0.7, -mouseRadius * 1.7, tailWag);
          ctx.stroke();

          // 2. Scampering Little Pink Paws
          const pawPhase = Math.sin(timeSec * 22 + frog.y) * 2.2;
          ctx.fillStyle = '#fbcfe8';
          // Front Paws
          ctx.beginPath();
          ctx.arc(mouseRadius * 0.28 + pawPhase * 0.5, -mouseRadius * 0.34, 2.2, 0, Math.PI * 2);
          ctx.arc(mouseRadius * 0.28 - pawPhase * 0.5, mouseRadius * 0.34, 2.2, 0, Math.PI * 2);
          // Back Paws
          ctx.arc(-mouseRadius * 0.26 - pawPhase * 0.5, -mouseRadius * 0.40, 2.6, 0, Math.PI * 2);
          ctx.arc(-mouseRadius * 0.26 + pawPhase * 0.5, mouseRadius * 0.40, 2.6, 0, Math.PI * 2);
          ctx.fill();

          // 3. Chubby White Mouse Body (soft pearl gradient)
          const bodyGrad = ctx.createRadialGradient(
            0,
            -mouseRadius * 0.1,
            mouseRadius * 0.1,
            0,
            0,
            mouseRadius * 0.75
          );
          bodyGrad.addColorStop(0, '#ffffff'); // bright clean white
          bodyGrad.addColorStop(0.55, '#f8fafc'); // soft silver white
          bodyGrad.addColorStop(0.85, '#e2e8f0'); // pearl contour
          bodyGrad.addColorStop(1, '#cbd5e1'); // gentle shadow edge

          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.ellipse(-mouseRadius * 0.06, 0, mouseRadius * 0.62, mouseRadius * 0.40, 0, 0, Math.PI * 2);
          ctx.fill();

          // 4. Large Rounded Ears (White fur outer, rosy translucent pink inner)
          [-mouseRadius * 0.38, mouseRadius * 0.38].forEach((earY) => {
            const earPhase = earY < 0 ? -1 : 1;
            // Outer white ear
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(mouseRadius * 0.12, earY, mouseRadius * 0.26, 0, Math.PI * 2);
            ctx.fill();

            // Inner rosy pink ear
            ctx.fillStyle = '#fbcfe8';
            ctx.beginPath();
            ctx.arc(mouseRadius * 0.12, earY + earPhase * 1.5, mouseRadius * 0.16, 0, Math.PI * 2);
            ctx.fill();
          });

          // 5. Tapered Snout and Head (Pure White Fur)
          const headX = mouseRadius * 0.48;
          ctx.fillStyle = bodyGrad;
          ctx.beginPath();
          ctx.moveTo(mouseRadius * 0.12, -mouseRadius * 0.30);
          ctx.quadraticCurveTo(headX, -mouseRadius * 0.22, headX + mouseRadius * 0.42, 0); // snout tip
          ctx.quadraticCurveTo(headX, mouseRadius * 0.22, mouseRadius * 0.12, mouseRadius * 0.30);
          ctx.closePath();
          ctx.fill();

          // 6. Cute Rosy Pink Nose
          const snoutX = headX + mouseRadius * 0.42;
          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.arc(snoutX, 0, 2.2, 0, Math.PI * 2);
          ctx.fill();

          // 7. Radiating Fine Whiskers
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          // Top whiskers
          ctx.moveTo(snoutX - 3, -1);
          ctx.lineTo(snoutX + 9, -7);
          ctx.moveTo(snoutX - 2, -2);
          ctx.lineTo(snoutX + 11, -2);
          // Bottom whiskers
          ctx.moveTo(snoutX - 3, 1);
          ctx.lineTo(snoutX + 9, 7);
          ctx.moveTo(snoutX - 2, 2);
          ctx.lineTo(snoutX + 11, 2);
          ctx.stroke();

          // 8. Glossy Black Bead Eyes with specular catchlight
          [-mouseRadius * 0.16, mouseRadius * 0.16].forEach((eyeY) => {
            // Dark eye
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(headX, eyeY, 2.6, 0, Math.PI * 2);
            ctx.fill();

            // Catchlight sparkle
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(headX + 0.7, eyeY - 0.7, 0.9, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (isTortoise) {
          // ==================== TORTOISE (LEVEL 5: GREEN & BROWN) ====================
          const isBrown = frog.tortoiseColor === 'brown';
          const tortRadius = Math.min(cellW, cellH) * 0.40;
          ctx.shadowColor = isBrown ? '#92400e' : '#15803d';
          ctx.shadowBlur = frog.isJumping ? 14 : 7;

          // Tortoise plodding movement phase
          const plodWalk = Math.sin(timeSec * 7 + frog.x * 2 + frog.y) * 2.2;

          // Palettes: Green (jade/emerald) or Brown (amber/earth)
          const skinColor = isBrown ? '#78350f' : '#15803d';
          const skinHighlight = isBrown ? '#b45309' : '#22c55e';
          const shellRim = isBrown ? '#451a03' : '#052e16';
          const scuteStroke = isBrown ? '#fde68a' : '#86efac';
          const scuteFill = isBrown ? '#92400e' : '#166534';
          const clawColor = isBrown ? '#fef3c7' : '#dcfce7';

          // 1. Stubby Tail
          ctx.fillStyle = skinColor;
          ctx.beginPath();
          ctx.moveTo(-tortRadius * 0.75, -tortRadius * 0.12);
          ctx.lineTo(-tortRadius * 1.05, 0);
          ctx.lineTo(-tortRadius * 0.75, tortRadius * 0.12);
          ctx.closePath();
          ctx.fill();

          // 2. Four Sturdy Plodding Legs with Toes & Claws
          // Front Legs
          [
            { angle: -0.85, dir: -1, phase: plodWalk },
            { angle: 0.85, dir: 1, phase: -plodWalk },
          ].forEach((leg) => {
            ctx.save();
            ctx.translate(tortRadius * 0.38 + leg.phase * 0.5, leg.dir * tortRadius * 0.45);
            ctx.rotate(leg.angle);

            // Stumpy limb
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.ellipse(0, 0, tortRadius * 0.32, tortRadius * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();

            // Claws
            ctx.fillStyle = clawColor;
            [-3, 0, 3].forEach((offsetY) => {
              ctx.beginPath();
              ctx.arc(tortRadius * 0.3, offsetY, 1.2, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.restore();
          });

          // Hind Legs
          [
            { angle: -2.3, dir: -1, phase: -plodWalk },
            { angle: 2.3, dir: 1, phase: plodWalk },
          ].forEach((leg) => {
            ctx.save();
            ctx.translate(-tortRadius * 0.38 - leg.phase * 0.5, leg.dir * tortRadius * 0.42);
            ctx.rotate(leg.angle);

            // Stumpy limb
            ctx.fillStyle = skinColor;
            ctx.beginPath();
            ctx.ellipse(0, 0, tortRadius * 0.32, tortRadius * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();

            // Claws
            ctx.fillStyle = clawColor;
            [-3, 0, 3].forEach((offsetY) => {
              ctx.beginPath();
              ctx.arc(-tortRadius * 0.3, offsetY, 1.2, 0, Math.PI * 2);
              ctx.fill();
            });
            ctx.restore();
          });

          // 3. Thick Wrinkled Neck and Gentle Reptilian Head
          const headX = tortRadius * 0.82;
          // Neck
          ctx.fillStyle = skinColor;
          ctx.beginPath();
          ctx.ellipse(tortRadius * 0.55, 0, tortRadius * 0.3, tortRadius * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Neck wrinkles
          ctx.strokeStyle = shellRim;
          ctx.lineWidth = 1.0;
          ctx.beginPath();
          ctx.arc(tortRadius * 0.55, 0, tortRadius * 0.18, -0.8, 0.8);
          ctx.stroke();

          // Head (smooth domed snout)
          const headGrad = ctx.createRadialGradient(
            headX - 1,
            -1,
            1,
            headX,
            0,
            tortRadius * 0.32
          );
          headGrad.addColorStop(0, skinHighlight);
          headGrad.addColorStop(1, skinColor);

          ctx.fillStyle = headGrad;
          ctx.beginPath();
          ctx.ellipse(headX, 0, tortRadius * 0.32, tortRadius * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();

          // Nostrils
          ctx.fillStyle = shellRim;
          ctx.beginPath();
          ctx.arc(headX + tortRadius * 0.28, -2, 0.9, 0, Math.PI * 2);
          ctx.arc(headX + tortRadius * 0.28, 2, 0.9, 0, Math.PI * 2);
          ctx.fill();

          // Gentle Round Eyes with glistening catchlight
          [-tortRadius * 0.15, tortRadius * 0.15].forEach((eyeY) => {
            // Sclera/Socket
            ctx.fillStyle = shellRim;
            ctx.beginPath();
            ctx.arc(headX, eyeY, 2.6, 0, Math.PI * 2);
            ctx.fill();

            // Dark pupil
            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.arc(headX, eyeY, 2.0, 0, Math.PI * 2);
            ctx.fill();

            // Sparkle
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(headX + 0.6, eyeY - 0.6, 0.8, 0, Math.PI * 2);
            ctx.fill();
          });

          // 4. Large Domed Carapace (Tortoise Shell)
          // Outer rim
          ctx.fillStyle = shellRim;
          ctx.beginPath();
          ctx.ellipse(0, 0, tortRadius * 0.86, tortRadius * 0.72, 0, 0, Math.PI * 2);
          ctx.fill();

          // Main Carapace Dome Gradient
          const shellGrad = ctx.createRadialGradient(
            0,
            -tortRadius * 0.15,
            tortRadius * 0.1,
            0,
            0,
            tortRadius * 0.8
          );
          if (isBrown) {
            shellGrad.addColorStop(0, '#f59e0b'); // radiant amber highlight
            shellGrad.addColorStop(0.35, '#b45309'); // warm rich terracotta
            shellGrad.addColorStop(0.75, '#78350f'); // deep earthen shell
            shellGrad.addColorStop(1, '#451a03'); // rim dark umber
          } else {
            shellGrad.addColorStop(0, '#86efac'); // bright jade scute apex
            shellGrad.addColorStop(0.35, '#22c55e'); // vivid emerald tortoise
            shellGrad.addColorStop(0.75, '#15803d'); // deep moss forest
            shellGrad.addColorStop(1, '#052e16'); // rim dark pine
          }

          ctx.fillStyle = shellGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, tortRadius * 0.80, tortRadius * 0.66, 0, 0, Math.PI * 2);
          ctx.fill();

          // Hexagonal Scute Plates pattern
          ctx.strokeStyle = scuteStroke;
          ctx.lineWidth = 1.3;
          ctx.fillStyle = scuteFill + '80'; // semi-translucent scute plates

          // Central Vertebral Scutes (3 hexagons along spine)
          [-tortRadius * 0.42, 0, tortRadius * 0.42].forEach((scuteCenterX) => {
            const hexW = tortRadius * 0.28;
            const hexH = tortRadius * 0.24;
            ctx.beginPath();
            ctx.moveTo(scuteCenterX - hexW * 0.5, 0);
            ctx.lineTo(scuteCenterX - hexW * 0.25, -hexH * 0.6);
            ctx.lineTo(scuteCenterX + hexW * 0.25, -hexH * 0.6);
            ctx.lineTo(scuteCenterX + hexW * 0.5, 0);
            ctx.lineTo(scuteCenterX + hexW * 0.25, hexH * 0.6);
            ctx.lineTo(scuteCenterX - hexW * 0.25, hexH * 0.6);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Fine concentric growth ring inside each plate
            ctx.beginPath();
            ctx.arc(scuteCenterX, 0, hexH * 0.25, 0, Math.PI * 2);
            ctx.stroke();
          });

          // Lateral Costal Scutes (sides)
          [-tortRadius * 0.22, tortRadius * 0.22].forEach((scuteX) => {
            [-tortRadius * 0.38, tortRadius * 0.38].forEach((scuteY) => {
              ctx.beginPath();
              ctx.arc(scuteX, scuteY, tortRadius * 0.16, 0, Math.PI * 2);
              ctx.stroke();
            });
          });

          // Shell Rim Notches (Marginal Scutes)
          ctx.strokeStyle = scuteStroke;
          ctx.lineWidth = 1.0;
          for (let a = 0; a < Math.PI * 2; a += Math.PI / 6) {
            const cosA = Math.cos(a);
            const sinA = Math.sin(a);
            ctx.beginPath();
            ctx.moveTo(cosA * tortRadius * 0.72, sinA * tortRadius * 0.58);
            ctx.lineTo(cosA * tortRadius * 0.84, sinA * tortRadius * 0.70);
            ctx.stroke();
          }
        } else {
          // ==================== FROG (LEVELS 1, 4, 5) ====================
          const isRedFrog = isRedBonus;
          ctx.shadowColor = isRedFrog ? '#f43f5e' : '#4ade80';
          ctx.shadowBlur = frog.isJumping ? 16 : (isRedFrog ? 12 : 7);

          const frogRadius = Math.min(cellW, cellH) * (isRedFrog ? 0.42 : 0.38);

          // Hind Legs
          ctx.fillStyle = isRedFrog ? '#9f1239' : '#16a34a';
          ctx.beginPath();
          ctx.ellipse(-frogRadius * 0.8, -frogRadius * 0.6, frogRadius * 0.45, frogRadius * 0.25, -0.4, 0, Math.PI * 2);
          ctx.ellipse(-frogRadius * 0.8, frogRadius * 0.6, frogRadius * 0.45, frogRadius * 0.25, 0.4, 0, Math.PI * 2);
          ctx.fill();

          // Main Frog Body
          const frogGrad = ctx.createRadialGradient(
            0,
            0,
            frogRadius * 0.2,
            0,
            0,
            frogRadius
          );
          if (isRedFrog) {
            frogGrad.addColorStop(0, '#fecdd3');
            frogGrad.addColorStop(0.35, '#f43f5e');
            frogGrad.addColorStop(0.75, '#e11d48');
            frogGrad.addColorStop(1, '#881337');
          } else {
            frogGrad.addColorStop(0, '#86efac');
            frogGrad.addColorStop(0.4, '#22c55e');
            frogGrad.addColorStop(1, '#15803d');
          }

          ctx.fillStyle = frogGrad;
          ctx.beginPath();
          ctx.ellipse(0, 0, frogRadius, frogRadius * 0.82, 0, 0, Math.PI * 2);
          ctx.fill();

          // Frog spots
          ctx.fillStyle = isRedFrog ? '#881337' : '#15803d';
          ctx.beginPath();
          ctx.arc(-frogRadius * 0.3, -frogRadius * 0.25, frogRadius * 0.14, 0, Math.PI * 2);
          ctx.arc(-frogRadius * 0.3, frogRadius * 0.25, frogRadius * 0.14, 0, Math.PI * 2);
          ctx.arc(-frogRadius * 0.05, 0, frogRadius * 0.16, 0, Math.PI * 2);
          ctx.fill();

          // Bulging Eyes
          const eyeOffsetForward = frogRadius * 0.6;
          const eyeOffsetSide = frogRadius * 0.55;
          const eyeRadius = frogRadius * 0.32;

          [-eyeOffsetSide, eyeOffsetSide].forEach((sideY) => {
            ctx.fillStyle = isRedFrog ? '#e11d48' : '#22c55e';
            ctx.beginPath();
            ctx.arc(eyeOffsetForward, sideY, eyeRadius, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = isRedFrog ? '#fbbf24' : '#fef08a';
            ctx.beginPath();
            ctx.arc(eyeOffsetForward + 1, sideY, eyeRadius * 0.75, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#0f172a';
            ctx.beginPath();
            ctx.ellipse(eyeOffsetForward + 2, sideY, eyeRadius * 0.5, eyeRadius * 0.22, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(eyeOffsetForward + 2.5, sideY - 1.5, eyeRadius * 0.2, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // If 15s Bonus Target, draw Countdown Ring & Bonus Badge
        if (isRedBonus && typeof frog.timeLeft === 'number') {
          const remaining = Math.max(0, frog.timeLeft);
          const ratio = Math.min(1, remaining / 15);
          const targetRadius = Math.min(cellW, cellH) * 0.42;

          ctx.save();
          // Reset rotation for the timer badge so it stays upright
          ctx.rotate(-angle);
          const badgeY = -targetRadius * 1.55;

          // Timer circle background
          ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.beginPath();
          ctx.arc(0, badgeY, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#fda4af';
          ctx.lineWidth = 1.2;
          ctx.stroke();

          // Arc countdown
          ctx.beginPath();
          ctx.arc(0, badgeY, 11, -Math.PI / 2, -Math.PI / 2 + ratio * Math.PI * 2, false);
          ctx.strokeStyle = remaining <= 4 ? '#ef4444' : '#f59e0b';
          ctx.lineWidth = 2.4;
          ctx.stroke();

          // Time text
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(Math.ceil(remaining).toString(), 0, badgeY);

          // +25 PTS pill tag
          ctx.fillStyle = '#e11d48';
          ctx.beginPath();
          ctx.roundRect(-16, badgeY - 15, 32, 10, 4);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7.5px sans-serif';
          ctx.fillText('+25 PTS', 0, badgeY - 10);

          ctx.restore();
        }

        ctx.restore();
      });

      // 5.B. Draw Edible Strawberries on Field (Levels 4 & 5)
      if (currentStrawberries && currentStrawberries.length > 0) {
        currentStrawberries.forEach((sb) => {
          const sx = toScreenX(sb.x);
          const sy = toScreenY(sb.y);
          const sR = Math.min(cellW, cellH) * 0.38;
          const bob = Math.sin(timeSec * 5 + sb.x) * 2;

          ctx.save();
          ctx.translate(sx, sy + bob);

          // Golden-pink pulsing glow
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12 + Math.sin(timeSec * 6) * 4;

          // Heart-shaped Strawberry Berry
          const berryGrad = ctx.createRadialGradient(-sR * 0.15, -sR * 0.2, sR * 0.1, 0, 0, sR);
          berryGrad.addColorStop(0, '#fca5a5');
          berryGrad.addColorStop(0.35, '#ef4444');
          berryGrad.addColorStop(0.85, '#dc2626');
          berryGrad.addColorStop(1, '#991b1b');

          ctx.fillStyle = berryGrad;
          ctx.beginPath();
          ctx.moveTo(0, sR * 0.7);
          ctx.bezierCurveTo(-sR * 0.9, sR * 0.1, -sR * 0.8, -sR * 0.6, 0, -sR * 0.4);
          ctx.bezierCurveTo(sR * 0.8, -sR * 0.6, sR * 0.9, sR * 0.1, 0, sR * 0.7);
          ctx.closePath();
          ctx.fill();

          // Yellow strawberry seeds
          ctx.fillStyle = '#fef08a';
          const seedPoints = [
            [-sR * 0.3, -sR * 0.15],
            [sR * 0.3, -sR * 0.15],
            [-sR * 0.18, sR * 0.15],
            [sR * 0.18, sR * 0.15],
            [0, sR * 0.4],
            [0, -sR * 0.25],
          ];
          seedPoints.forEach(([px, py]) => {
            ctx.beginPath();
            ctx.ellipse(px, py, 1.2, 0.8, 0.2, 0, Math.PI * 2);
            ctx.fill();
          });

          // Green Calyx / Leaves on top
          ctx.fillStyle = '#22c55e';
          const calyxAngles = [-0.6, -0.2, 0.2, 0.6];
          calyxAngles.forEach((ang) => {
            ctx.save();
            ctx.translate(0, -sR * 0.4);
            ctx.rotate(ang);
            ctx.beginPath();
            ctx.ellipse(0, -sR * 0.25, 2, sR * 0.25, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          });

          // "+Speed" pill indicator over strawberry
          ctx.fillStyle = 'rgba(239, 68, 68, 0.9)';
          ctx.beginPath();
          ctx.roundRect(-16, -sR * 1.4, 32, 10, 4);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 7.5px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('⚡ 2-BLOCK', 0, -sR * 1.4 + 5);

          ctx.restore();
        });
      }

      // 6. Draw Snake (COLOR THEMED WITH BLACK DOTS - Remains strictly inside screen)
      if (currentSnake.length > 0) {
        const theme = SNAKE_THEMES[currentSnakeColor] || SNAKE_THEMES.brown;

        if (currentSpeedBoosted) {
          ctx.save();
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          for (let i = 0; i < currentSnake.length - 1; i++) {
            const p1 = currentSnake[i];
            const p2 = currentSnake[i + 1];
            ctx.beginPath();
            ctx.moveTo(toScreenX(p1.x), toScreenY(p1.y));
            ctx.lineTo(toScreenX(p2.x), toScreenY(p2.y));
            ctx.stroke();
          }
          ctx.restore();
        }

        ctx.save();
        ctx.shadowColor = currentSpeedBoosted ? '#f43f5e' : theme.glow;
        ctx.shadowBlur = currentSpeedBoosted ? 14 : 8;

        const t = Math.max(0, Math.min(1, currentProgress));

        for (let i = currentSnake.length - 1; i >= 0; i--) {
          const seg = currentSnake[i];
          const prevSeg = currentPrevSnake[i] || seg;

          const dx = seg.x - prevSeg.x;
          const dy = seg.y - prevSeg.y;
          const segInterpX = prevSeg.x + dx * t;
          const segInterpY = prevSeg.y + dy * t;

          const segX = toScreenX(segInterpX);
          const segY = toScreenY(segInterpY);

          const isHead = i === 0;
          const fraction = 1 - i / Math.max(currentSnake.length, 1);
          const baseRadius = Math.min(cellW, cellH) * 0.42;
          const radius = isHead
            ? baseRadius * 1.15
            : baseRadius * (0.65 + 0.35 * fraction);

          ctx.save();
          ctx.translate(segX, segY);

          if (isHead) {
            let headAngle = 0;
            if (currentDir === 'UP') headAngle = -Math.PI / 2;
            else if (currentDir === 'DOWN') headAngle = Math.PI / 2;
            else if (currentDir === 'LEFT') headAngle = Math.PI;
            else if (currentDir === 'RIGHT') headAngle = 0;

            ctx.rotate(headAngle);

            // Flicking Red Forked Tongue
            const tongueFlick = Math.sin(timeSec * 15);
            if (tongueFlick > 0.2) {
              const tongueLen = radius * 1.25 * (0.8 + tongueFlick * 0.3);
              ctx.save();
              ctx.strokeStyle = '#dc2626';
              ctx.lineWidth = 2.5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(radius * 0.8, 0);
              ctx.lineTo(radius * 0.8 + tongueLen, 0);
              ctx.lineTo(radius * 0.8 + tongueLen + 4, -3.5);
              ctx.moveTo(radius * 0.8 + tongueLen, 0);
              ctx.lineTo(radius * 0.8 + tongueLen + 4, 3.5);
              ctx.stroke();
              ctx.restore();
            }

            // Head Gradient: Dynamic Theme Colors
            const headGrad = ctx.createRadialGradient(
              radius * 0.3,
              0,
              radius * 0.2,
              0,
              0,
              radius * 1.1
            );
            headGrad.addColorStop(0, theme.headColors[0]);
            headGrad.addColorStop(0.35, theme.headColors[1]);
            headGrad.addColorStop(0.75, theme.headColors[2]);
            headGrad.addColorStop(1, theme.headColors[3]);

            ctx.fillStyle = headGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, radius * 1.15, radius * 0.95, 0, 0, Math.PI * 2);
            ctx.fill();

            // Viper Head Contour
            ctx.strokeStyle = theme.border;
            ctx.lineWidth = 1.8;
            ctx.stroke();

            // DISTINCT BLACK DOTS on Snake Head Crest
            ctx.fillStyle = theme.dots;
            ctx.beginPath();
            ctx.arc(-radius * 0.2, 0, radius * 0.22, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = theme.dotsBorder;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Flanking black spots on head
            [-radius * 0.45, radius * 0.45].forEach((offsetY) => {
              ctx.beginPath();
              ctx.arc(-radius * 0.35, offsetY, radius * 0.16, 0, Math.PI * 2);
              ctx.fill();
            });

            // Themed eyes
            const eyeX = radius * 0.45;
            const eyeYOffset = radius * 0.52;
            const eyeR = radius * 0.32;

            [-eyeYOffset, eyeYOffset].forEach((ey) => {
              ctx.fillStyle = theme.eyeColor;
              ctx.beginPath();
              ctx.arc(eyeX, ey, eyeR, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#09090b';
              ctx.beginPath();
              ctx.ellipse(eyeX + 1, ey, eyeR * 0.25, eyeR * 0.75, 0, 0, Math.PI * 2);
              ctx.fill();

              ctx.fillStyle = '#ffffff';
              ctx.beginPath();
              ctx.arc(eyeX + 2, ey - 2, eyeR * 0.25, 0, Math.PI * 2);
              ctx.fill();
            });

            // Nostrils
            ctx.fillStyle = '#1c1917';
            ctx.beginPath();
            ctx.arc(radius * 0.9, -radius * 0.2, 1.8, 0, Math.PI * 2);
            ctx.arc(radius * 0.9, radius * 0.2, 1.8, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Body Segment: Dynamic Theme Gradient
            const segGrad = ctx.createRadialGradient(
              0,
              0,
              radius * 0.2,
              0,
              0,
              radius
            );
            segGrad.addColorStop(0, theme.bodyColors[0]);
            segGrad.addColorStop(0.4, theme.bodyColors[1]);
            segGrad.addColorStop(1, theme.bodyColors[2]);

            ctx.fillStyle = segGrad;
            ctx.beginPath();
            ctx.arc(0, 0, radius, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = `${theme.border}80`;
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // DISTINCT BLACK DOTS on each body segment
            ctx.fillStyle = theme.dots;
            ctx.beginPath();
            ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = theme.dotsBorder;
            ctx.lineWidth = 1;
            ctx.stroke();

            // Flanking spots
            ctx.beginPath();
            ctx.arc(0, -radius * 0.65, radius * 0.16, 0, Math.PI * 2);
            ctx.arc(0, radius * 0.65, radius * 0.16, 0, Math.PI * 2);
            ctx.fill();

            // Specular reflection
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.beginPath();
            ctx.arc(-radius * 0.08, -radius * 0.08, radius * 0.09, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }

        ctx.restore();
      }

      // 7. Screen Boundary Border (Pond Edge containing snake inside)
      ctx.save();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(180, 83, 9, 0.7)';
      ctx.shadowColor = '#d97706';
      ctx.shadowBlur = 8;
      ctx.strokeRect(arenaPadding, arenaPadding, playW, playH);

      // Corner accents
      const cornerLen = Math.min(cellW, cellH) * 0.7;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 3.5;

      // Top-Left
      ctx.beginPath();
      ctx.moveTo(arenaPadding, arenaPadding + cornerLen);
      ctx.lineTo(arenaPadding, arenaPadding);
      ctx.lineTo(arenaPadding + cornerLen, arenaPadding);
      ctx.stroke();

      // Top-Right
      ctx.beginPath();
      ctx.moveTo(arenaPadding + playW - cornerLen, arenaPadding);
      ctx.lineTo(arenaPadding + playW, arenaPadding);
      ctx.lineTo(arenaPadding + playW, arenaPadding + cornerLen);
      ctx.stroke();

      // Bottom-Left
      ctx.beginPath();
      ctx.moveTo(arenaPadding, arenaPadding + playH - cornerLen);
      ctx.lineTo(arenaPadding, arenaPadding + playH);
      ctx.lineTo(arenaPadding + cornerLen, arenaPadding + playH);
      ctx.stroke();

      // Bottom-Right
      ctx.beginPath();
      ctx.moveTo(arenaPadding + playW - cornerLen, arenaPadding + playH);
      ctx.lineTo(arenaPadding + playW, arenaPadding + playH);
      ctx.lineTo(arenaPadding + playW, arenaPadding + playH - cornerLen);
      ctx.stroke();

      ctx.restore();

      // 8. Draw Catch Particles (scaled from 800x600 virtual coords to current arena size)
      const effectScaleX = width / 800;
      const effectScaleY = height / 600;
      const effectScale = Math.min(effectScaleX, effectScaleY);

      currentParticles.forEach((p) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 6 * effectScale;
        ctx.beginPath();
        ctx.arc(p.x * effectScaleX, p.y * effectScaleY, Math.max(1.5, p.size * effectScale), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 9. Draw Floating Text ("+10")
      currentFloatingTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.max(0, ft.alpha);
        ctx.font = `900 ${Math.max(12, Math.round(20 * ft.scale * effectScale))}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const fx = ft.x * effectScaleX;
        const fy = ft.y * effectScaleY;

        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = Math.max(2, 4 * effectScale);
        ctx.strokeText(ft.text, fx, fy);

        ctx.fillStyle = ft.color;
        ctx.shadowColor = ft.color;
        ctx.shadowBlur = 8 * effectScale;
        ctx.fillText(ft.text, fx, fy);
        ctx.restore();
      });

      ctx.restore();
      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  // Handle auto-resizing canvas with requestAnimationFrame debouncing
  useEffect(() => {
    let rafId: number | null = null;

    const handleResize = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(() => {
        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) return;

        const rect = container.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const targetWidth = Math.floor(rect.width * dpr);
        const targetHeight = Math.floor(rect.height * dpr);

        if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
          canvas.width = targetWidth;
          canvas.height = targetHeight;
        }
      });
    };

    handleResize();
    const observer = new ResizeObserver(() => {
      handleResize();
    });

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      observer.disconnect();
    };
  }, []);

  // Pointer steering for mouse, touch, Apple Pencil, and Samsung S Pen
  const handlePointerSteer = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas || !onDirectionInput) return;

      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      // Map client coords to canvas internal virtual coordinate space
      const clickX = (clientX / rect.width) * width;
      const clickY = (clientY / rect.height) * height;

      const arenaPadding = Math.max(10, Math.min(width, height) * 0.02);
      const playW = width - arenaPadding * 2;
      const playH = height - arenaPadding * 2;
      const cellW = playW / GRID_WIDTH;
      const cellH = playH / GRID_HEIGHT;

      // Target position in grid units
      const targetGridX = (clickX - arenaPadding) / cellW;
      const targetGridY = (clickY - arenaPadding) / cellH;

      const {
        snake: currentSnake,
        direction: currentDir,
        level: currentLevel = 1,
      } = stateRef.current;
      if (!currentSnake || currentSnake.length === 0) return;

      const head = currentSnake[0];
      const headCenterX = head.x + 0.5;
      const headCenterY = head.y + 0.5;

      const dx = targetGridX - headCenterX;
      const dy = targetGridY - headCenterY;

      // Deadzone: ignore clicks directly on head center
      if (Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25) return;

      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      const desiredH: Direction = dx > 0 ? 'RIGHT' : 'LEFT';
      const desiredV: Direction = dy > 0 ? 'DOWN' : 'UP';

      let chosenDir: Direction | null = null;

      if (absX >= absY) {
        if (isValidDirectionChange(currentDir, desiredH)) {
          chosenDir = desiredH;
        } else if (isValidDirectionChange(currentDir, desiredV)) {
          chosenDir = desiredV;
        } else {
          // Fallback perpendicular to safe board side if direct reversal is requested
          const fallbackV: Direction = head.y < GRID_HEIGHT / 2 ? 'DOWN' : 'UP';
          if (isValidDirectionChange(currentDir, fallbackV)) {
            chosenDir = fallbackV;
          }
        }
      } else {
        if (isValidDirectionChange(currentDir, desiredV)) {
          chosenDir = desiredV;
        } else if (isValidDirectionChange(currentDir, desiredH)) {
          chosenDir = desiredH;
        } else {
          // Fallback perpendicular to safe board side if direct reversal is requested
          const fallbackH: Direction = head.x < GRID_WIDTH / 2 ? 'RIGHT' : 'LEFT';
          if (isValidDirectionChange(currentDir, fallbackH)) {
            chosenDir = fallbackH;
          }
        }
      }

      if (chosenDir && isValidDirectionChange(currentDir, chosenDir)) {
        onDirectionInput(chosenDir);
      }

      // Visual tap/stylus pulse feedback in ripplesRef
      const isGround = currentLevel === 4 || currentLevel === 5;
      ripplesRef.current.push({
        x: clickX,
        y: clickY,
        radius: 4,
        alpha: 0.95,
        color: isGround ? 'rgba(251, 191, 36, 0.85)' : 'rgba(56, 189, 248, 0.9)',
      });
    },
    [onDirectionInput]
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden rounded-2xl border-2 border-amber-600/40 bg-slate-950 shadow-2xl shadow-amber-950/20"
      data-testid="game-arena"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          isPointerActiveRef.current = true;
          handlePointerSteer(e);
        }}
        onPointerMove={(e) => {
          if (isPointerActiveRef.current || e.buttons > 0) {
            handlePointerSteer(e);
          }
        }}
        onPointerUp={() => {
          isPointerActiveRef.current = false;
        }}
        onPointerCancel={() => {
          isPointerActiveRef.current = false;
        }}
        onPointerLeave={() => {
          isPointerActiveRef.current = false;
        }}
        className="absolute inset-0 w-full h-full object-contain cursor-crosshair touch-none select-none"
      />
    </div>
  );
};
