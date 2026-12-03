// B+tree didática: só as folhas guardam chaves "de verdade", os nós internos guardam separadores.
// Usada pelas lições "B-tree por dentro" e "Sequencial ou UUID". Expõe window.BT.
(function () {
  let nid = 0;
  const leaf = () => ({ id: ++nid, leaf: true, keys: [], next: null });
  const inner = (keys, kids) => ({ id: ++nid, leaf: false, keys, kids });
  const childIx = (n, k) => { let i = 0; while (i < n.keys.length && k >= n.keys[i]) i++; return i; };

  class Tree {
    // m = máximo de chaves por nó. packRight imita o Postgres: ao dividir a folha mais à direita
    // com uma chave que é o novo máximo, a página antiga fica cheia e a nova começa quase vazia.
    constructor(m = 4, packRight = true) { this.m = m; this.packRight = packRight; this.root = leaf(); this.splits = 0; this.count = 0; }

    path(k) { const p = []; let n = this.root; while (!n.leaf) { p.push(n); n = n.kids[childIx(n, k)]; } p.push(n); return p; }

    search(k) { const p = this.path(k); return { path: p, found: p[p.length - 1].keys.includes(k) }; }

    insert(k) {
      const p = this.path(k), lf = p[p.length - 1], touched = new Set(p), created = new Set();
      if (lf.keys.includes(k)) return { touched, created, dup: true };
      let pos = 0; while (pos < lf.keys.length && lf.keys[pos] < k) pos++;
      lf.keys.splice(pos, 0, k); this.count++;
      let node = lf, d = p.length - 1;
      while (node.keys.length > this.m) {
        let right, sep;
        if (node.leaf) {
          const isMax = node.next === null && pos === node.keys.length - 1;
          const cut = this.packRight && isMax ? node.keys.length - 1 : Math.ceil(node.keys.length / 2);
          right = leaf(); right.keys = node.keys.splice(cut); right.next = node.next; node.next = right; sep = right.keys[0];
        } else {
          const mid = Math.floor(node.keys.length / 2);
          sep = node.keys[mid];
          right = inner(node.keys.splice(mid + 1), node.kids.splice(mid + 1));
          node.keys.pop();
        }
        this.splits++; touched.add(right); created.add(right);
        const par = p[d - 1];
        if (!par) { this.root = inner([sep], [node, right]); touched.add(this.root); created.add(this.root); break; }
        const ix = par.kids.indexOf(node);
        par.keys.splice(ix, 0, sep); par.kids.splice(ix + 1, 0, right);
        node = par; d--;
      }
      return { touched, created, dup: false };
    }

    levels() { const out = []; let row = [this.root]; while (row.length) { out.push(row); row = row[0].leaf ? [] : row.flatMap((n) => n.kids); } return out; }
    leaves() { const L = this.levels(); return L[L.length - 1]; }
    fill() { const lv = this.leaves(); return lv.reduce((s, n) => s + n.keys.length, 0) / (lv.length * this.m); }
  }

  // Desenha a árvore num <svg>. hl = nós a destacar, hit = chave encontrada, fmt = como mostrar a chave.
  function draw(svg, tree, { hl = new Set(), hit = null, fmt = String, fresh = new Set(), minScale = 0, labels = false } = {}) {
    const cw = 34, nh = 30, gap = 14, vg = 62, pad = 14, lg = labels ? 84 : 0;
    const L = tree.levels(), m = tree.m, nw = m * cw + 6;
    const leaves = L[L.length - 1];
    const W = Math.max(pad * 2 + lg + leaves.length * (nw + gap) - gap, 200);
    const H = pad * 2 + L.length * nh + (L.length - 1) * vg;
    const pos = new Map();
    leaves.forEach((n, i) => pos.set(n.id, { x: pad + lg + i * (nw + gap), y: pad + (L.length - 1) * (nh + vg) }));
    for (let d = L.length - 2; d >= 0; d--) for (const n of L[d]) {
      const a = pos.get(n.kids[0].id), b = pos.get(n.kids[n.kids.length - 1].id);
      pos.set(n.id, { x: (a.x + b.x) / 2, y: pad + d * (nh + vg) });
    }
    let s = '';
    // rótulos dos níveis na margem esquerda: o que cada fileira de páginas é
    if (labels) L.forEach((row, d) => {
      const y = pad + d * (nh + vg), last = d === L.length - 1;
      const nome = L.length === 1 ? 'Raiz e folha' : d === 0 ? 'Raiz' : last ? 'Folhas' : 'Nó interno';
      s += `<text x="${pad}" y="${y + 13}" font-size="13" font-weight="700" fill="var(--ink)">${nome}</text>`;
      s += `<text x="${pad}" y="${y + 28}" font-size="12" fill="var(--soft)">nível ${d + 1}</text>`;
    });
    for (let d = 0; d < L.length - 1; d++) for (const n of L[d]) {
      const p = pos.get(n.id);
      n.kids.forEach((c, i) => {
        const q = pos.get(c.id), on = hl.has(n) && hl.has(c);
        const sx = p.x + 3 + Math.min(i, n.keys.length) * cw;
        s += `<path d="M${sx} ${p.y + nh} C${sx} ${p.y + nh + vg / 2},${q.x + nw / 2} ${q.y - vg / 2},${q.x + nw / 2} ${q.y}" fill="none" stroke="${on ? 'var(--mint)' : 'var(--soft)'}" stroke-width="${on ? 3 : 1.2}" opacity="${on ? 1 : .55}"/>`;
      });
    }
    leaves.forEach((n, i) => {
      if (i === leaves.length - 1) return;
      const p = pos.get(n.id);
      s += `<path d="M${p.x + nw} ${p.y + nh / 2}h${gap}" stroke="var(--soft)" stroke-width="1.2" marker-end="url(#ah)"/>`;
    });
    for (const row of L) for (const n of row) {
      const p = pos.get(n.id), on = hl.has(n), nu = fresh.has(n);
      s += `<g transform="translate(${p.x},${p.y})">`;
      s += `<rect width="${nw}" height="${nh}" fill="${on ? 'var(--f-mint)' : n.leaf ? 'var(--panel)' : 'var(--f-blue)'}" stroke="${nu ? 'var(--coral)' : on ? 'var(--mint)' : 'var(--ink)'}" stroke-width="${on || nu ? 3 : 1.6}"/>`;
      for (let j = 1; j < m; j++) s += `<path d="M${3 + j * cw} 6v${nh - 12}" stroke="var(--line)"/>`;
      n.keys.forEach((k, j) => {
        const isHit = hit !== null && k === hit && n.leaf;
        if (isHit) s += `<rect x="${4 + j * cw}" y="4" width="${cw - 2}" height="${nh - 8}" fill="var(--butter)"/>`;
        s += `<text x="${3 + j * cw + cw / 2}" y="${nh / 2 + 5}" text-anchor="middle" font-size="13" font-weight="${n.leaf ? 700 : 400}" fill="var(--ink)">${fmt(k)}</text>`;
      });
      s += '</g>';
    }
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.innerHTML = `<defs><marker id="ah" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4L0 8z" fill="var(--soft)"/></marker></defs>${s}`;
    // rola para o primeiro nó destacado mais fundo
    const tgt = [...hl].filter((n) => n.leaf)[0];
    const box = svg.parentElement;
    // minScale: encolhe a árvore para caber na caixa, até esse limite; abaixo dele, rola
    let sc = 1;
    if (minScale && box) {
      const cs = getComputedStyle(box);
      const avail = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      sc = Math.min(1, Math.max(minScale, avail / W));
      svg.style.width = `${W * sc}px`; svg.style.height = `${H * sc}px`;
    }
    if (tgt && box && box.scrollWidth > box.clientWidth) {
      const x = pos.get(tgt.id).x * sc; box.scrollTo({ left: Math.max(0, x - box.clientWidth / 2 + (nw * sc) / 2), behavior: 'smooth' });
    }
  }

  window.BT = { Tree, draw };
})();
