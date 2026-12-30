/* ASCII DRAGON — original Canvas 2D implementation.
   Site integration for <canvas id="ascii-flow">. No dependencies.
   data-dragon-mode="showcase" for a large, central dragon.
   data-dragon-chars="01" (default), or set your own character alphabet. */
(() => {
  'use strict';
  const canvas = document.getElementById('ascii-flow');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const root = document.documentElement;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI * 2;
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const showcase = canvas.dataset.dragonMode === 'showcase';
  const chars = Array.from(canvas.dataset.dragonChars || '01');
  const toggle = document.querySelector('.ascii-toggle');
  const label = toggle?.querySelector('[data-motion-label]');
  const mobileStage = document.querySelector('[data-ascii-mobile]');
  const closing = document.querySelector('#closing');
  const interval = 1000 / 30;
  const ripples = [];
  let width = 0, height = 0, gutter = 0, stage = null, stageY = 0;
  let dragons = [], dust = [], frame = null, time = 0, last = 0, next = 0;
  let pausedByUser, motionReduced = reduced.matches, covered = false, hasDrawing = false;
  let dialogOpen = Boolean(document.querySelector('dialog[open]'));
  let seed=2027;
  function rand() {
    seed = (Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }

  // Sculpt the Eastern dragon on an offscreen mask; the visible dragon is
  // composed solely of glyphs sampled from that mask.
  const mask = document.createElement('canvas');
  mask.width=700; mask.height=340;
  const g=mask.getContext('2d',{willReadFrequently:true});
  if (!g) return;
  function fill(path,tone=185) {
    g.fillStyle='rgb('+tone+','+tone+','+tone+')';g.fill(new Path2D(path));
  }
  function line(path,tone=210,weight=5) {
    g.strokeStyle='rgb('+tone+','+tone+','+tone+')';g.lineWidth=weight;
    g.lineJoin='round';g.lineCap='round';g.stroke(new Path2D(path));
  }
  // Tail tuft, legs and slender cloudlike whiskers.
  fill('M64 213 C36 205 25 192 12 171 Q40 182 66 171 Q51 194 85 207 L73 222Z',165);
  fill('M222 239 Q232 264 208 279 L175 288 Q170 308 157 311 L162 288 143 294 153 282 134 281 151 273 181 269 193 245Z',179);
  fill('M385 106 Q402 129 391 156 L364 181 Q367 200 354 209 L349 190 334 203 338 187 321 190 340 173 365 153 362 122Z',185);
  fill('M463 154 Q474 177 489 188 L516 209 537 208 524 219 540 224 519 226 499 218 477 205 449 179Z',158);
  fill('M285 254 Q302 272 320 279 L350 294 367 288 361 299 378 306 356 306 338 301 310 293 280 277Z',150);

  const controls=[[65,209],[109,165],[165,161],[224,229],[281,254],[337,222],[350,155],[366,93],[422,78],[474,114],[510,149],[544,149]];
  const P=[];
  function cat(a,b,c,d,t){return .5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);}
  for(let i=0;i<controls.length-1;i++){
    const a=controls[Math.max(0,i-1)],b=controls[i],c=controls[i+1],d=controls[Math.min(controls.length-1,i+2)];
    for(let k=0;k<24;k++){
      const t=k/24;
      P.push([cat(a[0],b[0],c[0],d[0],t),cat(a[1],b[1],c[1],d[1],t)]);
    }
  }
  P.push(controls.at(-1));
  const edge=(i,sign)=>{
    const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1;
    const t=i/(P.length-1),r=3+27*Math.pow(t,.68)*(0.9+0.1*Math.sin(t*7));
    return [P[i][0]-dy/len*r*sign,P[i][1]+dx/len*r*sign];
  };
  function ribbon(f1,f2,tone){
    g.beginPath();
    for(let i=0;i<P.length;i++){const p=f1(i);i?g.lineTo(...p):g.moveTo(...p);}
    for(let i=P.length-1;i>=0;i--)g.lineTo(...f2(i));
    g.closePath();g.fillStyle='rgb('+tone+','+tone+','+tone+')';g.fill();
  }
  // Irregular dorsal spines are integrated into the body contour.
  for(let i=23;i<P.length-11;i+=10){
    const p=edge(i,-1),p0=edge(i-4,-1),p1=edge(i+5,-1);
    const v=[p[0]-P[i][0],p[1]-P[i][1]],m=Math.hypot(...v)||1;
    const h=8+10*i/P.length;
    fill('M'+p0.join(' ')+' L'+(p[0]+v[0]/m*h)+' '+(p[1]+v[1]/m*h)+' L'+p1.join(' ')+' Z',208);
  }
  ribbon(i=>edge(i,-1),i=>edge(i,1),178);
  ribbon(i=>P[i],i=>edge(i,1),112);
  ribbon(i=>edge(i,-1),i=>{const e=edge(i,-1),p=P[i];return [.65*e[0]+.35*p[0],.65*e[1]+.35*p[1]]},213);
  // Imbricated scales: dark seams along the curved body.
  for(let i=35;i<P.length-13;i+=8){
    const a=edge(i,-1),b=edge(i,1),p=P[i];
    line('M'+a.join(' ')+' Q'+(p[0]-7)+' '+(p[1]+4)+' '+b.join(' '),130,2.5);
  }
  // Dragon head, flowing mane, horns, open jaw and whiskers.
  fill('M514 144 Q493 132 481 106 L507 115 490 83 526 111 546 100 531 144 552 179 523 194 535 168 502 185 520 158Z',185);
  fill('M541 115 Q532 87 527 68 L511 38 537 57 542 77 558 89 557 112Z',235);
  fill('M561 108 Q566 73 580 55 L576 31 588 49 594 37 594 60 579 86 579 109Z',235);
  fill('M517 143 Q528 109 557 104 Q582 94 601 113 L630 113 Q650 111 670 131 L659 145 624 147 600 143 613 155 650 158 663 150 667 171 Q653 185 619 182 L587 170 Q565 183 543 171 L517 161Z',211);
  fill('M548 151 Q564 159 590 155 L613 171 640 173 628 182 588 174 556 172Z',123);
  fill('M583 115 L604 125 579 130 567 124Z',242);
  fill('M612 145 L624 151 630 144Z',240);
  fill('M633 151 L640 158 645 151Z',240);
  fill('M535 153 Q518 163 521 185 L497 201 526 195 546 173Z',173);
  line('M644 132 C672 113 682 99 685 78 C690 91 682 114 667 125',226,5);
  line('M640 145 C676 152 690 175 689 194 Q671 166 642 160',226,5);
  line('M573 138 Q559 150 554 167 Q554 189 568 205',200,5);
  g.globalCompositeOperation='destination-out';g.beginPath();g.ellipse(584,125,10,5,-.16,0,tau);g.fill();
  g.globalCompositeOperation='source-over';g.fillStyle='white';g.beginPath();g.ellipse(585,124,3.9,3.6,0,0,tau);g.fill();
  const pixels=g.getImageData(0,0,700,340).data;
  function dragon(length,direction,phase){
    const scale=length/700, font=clamp(length/85,4.7,10);
    const dx=font*.65/scale,dy=font*.96/scale,glyphs=[];
    for(let y=0;y<340;y+=dy)for(let x=0;x<700;x+=dx){
      const i=(Math.floor(y)*700+Math.floor(x))*4;
      if(pixels[i+3]<85)continue;
      glyphs.push({x:(x-350)*scale,y:(y-170)*scale,u:x/700,tone:pixels[i]/255,phase:rand()*tau,letter:chars[Math.floor(rand()*chars.length)]});
    }
    return {length,direction,phase,font,glyphs};
  }
  function resize() {
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    seed = 2027;
    gutter = Math.max(0, (width - 800) / 2);
    stage = null;
    if (showcase) {
      dragons = [dragon(Math.min(width * .82, height * 1.33, 1050), 1, 0)];
    } else if (width < 1008) {
      const bounds = mobileStage?.getBoundingClientRect();
      const stageWidth = bounds?.width || Math.min(330, width * .58);
      const stageHeight = bounds?.height || 110;
      stage = {
        x: bounds?.width ? bounds.left : width - stageWidth - 18,
        y: bounds?.height ? bounds.top + window.scrollY : 34,
        width: stageWidth,
        height: stageHeight,
      };
      dragons = [dragon(Math.min(stageWidth * .96, stageHeight * 1.56, 330), 1, 0)];
    } else {
      const length = Math.min(gutter * .94, height * .82, 520);
      dragons = [dragon(length, 1, 0)];
      if (width >= 1100) dragons.push(dragon(length * .82, -1, 2.7));
    }

    const dustWidth = stage?.width || width;
    const dustHeight = stage?.height || height;
    dust = Array.from({ length: Math.min(130, Math.round(dustWidth * dustHeight / 10000)) }, () => ({
      x: rand() * dustWidth,
      y: rand() * dustHeight,
      s: 3 + rand() * 9,
      size: rand() * 2 + 1,
    }));
    updatePosition();
    draw();
    update();
  }

  function stageIsVisible() {
    return !stage || (stageY < height && stageY + stage.height > 0);
  }

  function sideInk(x) {
    const edge = Math.min(x, width - x);
    return clamp(edge / 21) * clamp((gutter + 9 - edge) / 36);
  }

  function swim(d) {
    const L = d.length;
    const dir = d.direction;
    const a = time * .16 + d.phase;
    let cx, cy;
    if (showcase) {
      cx = width * .5 + Math.sin(a) * width * .045;
      cy = height * .48 + Math.cos(a) * height * .055;
    } else if (stage) {
      cx = stage.x + stage.width * (.5 + .04 * Math.sin(a));
      cy = stageY + stage.height * (.5 + .12 * Math.sin(a));
    } else {
      const distance = gutter * .49 + Math.min(30, gutter * .08) * Math.cos(a);
      cx = dir > 0 ? distance : width - distance;
      cy = height * .5 + height * .25 * Math.sin(a);
    }
    const tilt = showcase ? .045 * Math.sin(a) : .22 * Math.cos(a);
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    ctx.font = '500 ' + d.font + 'px ui-monospace,Consolas,monospace';

    for (const q of d.glyphs) {
      const wave = (1 - q.u) * L * .037 * Math.sin(time * 2.4 - q.u * 9 + d.phase);
      const x = dir * q.x;
      const y = q.y + wave;
      let px = cx + x * c - y * s;
      let py = cy + x * s + y * c;
      let light = .5 + .5 * q.tone;

      // A click briefly pushes glyphs away and they naturally regroup.
      for (const r of ripples) {
        const age = time - r.t;
        const dist = Math.hypot(px - r.x, py - r.y);
        const radius = age * 210;
        const influence = Math.exp(-Math.pow((dist - radius) / 34, 2)) * Math.max(0, 1 - age / 1.4);
        if (dist > 1) {
          px += (px - r.x) / dist * influence * 19;
          py += (py - r.y) / dist * influence * 19;
        }
        light += influence * .55;
      }

      const margin = showcase || stage ? 1 : .91 * sideInk(px);
      ctx.globalAlpha = clamp((.20 + .71 * q.tone * q.tone) * light * margin);
      const shift = Math.floor(time * .75 + q.phase * 3);
      const letter = chars.length === 2 && shift % 2
        ? (q.letter === chars[0] ? chars[1] : chars[0])
        : q.letter;
      ctx.fillText(letter, px, py);
    }
  }

  function draw() {
    const ageLimit = time - 1.4;
    while (ripples.length && ripples[0].t <= ageLimit) ripples.shift();
    const sceneVisible = !covered && stageIsVisible();
    if (sceneVisible || ripples.length || hasDrawing) ctx.clearRect(0, 0, width, height);
    hasDrawing = sceneVisible || (!covered && ripples.length > 0);
    if (!hasDrawing) return;

    ctx.fillStyle = root.dataset.theme === 'dark' ? '#7bd9ff' : '#245f83';
    if (sceneVisible) {
      if (stage) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(stage.x, stageY, stage.width, stage.height);
        ctx.clip();
      }
      ctx.font = '11px ui-monospace,monospace';
      for (const p of dust) {
        const x = p.x + 5 * Math.sin(time * .4 + p.s) + (stage?.x || 0);
        const dustHeight = stage?.height || height;
        const y = (p.y - time * p.s % dustHeight + dustHeight) % dustHeight + (stage ? stageY : 0);
        ctx.globalAlpha = showcase ? .13 : stage ? .09 : .09 * sideInk(x);
        ctx.fillText(p.size > 2 ? '·' : '°', x, y);
      }
      dragons.forEach(swim);
      if (stage) ctx.restore();
    }

    ctx.font = '10px monospace';
    for (const r of ripples) {
      const age = time - r.t;
      const radius = age * 210;
      ctx.globalAlpha = .35 * (1 - age / 1.4) ** 2;
      for (let j = 0; j < 48; j++) {
        const angle = tau * j / 48;
        ctx.fillText(j % 2 ? '·' : '°', r.x + radius * Math.cos(angle), r.y + radius * .8 * Math.sin(angle));
      }
    }
    ctx.globalAlpha = 1;
  }

  function syncMotionPreference() {
    if (motionReduced === reduced.matches) return;
    motionReduced = reduced.matches;
    if (motionReduced) {
      pausedByUser = undefined;
      ripples.length = 0;
    }
  }

  function playing() {
    syncMotionPreference();
    return !(pausedByUser ?? motionReduced);
  }

  function canAnimate() {
    return playing() && !document.hidden && !covered && !dialogOpen
      && (stageIsVisible() || ripples.length > 0);
  }

  function tick(now) {
    frame = null;
    if (!canAnimate()) {
      update();
      return;
    }
    if (!last) {
      last = now;
      next = now;
    }
    if (now >= next) {
      time += Math.min(.08, (now - last) / 1000);
      last = now;
      next += interval * (1 + Math.floor((now - next) / interval));
      draw();
    }
    if (canAnimate()) frame = requestAnimationFrame(tick);
  }

  function update() {
    if (toggle) {
      const paused = !playing();
      const state = paused ? 'paused' : 'playing';
      if (toggle.dataset.state !== state) {
        toggle.dataset.state = state;
        const action = paused ? toggle.dataset.playLabel || '播放动画' : toggle.dataset.pauseLabel || '暂停动画';
        if (label) label.textContent = action;
        toggle.title = action;
      }
    }

    if (canAnimate() && frame === null) {
      last = 0;
      frame = requestAnimationFrame(tick);
    } else if (!canAnimate() && frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  function updatePosition() {
    const bounds = closing?.getBoundingClientRect();
    covered = Boolean(bounds && bounds.top <= 2 && bounds.bottom >= height - 2);
    if (stage) stageY = stage.y - window.scrollY;
  }

  function onScroll() {
    const wasCovered = covered;
    updatePosition();
    if (stage || wasCovered !== covered) draw();
    update();
  }

  toggle?.addEventListener('click', () => {
    pausedByUser = playing();
    if (pausedByUser && ripples.length) {
      ripples.length = 0;
      draw();
    }
    update();
  });
  document.addEventListener('visibilitychange', update);
  reduced.addEventListener('change', () => {
    syncMotionPreference();
    if (motionReduced) draw();
    update();
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('pointerdown', e => {
    if (!playing() || covered || dialogOpen || e.button !== 0
      || e.target.closest?.('a,button,dialog,input,select,textarea')) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: time });
    if (ripples.length > 4) ripples.shift();
    update();
  }, { passive: true });

  const appearance = new MutationObserver(() => {
    dialogOpen = Boolean(document.querySelector('dialog[open]'));
    draw();
    update();
  });
  appearance.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.querySelectorAll('dialog').forEach(dialog => {
    appearance.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  });

  const geometry = new ResizeObserver(resize);
  geometry.observe(canvas);
  if (mobileStage) geometry.observe(mobileStage);
  resize();
  if (toggle) toggle.hidden = false;
})();
