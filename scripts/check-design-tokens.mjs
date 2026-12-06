#!/usr/bin/env node
// Fails the lint step when a component steps outside the design system.
// The theme in app/globals.css already resets Tailwind's colours, radii,
// shadows, type sizes, weights and letter-spacings, so off-scale names
// compile to nothing. This catches what the theme can't: bracketed values
// (text-[10px]), durations, z-index and press scale, plus old token names.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOTS = ["app", "components"];
const ALLOWED_DURATIONS = new Set(["150", "200", "300"]);
const ALLOWED_Z = new Set(["0", "10", "40", "50", "60", "70"]);
const ALLOWED_ASPECTS = new Set(["16/9", "4/3", "3/4", "2.5/1"]);

const RULES = [
  {
    name: "bracketed value bypasses the scale",
    re: /(?<![\w-])(?:[a-z-]+:)*(text|tracking|rounded(?:-[trblse]{1,2})?|shadow|z|duration|delay|ease|bg|border|fill|stroke|from|to|via|ring|outline)-\[[^\]]+\]/g,
    allow: (m) => /^(?:[a-z-]+:)*(?:bg|border)-\[(?:var|url)\(/.test(m),
  },
  {
    name: "duration off the scale (150, 200, 300)",
    re: /(?<![\w-])(?:[a-z-]+:)*duration-(\d+)\b/g,
    allow: (_m, d) => ALLOWED_DURATIONS.has(d),
  },
  {
    name: "z-index off the scale (10, 40, 50, 60, 70)",
    re: /(?<![\w-])(?:[a-z-]+:)*-?z-(\d+)\b/g,
    allow: (_m, z) => ALLOWED_Z.has(z),
  },
  {
    name: "press scale must be active:scale-[0.97]",
    re: /active:scale-(\[[^\]]+\]|\d+)/g,
    allow: (_m, v) => v === "[0.97]" || v === "100",
  },
  {
    name: "aspect ratio off the set (16/9, 4/3, 3/4)",
    re: /(?<![\w-])aspect-\[([^\]]+)\]/g,
    allow: (_m, r) => ALLOWED_ASPECTS.has(r),
  },
  {
    name: "raw palette colour (use a theme token)",
    re: /(?<![\w-])(?:[a-z-]+:)*(?:bg|text|border|fill|stroke|from|to|via|ring|outline|divide|placeholder|decoration|shadow)-(?:black|white|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)(?:-\d+)?\b/g,
  },
  {
    name: "removed token (ink-2, ink-3, faint, ghost, line-faint, line-strong)",
    re: /(?<![\w-])(?:[a-z-]+:)*[a-z]+-(?:ink-2|ink-3|faint|ghost|line-faint|line-strong)\b/g,
  },
  {
    name: "radius off the scale (rounded-sm, rounded-card, rounded-full)",
    re: /(?<![\w-])(?:[a-z-]+:)*rounded(?:-(?:xs|md|lg|xl|2xl|3xl))?(?![\w-])/g,
  },
  {
    name: "shadow off the scale (shadow-raised, shadow-float, shadow-overlay)",
    re: /(?<![\w-])(?:[a-z-]+:)*shadow(?:-(?:xs|sm|md|lg|xl|2xl|inner|header|header-rest|float-hover))?(?![\w-])/g,
  },
];

function* files(dir) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) yield* files(path);
    else if (/\.(tsx|ts)$/.test(name)) yield path;
  }
}

const problems = [];
for (const root of ROOTS) {
  for (const file of files(root)) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    lines.forEach((line, i) => {
      for (const rule of RULES) {
        for (const m of line.matchAll(rule.re)) {
          if (rule.allow?.(m[0], m[1])) continue;
          problems.push(`${relative(".", file)}:${i + 1}  ${m[0]}  (${rule.name})`);
        }
      }
    });
  }
}

if (problems.length) {
  console.error(`Design token check: ${problems.length} problem(s)\n`);
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}
console.log("Design token check: OK");
