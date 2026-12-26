import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../raio-x/nucleo.js');
const le = l => JSON.parse(readFileSync(new URL(`../dados/${l}.json`, import.meta.url), 'utf8'));
const T = (cliente, empresa, trava, nome = 'x') => ({ nome, cliente, empresa, trava });

test('sem trava: o cliente vem antes da empresa', () => { assert.equal(R.classe(T(1, 1, '')), 'cliente'); assert.equal(R.classe(T(0, 1, '')), 'empresa'); });
test('com trava, a IA ajuda e uma pessoa responde', () => { for (const t of ['lei', 'corpo', 'confianca']) { assert.equal(R.classe(T(1, 1, t)), 'assina'); assert.equal(R.classe(T(0, 0, t)), 'gente'); } });
test('ninguém faz sozinho: continua com gente', () => assert.equal(R.classe(T(0, 0, '')), 'gente'));
test('trava desconhecida não segura a tarefa', () => assert.equal(R.classe(T(1, 0, 'inventada')), 'cliente'));
test('resumo ignora tarefa sem nome e separa os níveis', () => {
  const r = R.resumo([T(1, 0, ''), T(0, 1, ''), T(0, 0, 'lei'), T(1, 1, '', '  ')]);
  assert.deepEqual([r.n, r.saem, r.nivel], [3, 2, 'alto']);
  assert.equal(R.resumo([T(1, 0, ''), T(0, 0, ''), T(0, 0, '')]).nivel, 'medio');
  assert.equal(R.resumo([T(0, 0, '')]).nivel, 'baixo');
  assert.equal(R.resumo([]).nivel, null);
});
test('conta do robô: exemplo do guia', () => {
  const r = R.robo({ pessoa: 5000, horasPessoa: 176, robo: 2500, horasRobo: 480, rende: 100 });
  assert.equal(r.pessoa.toFixed(2), '28.41'); assert.equal(r.robo.toFixed(2), '5.21'); assert.equal(r.empate.toFixed(1), '18.3');
  assert.equal(((1 - r.robo / r.pessoa) * 100).toFixed(0), '82');
});
test('conta do robô: no empate, a hora custa o mesmo', () => {
  const b = { pessoa: 4200, horasPessoa: 160, robo: 6000, horasRobo: 500 }, e = R.robo({ ...b, rende: 50 }).empate;
  const r = R.robo({ ...b, rende: e }); assert.ok(Math.abs(r.pessoa - r.robo) < 1e-9);
});
test('conta da profissão: 5 vezes mais clientes, mesma procura', () => {
  const r = R.profissao({ hoje: 100000, vezes: 5, cresce: 0 }); assert.equal(r.precisa, 20000); assert.equal(Math.round(r.muda), -80); assert.equal(r.empate, 400);
  assert.equal(R.profissao({ hoje: 100000, vezes: 5, cresce: 400 }).precisa, 100000);
});
test('número inválido não vira resultado', () => {
  assert.equal(R.robo({ pessoa: '', horasPessoa: 176, robo: 1, horasRobo: 1, rende: 1 }), null);
  assert.equal(R.robo({ pessoa: 5000, horasPessoa: 0, robo: 1, horasRobo: 1, rende: 1 }), null);
  assert.equal(R.profissao({ hoje: 10, vezes: 0, cresce: 0 }), null);
  assert.equal(R.profissao({ hoje: 10, vezes: '2,5', cresce: 0 }).precisa, 4);
});
test('os três idiomas têm os mesmos cursos, tarefas e respostas', () => {
  const f = d => d.cursos.map(c => [c.id, c.tarefas.map(t => t.slice(1))]); const pt = le('pt');
  assert.equal(pt.cursos.length, 15);
  for (const l of ['en', 'es']) { const o = le(l); assert.deepEqual(f(o), f(pt)); assert.deepEqual(Object.keys(o.ui), Object.keys(pt.ui)); }
});
test('todo curso tem ao menos uma tarefa que continua com gente', () => {
  for (const c of le('pt').cursos) assert.ok(c.tarefas.some(([, a, b, t]) => R.classe(T(a, b, t)) === 'gente'), c.id);
});
