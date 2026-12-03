// Animations de la page d'accueil (partagées FR / EN, aucun texte ici :
// les textes sont dans le HTML de chaque langue ou passés en paramètre).

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Apparition au scroll (.reveal → .is-in) et surligneur (.mark → .is-on)
export function initReveal() {
  const targets = document.querySelectorAll('.reveal, .mark');
  if (reduced() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-in', 'is-on'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      if (el.classList.contains('mark')) {
        setTimeout(() => el.classList.add('is-on'), Number(el.dataset.delay || 150));
      } else {
        el.classList.add('is-in');
      }
      io.unobserve(el);
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el) => io.observe(el));
}

// Découpe un titre en mots pour les faire apparaître un par un
export function splitWords(selector) {
  document.querySelectorAll(selector).forEach((el) => {
    if (reduced()) return;
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          // On coupe sur les espaces ordinaires seulement : les insécables (« qui ? ») restent collés
          const parts = child.textContent.split(/([ \t\n]+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((part) => {
            if (!part) return;
            if (/^[ \t\n]+$/.test(part)) {
              frag.appendChild(document.createTextNode(part));
            } else {
              const span = document.createElement('span');
              span.className = 'w';
              span.textContent = part;
              span.style.setProperty('--i', i++);
              frag.appendChild(span);
            }
          });
          child.replaceWith(frag);
        } else if (child.nodeType === Node.ELEMENT_NODE && child.tagName !== 'BR') {
          if (child.classList.contains('mark')) {
            // le surligneur reste d'un seul bloc
            child.style.setProperty('--i', i++);
            child.style.display = 'inline';
            const wrap = document.createElement('span');
            wrap.className = 'w';
            wrap.style.setProperty('--i', i - 1);
            child.replaceWith(wrap);
            wrap.appendChild(child);
          } else {
            walk(child);
          }
        }
      });
    };
    walk(el);
    el.classList.add('split-in');
  });
}

// Conversation : les bulles arrivent une par une, avec l'indicateur « en train d'écrire »
export function initChat(root) {
  if (!root) return;
  const items = [...root.querySelectorAll('.bubble')];
  const typing = root.querySelector('.typing');
  if (reduced()) {
    items.forEach((b) => b.classList.add('is-in'));
    return;
  }
  const play = async () => {
    await wait(700);
    for (const bubble of items) {
      const fromThem = bubble.classList.contains('them');
      if (typing && fromThem) {
        typing.classList.add('is-on');
        bubble.before(typing);
        await wait(900);
        typing.classList.remove('is-on');
      } else {
        await wait(500);
      }
      bubble.classList.add('is-in');
      await wait(Number(bubble.dataset.pause || 650));
    }
    typing?.remove();
  };
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) {
      io.disconnect();
      play();
    }
  }, { threshold: 0.3 });
  io.observe(root);
}

// Démonstration : l'enchevêtrement des dettes se simplifie en quelques virements
export function initDemo({ root, people, tangle, simple }) {
  if (!root) return;
  const svg = root.querySelector('figure svg');
  const NS = 'http://www.w3.org/2000/svg';
  const W = 460;
  const H = 400;
  const cx = W / 2;
  const cy = H / 2 + 6;
  const R = 140;
  const r = 27;

  const pos = people.map((p, i) => {
    const angle = (-90 + (360 / people.length) * i) * (Math.PI / 180);
    return { ...p, x: cx + R * Math.cos(angle), y: cy + R * Math.sin(angle), cos: Math.cos(angle), sin: Math.sin(angle) };
  });

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `
    <defs>
      <marker id="arrow-soft" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M0 1 L9 5 L0 9" fill="none" stroke="rgba(251,248,242,0.55)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </marker>
      <marker id="arrow-mark" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
        <path d="M0 0.5 L9 5 L0 9.5 z" fill="#F4C93B"/>
      </marker>
    </defs>`;

  const edgesLayer = document.createElementNS(NS, 'g');
  const simpleLayer = document.createElementNS(NS, 'g');
  const tagsLayer = document.createElementNS(NS, 'g');
  const nodesLayer = document.createElementNS(NS, 'g');
  svg.append(edgesLayer, simpleLayer, nodesLayer, tagsLayer);

  // Trajet courbé entre deux personnes, raccourci pour ne pas toucher les cercles
  const pathBetween = (a, b, bend, pad = 6) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const sx = a.x + ux * (r + 4);
    const sy = a.y + uy * (r + 4);
    const ex = b.x - ux * (r + pad);
    const ey = b.y - uy * (r + pad);
    const mx = (sx + ex) / 2 - uy * bend;
    const my = (sy + ey) / 2 + ux * bend;
    return { d: `M${sx.toFixed(1)} ${sy.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`, mx, my };
  };

  const makePath = (d, cls, marker) => {
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', `edge ${cls}`);
    path.setAttribute('marker-end', `url(#${marker})`);
    return path;
  };

  const tanglePaths = tangle.map(([from, to], i) => {
    const { d } = pathBetween(pos[from], pos[to], i % 2 ? 22 : -22);
    const path = makePath(d, 'edge-tangle', 'arrow-soft');
    edgesLayer.appendChild(path);
    return path;
  });

  const simplePaths = simple.map(([from, to, label]) => {
    const { d, mx, my } = pathBetween(pos[from], pos[to], 18, 9);
    const path = makePath(d, 'edge-simple', 'arrow-mark');
    simpleLayer.appendChild(path);

    const tag = document.createElementNS(NS, 'g');
    tag.setAttribute('class', 'amount-tag');
    const w = label.length * 8.2 + 18;
    tag.innerHTML = `
      <rect x="${(mx - w / 2).toFixed(1)}" y="${(my - 14).toFixed(1)}" width="${w.toFixed(1)}" height="28" rx="14" fill="#F4C93B"/>
      <text x="${mx.toFixed(1)}" y="${(my + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#1D1B16">${label}</text>`;
    tagsLayer.appendChild(tag);
    return { path, tag };
  });

  pos.forEach((p) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `
      <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${r}" fill="${p.color}"/>
      <text x="${p.x.toFixed(1)}" y="${(p.y + 7).toFixed(1)}" text-anchor="middle" font-size="20" font-weight="800" fill="#FBF8F2">${p.name.charAt(0)}</text>
      <text x="${(p.x + p.cos * (r + 10)).toFixed(1)}" y="${(p.y + p.sin * (r + 14) + 5).toFixed(1)}" text-anchor="${p.cos > 0.3 ? 'start' : p.cos < -0.3 ? 'end' : 'middle'}" font-size="13" font-weight="600" fill="rgba(251,248,242,0.75)">${p.name}</text>`;
    nodesLayer.appendChild(g);
  });

  const setDash = (path, hidden) => {
    const len = path.getTotalLength();
    path.style.strokeDasharray = `${len}`;
    path.style.strokeDashoffset = hidden ? `${len}` : '0';
  };

  const reset = () => {
    root.classList.remove('is-simple');
    tanglePaths.forEach((p) => { p.style.transition = 'none'; setDash(p, true); });
    simplePaths.forEach(({ path, tag }) => {
      path.style.transition = 'none';
      setDash(path, true);
      tag.classList.remove('is-in');
    });
  };

  const showFinal = () => {
    root.classList.add('is-simple');
    tanglePaths.forEach((p) => setDash(p, false));
    simplePaths.forEach(({ path, tag }) => { setDash(path, false); tag.classList.add('is-in'); });
  };

  let running = false;
  const play = async () => {
    if (running) return;
    running = true;
    reset();
    await wait(60);
    for (const [i, p] of tanglePaths.entries()) {
      p.style.transition = `stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1) ${i * 90}ms, opacity 0.8s ease`;
      p.style.strokeDashoffset = '0';
    }
    await wait(tanglePaths.length * 90 + 1300);
    root.classList.add('is-simple');
    await wait(500);
    for (const { path, tag } of simplePaths) {
      path.style.transition = 'stroke-dashoffset 0.8s cubic-bezier(0.22,1,0.36,1)';
      path.style.strokeDashoffset = '0';
      await wait(380);
      tag.classList.add('is-in');
    }
    running = false;
  };

  if (reduced()) {
    showFinal();
  } else {
    reset();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        play();
      }
    }, { threshold: 0.45 });
    io.observe(root);
  }

  root.querySelector('[data-replay]')?.addEventListener('click', play);
}

export function setYear() {
  document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });
}
