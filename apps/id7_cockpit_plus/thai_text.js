'use strict';
/* SPDX-License-Identifier: GPL-3.0-only
 * Thai bitmap fallback and basic mark stacking for Cockpit+.
 * Pack from Robert Nisipeanu's waze-on-cluster (card-th.font, SIL OFL 1.1).
 * Mark stacking adapted from waze-on-cluster/src/card_font.cpp (GPL-3.0-or-later).
 * See THAI-FONT-LICENSE.txt and the installed NOTICE.
 */
const fs = require('fs');
const path = require('path');
const hasThai = s => /[\u0e00-\u0e7f]/.test(String(s));
const mark = cp => cp === 0xe31 || (cp >= 0xe34 && cp <= 0xe3a) || (cp >= 0xe47 && cp <= 0xe4e);
const above = cp => cp === 0xe31 || (cp >= 0xe34 && cp <= 0xe37) || cp === 0xe47;
const tone = cp => cp >= 0xe48 && cp <= 0xe4c;
let glyphs;
function load() {
    if (glyphs) return glyphs;
    glyphs = Object.create(null);
    const b = fs.readFileSync(path.join(__dirname, 'thai_card.pack'));
    const count = b.readUInt32LE(12), bytes = b.readUInt32LE(16), px = b.readUInt16LE(6);
    const start = 20 + 12 * count;
    if (b.toString('ascii', 0, 4) !== 'WOCF' || b.readUInt16LE(4) !== 1 || !px || count > 256 || start + bytes !== b.length) throw new Error('Invalid Thai glyph pack');
    for (let i = 0; i < count; i++) {
        const p = 20 + i * 12, cp = b.readUInt16LE(p), w = b[p+6], h = b[p+7], off = b.readUInt32LE(p+8);
        if (off + Math.ceil(w*h/2) > bytes) throw new Error('Invalid Thai glyph offset');
        const alpha = new Uint8Array(w*h);
        for (let k = 0; k < alpha.length; k++) {
            const v = b[start + off + (k >> 1)];
            alpha[k] = ((k & 1) ? v & 15 : v >> 4) * 17;
        }
        glyphs[cp] = {font: {size:px, atlasW:w, atlasH:h, alpha:alpha}, g:[0,0,w,h,b.readInt8(p+4),b.readInt8(p+5),b.readInt16LE(p+2)/16]};
    }
    return glyphs;
}
function resolve(cp) { return cp >= 0xe01 && cp <= 0xe5b ? (load()[cp] || null) : null; }
// Do not break between a base and Thai combining marks / SARA AM.
function clusters(s) {
    const out = [];
    for (const ch of String(s)) {
        const cp = ch.codePointAt(0);
        if (out.length && (mark(cp) || cp === 0xe33)) out[out.length-1] += ch;
        else out.push(ch);
    }
    return out;
}
function safePrefix(s, n) {
    let out = '';
    for (const c of clusters(s)) { if (out.length+c.length > n) break; out += c; }
    return out;
}
function layout(f, size, s, spacing, resolveGlyph) {
    const runs = [], cps = Array.from(String(s)).map(ch => ch.codePointAt(0));
    let pen = 0, left = 0, right = 0;
    const sp = spacing || 0;
    for (let i = 0; i < cps.length; i++) {
        const cp = cps[i], rg = resolveGlyph(f, cp);
        if (!rg || !rg.g) continue;
        const g = rg.g, scale = size / rg.font.size;
        let dy = 0;
        if (tone(cp)) {
            let below = null;
            if (i && above(cps[i-1]) && runs.length) below = runs[runs.length-1].rg;
            else if (cps[i+1] === 0xe33) below = resolve(0xe33);
            if (below && below.g[3] && g[3]) dy = Math.min(0, (below.g[5]-1)*size/below.font.size - (g[5]+g[3])*scale);
        }
        // No tracking gaps within a Thai base+mark group.
        if (runs.length && !mark(cp) && cp !== 0xe33) pen += sp;
        runs.push({rg:rg, x:pen, dy:dy});
        if (g[2]) { left = Math.min(left, pen+g[4]*scale); right = Math.max(right,pen+(g[4]+g[2])*scale); }
        pen += g[6]*scale;
    }
    if (left < 0) for (const run of runs) run.x -= left;
    return {runs:runs, width:Math.max(pen,right)-left};
}
module.exports = {hasThai, clusters, safePrefix, resolve, layout};
