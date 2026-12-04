// Checks the Quantum Atlas: every stage complete, labelled, sourced, in scale order, and in step with the renderer.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const atlas = JSON.parse(read("data/stages.json"));
const sources = JSON.parse(read("data/sources.json")).sources;
const html = read("index.html");
const stages = atlas.stages;
const byId = new Map(sources.map((s) => [s.id, s]));
const LABELS = new Set(["observed", "model", "art"]);

test("stage count matches the renderer's shape count", () => {
  const m = html.match(/var SHAPE_COUNT=(\d+);/);
  assert.ok(m, "SHAPE_COUNT not found in index.html");
  assert.equal(stages.length, Number(m[1]));
  const branches = (html.match(/else if\(id==\d+\)/g) || []).length + 2; // the first 'if' and the final 'else'
  assert.equal(branches, stages.length, "shape() branches out of step with the Atlas");
});

test("stages are numbered 0..n-1 with unique ids", () => {
  stages.forEach((s, i) => assert.equal(s.stage, i, `stage ${s.id} out of order`));
  assert.equal(new Set(stages.map((s) => s.id)).size, stages.length);
});

test("every stage is complete", () => {
  for (const s of stages) {
    for (const f of ["id", "tick", "title", "label", "scale", "note", "drawn"]) assert.ok(s[f], `${s.id} lacks ${f}`);
    assert.ok(LABELS.has(s.label), `${s.id} has unknown label ${s.label}`);
    assert.equal(typeof s.fov, "number", `${s.id} lacks fov`);
    assert.ok(Array.isArray(s.details) && s.details.length === 3, `${s.id} needs three details`);
    s.details.forEach((d) => assert.ok(d.h && d.t, `${s.id} has an empty detail`));
    assert.ok(s.voice && s.voice.root > 0 && s.voice.chord.length, `${s.id} lacks a voice`);
  }
});

test("every stage cites sources that exist, and every source is used", () => {
  const used = new Set();
  for (const s of stages) {
    assert.ok(s.sources.length >= 1, `${s.id} is unsourced`);
    s.sources.forEach((id) => { assert.ok(byId.has(id), `${s.id} cites unknown source ${id}`); used.add(id); });
  }
  atlas.ruler.forEach((r) => { assert.ok(byId.has(r.source), `ruler ${r.name} cites unknown source`); used.add(r.source); });
  for (const so of sources) {
    assert.ok(used.has(so.id), `source ${so.id} is never cited`);
    assert.match(so.url, /^https?:\/\//);
    assert.ok(so.supports && so.title && so.publisher, `source ${so.id} is incomplete`);
  }
});

test("the journey only ever gets smaller", () => {
  for (let i = 1; i < stages.length; i++) assert.ok(stages[i].fov <= stages[i - 1].fov, `${stages[i].id} is larger than the stage before`);
  for (let i = 1; i < atlas.ruler.length; i++) assert.ok(atlas.ruler[i].log10 < atlas.ruler[i - 1].log10, "ruler out of order");
});

test("transitions are valid: zooms go down in scale and aim at a point", () => {
  stages.slice(0, -1).forEach((s, i) => {
    const tr = s.transition;
    assert.ok(tr && (tr.type === "zoom" || tr.type === "morph"), `${s.id} has a bad transition`);
    assert.ok(tr.secs > 0, `${s.id} transition has no duration`);
    if (tr.type === "zoom") {
      assert.ok(stages[i + 1].fov < s.fov, `${s.id} zooms but the next stage is not smaller`);
      assert.ok(Array.isArray(tr.aim) && tr.aim.length === 3, `${s.id} zoom needs an aim point`);
    } else assert.equal(stages[i + 1].fov, s.fov, `${s.id} morphs across a change of scale`);
  });
});

test("speculative and artistic stages say so", () => {
  for (const s of stages) if (s.label === "art") assert.match(s.note + s.drawn, /guess|artistic|nobody knows/i, `${s.id} must say it is not established`);
});

test("the stated scales agree with the cited numbers", () => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const r = Object.fromEntries(atlas.ruler.map((x) => [x.name, x.log10]));
  assert.ok(near(r["hydrogen atom"], Math.log10(2 * 5.29177e-11), 0.01), "hydrogen: 2 Bohr radii");
  assert.ok(near(r["proton"], Math.log10(2 * 0.8414e-15), 0.01), "proton: twice the charge radius");
  assert.ok(near(r["gold nucleus"], Math.log10(2 * 1.2e-15 * Math.cbrt(197)), 0.01), "gold: 2 x 1.2 fm x A^1/3");
  assert.ok(near(r["Planck length"], Math.log10(1.616255e-35), 0.01), "Planck length");
  assert.ok(near(r["quark (upper limit)"], Math.log10(2 * 0.43e-18), 0.01), "quark: twice the ZEUS radius limit");
});
