/* Silnik graficzny Canvas 2D: Koloseum, sylwetki gladiatorów, zbroje, broń i efekty */
class ArenaRenderer {
  constructor() {
    this.particles = [];
    this.floatingTexts = [];
    this.projectiles = [];
    this.shockwaves = [];
    this.lightnings = [];
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.crowdSeeds = Array.from({ length: 46 }, (_, i) => ({
      xPct: (i + 0.5) / 46,
      row: i % 3,
      phase: (i * 1.37) % (Math.PI * 2),
      toga: ['#8d3b2e', '#c59b5f', '#5d6b58', '#9c6b3c', '#b5a288', '#78342a'][i % 6],
      skin: ['#e8be9e', '#c7926b', '#8d5d3b'][i % 3]
    }));
  }

  triggerShake(mag = 7, duration = 0.24) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  spawnParticles(x, y, color, count = 14, speed = 160, gravity = 380) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.85) * speed;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd - 50,
        gravity,
        size: 2.5 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8
      });
    }
  }

  spawnFloatingText(x, y, text, color = '#ffd54f', big = false) {
    this.floatingTexts.push({
      x,
      y,
      text,
      color,
      big,
      life: 1.15,
      maxLife: 1.15
    });
  }

  spawnProjectile(fromX, fromY, toX, toY, kind, color, onDone) {
    this.projectiles.push({
      fromX,
      fromY,
      toX,
      toY,
      kind,
      color,
      t: 0,
      duration: 0.34,
      onDone
    });
  }

  spawnShockwave(x, y, dir, color = '#ffd54f') {
    this.shockwaves.push({ x, y, dir, color, t: 0, duration: 0.42 });
  }

  spawnLightning(x, y) {
    const segments = [];
    let curX = x + (Math.random() - 0.5) * 40;
    for (let i = 0; i <= 8; i++) {
      segments.push({
        x: i === 8 ? x : curX + (Math.random() - 0.5) * 28,
        y: (y - 230) + (i / 8) * 220
      });
      curX = segments[segments.length - 1].x;
    }
    this.lightnings.push({ segments, life: 0.32, maxLife: 0.32 });
  }

  updateEffects(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.t += dt / pr.duration;
      if (pr.t >= 1) {
        const cb = pr.onDone;
        this.projectiles.splice(i, 1);
        if (cb) cb();
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.t += dt / sw.duration;
      if (sw.t >= 1) this.shockwaves.splice(i, 1);
    }

    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
    }
  }

  resizeCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(100, Math.floor(rect.width * dpr));
    const h = Math.max(80, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  drawPreview(canvas, fighter, timeSec) {
    if (!canvas) return;
    const { ctx, w, h } = this.resizeCanvas(canvas);
    ctx.clearRect(0, 0, w, h);

    // Tło kuźni / piedestału
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#362316');
    bgGrad.addColorStop(0.68, '#23160d');
    bgGrad.addColorStop(1, '#4a321e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Łuk w tle
    ctx.strokeStyle = 'rgba(205, 160, 80, 0.24)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.48, Math.min(w, h) * 0.36, Math.PI, 0);
    ctx.stroke();

    // Kamienny piedestał
    const floorY = h * 0.84;
    ctx.fillStyle = '#5c432c';
    ctx.beginPath();
    ctx.ellipse(w / 2, floorY + 4, w * 0.34, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c89b3c';
    ctx.lineWidth = 2;
    ctx.stroke();

    const scale = Math.min(w / 170, h / 195) * 0.96;
    this.drawGladiator(ctx, fighter, w / 2, floorY, 1, scale, timeSec);
  }

  drawArena(canvas, state, timeSec) {
    if (!canvas || !state.combat) return;
    const { ctx, w, h } = this.resizeCanvas(canvas);
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    if (this.shakeTime > 0) {
      const ox = (Math.random() - 0.5) * this.shakeMag * 2;
      const oy = (Math.random() - 0.5) * this.shakeMag * 2;
      ctx.translate(ox, oy);
    }

    const floorY = h * 0.79;
    this.drawColosseumBackdrop(ctx, w, h, floorY, state.combat.crowdHype || 40, timeSec);

    // Przelicz pozycje areny (-10..+10 metrów -> piksele)
    const leftPad = Math.max(54, w * 0.11);
    const rightPad = w - leftPad;
    const posToX = (pos) => leftPad + ((pos + 10) / 20) * (rightPad - leftPad);

    // Znaczniki dystansu na piasku
    ctx.fillStyle = 'rgba(72, 46, 22, 0.25)';
    for (let m = -8; m <= 8; m += 2) {
      const mx = posToX(m);
      ctx.beginPath();
      ctx.ellipse(mx, floorY + 8, 5, 2, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const pFighter = state.combat.player;
    const eFighter = state.combat.enemy;
    const px = posToX(pFighter.renderPos ?? pFighter.pos);
    const ex = posToX(eFighter.renderPos ?? eFighter.pos);
    const pJumpY = pFighter.jumpOffset || 0;
    const eJumpY = eFighter.jumpOffset || 0;

    const charScale = Math.max(0.58, Math.min(1.05, h / 255));
    const facingPlayer = ex >= px ? 1 : -1;
    const facingEnemy = px <= ex ? -1 : 1;

    this.drawGladiator(ctx, pFighter, px, floorY - pJumpY, facingPlayer, charScale, timeSec);
    this.drawGladiator(ctx, eFighter, ex, floorY - eJumpY, facingEnemy, charScale, timeSec);

    // Fale uderzeniowe (Krzyk / Podmuch)
    for (const sw of this.shockwaves) {
      const curX = sw.x + sw.dir * sw.t * 150;
      const radius = 16 + sw.t * 42;
      ctx.save();
      ctx.globalAlpha = 1 - sw.t;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(curX, sw.y, radius, -0.7, 0.7);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(curX - sw.dir * 12, sw.y, radius * 0.72, -0.7, 0.7);
      ctx.stroke();
      ctx.restore();
    }

    // Pociski (strzały, oszczepy, kule ognia)
    for (const pr of this.projectiles) {
      const curX = pr.fromX + (pr.toX - pr.fromX) * pr.t;
      const arc = pr.kind === 'fireball' ? 0 : -Math.sin(pr.t * Math.PI) * 32;
      const curY = pr.fromY + (pr.toY - pr.fromY) * pr.t + arc;
      const dir = pr.toX >= pr.fromX ? 1 : -1;

      ctx.save();
      ctx.translate(curX, curY);
      if (pr.kind === 'fireball') {
        const grad = ctx.createRadialGradient(0, 0, 2, 0, 0, 16);
        grad.addColorStop(0, '#fff8e1');
        grad.addColorStop(0.45, '#ff9800');
        grad.addColorStop(1, 'rgba(229, 57, 53, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.scale(dir, 1);
        ctx.strokeStyle = pr.color || '#c49a6c';
        ctx.lineWidth = pr.kind === 'javelin' ? 3.5 : 2.4;
        ctx.beginPath();
        ctx.moveTo(-16, 0);
        ctx.lineTo(14, 0);
        ctx.stroke();
        ctx.fillStyle = '#dfe5ec';
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(10, -4);
        ctx.lineTo(10, 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // Pioruny
    for (const lt of this.lightnings) {
      ctx.save();
      ctx.globalAlpha = lt.life / lt.maxLife;
      ctx.strokeStyle = '#fff59d';
      ctx.shadowColor = '#ffd54f';
      ctx.shadowBlur = 14;
      ctx.lineWidth = 4;
      ctx.beginPath();
      lt.segments.forEach((seg, idx) => {
        if (idx === 0) ctx.moveTo(seg.x, seg.y);
        else ctx.lineTo(seg.x, seg.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // Cząsteczki krwi / iskier
    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Dymki okrzyków
    if (pFighter.tauntBubble && pFighter.tauntTimer > 0) {
      this.drawSpeechBubble(ctx, px, floorY - 118 * charScale, pFighter.tauntBubble);
    }
    if (eFighter.tauntBubble && eFighter.tauntTimer > 0) {
      this.drawSpeechBubble(ctx, ex, floorY - 118 * charScale, eFighter.tauntBubble);
    }

    // Pływające liczby obrażeń
    for (const ft of this.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life / 0.4);
      ctx.font = ft.big ? '800 20px Georgia, serif' : '700 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#1b110a';
      ctx.strokeText(ft.text, ft.x, ft.y);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    ctx.restore();

    // Zapisz ostatnie współrzędne ekranowe dla efektów trafień
    pFighter.screenX = px;
    pFighter.screenY = floorY - 58 * charScale;
    eFighter.screenX = ex;
    eFighter.screenY = floorY - 58 * charScale;
  }

  drawColosseumBackdrop(ctx, w, h, floorY, hype, timeSec) {
    // Niebo nad Rzymem
    const sky = ctx.createLinearGradient(0, 0, 0, floorY);
    sky.addColorStop(0, '#4a2518');
    sky.addColorStop(0.55, '#8c4b2b');
    sky.addColorStop(1, '#cfa166');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, floorY);

    // Górne arkady Koloseum
    const tierTop = floorY * 0.28;
    ctx.fillStyle = '#4e3624';
    ctx.fillRect(0, tierTop, w, floorY - tierTop);

    const archCount = Math.max(7, Math.floor(w / 78));
    const archW = w / archCount;
    for (let i = 0; i < archCount; i++) {
      const ax = i * archW;
      ctx.fillStyle = '#2d1d12';
      ctx.beginPath();
      ctx.arc(ax + archW * 0.5, tierTop + 26, archW * 0.3, Math.PI, 0);
      ctx.lineTo(ax + archW * 0.8, tierTop + 56);
      ctx.lineTo(ax + archW * 0.2, tierTop + 56);
      ctx.closePath();
      ctx.fill();
    }

    // Widownia (tłum reagujący na Charyzmę / Hype)
    const bounceAmp = 1.5 + (hype / 100) * 5.5;
    const bounceSpd = 3.5 + (hype / 100) * 5;
    for (const c of this.crowdSeeds) {
      const cx = c.xPct * w;
      const baseRowY = floorY - 58 + c.row * 13;
      const bob = Math.abs(Math.sin(timeSec * bounceSpd + c.phase)) * bounceAmp;
      ctx.fillStyle = c.toga;
      ctx.beginPath();
      ctx.ellipse(cx, baseRowY - bob + 8, 7, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = c.skin;
      ctx.beginPath();
      ctx.arc(cx, baseRowY - bob - 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mur oddzielający arenę od trybun + czerwone proporce
    const wallY = floorY - 28;
    ctx.fillStyle = '#6c4e35';
    ctx.fillRect(0, wallY, w, 28);
    ctx.fillStyle = '#8b6848';
    ctx.fillRect(0, wallY, w, 5);

    for (let i = 0; i < archCount; i += 2) {
      const bx = (i + 0.5) * archW;
      ctx.fillStyle = '#9e241b';
      ctx.fillRect(bx - 9, wallY + 4, 18, 19);
      ctx.strokeStyle = '#d4a64a';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx - 9, wallY + 4, 18, 19);
    }

    // Płonące pochodnie
    for (let i = 1; i < archCount; i += 3) {
      const tx = i * archW;
      ctx.fillStyle = '#3b2618';
      ctx.fillRect(tx - 2, wallY - 14, 4, 16);
      const flicker = Math.sin(timeSec * 14 + i) * 2.5;
      const flame = ctx.createRadialGradient(tx, wallY - 18, 1, tx, wallY - 18, 12 + flicker);
      flame.addColorStop(0, '#fff59d');
      flame.addColorStop(0.5, '#ff8f00');
      flame.addColorStop(1, 'rgba(216, 67, 21, 0)');
      ctx.fillStyle = flame;
      ctx.beginPath();
      ctx.arc(tx, wallY - 18, 12 + flicker, 0, Math.PI * 2);
      ctx.fill();
    }

    // Piasek areny
    const sand = ctx.createLinearGradient(0, floorY, 0, h);
    sand.addColorStop(0, '#d8ad6e');
    sand.addColorStop(0.45, '#be8e4e');
    sand.addColorStop(1, '#8c6230');
    ctx.fillStyle = sand;
    ctx.fillRect(0, floorY, w, h - floorY);

    ctx.strokeStyle = '#5a3d22';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(w, floorY);
    ctx.stroke();
  }

  drawSpeechBubble(ctx, x, y, text) {
    ctx.save();
    ctx.font = '700 12px system-ui, sans-serif';
    const padX = 10;
    const textW = Math.min(210, ctx.measureText(text).width + padX * 2);
    const bx = Math.max(8, Math.min(ctx.canvas.width / (window.devicePixelRatio || 1) - textW - 8, x - textW / 2));
    const by = Math.max(10, y - 26);

    ctx.fillStyle = '#fbf3e0';
    ctx.strokeStyle = '#3b2414';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, textW, 26, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#241409';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx + textW / 2, by + 13, textW - 12);
    ctx.restore();
  }

  drawGladiator(ctx, f, x, y, facing, scale, timeSec) {
    const D = window.GAME_DATA;
    const skin = D.SKIN_TONES.find((s) => s.id === f.skin) || D.SKIN_TONES[1];
    const hairCol = (D.HAIR_COLORS.find((c) => c.id === f.hairColor) || D.HAIR_COLORS[0]).hex;
    const melee = D.MELEE_WEAPONS.find((w) => w.id === f.melee) || D.MELEE_WEAPONS[0];
    const boots = D.ARMOR_ITEMS.find((a) => a.id === (f.armor && f.armor.boots)) || D.ARMOR_ITEMS[0];
    const chest = D.ARMOR_ITEMS.find((a) => a.id === (f.armor && f.armor.chest));
    const helm = D.ARMOR_ITEMS.find((a) => a.id === (f.armor && f.armor.helm));
    const shoulders = D.ARMOR_ITEMS.find((a) => a.id === (f.armor && f.armor.shoulders));
    const shield = D.ARMOR_ITEMS.find((a) => a.id === (f.armor && f.armor.shield));

    const strVal = (f.stats && f.stats.str) || 1;
    const vitVal = (f.stats && f.stats.vit) || 1;
    const bulk = Math.min(1.48, 0.94 + strVal * 0.028);
    const tall = Math.min(1.18, 0.97 + vitVal * 0.01);

    const anim = f.animState || 'idle';
    const animT = f.animProgress || 0;
    const breathe = Math.sin(timeSec * 3.4 + (f.isEnemy ? 1.7 : 0)) * 2.2;

    // Cień na piasku
    ctx.save();
    ctx.fillStyle = 'rgba(30, 18, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(x, y + 3, 24 * scale * bulk, 6 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);
    ctx.scale(facing * scale, scale * tall);

    if (anim === 'dead') {
      ctx.translate(0, -8);
      ctx.rotate(-Math.PI * 0.46);
    } else if (anim === 'hurt') {
      ctx.translate(-Math.sin(animT * Math.PI) * 9, 0);
      ctx.rotate(-Math.sin(animT * Math.PI) * 0.14);
    } else if (anim === 'attack') {
      ctx.translate(Math.sin(animT * Math.PI) * 14, 0);
    }

    const outline = '#24150c';
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = outline;

    // Nogi i sandały / nagolenniki
    const walkSwing = anim === 'walk' ? Math.sin(timeSec * 16) * 7 : 0;
    const drawLeg = (lx, swing) => {
      ctx.save();
      ctx.translate(lx, -34);
      ctx.rotate((swing * Math.PI) / 180);
      // Udo i łydka
      ctx.fillStyle = skin.fill;
      ctx.beginPath();
      ctx.roundRect(-6 * bulk, 0, 12 * bulk, 32, 5);
      ctx.fill();
      ctx.stroke();
      // Sandały / nagolennik
      ctx.fillStyle = (boots && boots.color) || '#7a583b';
      ctx.beginPath();
      ctx.roundRect(-6.5 * bulk, 15, 13 * bulk, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawLeg(-9 * bulk, -walkSwing);
    drawLeg(8 * bulk, walkSwing);

    // Przepaska biodrowa gladiatora
    ctx.fillStyle = f.isEnemy ? '#7f1d1d' : '#8d261c';
    ctx.beginPath();
    ctx.roundRect(-16 * bulk, -42, 32 * bulk, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Tors (skalowany Siłą!)
    const torsoY = -82 + breathe;
    ctx.fillStyle = skin.fill;
    ctx.beginPath();
    ctx.moveTo(-19 * bulk, torsoY);
    ctx.lineTo(19 * bulk, torsoY);
    ctx.lineTo(14 * bulk, -37);
    ctx.lineTo(-14 * bulk, -37);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Zarys mięśni klatki jeśli brak pełnej płyty
    if (!chest || chest.id === 'prison_tunic' || chest.id === 'gladiator_harness') {
      ctx.strokeStyle = skin.shade;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-11 * bulk, torsoY + 15);
      ctx.quadraticCurveTo(-4 * bulk, torsoY + 19, -1, torsoY + 14);
      ctx.moveTo(11 * bulk, torsoY + 15);
      ctx.quadraticCurveTo(4 * bulk, torsoY + 19, 1, torsoY + 14);
      ctx.stroke();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
    }

    // Kirys / Zbroja na torsie
    if (chest && chest.id !== 'prison_tunic') {
      ctx.fillStyle = chest.color;
      if (chest.id === 'gladiator_harness') {
        ctx.beginPath();
        ctx.moveTo(-18 * bulk, torsoY + 3);
        ctx.lineTo(16 * bulk, -39);
        ctx.lineTo(10 * bulk, -39);
        ctx.lineTo(-18 * bulk, torsoY + 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-19.5 * bulk, torsoY);
        ctx.lineTo(19.5 * bulk, torsoY);
        ctx.lineTo(14.5 * bulk, -37);
        ctx.lineTo(-14.5 * bulk, -37);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (chest && chest.id === 'prison_tunic') {
      ctx.fillStyle = 'rgba(139, 119, 101, 0.72)';
      ctx.beginPath();
      ctx.roundRect(-16 * bulk, torsoY + 6, 32 * bulk, 37, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Tylne ramię i Tarcza (lewa ręka)
    ctx.save();
    ctx.translate(-18 * bulk, torsoY + 8);
    ctx.fillStyle = skin.fill;
    ctx.beginPath();
    ctx.roundRect(-6 * bulk, 0, 11 * bulk, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Głowa
    const headY = torsoY - 16;
    ctx.fillStyle = skin.fill;
    ctx.beginPath();
    ctx.arc(0, headY, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Oczy i groźne brwi gladiatora
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.ellipse(5.5, headY - 2, 3.6, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b110a';
    ctx.beginPath();
    ctx.arc(6.5, headY - 2, 1.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = hairCol;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(1, headY - 6.5);
    ctx.lineTo(10, headY - 4.5);
    ctx.stroke();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;

    // Usta / okrzyk bojowy
    if (anim === 'shout') {
      ctx.fillStyle = '#3d130e';
      ctx.beginPath();
      ctx.ellipse(6, headY + 6, 4.5, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(3, headY + 6.5);
      ctx.lineTo(9.5, headY + 6);
      ctx.stroke();
    }

    // Zarost
    if (f.beard && f.beard !== 'none') {
      ctx.fillStyle = hairCol;
      if (f.beard === 'gladiator') {
        ctx.beginPath();
        ctx.arc(1, headY + 4, 13.5, 0.05, Math.PI * 0.85);
        ctx.fill();
      } else if (f.beard === 'goatee') {
        ctx.beginPath();
        ctx.moveTo(3, headY + 9);
        ctx.lineTo(10, headY + 9);
        ctx.lineTo(7, headY + 18);
        ctx.closePath();
        ctx.fill();
      } else if (f.beard === 'mustache') {
        ctx.beginPath();
        ctx.roundRect(1, headY + 3, 10, 3.5, 2);
        ctx.fill();
      }
    }

    // Włosy lub Hełm
    const hasHelm = helm && helm.style && helm.style !== 'none';
    if (!hasHelm) {
      ctx.fillStyle = hairCol;
      if (f.hair === 'mohawk') {
        ctx.beginPath();
        ctx.moveTo(-8, headY - 12);
        ctx.quadraticCurveTo(0, headY - 30, 9, headY - 13);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (f.hair === 'roman') {
        ctx.beginPath();
        ctx.arc(0, headY - 3, 15.5, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fill();
      } else if (f.hair === 'mane') {
        ctx.beginPath();
        ctx.arc(-3, headY - 1, 17, Math.PI * 0.7, Math.PI * 1.95);
        ctx.fill();
      } else if (f.hair === 'topknot') {
        ctx.beginPath();
        ctx.arc(-4, headY - 19, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else {
      if (helm.style === 'crest' && helm.plume) {
        ctx.fillStyle = helm.plume;
        ctx.beginPath();
        ctx.arc(-2, headY - 10, 17, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = helm.color;
      ctx.beginPath();
      ctx.arc(0, headY - 2, 16.5, Math.PI * 0.95, Math.PI * 2.08);
      ctx.lineTo(13, headY + 7);
      ctx.lineTo(4, headY + 2);
      ctx.lineTo(4, headY - 4);
      ctx.lineTo(-14, headY + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (helm.style === 'horns') {
        ctx.fillStyle = '#efe6d5';
        ctx.beginPath();
        ctx.moveTo(-8, headY - 12);
        ctx.quadraticCurveTo(-22, headY - 24, -15, headY - 31);
        ctx.quadraticCurveTo(-11, headY - 21, -3, headY - 14);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Naramienniki
    if (shoulders && shoulders.color !== 'transparent') {
      ctx.fillStyle = shoulders.color;
      ctx.beginPath();
      ctx.ellipse(-18 * bulk, torsoY + 4, 9 * bulk, 7, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(18 * bulk, torsoY + 4, 9 * bulk, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (shoulders.spikes) {
        ctx.fillStyle = '#e5e7eb';
        ctx.beginPath();
        ctx.moveTo(18 * bulk, torsoY - 3);
        ctx.lineTo(23 * bulk, torsoY - 13);
        ctx.lineTo(25 * bulk, torsoY - 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Przednie ramię i Broń główna
    let swingAngle = -0.35;
    if (anim === 'attack') {
      swingAngle = -1.45 + Math.sin(animT * Math.PI) * 2.55;
    } else if (anim === 'guard') {
      swingAngle = -0.9;
    }

    ctx.save();
    ctx.translate(16 * bulk, torsoY + 8);
    ctx.rotate(swingAngle);

    // Ramię
    ctx.fillStyle = skin.fill;
    ctx.beginPath();
    ctx.roundRect(-5.5 * bulk, 0, 11 * bulk, 27, 5);
    ctx.fill();
    ctx.stroke();

    // Broń w dłoni
    ctx.translate(0, 24);
    this.drawMeleeWeapon(ctx, melee);

    // Smuga cięcia podczas ataku
    if (anim === 'attack' && animT > 0.25 && animT < 0.85) {
      ctx.strokeStyle = 'rgba(255, 243, 196, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0.8, 2.1);
      ctx.stroke();
    }
    ctx.restore();

    // Tarcza z przodu korpusu (gdy wyposażona)
    if (shield && shield.size > 0) {
      const guardLift = anim === 'guard' ? -7 : 0;
      ctx.save();
      ctx.translate(11 * bulk, torsoY + 24 + guardLift);
      ctx.fillStyle = shield.color;
      ctx.strokeStyle = shield.rim || '#d4a64a';
      ctx.lineWidth = 3;
      if (shield.size >= 26) {
        ctx.beginPath();
        ctx.roundRect(-11, -shield.size * 0.65, 22, shield.size * 1.3, 6);
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, shield.size * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  drawMeleeWeapon(ctx, weapon) {
    ctx.save();
    ctx.rotate(Math.PI * 0.42);
    if (weapon.glow) {
      ctx.shadowColor = weapon.glow;
      ctx.shadowBlur = 10;
    }

    // Rękojeść
    ctx.fillStyle = '#5c3a21';
    ctx.strokeStyle = '#24150c';
    ctx.lineWidth = 1.8;
    ctx.fillRect(-2.5, -6, 5, 16);

    if (weapon.type === 'mace') {
      ctx.fillStyle = '#6d4c3d';
      ctx.fillRect(-3, -34, 6, 30);
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.roundRect(-10, -48, 20, 16, 4);
      ctx.fill();
      ctx.stroke();
    } else if (weapon.type === 'axe') {
      ctx.fillStyle = '#6d4c3d';
      ctx.fillRect(-2.5, -42, 5, 38);
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.quadraticCurveTo(20, -48, 18, -24);
      ctx.quadraticCurveTo(8, -28, 0, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const bladeLen = weapon.type === 'dagger' ? 24 : 44;
      // Jelec
      ctx.fillStyle = '#c89b3c';
      ctx.fillRect(-9, -8, 18, 4);
      ctx.strokeRect(-9, -8, 18, 4);
      // Głownia miecza
      ctx.fillStyle = weapon.color;
      ctx.beginPath();
      ctx.moveTo(-4.5, -8);
      ctx.lineTo(4.5, -8);
      ctx.lineTo(3.5, -8 - bladeLen + 8);
      ctx.lineTo(0, -8 - bladeLen);
      ctx.lineTo(-3.5, -8 - bladeLen + 8);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }
}

window.Renderer = new ArenaRenderer();
