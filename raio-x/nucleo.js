// Regras do Raio-X da Profissão. Sem IA e sem internet: só conta. Usado pela página e pelos testes.
(function (raiz, faz) { const m = faz(); if (typeof module === 'object' && module.exports) module.exports = m; else raiz.RaioX = m; })(typeof self !== 'undefined' ? self : this, function () {
  const TRAVAS = ['', 'lei', 'corpo', 'confianca'];
  const CLASSES = ['cliente', 'empresa', 'assina', 'gente'];
  const num = (v, min, max) => { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n >= min && n <= max ? n : null; };

  // Uma tarefa sem trava vai para quem pode fazê-la; com trava, a IA ajuda mas uma pessoa responde.
  function classe(t) {
    const trava = TRAVAS.includes(t.trava) ? t.trava : '';
    const ia = !!(t.cliente || t.empresa);
    if (trava) return ia ? 'assina' : 'gente';
    return t.cliente ? 'cliente' : t.empresa ? 'empresa' : 'gente';
  }
  function resumo(tarefas) {
    const v = tarefas.filter(t => String(t.nome || '').trim());
    const c = { cliente: 0, empresa: 0, assina: 0, gente: 0 };
    v.forEach(t => c[classe(t)]++);
    const saem = c.cliente + c.empresa, n = v.length, parte = n ? saem / n : 0;
    return { n, saem, contagem: c, nivel: !n ? null : parte >= 0.6 ? 'alto' : parte >= 0.3 ? 'medio' : 'baixo' };
  }
  // Custo por hora que rende. empate = % das horas que o robô precisa render para custar o mesmo que a pessoa.
  function robo(e) {
    const p = num(e.pessoa, 0.01, 1e9), hp = num(e.horasPessoa, 1, 744), r = num(e.robo, 0, 1e9), hr = num(e.horasRobo, 1, 744), ap = num(e.rende, 0.1, 100);
    if ([p, hp, r, hr, ap].includes(null)) return null;
    const hora = p / hp;
    return { pessoa: hora, robo: r / (hr * ap / 100), empate: r / hr / hora * 100 };
  }
  function profissao(e) {
    const h = num(e.hoje, 1, 1e9), v = num(e.vezes, 0.1, 1000), d = num(e.cresce, -100, 1e5);
    if ([h, v, d].includes(null)) return null;
    const precisa = Math.round(h * (1 + d / 100) / v);
    return { precisa, muda: (precisa / h - 1) * 100, empate: (v - 1) * 100 };
  }
  return { TRAVAS, CLASSES, classe, resumo, robo, profissao };
});
