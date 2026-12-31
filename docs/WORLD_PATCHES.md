# Patches wanted in src/game/world.js (gameplay engineer)

Not applied here: the visual redesign team owns `world.js`. The fields are optional, and the chapter 5 and 6 files already carry them,
so nothing else has to change. Until this lands the fields are ignored. Tested on a copy of the game (see the end).

| Prop field | Meaning |
|---|---|
| `light: 34` | the prop cuts a light of that radius (px) out of the darkness, like a lit waylamp |
| `animAfter: { flag: "mid6", anim: "dark", light: 0 }` | once `pd.flags[flag]` is set, play `anim` (and use this `light`, if given) |
| `alpha: 0.4` | draw the prop see-through (Mournsail's ground shadows) |

Map props carry them in `src/data/maps/ch6.js`; `src/game/bosses/ch6.js` sets `light` through `api.prop(...)` and directly as `prop.light` in `onSettle`.

## 1. `addProp`: keep the light on the prop
```diff
-      use: p.use, over: !!p.over, t0: Math.round(p.x * 37 + p.y * 91) % 600, def: p, isProp: true };
+      use: p.use, over: !!p.over, light: p.light || 0, alpha: p.alpha, t0: Math.round(p.x * 37 + p.y * 91) % 600, def: p, isProp: true };
```
## 2. `draw`: honour `animAfter` (both prop lines)
```diff
-      if (o.isProp) { drawSprite(ctx, o.sh, o.anim, t + o.t0, o.x - cx, o.y - cy); continue; }
+      if (o.isProp) { drawSprite(ctx, o.sh, propNow(o).anim, t + o.t0, o.x - cx, o.y - cy, o.alpha != null ? { alpha: o.alpha } : undefined); continue; }
```
```diff
-    for (const p of this.props) if (p.over && !p.hidden) drawSprite(ctx, p.sh, p.anim, t + p.t0, p.x - cx, p.y - cy + Math.round(p.dy || 0));
+    for (const p of this.props) if (p.over && !p.hidden) drawSprite(ctx, p.sh, propNow(p).anim, t + p.t0, p.x - cx, p.y - cy + Math.round(p.dy || 0));
```
## 3. `drawDark`: add after the `for (const w of this.waylamps)` line
```diff
+    for (const p of this.props) {
+      const lr = p.hidden ? 0 : propNow(p).light; if (!lr || !this.onScreen(p.x, p.y, 80)) continue;
+      const m3 = lightMask(lr); dc.drawImage(m3, Math.round(p.x - cx) - (m3.width >> 1), Math.round(p.y - Math.min(30, p.sh.ay * 0.7) - cy) - (m3.height >> 1));
+    }
```
## 4. New helper, next to `cellHash`
```diff
+/** A prop's animation and light right now (`animAfter` swaps them once a story flag is set). */
+function propNow(o) { const a = o.def.animAfter; return a && G.pd && G.pd.flags[a.flag] ? { anim: a.anim || o.anim, light: a.light != null ? a.light : o.light } : o; }
```
## Keep in step
`player.js` now slows Kes only inside the ellipse that `drawGroundFx` draws for pools (`r` wide, `0.7 * r` tall).
If the redesign changes that shape, change the `/ 0.7` in the `world.pools` line of `Player.update` to match.
## Tested
Applied from this file to a scratch copy of the game (31 Dec), then checked in Chrome: lit `c6_lamp`s shine at dark 0.85, Odile's lantern
goes out when `mid6` is set, Mournsail's shadows are see-through, the boss defeat scene still brightens, zero console errors.
