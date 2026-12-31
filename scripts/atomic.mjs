/*
 * Атомарные классы с короткими именами: «flex items-center» в пакете становится «x1k09ac2 x0f3b7d1».
 *
 * Компоненты мы пишем на Tailwind, но наружу он не выходит. На входе собранный JS и CSS от Tailwind,
 * на выходе тот же JS с короткими именами и готовый CSS, которому не нужны ни Tailwind, ни настройка сборки.
 *
 * Имя: буква библиотеки, три знака группы, четыре знака от самого класса. Группа говорит, какие классы
 * спорят за одно свойство: по ней cn() оставляет последний, как раньше делал tailwind-merge.
 */
import { createHash } from "node:crypto";
import { createRequire } from "node:module";

const variants = /^(group|peer)(\/|$)/;
const svgParts = new Set("path circle ellipse rect g line polyline polygon defs stop linearGradient radialGradient clipPath mask text tspan use".split(" "));

/** Имена классов в селекторе: вызывает fn для каждого и подставляет ответ. */
const inSelector = (selector, fn) =>
  selector.replace(/\.((?:\\[0-9a-f]{1,6}\s?|\\.|[\w-]|[^\x00-\x7f])+)/gi, (all, raw) => {
    const name = raw.replace(/\\([0-9a-f]{1,6})\s?|\\(.)/gi, (_, hex, ch) => (hex ? String.fromCodePoint(parseInt(hex, 16)) : ch));
    return `.${fn(name)}`;
  });

export function atomize({ files, css, publicVars, prefix, varPrefix, name, from }) {
  const req = createRequire(from);
  const ts = req("typescript");
  const postcss = req("postcss");
  const { twMerge } = req("tailwind-merge");
  const hash = (s, n) => BigInt("0x" + createHash("sha256").update(`${name}\0${s}`).digest("hex").slice(0, 20)).toString(36).padStart(n, "0").slice(-n);

  /* ---------- Какие классы есть ---------- */
  const root = postcss.parse(css);
  const known = new Set();
  root.walkRules((r) => void inSelector(r.selector, (c) => (known.add(c), c)));
  known.delete("dark"); // включает тёмную тему, имя открытое

  /* ---------- Кто кого заменяет ---------- */
  const list = [...known].sort();
  const scope = (c) => c.replace(/\[[^\]]*\]|\([^)]*\)/g, (m) => "_".repeat(m.length)).lastIndexOf(":");
  const same = Map.groupBy(list, (c) => c.slice(0, scope(c) + 1));
  const kills = new Map();
  for (const c of list) kills.set(c, same.get(c.slice(0, scope(c) + 1)).filter((b) => b !== c && twMerge(`${b} ${c}`) === c));
  const killedBy = new Map(list.map((c) => [c, []]));
  for (const [c, bs] of kills) for (const b of bs) killedBy.get(b).push(c);
  const groups = new Map();
  for (const c of list) {
    // Одна группа: взаимно заменяют друг друга и одинаково ведут себя с остальными.
    const sign = JSON.stringify([[...kills.get(c), c].sort(), [...killedBy.get(c), c].sort()]);
    if (!groups.has(sign)) groups.set(sign, []);
    groups.get(sign).push(c);
  }
  const groupOf = new Map();
  const codes = new Set();
  for (const members of groups.values()) {
    let code = hash(members[0], 3);
    for (let i = 1; codes.has(code); i++) code = hash(members[0] + i, 3);
    codes.add(code);
    for (const c of members) groupOf.set(c, code);
  }
  const names = new Map();
  const used = new Set();
  for (const c of list) {
    let id = prefix + groupOf.get(c) + hash(c, 4);
    for (let i = 1; used.has(id); i++) id = prefix + groupOf.get(c) + hash(c + i, 4);
    used.add(id);
    names.set(c, id);
  }
  const table = {};
  for (const c of list) table[groupOf.get(c)] ??= [...new Set(kills.get(c).map((b) => groupOf.get(b)))].filter((g) => g !== groupOf.get(c)).sort();

  /* ---------- Переменные и анимации ---------- */
  const vars = new Map();
  for (const v of publicVars) vars.set(v, `--${varPrefix}-${v.slice(2)}`);
  const own = (v) => {
    if (vars.has(v) || v.startsWith("--radix-") || v.startsWith("--reka-") || v.startsWith("--pt-")) return;
    vars.set(v, `--${prefix}${hash(v, 6)}`);
  };
  root.walkDecls(/^--/, (d) => own(d.prop));
  root.walkAtRules("property", (r) => own(r.params));
  const frames = new Map();
  root.walkAtRules("keyframes", (r) => frames.set(r.params, `${prefix}${hash(`@${r.params}`, 6)}`));
  const renameVars = (s) => s.replace(/--[\w-]+/g, (v) => vars.get(v) ?? v);

  /* ---------- CSS ---------- */
  const mine = `:where([class^="${prefix}"],[class*=" ${prefix}"])`;
  const base = postcss.root();
  const main = postcss.root();
  const rest = postcss.root();
  const layer = (n) => postcss.atRule({ name: "layer", params: `innomart.${n}`, nodes: [] });
  const parts = { properties: layer("properties"), theme: layer("theme"), base: layer("base"), tokens: layer("tokens") };
  for (const n of [...root.nodes]) {
    if (n.type === "comment") continue;
    if (n.type === "atrule" && n.name === "layer") {
      if (!n.nodes) continue;
      if (parts[n.params]) parts[n.params].append(n.nodes);
      else main.append(n.nodes);
    } else if (n.type === "atrule" && (n.name === "property" || n.name === "keyframes")) rest.append(n);
    else if (n.type === "rule" && /^(:root|\.dark)$/.test(n.selector)) parts.tokens.append(n);
    else rest.append(n);
  }
  // Сброс стилей действует только на элементы библиотеки, а не на всю страницу.
  parts.base.walkRules((r) => {
    if (r.parent.type === "atrule" && /keyframes/.test(r.parent.name)) return;
    r.selectors = r.selectors.flatMap((s) => {
      if (/^(html|:host|body|:root|\.)/.test(s)) return s;
      const [, head, pseudo] = /^(.*?)(::?[a-z-]+(?:\(.*\))?)?$/s.exec(s);
      const out = `${head === "*" ? "" : head}${mine}${pseudo ?? ""}`;
      return head === "svg" ? [out, `${mine}>svg`] : out;
    });
  });
  base.append(postcss.atRule({ name: "layer", params: Object.keys(parts).map((p) => `innomart.${p}`).join(",") }), ...Object.values(parts));
  const all = postcss.root();
  all.append(...base.nodes, ...main.nodes, ...rest.nodes);
  all.walkRules((r) => {
    r.selector = inSelector(r.selector, (c) => names.get(c) ?? c);
  });
  all.walkAtRules((r) => {
    if (r.name === "keyframes") r.params = frames.get(r.params);
    else if (/--/.test(r.params)) r.params = renameVars(r.params);
  });
  all.walkDecls((d) => {
    if (/animation/.test(d.prop) || /^--(animate|tw-anim)/.test(d.prop)) for (const [a, b] of frames) d.value = d.value.replace(new RegExp(`(^|[\\s,(])${a}(?=$|[\\s,)])`, "g"), `$1${b}`);
    d.prop = vars.get(d.prop) ?? d.prop;
    d.value = renameVars(d.value);
  });
  const text = all.toString();

  /* ---------- JS ---------- */
  const isClass = (t) => known.has(t);
  const warnings = [];
  const missing = new Set();
  const usedNow = new Set();
  const calls = new Set(["cn", "cva", "clsx", "twMerge"]);
  const output = new Map();
  for (const [file, source] of files) {
    const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
    const edits = [];
    // React собирает разметку в _jsx, Vue в _createVNode; свойство с классом называется className или class.
    const jsx = (n) => ts.isCallExpression(n) && /^(_jsxs?|_createVNode)$/.test(n.expression.getText(sf));
    const nameOf = (p) => p.name.getText(sf).replace(/^["']|["']$/g, "");
    const isClassName = (p) => /^(class|className)$/.test(nameOf(p));
    /* Место, где строка точно класс: className у элемента или аргумент cn и cva. */
    const place = (node) => {
      for (let n = node, p = n.parent; p; n = p, p = p.parent) {
        if (ts.isBinaryExpression(p) && /^(={2,3}|!={1,2})$/.test(p.operatorToken.getText(sf))) return "no";
        if (ts.isPropertyAssignment(p) && p.name === n) return "no";
        if (ts.isElementAccessExpression(p) && p.argumentExpression === n) return "no";
        if (ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isCaseClause(p)) return "no";
        if (ts.isConditionalExpression(p) && p.condition === n) return "no";
        if (ts.isPropertyAssignment(p) && /^(class|\w*ClassName|className|\w+Class)$/.test(nameOf(p))) return "yes";
        if (ts.isPropertyAssignment(p) && p.name.getText(sf) === "defaultVariants") return "no";
        if (ts.isCallExpression(p) && calls.has(p.expression.getText(sf))) return "yes";
        if (ts.isCallExpression(p) || ts.isFunctionLike(p)) return "maybe";
      }
      return "maybe";
    };
    const swap = (raw, where, node) => {
      const parts = raw.split(/(\s+)/);
      const words = parts.filter((w) => w && !/^\s+$/.test(w));
      if (!words.length || where === "no") return raw;
      const hits = words.filter((w) => isClass(w) || variants.test(w));
      if (!hits.length) {
        if (where === "yes") words.forEach((w) => missing.add(w));
        return raw;
      }
      if (where === "maybe") {
        if (hits.length < words.length) return raw;
        if (words.length === 1 && !/[-:[/]/.test(words[0])) {
          warnings.push(`${file.split("/").slice(-2).join("/")}: "${raw}" не тронуто: ${node.parent.getText(sf).slice(0, 80)}`);
          return raw;
        }
      }
      return parts.map((w) => {
        if (!w || /^\s+$/.test(w)) return w;
        if (!names.has(w)) {
          missing.add(w);
          return w;
        }
        usedNow.add(w);
        return names.get(w);
      }).join("");
    };
    const visit = (n) => {
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
        const next = renameVars(swap(n.text, place(n), n));
        if (next !== n.text) edits.push([n.getStart(sf), n.end, JSON.stringify(next)]);
      } else if (ts.isTemplateHead(n) || ts.isTemplateMiddle(n) || ts.isTemplateTail(n)) {
        if (place(n) === "yes" && n.text.trim()) throw new Error(`${file}: класс собран шаблонной строкой, используйте cn(): ${n.text}`);
        const next = renameVars(n.rawText ?? n.text);
        if (next !== (n.rawText ?? n.text)) edits.push([n.getStart(sf), n.end, n.getText(sf).replace(n.rawText ?? n.text, next)]);
      }
      // Элемент без своих классов получает метку, чтобы на него действовал сброс стилей.
      if (jsx(n) && ts.isStringLiteral(n.arguments[0]) && !svgParts.has(n.arguments[0].text)) {
        const props = n.arguments[1];
        const mark = `{ class: "${prefix}0" }`;
        if (props.kind === ts.SyntaxKind.NullKeyword) edits.push([props.getStart(sf), props.end, mark]);
        else if (ts.isCallExpression(props) && props.expression.getText(sf) === "_mergeProps") edits.push([props.end - 1, props.end - 1, `, ${mark}`]);
        else if (ts.isObjectLiteralExpression(props)) {
          const key = /^_jsx/.test(n.expression.getText(sf)) ? "className" : "class";
          const cls = props.properties.find((p) => ts.isPropertyAssignment(p) && isClassName(p));
          const short = props.properties.find((p) => ts.isShorthandPropertyAssignment(p) && p.name.text === "className");
          if (!cls && !short) edits.push([props.getStart(sf) + 1, props.getStart(sf) + 1, ` ${key}: "${prefix}0",`]);
          else if (short) edits.push([short.getStart(sf), short.end, `className: \`${prefix}0 \${className ?? ""}\``]);
          else if (!ts.isStringLiteral(cls.initializer) && !(ts.isCallExpression(cls.initializer) && cls.initializer.expression.getText(sf) === "cn")) {
            const e = cls.initializer;
            edits.push([e.getStart(sf), e.getStart(sf), `"${prefix}0 " + (`], [e.end, e.end, ` || "")`]);
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(sf);
    let code = source;
    for (const [a, b, s] of edits.sort((x, y) => y[0] - x[0] || y[1] - x[1])) code = code.slice(0, a) + s + code.slice(b);
    output.set(file, code);
  }

  /* ---------- Замена tailwind-merge ---------- */
  const merge = `const over = ${JSON.stringify(Object.fromEntries(Object.entries(table).map(([g, k]) => [g, k.join(" ")])))};
/** Из классов, которые задают одно и то же, остаётся последний. Чужие классы не трогает. */
export function merge(list) {
    const gone = new Set();
    const out = [];
    const all = list.split(/\\s+/);
    for (let i = all.length - 1; i >= 0; i--) {
        const c = all[i];
        if (!c) continue;
        const g = c.length === 8 && c[0] === "${prefix}" ? c.slice(1, 4) : "";
        if (g && over[g] !== undefined) {
            if (gone.has(g)) continue;
            gone.add(g);
            if (over[g]) for (const k of over[g].split(" ")) gone.add(k);
        }
        out.unshift(c);
    }
    return out.join(" ");
}
`;
  return { files: output, css: text, layered: `@layer innomart{${text.replaceAll("@layer innomart.", "@layer ")}}`, merge, names, vars, warnings, missing: [...missing], used: usedNow };
}
