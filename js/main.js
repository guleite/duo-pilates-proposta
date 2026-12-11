/* DUO Pilates & Osteopatia — interações */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const WA_NUMBER = '5561983227041';
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Preloader ---------- */
  const finishLoad = () => {
    $('#preloader')?.classList.add('is-done');
    document.body.classList.add('is-loaded');
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => setTimeout(finishLoad, 700));
  setTimeout(finishLoad, 1800);

  /* ---------- Header ---------- */
  const header = $('#header');
  let lastY = 0;
  const onHeader = () => {
    const y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 30);
    header.classList.toggle('is-hidden', y > lastY && y > 400 && !$('#nav').classList.contains('is-open'));
    lastY = y;
  };

  /* ---------- Menu mobile ---------- */
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('is-locked', open);
  });
  $$('#nav a, #nav button').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('is-open');
    burger.setAttribute('aria-expanded', false);
    document.body.classList.remove('is-locked');
  }));

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Hero: Venn que se funde ---------- */
  const venn = { a: $('#vA'), b: $('#vB'), ar: $('#vAr'), br: $('#vBr'), wrap: $('#lensWrap'), lens: $('#lens'), text: $('#lensText'), el: $('#venn') };
  const vs = { ax: -110, bx: 110, ay: 0, by: 0, tax: 0, tbx: 0, tay: 0, tby: 0, mx: 0, my: 0 };
  if (finePointer) {
    $('#hero').addEventListener('mousemove', e => {
      const r = venn.el.getBoundingClientRect();
      vs.mx = ((e.clientX - (r.left + r.width / 2)) / r.width) * 2;
      vs.my = ((e.clientY - (r.top + r.height / 2)) / r.height) * 2;
    });
    $('#hero').addEventListener('mouseleave', () => { vs.mx = 0; vs.my = 0; });
  }
  const renderVenn = () => {
    const ax = vs.ax + vs.mx * -14, bx = vs.bx + vs.mx * 14;
    const ay = vs.ay + vs.my * -10, by = vs.by + vs.my * 10;
    venn.a.setAttribute('transform', `translate(${ax} ${ay})`);
    venn.b.setAttribute('transform', `translate(${bx} ${by})`);
    venn.ar.setAttribute('transform', `translate(${ax} ${ay})`);
    venn.br.setAttribute('transform', `translate(${bx} ${by})`);
    venn.wrap.setAttribute('transform', `translate(${ax} ${ay})`);
    venn.lens.setAttribute('transform', `translate(${bx - ax} ${by - ay})`);
    venn.text.setAttribute('x', 320 + (ax + bx) / 2);
    venn.text.setAttribute('y', 278 + (ay + by) / 2);
  };
  const heroScroll = () => {
    const h = $('#hero').offsetHeight;
    const p = clamp(window.scrollY / (h * 0.8), 0, 1);
    // ao rolar, os círculos se aproximam: o "DUO" cresce
    vs.tax = lerp(0, 70, p);
    vs.tbx = lerp(0, -70, p);
    vs.tay = lerp(0, 30, p);
    vs.tby = lerp(0, 30, p);
  };

  /* ---------- A balança do DUO ---------- */
  const balance = $('#manifesto'), bSticky = $('.balance__sticky'), bCopies = $$('.bcopy'), bSteps = $$('.balance__steps li');
  const BEATS = [
    { tilt: -10, sa: 1.12, sb: .62, fa: 1, fb: .2, oa: 1, ob: .45, eq: 0 },
    { tilt: 10, sa: .62, sb: 1.12, fa: .2, fb: 1, oa: .45, ob: 1, eq: 0 },
    { tilt: 0, sa: 1, sb: 1, fa: 1, fb: 1, oa: 1, ob: 1, eq: 1 }
  ];
  const bal = { ...BEATS[0] }, balT = { ...BEATS[0] };
  let beat = 0;
  const balanceScroll = () => {
    const r = balance.getBoundingClientRect();
    const total = balance.offsetHeight - parseFloat(getComputedStyle(balance).paddingBottom) - window.innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    const b = p < .33 ? 0 : p < .66 ? 1 : 2;
    Object.assign(balT, BEATS[b]);
    balance.classList.toggle('is-end', p > .95);
    if (b !== beat) {
      beat = b;
      bCopies.forEach((c, i) => c.classList.toggle('is-on', i === b));
    }
    bSteps.forEach((s, i) => s.classList.toggle('is-on', i <= b));
  };
  let tiltV = 0;
  const renderBalance = k => {
    let moving = false;
    // inclinação com mola amortecida: a balança oscila um pouco antes de parar
    tiltV = (tiltV + (balT.tilt - bal.tilt) * (reduce ? 1 : 0.045)) * (reduce ? 0 : 0.86);
    bal.tilt = reduce ? balT.tilt : bal.tilt + tiltV;
    if (Math.abs(tiltV) > .002 || Math.abs(balT.tilt - bal.tilt) > .01) moving = true;
    for (const key of ['sa', 'sb', 'fa', 'fb', 'oa', 'ob', 'eq']) {
      const d = balT[key] - bal[key];
      if (Math.abs(d) > .001) { bal[key] += d * k; moving = true; }
    }
    if (!moving && renderBalance.done) return;
    renderBalance.done = !moving;
    const st = bSticky.style;
    st.setProperty('--tilt', `${bal.tilt.toFixed(2)}deg`);
    ['sa', 'sb', 'fa', 'fb', 'oa', 'ob', 'eq'].forEach(key => st.setProperty(`--${key}`, bal[key].toFixed(3)));
  };

  /* ---------- Encontre seu Duo ---------- */
  const DUOS = {
    dor: { a: ['Osteopatia', 'assets/img/dor.jpg'], b: ['Pilates terapêutico', 'assets/img/pilates-aparelhos.jpg'], title: 'Alívio que dura',
      desc: 'A osteopatia identifica e trata a origem da dor. O Pilates fortalece o centro do corpo para que ela não volte.',
      gains: ['Menos dor', 'Coluna estável', 'Postura consciente', 'Mais mobilidade'], interest: ['Osteopatia', 'Pilates'] },
    gestacao: { a: ['Pilates gestante', 'assets/img/gestante.jpg'], b: ['Fisioterapia', 'assets/img/fisioterapia.jpg'], title: 'Gestação leve',
      desc: 'Exercícios adaptados a cada trimestre, com liberação do obstetra, e o olhar da fisioterapia para coluna e assoalho pélvico.',
      gains: ['Menos dores na coluna', 'Respiração', 'Assoalho pélvico forte', 'Preparo para o parto'], interest: ['Pilates', 'Fisioterapia'] },
    sessenta: { a: ['Pilates 60+', 'assets/img/sessenta.jpg'], b: ['Fisioterapia', 'assets/img/postura.jpg'], title: 'Autonomia em dia',
      desc: 'Uma prática segura e adaptada que devolve confiança para os movimentos do dia a dia, com acompanhamento de perto.',
      gains: ['Equilíbrio', 'Flexibilidade', 'Coordenação', 'Independência'], interest: ['Pilates', 'Fisioterapia'] },
    ansiedade: { a: ['Massagem terapêutica', 'assets/img/ansiedade.jpg'], b: ['Pilates & respiração', 'assets/img/lpf.jpg'], title: 'Calma no corpo',
      desc: 'A massagem desfaz a tensão acumulada; a respiração do Pilates ensina o corpo a voltar para o eixo sozinho.',
      gains: ['Menos tensão muscular', 'Sono melhor', 'Respiração consciente', 'Sensação de calma'], interest: ['Massagem terapêutica', 'Pilates'] },
    posparto: { a: ['LPF hipopressivo', 'assets/img/posparto.jpg'], b: ['Pilates', 'assets/img/postura.jpg'], title: 'Recomeço forte',
      desc: 'O Low Pressure Fitness reduz a pressão abdominal e reativa o core; o Pilates reconstrói força e postura com segurança.',
      gains: ['Core ativado', 'Assoalho pélvico', 'Cintura tonificada', 'Postura'], interest: ['LPF', 'Pilates'] },
    atleta: { a: ['Terapia anti-dor', 'assets/img/ventosa.jpg'], b: ['Pilates', 'assets/img/reformer-pb.jpg'], title: 'Músculos livres',
      desc: 'Crochetagem e ventosaterapia liberam aderências e pontos de tensão; o Pilates equilibra força e flexibilidade para render mais.',
      gains: ['Recuperação', 'Amplitude de movimento', 'Prevenção de lesões', 'Performance'], interest: ['Terapia anti-dor', 'Pilates'] }
  };
  const stage = $('#duoStage');
  let duoInterest = DUOS.dor.interest;
  const fillDuo = d => {
    $('#eqImgA').src = d.a[1]; $('#eqCapA').textContent = d.a[0];
    $('#eqImgB').src = d.b[1]; $('#eqCapB').textContent = d.b[0];
    $('#duoTitle').textContent = d.title; $('#duoDesc').textContent = d.desc;
    $('#duoGains').innerHTML = d.gains.map(g => `<li>${g}</li>`).join('');
    duoInterest = d.interest;
  };
  fillDuo(DUOS.dor);
  Object.values(DUOS).forEach(d => { new Image().src = d.a[1]; new Image().src = d.b[1]; });
  $$('.need').forEach(btn => btn.addEventListener('click', () => {
    if (btn.classList.contains('is-active')) return;
    $$('.need').forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
    btn.classList.add('is-active'); btn.setAttribute('aria-selected', 'true');
    btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    stage.classList.add('is-swapping');
    setTimeout(() => { fillDuo(DUOS[btn.dataset.need]); stage.classList.remove('is-swapping'); }, 420);
  }));

  /* ---------- Cuidados: Toque & Movimento ---------- */
  const CARE = {
    toque: [
      { n: '01', name: 'Osteopatia', tag: 'Formação EOM · escola espanhola', img: 'assets/img/osteopatia.jpg', alt: 'Osteopata realizando técnica manual',
        text: 'Técnicas manuais precisas que tratam a causa das dores e desequilíbrios, e não apenas os sintomas. Coluna, articulações, cefaleias tensionais e mais.', cta: 'Agendar avaliação', interest: 'Osteopatia' },
      { n: '02', name: 'Fisioterapia', tag: 'Reabilitação · prevenção', img: 'assets/img/fisioterapia.jpg', alt: 'Fisioterapeuta avaliando o joelho de um paciente',
        text: 'Avaliação completa e plano de reabilitação para lesões, pós-operatório e dores crônicas, integrado ao Pilates para você voltar a se mover com confiança.', cta: 'Agendar avaliação', interest: 'Fisioterapia' },
      { n: '03', name: 'Terapia anti-dor', tag: 'Crochetagem · Ventosaterapia', img: 'assets/img/ventosa.jpg', alt: 'Sessão de ventosaterapia nas costas',
        text: 'A crochetagem libera aderências com um gancho específico; a ventosaterapia melhora a circulação e alivia pontos de tensão muscular.', cta: 'Quero aliviar a dor', interest: 'Terapia anti-dor' },
      { n: '04', name: 'Massagem terapêutica', tag: 'Relaxamento · ansiedade', img: 'assets/img/massagem.jpg', alt: 'Massagem terapêutica nas costas',
        text: 'Relaxa o corpo, reduz a tensão muscular e traz uma sensação profunda de calma. Um ótimo jeito de começar bem a semana.', cta: 'Reservar minha massagem', interest: 'Massagem terapêutica' }
    ],
    movimento: [
      { n: '05', name: 'Pilates em aparelhos', tag: 'Reformer · Cadillac · Chair · Barrel', img: 'assets/img/pilates-aparelhos.jpg', alt: 'Aluna praticando Pilates no Cadillac',
        text: 'Aulas com acompanhamento próximo, exercícios ajustados ao seu corpo e progressão segura: força, flexibilidade e consciência corporal.', cta: 'Agendar aula experimental', interest: 'Pilates em aparelhos' },
      { n: '06', name: 'Pilates para gestantes', tag: 'Com liberação do obstetra', img: 'assets/img/gestante.jpg', alt: 'Gestante em postura de respiração',
        text: 'Fortalece abdômen e assoalho pélvico, diminui dores na coluna, melhora a postura, trabalha a respiração e prepara o corpo para o parto.', cta: 'Falar sobre minha gestação', interest: 'Pilates para gestantes' },
      { n: '07', name: 'Pilates 60+', tag: 'Equilíbrio · autonomia', img: 'assets/img/sessenta.jpg', alt: 'Senhora se alongando na praia',
        text: 'Prática segura e adaptada que melhora mobilidade, equilíbrio, coordenação e consciência corporal: mais qualidade de vida e independência.', cta: 'Agendar aula experimental', interest: 'Pilates 60+' },
      { n: '08', name: 'LPF', tag: 'Low Pressure Fitness · hipopressivo', img: 'assets/img/lpf.jpg', alt: 'Mulher sentada em postura de respiração',
        text: 'Técnica postural e respiratória que reduz a pressão abdominal, ativa o core e fortalece o assoalho pélvico. Muito procurada no pós-parto.', cta: 'Quero conhecer o LPF', interest: 'LPF' }
    ]
  };
  const panels = $$('.panel');
  const fillPanel = (el, d) => {
    el.innerHTML = `<img src="${d.img}" alt="${d.alt}" loading="lazy"><span class="panel__n">${d.n}</span><span class="panel__v">${d.name}</span>
      <div class="panel__info"><span class="panel__tag">${d.tag}</span><h3 class="panel__name">${d.name}</h3><p>${d.text}</p>
      <button class="link-cta" data-open-form data-interest="${d.interest}">${d.cta} →</button></div>`;
  };
  const activate = el => {
    if (el.classList.contains('is-active')) return;
    panels.forEach(p => p.classList.toggle('is-active', p === el));
  };
  let family = 'toque', flipping = false;
  CARE.toque.forEach((d, i) => fillPanel(panels[i], d));
  Object.values(CARE).flat().forEach(d => { new Image().src = d.img; });
  panels.forEach(p => {
    p.addEventListener('click', e => { if (!e.target.closest('[data-open-form]')) activate(p); });
    p.addEventListener('focus', () => activate(p));
    if (finePointer) p.addEventListener('mouseenter', () => activate(p));
  });
  $$('.family__btn').forEach(btn => btn.addEventListener('click', () => {
    const f = btn.dataset.family;
    if (f === family || flipping) return;
    family = f; flipping = true;
    $$('.family__btn').forEach(b => { const on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on); });
    panels.forEach((p, i) => {
      setTimeout(() => p.classList.add('is-flip'), i * 90);
      setTimeout(() => {
        fillPanel(p, CARE[f][i]);
        p.classList.toggle('is-active', i === 0);
        p.classList.remove('is-flip');
        if (i === panels.length - 1) setTimeout(() => { flipping = false; }, 450);
      }, i * 90 + 450);
    });
  }));

  /* ---------- Estúdio: hotspots ---------- */
  const SPOTS = [
    ['Torre (Cadillac)', 'Estrutura com barras e molas suspensas que permite exercícios deitado, sentado ou em pé. Excelente para alongamento assistido e fortalecimento da coluna.'],
    ['Molas', 'O coração do Pilates. A resistência das molas é ajustada para cada aluno: ajuda quem está começando e desafia quem já tem força.'],
    ['Alças', 'Trabalham braços, pernas e cintura escapular em cadeia, sempre com o centro do corpo ativo. Controle e precisão em cada repetição.'],
    ['Reformer', 'O aparelho mais famoso do método: um carrinho deslizante que fortalece e alonga ao mesmo tempo, com baixo impacto para as articulações.'],
    ['Apoios e ajustes', 'Ombreiras, barra de pés e regulagens que adaptam o aparelho ao seu corpo. É assim que a aula serve para gestantes, iniciantes e pessoas 60+.']
  ];
  const card = $('#spotCard'), frame = $('#studioFrame');
  const setSpot = i => {
    $$('.spot').forEach(s => s.classList.toggle('is-active', +s.dataset.spot === i));
    frame.classList.add('has-active');
    card.classList.add('is-swap');
    setTimeout(() => {
      $('#spotN').textContent = `0${i + 1} / 0${SPOTS.length}`;
      $('#spotTitle').textContent = SPOTS[i][0];
      $('#spotText').textContent = SPOTS[i][1];
      card.classList.remove('is-swap');
    }, 220);
  };
  $$('.spot').forEach(s => {
    s.addEventListener('click', () => setSpot(+s.dataset.spot));
    if (finePointer) s.addEventListener('mouseenter', () => setSpot(+s.dataset.spot));
  });
  $('.spot').classList.add('is-active');

  /* ---------- Método: anel dos 6 princípios ---------- */
  const PRINC = [
    ['Escuta', 'Uma conversa sem pressa sobre sua rotina, sua dor e o que você quer voltar a fazer.'],
    ['Avaliação', 'Postura, mobilidade e testes específicos: o mapa do seu corpo antes de qualquer exercício.'],
    ['Toque', 'Osteopatia e terapias manuais liberam o que está travado e tratam a origem do incômodo.'],
    ['Movimento', 'O Pilates entra para fortalecer, alinhar e ensinar o corpo a sustentar o que foi conquistado.'],
    ['Reavaliação', 'Medimos a evolução e ajustamos o plano. Nada de treino no piloto automático.'],
    ['Autonomia', 'Você se move com confiança no dia a dia. E, quando o corpo pedir algo novo, o ciclo recomeça.']
  ];
  const method = $('#metodo'), ring = $('#dialRing'), nodes = $$('.dial__node'), arc = $('#dialArc'), info = $('.dial__info');
  let princIdx = 0;
  const ARC = 2 * Math.PI * 96;
  arc.style.strokeDasharray = ARC;
  const methodScroll = () => {
    const r = method.getBoundingClientRect();
    const total = method.offsetHeight - window.innerHeight;
    const p = clamp(-r.top / total, 0, 1);
    ring.style.setProperty('--rot', `${-p * 300}deg`);
    arc.style.strokeDashoffset = ARC * (1 - p);
    const idx = clamp(Math.floor(p * 6 * 0.9999), 0, 5);
    if (idx !== princIdx) {
      princIdx = idx;
      $('#dialNum').textContent = `0${idx + 1}`;
      $('#dialName').textContent = PRINC[idx][0];
      $('#dialText').textContent = PRINC[idx][1];
      info.classList.remove('is-swap'); void info.offsetWidth; info.classList.add('is-swap');
    }
    nodes.forEach((n, i) => n.classList.toggle('is-active', i === princIdx));
  };

  /* ---------- Antes x Com o DUO ---------- */
  const sw = $('#beforeAfter');
  let swAuto = null, swTouched = false;
  const setSwitch = after => {
    sw.classList.toggle('is-after', after);
    $$('.switch__toggle button', sw).forEach(b => b.classList.toggle('is-on', (b.dataset.state === 'depois') === after));
  };
  $$('.switch__toggle button', sw).forEach(b => b.addEventListener('click', () => {
    swTouched = true; clearInterval(swAuto); setSwitch(b.dataset.state === 'depois');
  }));
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !swTouched && !swAuto) swAuto = setInterval(() => setSwitch(!sw.classList.contains('is-after')), 3200);
    if (!e.isIntersecting && swAuto) { clearInterval(swAuto); swAuto = null; }
  }, { threshold: 0.5 }).observe(sw);

  /* ---------- Parallax ---------- */
  const para = $$('[data-parallax] img');
  const parallaxScroll = () => para.forEach(img => {
    const r = img.parentElement.getBoundingClientRect();
    const p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
    img.style.transform = `translate3d(0, ${-8 + p * -10}%, 0)`;
  });

  /* ---------- Loop ---------- */
  const onScroll = () => { onHeader(); heroScroll(); balanceScroll(); methodScroll(); if (!reduce) parallaxScroll(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
  const tick = () => {
    const k = reduce ? 1 : 0.07;
    vs.ax = lerp(vs.ax, vs.tax, k); vs.bx = lerp(vs.bx, vs.tbx, k);
    vs.ay = lerp(vs.ay, vs.tay, k); vs.by = lerp(vs.by, vs.tby, k);
    renderVenn();
    renderBalance(reduce ? 1 : 0.06);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  /* =========================================================
     FORMULÁRIO — o cairn do equilíbrio
     ========================================================= */
  const modal = $('#modal'), form = $('#leadForm'), steps = $$('.step', form), stack = $('#cairnStack');
  const done = $('#done');
  const STONES = [
    { w: 236, h: 58, bg: '#B9C2A9' }, { w: 206, h: 54, bg: '#EDB3A6' }, { w: 180, h: 50, bg: '#E7DDCC' },
    { w: 156, h: 46, bg: '#F4F0E8' }, { w: 128, h: 42, bg: '#B4664E', fg: '#F4F0E8' }, { w: 102, h: 38, bg: '#7D8B6A', fg: '#F4F0E8' }
  ];
  const state = { nome: '', motivo: '', interesse: [], experiencia: '', atendimento: '', periodo: '', obs: '' };
  let cur = 0;
  let presetInterest = null;

  const radius = () => {
    const r = () => 38 + Math.round(Math.random() * 24);
    return `${r()}% ${r()}% ${r()}% ${r()}% / ${r() + 6}% ${r() + 6}% ${r() - 4}% ${r() - 4}%`;
  };
  const addStone = (i, label) => {
    const st = STONES[i];
    const el = document.createElement('div');
    el.className = 'stone';
    el.dataset.i = i;
    el.style.cssText = `width:${st.w}px;height:${st.h}px;background:${st.bg};color:${st.fg || '#2E3829'};border-radius:${radius()};--r:${(Math.random() * 5 - 2.5).toFixed(1)}deg;--r0:${(Math.random() * 30 - 15).toFixed(0)}deg;z-index:${10 - i}`;
    el.innerHTML = `<span>${label}</span>`;
    stack.appendChild(el);
    setTimeout(() => { stack.classList.remove('is-wobble'); void stack.offsetWidth; stack.classList.add('is-wobble'); }, 520);
    $('#cairnCount').textContent = stack.children.length;
  };
  const removeStonesFrom = i => {
    $$('.stone', stack).filter(s => +s.dataset.i >= i).forEach(s => {
      s.classList.add('is-leaving'); s.dataset.i = -1;
      setTimeout(() => s.remove(), 450);
    });
    $('#cairnCount').textContent = i;
  };
  const short = s => (s.length > 22 ? s.slice(0, 20) + '…' : s);

  const show = (i, back = false) => {
    steps.forEach(s => s.classList.remove('is-active', 'is-back', 'has-error'));
    const s = steps[i];
    s.classList.add('is-active');
    if (back) s.classList.add('is-back');
    cur = i;
    if (i === 1) $('[data-hello]', s).textContent = state.nome ? `Prazer, ${state.nome.split(' ')[0]}! ` : '';
    if (i === 0) setTimeout(() => $('#fNome').focus({ preventScroll: true }), 300);
    $('.flow').scrollTop = 0;
  };
  const labelFor = i => {
    switch (i) {
      case 0: return state.nome.split(' ')[0];
      case 1: return state.motivo;
      case 2: return state.interesse.length > 1 ? `${state.interesse[0]} +${state.interesse.length - 1}` : state.interesse[0];
      case 3: return state.experiencia;
      case 4: return state.atendimento;
      case 5: return state.periodo;
    }
  };
  const validate = i => {
    const s = steps[i];
    let ok = true;
    if (i === 0) { state.nome = $('#fNome').value.trim(); ok = state.nome.length >= 2; }
    else if (s.dataset.type === 'multi') ok = state[s.dataset.name].length > 0;
    else ok = !!state[s.dataset.name];
    s.classList.toggle('has-error', !ok);
    if (!ok) { void s.offsetWidth; }
    return ok;
  };
  const next = () => {
    if (!validate(cur)) return;
    addStone(cur, short(labelFor(cur)));
    if (cur < steps.length - 1) show(cur + 1);
  };
  const prev = () => {
    if (cur === 0) return;
    removeStonesFrom(cur - 1);
    show(cur - 1, true);
  };

  $$('[data-next]', form).forEach(b => b.addEventListener('click', next));
  $$('[data-prev]', form).forEach(b => b.addEventListener('click', prev));
  $('#fNome').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); next(); } });

  steps.forEach(s => {
    const type = s.dataset.type, name = s.dataset.name;
    $$('.pebble', s).forEach(p => p.addEventListener('click', () => {
      s.classList.remove('has-error');
      if (type === 'multi') {
        p.classList.toggle('is-picked');
        state[name] = $$('.pebble.is-picked', s).map(x => x.dataset.value);
      } else {
        $$('.pebble', s).forEach(x => x.classList.remove('is-picked'));
        p.classList.add('is-picked');
        state[name] = p.dataset.value;
        if (!('final' in s.dataset)) setTimeout(next, 420);
      }
    }));
  });

  const waLink = () => {
    const lines = [
      `Olá, DUO Pilates! Me chamo ${state.nome}.`,
      '',
      `• Momento: ${state.motivo}`,
      `• Interesse: ${state.interesse.join(', ')}`,
      `• Pilates: ${state.experiencia}`,
      `• Atendimento: ${state.atendimento}`,
      `• Melhor período: ${state.periodo}`
    ];
    if (state.obs) lines.push(`• Observação: ${state.obs}`);
    lines.push('', 'Gostaria de agendar uma avaliação.');
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate(cur)) return;
    state.obs = $('#fObs').value.trim();
    addStone(cur, short(labelFor(cur)));
    const url = waLink();
    window.open(url, '_blank', 'noopener');
    $('#waAgain').href = url;
    $('#doneTitle').textContent = `Tudo em equilíbrio, ${state.nome.split(' ')[0]}!`;
    $('#doneSummary').innerHTML = [state.motivo, ...state.interesse, state.atendimento, state.periodo]
      .map(t => `<li>${t}</li>`).join('');
    setTimeout(() => { form.hidden = true; done.hidden = false; $('.flow').scrollTop = 0; }, 650);
  });

  const reset = () => {
    Object.assign(state, { nome: '', motivo: '', interesse: [], experiencia: '', atendimento: '', periodo: '', obs: '' });
    form.reset();
    $$('.pebble', form).forEach(p => p.classList.remove('is-picked'));
    removeStonesFrom(0);
    done.hidden = true; form.hidden = false;
    applyPreset();
    show(0);
  };
  const applyPreset = () => {
    if (!presetInterest) return;
    const s = steps[2];
    $$('.pebble', s).forEach(p => p.classList.toggle('is-picked', presetInterest.includes(p.dataset.value)));
    state.interesse = $$('.pebble.is-picked', s).map(x => x.dataset.value);
  };
  $('#redo').addEventListener('click', reset);

  const openModal = interest => {
    presetInterest = interest;
    modal.hidden = false;
    document.body.classList.add('is-locked');
    if (!done.hidden || (cur === 0 && !state.nome)) reset();
    else applyPreset();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.classList.remove('is-locked');
  };
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open-form]');
    if (!t) return;
    e.preventDefault();
    let interest = null;
    if (t.id === 'duoCta') interest = duoInterest;
    else if (t.dataset.interest) {
      const map = { 'Pilates em aparelhos': 'Pilates', 'Pilates para gestantes': 'Pilates', 'Pilates 60+': 'Pilates' };
      interest = [map[t.dataset.interest] || t.dataset.interest];
    }
    openModal(interest);
  });
  $$('[data-close]', modal).forEach(b => b.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) closeModal(); });
})();
