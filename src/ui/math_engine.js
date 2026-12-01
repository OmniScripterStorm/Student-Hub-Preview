/* =========================================================
   TagSci G11 Study WebApp - Offline Lightweight Math Engine
   Supports:
   - Inline Math: $...$
   - Block Math: $$...$$
   - LaTeX-like syntax: \frac{a}{b}, \sqrt{x}, \sqrt[n]{x},
     \int, \sum, \Delta, \theta, \pi, \alpha, \beta, \omega, \lambda, \mu,
     \cdot, \times, \pm, \approx, \neq, \le, \ge, \infty, \partial,
     superscripts x^{2}, subscripts v_{0}, \vec{v}, \hat{i}, etc.
   - 100% Zero-dependency & Offline
   ========================================================= */

const GREEK_SYMBOLS = {
  // Lowercase Greek
  '\\alpha': '&alpha;',
  '\\beta': '&beta;',
  '\\gamma': '&gamma;',
  '\\delta': '&delta;',
  '\\epsilon': '&epsilon;',
  '\\varepsilon': '&#x03B5;',
  '\\zeta': '&zeta;',
  '\\eta': '&eta;',
  '\\theta': '&theta;',
  '\\vartheta': '&#x03D1;',
  '\\iota': '&iota;',
  '\\kappa': '&kappa;',
  '\\varkappa': '&#x03F0;',
  '\\lambda': '&lambda;',
  '\\mu': '&mu;',
  '\\nu': '&nu;',
  '\\xi': '&xi;',
  '\\pi': '&pi;',
  '\\varpi': '&#x03D6;',
  '\\rho': '&rho;',
  '\\varrho': '&#x03F1;',
  '\\sigma': '&sigma;',
  '\\varsigma': '&sigmaf;',
  '\\tau': '&tau;',
  '\\upsilon': '&upsilon;',
  '\\phi': '&phi;',
  '\\varphi': '&#x03D5;',
  '\\chi': '&chi;',
  '\\psi': '&psi;',
  '\\omega': '&omega;',

  // Uppercase Greek
  '\\Gamma': '&Gamma;',
  '\\Delta': '&Delta;',
  '\\Theta': '&Theta;',
  '\\Lambda': '&Lambda;',
  '\\Xi': '&Xi;',
  '\\Pi': '&Pi;',
  '\\Sigma': '&Sigma;',
  '\\Upsilon': '&Upsilon;',
  '\\Phi': '&Phi;',
  '\\Psi': '&Psi;',
  '\\Omega': '&Omega;'
};

const MATH_OPERATORS = {
  // Arrows & Implication
  '\\Longleftrightarrow': '&hArr;',
  '\\longleftrightarrow': '&harr;',
  '\\Longrightarrow': '&rArr;',
  '\\longrightarrow': '&rarr;',
  '\\longleftarrow': '&larr;',
  '\\rightleftharpoons': '&#x21CC;',
  '\\leftrightharpoons': '&#x21CC;',
  '\\leftrightarrow': '&harr;',
  '\\Leftarrow': '&lArr;',
  '\\Rightarrow': '&rArr;',
  '\\leftarrow': '&larr;',
  '\\rightarrow': '&rarr;',
  '\\gets': '&larr;',
  '\\implies': '&rArr;',
  '\\impliedby': '&lArr;',
  '\\iff': '&hArr;',
  '\\to': '&rarr;',
  '\\mapsto': '&#x21A6;',
  '\\uparrow': '&uarr;',
  '\\downarrow': '&darr;',
  '\\Uparrow': '&#x21D1;',
  '\\Downarrow': '&#x21D3;',
  '\\updownarrow': '&#x2195;',
  '\\Updownarrow': '&#x21D5;',

  // Spacing
  '\\qquad': '&emsp;&emsp;',
  '\\quad': '&emsp;',
  '\\thinspace': '&thinsp;',
  '\\enspace': '&ensp;',
  '\\,': '&thinsp;',
  '\\;': '&ensp;',
  '\\:': '&ensp;',
  '\\!': '',
  '\\ ': '&nbsp;',
  '~': '&nbsp;',

  // Relations & Comparison
  '\\thickapprox': '&asymp;',
  '\\approxeq': '&asymp;',
  '\\approx': '&asymp;',
  '\\equiv': '&equiv;',
  '\\cong': '&cong;',
  '\\sim': '&sim;',
  '\\simeq': '&#x2243;',
  '\\asymp': '&asymp;',
  '\\propto': '&prop;',
  '\\varpropto': '&prop;',
  '\\neq': '&ne;',
  '\\ne': '&ne;',
  '\\leq': '&le;',
  '\\geq': '&ge;',
  '\\le': '&le;',
  '\\ge': '&ge;',
  '\\ll': '&lang;&lang;',
  '\\gg': '&rang;&rang;',
  '\\llless': '&#x22D8;',
  '\\gggtr': '&#x22D9;',
  '\\doteq': '&#x2250;',
  '\\coloneqq': '&#x2254;',
  '\\eqqcolon': '&#x2255;',
  '\\triangleq': '&#x225C;',
  '\\parallel': '&#x2225;',
  '\\nparallel': '&#x2226;',
  '\\perp': '&perp;',

  // Binary Arithmetic & Operations
  '\\times': '&times;',
  '\\cdot': '&middot;',
  '\\div': '&divide;',
  '\\pm': '&plusmn;',
  '\\mp': '&#x2213;',
  '\\ast': '&lowast;',
  '\\star': '&#x22C6;',
  '\\bullet': '&bull;',
  '\\circ': '&#x2218;',
  '\\degree': '&deg;',
  '\\diamond': '&#x25C7;',
  '\\boxdot': '&#x22A1;',
  '\\boxplus': '&#x229E;',
  '\\boxtimes': '&#x22A0;',

  // Calculus, Del & Infinities
  '\\oiint': '<span class="text-lg leading-none italic font-serif font-bold">&#x222F;</span>',
  '\\oiiint': '<span class="text-lg leading-none italic font-serif font-bold">&#x2230;</span>',
  '\\therefore': '&there4;',
  '\\because': '&#x2235;',
  '\\angstrom': '&#x212B;',
  '\\AA': '&#x212B;',
  '\\micro': '&mu;',
  '\\textmu': '&mu;',
  '\\ohm': '&Omega;',
  '\\infty': '&infin;',
  '\\partial': '&part;',
  '\\nabla': '&nabla;',
  '\\hbar': '&#x210F;',
  '\\ell': '&#x2113;',
  '\\Re': '&#x211C;',
  '\\Im': '&#x2111;',
  '\\wp': '&#x2118;',

  // Integrals & Big Operators
  '\\iiint': '<span class="text-lg leading-none italic font-serif font-bold">&int;&int;&int;</span>',
  '\\iint': '<span class="text-lg leading-none italic font-serif font-bold">&int;&int;</span>',
  '\\oint': '<span class="text-lg leading-none italic font-serif font-bold">&#x222E;</span>',
  '\\int': '<span class="text-lg leading-none italic font-serif font-bold">&int;</span>',
  '\\prod': '<span class="text-lg leading-none font-bold">&prod;</span>',
  '\\coprod': '<span class="text-lg leading-none font-bold">&#x2210;</span>',
  '\\sum': '<span class="text-lg leading-none font-bold">&sum;</span>',
  '\\sqrt': '&radic;',

  // Set Theory & Logic
  '\\smallsetminus': '&#x2216;',
  '\\setminus': '&#x2216;',
  '\\complement': '&#x2201;',
  '\\bigcup': '<span class="text-lg leading-none font-bold">&bigcup;</span>',
  '\\bigcap': '<span class="text-lg leading-none font-bold">&bigcap;</span>',
  '\\cup': '&cup;',
  '\\cap': '&cap;',
  '\\uplus': '&#x228E;',
  '\\sqcup': '&#x2294;',
  '\\sqcap': '&#x2293;',
  '\\subsetneqq': '&#x2ACB;',
  '\\supsetneqq': '&#x2ACC;',
  '\\subsetneq': '&#x228A;',
  '\\supsetneq': '&#x228B;',
  '\\nsubseteq': '&#x2288;',
  '\\nsupseteq': '&#x2289;',
  '\\nsubset': '&#x2284;',
  '\\nsupset': '&#x2285;',
  '\\subseteqq': '&#x2AC5;',
  '\\supseteqq': '&#x2AC6;',
  '\\subseteq': '&sube;',
  '\\supseteq': '&supe;',
  '\\sqsubseteq': '&#x2291;',
  '\\sqsupseteq': '&#x2292;',
  '\\sqsubset': '&#x228F;',
  '\\sqsupset': '&#x2290;',
  '\\subset': '&sub;',
  '\\supset': '&sup;',
  '\\varnothing': '&#x2205;',
  '\\emptyset': '&empty;',
  '\\notni': '&#x220C;',
  '\\notin': '&notin;',
  '\\owns': '&ni;',
  '\\ni': '&ni;',
  '\\in': '&isin;',
  '\\nexists': '&#x2204;',
  '\\forall': '&forall;',
  '\\exists': '&exist;',
  '\\wedge': '&and;',
  '\\land': '&and;',
  '\\vee': '&or;',
  '\\lor': '&or;',
  '\\lnot': '&not;',
  '\\neg': '&not;',
  '\\top': '&#x22A4;',
  '\\bot': '&#x22A5;',
  '\\vdash': '&#x22A2;',
  '\\dashv': '&#x22A3;',
  '\\models': '&#x22A8;',
  '\\mid': '&#x2223;',
  '\\nmid': '&#x2224;',

  // Ellipses
  '\\ldots': '&hellip;',
  '\\cdots': '&hellip;',
  '\\dots': '&hellip;',
  '\\vdots': '&#x22EE;',
  '\\ddots': '&#x22EF;',

  // Ring & Field Operators
  '\\aleph': '&alefsym;',
  '\\beth': '&#x2136;',
  '\\gimel': '&#x2137;',
  '\\daleth': '&#x2138;',
  '\\otimes': '&otimes;',
  '\\oplus': '&oplus;',
  '\\odot': '&#x2299;',
  '\\ominus': '&#x2296;',
  '\\oslash': '&#x2298;',

  // Geometry & Angles
  '\\angle': '&ang;',
  '\\measuredangle': '&#x2221;',
  '\\sphericalangle': '&#x2222;',
  '\\triangle': '&#x25B3;',
  '\\square': '&#x25A1;'
};

function extractBalancedBraces(str, startIdx) {
  if (str[startIdx] !== '{') return null;
  let depth = 0;
  for (let i = startIdx; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return {
          content: str.substring(startIdx + 1, i),
          nextIdx: i + 1
        };
      }
    }
  }
  return null;
}

function replaceCmd1(str, regex, fn) {
  let pos = 0;
  while (true) {
    const m = str.substr(pos).match(regex);
    if (!m) break;
    const idx = pos + m.index;
    let p = idx + m[0].length;
    while (p < str.length && /\s/.test(str[p])) p++;
    const arg = extractBalancedBraces(str, p);
    if (arg) {
      const rep = fn(arg.content, m);
      str = str.substring(0, idx) + rep + str.substring(arg.nextIdx);
      pos = idx + rep.length;
      continue;
    }
    pos = idx + m[0].length;
  }
  return str;
}

function replaceCmd2(str, regex, fn) {
  let pos = 0;
  while (true) {
    const m = str.substr(pos).match(regex);
    if (!m) break;
    const idx = pos + m.index;
    let p = idx + m[0].length;
    while (p < str.length && /\s/.test(str[p])) p++;
    const arg1 = extractBalancedBraces(str, p);
    if (arg1) {
      let q = arg1.nextIdx;
      while (q < str.length && /\s/.test(str[q])) q++;
      const arg2 = extractBalancedBraces(str, q);
      if (arg2) {
        const rep = fn(arg1.content, arg2.content, m);
        str = str.substring(0, idx) + rep + str.substring(arg2.nextIdx);
        pos = idx + rep.length;
        continue;
      }
    }
    pos = idx + m[0].length;
  }
  return str;
}

function replaceScriptBraces(str, marker, tag, parser) {
  let pos = 0;
  while (true) {
    const idx = str.indexOf(marker + '{', pos);
    if (idx === -1) break;
    const arg = extractBalancedBraces(str, idx + 1);
    if (arg) {
      const rep = `<${tag}>${parser(arg.content)}</${tag}>`;
      str = str.substring(0, idx) + rep + str.substring(arg.nextIdx);
      pos = idx + rep.length;
      continue;
    }
    pos = idx + 2;
  }
  return str;
}

function parseChemExpr(expr) {
  let c = expr.trim();
  c = c.replace(/&lt;-&gt;|<=>|<->/g, ' &#x21CC; ');
  c = c.replace(/-&gt;|->/g, ' &rarr; ');
  c = c.replace(/&lt;-|<-/g, ' &larr; ');
  // Charges like Fe^3+, SO4^2-, e^-
  c = c.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
  c = c.replace(/\^([0-9]*[+-])/g, '<sup>$1</sup>');
  // Subscript counts after element symbols or closing parens/brackets (e.g. H2O, Ca(OH)2)
  c = c.replace(/([A-Za-z)\]])(\d+)/g, '$1<sub>$2</sub>');
  return `<span class="font-sans">${c}</span>`;
}

export function parseMathSyntax(tex) {
  let s = (tex || '').trim();
  s = s.replace(/<br\s*\/?>/gi, ' ');

  // 0. Forward slash tolerance: support /cmd instead of \cmd (e.g. /bar, /min, /max, /frac, /sqrt, /theta, /pi)
  s = s.replace(/(^|[\s({\[,=+\-*_^\\])\/([a-zA-Z]+)/g, '$1\\$2');

  // 1. Strip LaTeX sizing commands for brackets
  s = s.replace(/\\left\s*([(\[{|.]|\\\{)/g, (m, p) => p === '\\{' ? '{' : (p === '.' ? '' : p));
  s = s.replace(/\\right\s*([)\]}|.]|\\\})/g, (m, p) => p === '\\}' ? '}' : (p === '.' ? '' : p));
  s = s.replace(/\\(?:big|Big|bigg|Bigg)[lrm]?\s*([(\[{)|\]}])/g, '$1');

  // 2. Matrices & Environments: matrix, pmatrix, bmatrix, Bmatrix, vmatrix, Vmatrix, cases, aligned
  s = s.replace(/\\begin\{(matrix|pmatrix|bmatrix|Bmatrix|vmatrix|Vmatrix|cases|aligned|array)\}([\s\S]*?)\\end\{\1\}/g, (match, env, inner) => {
    const rows = inner.trim().split(/\\\\|\\cr/).map(r => r.trim()).filter(Boolean);
    const cellAlign = env === 'cases' ? 'text-left' : 'text-center';
    const parsedRows = rows.map(row => {
      // Split on raw '&' or HTML-escaped '&amp;' without breaking entities like &lt;, &gt;, &le;
      const cols = row.split(/&amp;|&(?![a-zA-Z0-9#]+;)/).map(c => parseMathSyntax(c.trim()));
      return cols.map(c => `<span class="inline-table-cell px-1.5 py-0.5 ${cellAlign} align-middle">${c}</span>`).join('');
    });
    const tableHtml = `<span class="inline-table border-collapse mx-1 my-0.5 align-middle text-xs sm:text-sm font-mono-math">${parsedRows.map(r => `<span class="inline-table-row">${r}</span>`).join('')}</span>`;

    if (env === 'pmatrix') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="text-xl sm:text-2xl font-light scale-y-125 select-none">(</span>${tableHtml}<span class="text-xl sm:text-2xl font-light scale-y-125 select-none">)</span></span>`;
    } else if (env === 'bmatrix') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="text-xl sm:text-2xl font-light scale-y-125 select-none">[</span>${tableHtml}<span class="text-xl sm:text-2xl font-light scale-y-125 select-none">]</span></span>`;
    } else if (env === 'Bmatrix') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="text-xl sm:text-2xl font-light scale-y-125 select-none">{</span>${tableHtml}<span class="text-xl sm:text-2xl font-light scale-y-125 select-none">}</span></span>`;
    } else if (env === 'vmatrix') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="border-l border-current pl-1 my-1"></span>${tableHtml}<span class="border-r border-current pr-1 my-1"></span></span>`;
    } else if (env === 'Vmatrix') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="border-l-2 border-double border-current pl-1 my-1"></span>${tableHtml}<span class="border-r-2 border-double border-current pr-1 my-1"></span></span>`;
    } else if (env === 'cases') {
      return `<span class="inline-flex items-center align-middle mx-1"><span class="text-2xl sm:text-3xl font-light scale-y-150 select-none -mr-0.5">{</span>${tableHtml}</span>`;
    }
    return tableHtml;
  });

  // 3. Binomial Coefficients: \binom{n}{k}, \dbinom{n}{k}, \tbinom{n}{k}
  let binomPos = 0;
  while (true) {
    const m = s.substr(binomPos).match(/\\(?:d|t)?binom/);
    if (!m) break;
    const idx = binomPos + m.index;
    let p = idx + m[0].length;
    while (p < s.length && /\s/.test(s[p])) p++;
    const topMatch = extractBalancedBraces(s, p);
    if (topMatch) {
      let q = topMatch.nextIdx;
      while (q < s.length && /\s/.test(s[q])) q++;
      const botMatch = extractBalancedBraces(s, q);
      if (botMatch) {
        const replacement = `<span class="inline-flex items-center align-middle mx-1 text-xs sm:text-sm font-mono-math"><span class="text-lg sm:text-xl font-light scale-y-125 select-none">(</span><span class="inline-flex flex-col text-center px-0.5 leading-tight"><span class="pb-0.5">${parseMathSyntax(topMatch.content)}</span><span class="pt-0.5">${parseMathSyntax(botMatch.content)}</span></span><span class="text-lg sm:text-xl font-light scale-y-125 select-none">)</span></span>`;
        s = s.substring(0, idx) + replacement + s.substring(botMatch.nextIdx);
        binomPos = idx + replacement.length;
        continue;
      }
    }
    binomPos = idx + m[0].length;
  }

  // 4. Fractions: \frac, \dfrac, \tfrac with balanced braces
  let fracPos = 0;
  while (true) {
    const m = s.substr(fracPos).match(/\\(?:d|t)?frac/);
    if (!m) break;
    const idx = fracPos + m.index;
    let p = idx + m[0].length;
    while (p < s.length && /\s/.test(s[p])) p++;
    const numMatch = extractBalancedBraces(s, p);
    if (numMatch) {
      let q = numMatch.nextIdx;
      while (q < s.length && /\s/.test(s[q])) q++;
      const denMatch = extractBalancedBraces(s, q);
      if (denMatch) {
        const replacement = `<span class="inline-flex flex-col text-center align-middle mx-1 text-xs sm:text-sm font-mono-math"><span class="border-b border-current pb-0.5 px-1">${parseMathSyntax(numMatch.content)}</span><span class="pt-0.5 px-1">${parseMathSyntax(denMatch.content)}</span></span>`;
        s = s.substring(0, idx) + replacement + s.substring(denMatch.nextIdx);
        fracPos = idx + replacement.length;
        continue;
      }
    }
    fracPos = idx + m[0].length;
  }

  // 5. Chemistry (\ce{...}) & Degree shortcut (^\circ)
  s = replaceCmd1(s, /\\ce\b/, (inner) => parseChemExpr(inner));
  s = s.replace(/\^\s*\\circ\b/g, '<sup>&deg;</sup>');

  // 6. Square roots & Radicals (with balanced braces): \sqrt[n]{x} or \sqrt{x}
  let sqrtPos = 0;
  while (true) {
    const m = s.substr(sqrtPos).match(/\\sqrt\s*\[([^\]]+)\]\s*\{/);
    if (!m) break;
    const idx = sqrtPos + m.index;
    const braceIdx = idx + m[0].length - 1;
    const arg = extractBalancedBraces(s, braceIdx);
    if (arg) {
      const rep = `<span class="inline-flex items-center align-middle font-mono-math"><sup class="text-[9px] -mr-1">${parseMathSyntax(m[1])}</sup><span class="text-base leading-none">&radic;</span><span class="border-t border-current px-0.5 ml-0.5">${parseMathSyntax(arg.content)}</span></span>`;
      s = s.substring(0, idx) + rep + s.substring(arg.nextIdx);
      sqrtPos = idx + rep.length;
      continue;
    }
    sqrtPos = idx + m[0].length;
  }
  s = replaceCmd1(s, /\\sqrt(?![a-zA-Z\[])/, (inner) => {
    return `<span class="inline-flex items-center align-middle font-mono-math"><span class="text-base leading-none">&radic;</span><span class="border-t border-current px-0.5 ml-0.5">${parseMathSyntax(inner)}</span></span>`;
  });

  // 7. Big operators with stacked limits: \sum, \prod, \int, etc.
  let bigOpPos = 0;
  while (true) {
    const m = s.substr(bigOpPos).match(/\\(sum|prod|coprod|int|oint|iint|iiint)\b/);
    if (!m) break;
    const idx = bigOpPos + m.index;
    let p = idx + m[0].length;
    let sub = null;
    let sup = null;
    for (let k = 0; k < 2; k++) {
      while (p < s.length && /\s/.test(s[p])) p++;
      if ((s[p] === '_' || s[p] === '^') && s[p + 1] === '{') {
        const kind = s[p];
        const arg = extractBalancedBraces(s, p + 1);
        if (!arg) break;
        if (kind === '_') sub = arg.content;
        else sup = arg.content;
        p = arg.nextIdx;
      } else if ((s[p] === '_' || s[p] === '^') && /[0-9a-zA-Z]/.test(s[p + 1] || '')) {
        if (s[p] === '_') sub = s[p + 1];
        else sup = s[p + 1];
        p += 2;
      }
    }
    if (sub !== null || sup !== null) {
      const sym = MATH_OPERATORS[`\\${m[1]}`] || m[1];
      const rep = `<span class="inline-flex flex-col items-center text-center align-middle mx-1 font-mono-math">${sup !== null ? `<span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(sup)}</span>` : ''}<span>${sym}</span>${sub !== null ? `<span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(sub)}</span>` : ''}</span>`;
      s = s.substring(0, idx) + rep + s.substring(p);
      bigOpPos = idx + rep.length;
      continue;
    }
    bigOpPos = idx + m[0].length;
  }

  // 8. Limits & Extrema with Subscripts: \lim, \max, \min, \sup, \inf, \arg, \argmax, \argmin
  s = replaceCmd1(s, /\\(lim|limsup|liminf|max|min|sup|inf|argmax|argmin|arg)_/, (sub, m) => {
    const cleanOp = m[1].replace('argmax', 'arg&thinsp;max').replace('argmin', 'arg&thinsp;min');
    return `<span class="inline-flex flex-col text-center align-middle mx-1 font-mono-math"><span class="font-bold">${cleanOp}</span><span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(sub)}</span></span>`;
  });
  s = s.replace(/\\(lim|limsup|liminf|max|min|sup|inf|argmax|argmin|arg)_([0-9a-zA-Z])/g, (m, op, sub) => {
    const cleanOp = op.replace('argmax', 'arg&thinsp;max').replace('argmin', 'arg&thinsp;min');
    return `<span class="inline-flex flex-col text-center align-middle mx-1 font-mono-math"><span class="font-bold">${cleanOp}</span><span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(sub)}</span></span>`;
  });

  // 9. Modulo & Operators: \pmod{m}, \pmod m, \bmod
  s = replaceCmd1(s, /\\pmod\b/, (inner) => `&nbsp;(<span class="font-sans">mod</span>&nbsp;${parseMathSyntax(inner)})`);
  s = s.replace(/\\pmod\s+([a-zA-Z0-9]+)/g, '&nbsp;(<span class="font-sans">mod</span>&nbsp;$1)');
  s = s.replace(/\\bmod\b/g, '&nbsp;<span class="font-sans">mod</span>&nbsp;');

  // 10. Overline, Underline, Overset, Underset, Stackrel, Underbrace, Overbrace
  s = replaceCmd2(s, /\\(?:overset|stackrel)\b/, (over, base) => {
    return `<span class="inline-flex flex-col text-center align-middle mx-0.5 font-mono-math"><sup class="text-[10px] leading-none">${parseMathSyntax(over)}</sup><span>${parseMathSyntax(base)}</span></span>`;
  });
  s = replaceCmd2(s, /\\underset\b/, (under, base) => {
    return `<span class="inline-flex flex-col text-center align-middle mx-0.5 font-mono-math"><span>${parseMathSyntax(base)}</span><sub class="text-[10px] leading-none">${parseMathSyntax(under)}</sub></span>`;
  });
  s = s.replace(/\\overbrace\{([^{}]+)\}(?:\^\{([^{}]+)\})?/g, (m, base, label) => {
    return `<span class="inline-flex flex-col text-center align-middle mx-1 font-mono-math">${label ? `<span class="text-[10px] text-slate-500">${parseMathSyntax(label)}</span>` : ''}<span class="border-t-2 border-current px-1">${parseMathSyntax(base)}</span></span>`;
  });
  s = s.replace(/\\underbrace\{([^{}]+)\}(?:_\{([^{}]+)\})?/g, (m, base, label) => {
    return `<span class="inline-flex flex-col text-center align-middle mx-1 font-mono-math"><span class="border-b-2 border-current px-1">${parseMathSyntax(base)}</span>${label ? `<span class="text-[10px] text-slate-500">${parseMathSyntax(label)}</span>` : ''}</span>`;
  });

  // 11. Vectors, Accents, and Bars (with balanced braces)
  s = replaceCmd1(s, /\\(?:bar|widebar|overline)\b/, (inner) => `<span class="overline">${parseMathSyntax(inner)}</span>`);
  s = s.replace(/\\bar\s+([a-zA-Z0-9])/g, '<span class="overline">$1</span>');
  s = replaceCmd1(s, /\\underline\b/, (inner) => `<span class="underline">${parseMathSyntax(inner)}</span>`);
  s = replaceCmd1(s, /\\(?:widehat|hat)\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">^</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\(?:widecheck|check)\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&#x02C7;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\acute\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&#x00B4;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\grave\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&#x0060;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\breve\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&#x02D8;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\(?:mathring|ring)\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&#x02DA;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\vec\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&rarr;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\tilde\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">~</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\dot\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&middot;</span><span>${parseMathSyntax(inner)}</span></span>`);
  s = replaceCmd1(s, /\\ddot\b/, (inner) => `<span class="math-accent"><span class="math-accent-mark">&middot;&middot;</span><span>${parseMathSyntax(inner)}</span></span>`);

  // 12. Floor, Ceil, Absolute values, Norms & Angle Brackets
  s = s.replace(/\\langle\s*([^{}]+?)\s*\\rangle/g, (m, inner) => `&lang;${parseMathSyntax(inner)}&rang;`);
  s = s.replace(/\\lfloor\s*([^{}]+?)\s*\\rfloor/g, (m, inner) => `&lfloor;${parseMathSyntax(inner)}&rfloor;`);
  s = s.replace(/\\lceil\s*([^{}]+?)\s*\\rceil/g, (m, inner) => `&lceil;${parseMathSyntax(inner)}&rceil;`);
  s = s.replace(/\\lVert\s*([^{}]+?)\s*\\rVert/g, (m, inner) => `<span class="border-l border-r border-double border-current px-1 mx-0.5">${parseMathSyntax(inner)}</span>`);

  // Extensible Reaction & Transition Arrows: \xrightarrow, \xleftarrow
  s = s.replace(/\\xrightarrow\[(.*?)\]\{([^{}]+)\}/g, (m, below, above) => {
    return `<span class="inline-flex flex-col items-center align-middle mx-1.5 font-mono-math"><span class="text-[10px] leading-tight text-slate-600">${parseMathSyntax(above)}</span><span class="text-base leading-none w-full text-center border-t border-current">&rarr;</span>${below ? `<span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(below)}</span>` : ''}</span>`;
  });
  s = replaceCmd1(s, /\\xrightarrow\b/, (above) => {
    return `<span class="inline-flex flex-col items-center align-middle mx-1.5 font-mono-math"><span class="text-[10px] leading-tight text-slate-600">${parseMathSyntax(above)}</span><span class="text-base leading-none w-full text-center border-t border-current">&rarr;</span></span>`;
  });
  s = s.replace(/\\xleftarrow\[(.*?)\]\{([^{}]+)\}/g, (m, below, above) => {
    return `<span class="inline-flex flex-col items-center align-middle mx-1.5 font-mono-math"><span class="text-[10px] leading-tight text-slate-600">${parseMathSyntax(above)}</span><span class="text-base leading-none w-full text-center border-t border-current">&larr;</span>${below ? `<span class="text-[10px] leading-tight text-slate-500">${parseMathSyntax(below)}</span>` : ''}</span>`;
  });
  s = replaceCmd1(s, /\\xleftarrow\b/, (above) => {
    return `<span class="inline-flex flex-col items-center align-middle mx-1.5 font-mono-math"><span class="text-[10px] leading-tight text-slate-600">${parseMathSyntax(above)}</span><span class="text-base leading-none w-full text-center border-t border-current">&larr;</span></span>`;
  });

  // 13. Text & fonts: \text, \mathrm, \operatorname, \mathbf, \mathit, \cancel
  s = replaceCmd1(s, /\\(?:text|mathrm|operatorname)\b/, (inner) => {
    let innerParsed = inner;
    innerParsed = innerParsed.replace(/_\{([^{}]+)\}/g, '<sub>$1</sub>');
    innerParsed = innerParsed.replace(/_([0-9]+|[a-zA-Z])/g, '<sub>$1</sub>');
    innerParsed = innerParsed.replace(/\^\{([^{}]+)\}/g, '<sup>$1</sup>');
    innerParsed = innerParsed.replace(/\^([0-9]+|[a-zA-Z])/g, '<sup>$1</sup>');
    return `<span class="font-sans font-normal">${innerParsed}</span>`;
  });

  s = replaceCmd1(s, /\\cancel\b/, (inner) => `<span class="line-through opacity-75">${parseMathSyntax(inner)}</span>`);
  s = replaceCmd1(s, /\\(?:mathbf|textbf)\b/, (inner) => `<strong class="font-bold font-sans">${parseMathSyntax(inner)}</strong>`);
  s = replaceCmd1(s, /\\(?:mathit|textit)\b/, (inner) => `<em class="italic">${parseMathSyntax(inner)}</em>`);

  // Blackboard Bold for standard number sets
  const BB_MAP = {
    'A': '&#x1D538;', 'B': '&#x1D539;', 'C': '&#x2102;', 'D': '&#x1D53B;', 'E': '&#x1D53C;',
    'F': '&#x1D53D;', 'G': '&#x1D53E;', 'H': '&#x210D;', 'I': '&#x1D540;', 'J': '&#x1D541;',
    'K': '&#x1D542;', 'L': '&#x1D543;', 'M': '&#x1D544;', 'N': '&#x2115;', 'O': '&#x1D546;',
    'P': '&#x2119;', 'Q': '&#x211A;', 'R': '&#x211D;', 'S': '&#x1D54A;', 'T': '&#x1D54B;',
    'U': '&#x1D54C;', 'V': '&#x1D54D;', 'W': '&#x1D54E;', 'X': '&#x1D54F;', 'Y': '&#x1D550;',
    'Z': '&#x2124;'
  };
  s = s.replace(/\\mathbb\{([A-Z])\}/g, (m, ch) => BB_MAP[ch] || `<strong class="font-serif">${ch}</strong>`);
  s = s.replace(/\\mathbb\{([^{}]+)\}/g, '<strong class="font-serif">$1</strong>');

  // Calligraphic (e.g. \mathcal{P} for Power Set, \mathcal{L} for Laplace)
  const CAL_MAP = {
    'A': '&#x1D49C;', 'B': '&#x212C;', 'C': '&#x1D49E;', 'D': '&#x1D49F;', 'E': '&#x2130;',
    'F': '&#x2131;', 'G': '&#x1D4A2;', 'H': '&#x210B;', 'I': '&#x2110;', 'J': '&#x1D4A5;',
    'K': '&#x1D4A6;', 'L': '&#x2112;', 'M': '&#x2133;', 'N': '&#x1D4A9;', 'O': '&#x1D4AA;',
    'P': '&#x2118;', 'Q': '&#x1D4AC;', 'R': '&#x211B;', 'S': '&#x1D4AE;', 'T': '&#x1D4AF;',
    'U': '&#x1D4B0;', 'V': '&#x1D4B1;', 'W': '&#x1D4B2;', 'X': '&#x1D4B3;', 'Y': '&#x1D4B4;',
    'Z': '&#x1D4B5;'
  };
  s = s.replace(/\\mathcal\{([A-Za-z]+)\}/g, (m, txt) => {
    if (txt.length === 1 && CAL_MAP[txt]) return CAL_MAP[txt];
    return `<span class="italic font-serif">${txt}</span>`;
  });

  // Fraktur (e.g. \mathfrak{g})
  s = s.replace(/\\mathfrak\{([^{}]+)\}/g, '<span class="font-serif italic font-bold">$1</span>');

  // Standard Mathematical Functions (Trig, Log, Exp, Stats)
  const STD_FUNCS = [
    'sin', 'cos', 'tan', 'sec', 'csc', 'cot',
    'arcsin', 'arccos', 'arctan', 'arcsec', 'arccsc', 'arccot',
    'sinh', 'cosh', 'tanh', 'coth', 'sech', 'csch',
    'ln', 'log', 'exp', 'det', 'gcd', 'lcm', 'deg', 'dim', 'ker', 'hom',
    'min', 'max', 'sup', 'inf', 'lim', 'limsup', 'liminf', 'arg', 'argmax', 'argmin',
    'var', 'cov', 'corr', 'diag', 'rank', 'tr', 'trace', 'span', 'proj', 'comp', 'cis',
    'sgn', 'sign', 'erf', 'sinc'
  ];
  for (const fn of STD_FUNCS) {
    const re = new RegExp(`\\\\${fn}\\b`, 'g');
    s = s.replace(re, `<span class="font-sans font-normal mx-0.5">${fn}</span>`);
  }

  // Escaped underscores, thousands separators, and escaped dollar signs
  s = s.replace(/\\_/g, '&#95;');
  s = s.replace(/\{,\}/g, ',');
  s = s.replace(/\\\$/g, '$');

  // Negated relations (\not\subseteq, \not\equiv, etc.)
  s = s.replace(/\\not\s*\\subseteq\b/g, '&#x2288;');
  s = s.replace(/\\not\s*\\subset\b/g, '&#x2284;');
  s = s.replace(/\\not\s*\\supseteq\b/g, '&#x2289;');
  s = s.replace(/\\not\s*\\supset\b/g, '&#x2285;');
  s = s.replace(/\\not\s*\\equiv\b/g, '&#x2262;');
  s = s.replace(/\\not\s*\\in\b/g, '&notin;');
  s = s.replace(/\\not\s*\\sim\b/g, '&#x2241;');
  s = s.replace(/\\not\s*\\approx\b/g, '&#x2249;');
  s = s.replace(/\\not\s*\\leq?\b/g, '&#x2270;');
  s = s.replace(/\\not\s*\\geq?\b/g, '&#x2271;');
  s = s.replace(/\\not\s*=/g, '&ne;');

  // 14. Superscripts & Subscripts (with balanced braces): x^{2} / x^2, v_{0} / v_0
  s = replaceScriptBraces(s, '^', 'sup', parseMathSyntax);
  s = s.replace(/\^([0-9]+|[a-zA-Z])/g, '<sup>$1</sup>');
  s = replaceScriptBraces(s, '_', 'sub', parseMathSyntax);
  s = s.replace(/_([0-9]+|[a-zA-Z])/g, '<sub>$1</sub>');

  // Support LaTeX line breaks inside display math / matrices / aligned
  s = s.replace(/\\\\/g, '<br/>');

  // 15. Greek Letters & Math Symbols (exact command match avoids prefix collisions)
  const ALL_SYMBOLS = { ...GREEK_SYMBOLS, ...MATH_OPERATORS };
  s = s.replace(/\\([a-zA-Z]+|[,;:! ])/g, (m) => (ALL_SYMBOLS[m] !== undefined ? ALL_SYMBOLS[m] : m));
  s = s.replace(/~/g, '&nbsp;');

  // Set literal braces \{ ... \}
  s = s.replace(/\\\{/g, '{');
  s = s.replace(/\\\}/g, '}');

  return s;
}

/**
 * Formats Markdown and HTML inline rich text (Bold, Italic, Underline, Strikethrough, Code)
 */
export function formatRichText(str) {
  if (!str) return '';
  let text = String(str);

  // 1. Stash code blocks & inline code so formatting isn't applied inside code
  const codeTokens = [];
  text = text.replace(/`([^`\n]+?)`/g, (match, code) => {
    const idx = codeTokens.length;
    codeTokens.push(code);
    return `\x00CODE_${idx}\x00`;
  });

  // 2. Underline: <u>text</u>, <ins>text</ins>, __text__
  text = text.replace(/<u\b[^>]*>([\s\S]*?)<\/u>/gi, '<u class="math-underline">$1</u>');
  text = text.replace(/<ins\b[^>]*>([\s\S]*?)<\/ins>/gi, '<u class="math-underline">$1</u>');
  text = text.replace(/__(.+?)__/g, '<u class="math-underline">$1</u>');

  // 3. Bold + Italic combinations: ***text***, **_text_**, _**text**_
  text = text.replace(/\*\*\*(.+?)\*\*\*/g, '<strong class="math-bold"><em class="italic">$1</em></strong>');
  text = text.replace(/\*\*_(.+?)_\*\*/g, '<strong class="math-bold"><em class="italic">$1</em></strong>');
  text = text.replace(/_\*\*(.+?)\*\*_/g, '<strong class="math-bold"><em class="italic">$1</em></strong>');

  // 4. Bold: **text**, <b>text</b>, <strong>text</strong>
  text = text.replace(/\*\*(.+?)\*\*/g, '<strong class="math-bold">$1</strong>');
  text = text.replace(/<b\b[^>]*>([\s\S]*?)<\/b>/gi, '<strong class="math-bold">$1</strong>');
  text = text.replace(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi, '<strong class="math-bold">$1</strong>');

  // 5. Italic: *text*, _text_ (surrounded by spaces/boundary), <i>text</i>, <em>text</em>
  text = text.replace(/(?<!\*)\*(?!\*)([^\*\n]+?)(?<!\*)\*(?!\*)/g, '<em class="italic">$1</em>');
  text = text.replace(/(^|[\s(>])_([^_]+?)_([\s)<.,!?:;]|$)/g, '$1<em class="italic">$2</em>$3');
  text = text.replace(/<i\b[^>]*>([\s\S]*?)<\/i>/gi, '<em class="italic">$1</em>');
  text = text.replace(/<em\b[^>]*>([\s\S]*?)<\/em>/gi, '<em class="italic">$1</em>');

  // 6. Strikethrough: ~~text~~, <s>text</s>, <del>text</del>
  text = text.replace(/~~(.+?)~~/g, '<del class="math-strike">$1</del>');
  text = text.replace(/<s\b[^>]*>([\s\S]*?)<\/s>/gi, '<del class="math-strike">$1</del>');
  text = text.replace(/<del\b[^>]*>([\s\S]*?)<\/del>/gi, '<del class="math-strike">$1</del>');

  // 7. Restore code tokens
  text = text.replace(/\x00CODE_(\d+)\x00/g, (match, idx) => {
    const c = codeTokens[Number(idx)] || '';
    return `<code class="math-code">${c}</code>`;
  });

  return text;
}

/**
 * Scans an HTML string or DOM container, rendering $...$ as inline math, $$...$$ as block math,
 * and parsing Markdown/HTML inline formatting (Bold, Italic, Underline, Strikethrough, Code).
 */
export function renderMathInHtml(htmlString) {
  if (!htmlString) return '';
  let text = String(htmlString);

  // Step 1: Protect math formulas into placeholders before rich text processing
  const mathBlocks = [];
  // Support both $$...$$ and \[...\]
  text = text.replace(/(?:\$\$([\s\S]*?)\$\$|\\\[([\s\S]*?)\\\])/g, (match, tex1, tex2) => {
    const rawTex = (tex1 !== undefined ? tex1 : tex2) || '';
    const cleanTex = rawTex.replace(/<br\s*\/?>/gi, ' ').trim();
    const idx = mathBlocks.length;
    mathBlocks.push(cleanTex);
    return `\x00MATH_BLOCK_${idx}\x00`;
  });

  const mathInlines = [];
  // Support both $...$ (allowing escaped \$ inside) and \(...\)
  text = text.replace(/(?:(?<!\\)\$((?:\\\$|[^$\n])+?)(?<!\\)\$|\\\(([\s\S]*?)\\\))/g, (match, tex1, tex2) => {
    const rawTex = (tex1 !== undefined ? tex1 : tex2) || '';
    const cleanTex = rawTex.replace(/<br\s*\/?>/gi, ' ').trim();
    const idx = mathInlines.length;
    mathInlines.push(cleanTex);
    return `\x00MATH_INLINE_${idx}\x00`;
  });

  // Step 2: Parse rich text (Bold, Italic, Underline, Strikethrough, Code)
  text = formatRichText(text);

  // Step 3: Restore and render math formulas
  text = text.replace(/\x00MATH_BLOCK_(\d+)\x00/g, (match, idx) => {
    const tex = mathBlocks[Number(idx)];
    if (tex === undefined) return '';
    const rendered = parseMathSyntax(tex);
    return `<div class="math-block font-mono-math">${rendered}</div>`;
  });

  text = text.replace(/\x00MATH_INLINE_(\d+)\x00/g, (match, idx) => {
    const tex = mathInlines[Number(idx)];
    if (tex === undefined) return '';
    const rendered = parseMathSyntax(tex);
    return `<span class="math-inline font-mono-math">${rendered}</span>`;
  });

  // Unescape literal \$ outside math blocks
  text = text.replace(/\\\$/g, '$');

  return text;
}

/**
 * Helper to render math inside any DOM element
 */
export function renderMathInElement(domElement) {
  if (!domElement) return;
  domElement.innerHTML = renderMathInHtml(domElement.innerHTML);
}

/* =========================================================
   Mathematical Expression Compiler for Cartesian Functions
   ========================================================= */
export function compileMathExpression(exprStr) {
  if (!exprStr || typeof exprStr !== 'string' || !exprStr.trim()) {
    return () => NaN;
  }
  let clean = exprStr.trim()
    .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))')
    .replace(/\\sqrt\{([^{}]+)\}/g, 'Math.sqrt($1)')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/\|([^\|]+)\|/g, 'Math.abs($1)')
    .replace(/\babs\s*\(/g, 'Math.abs(')
    .replace(/\bsqrt\s*\(/g, 'Math.sqrt(')
    .replace(/\bcbrt\s*\(/g, 'Math.cbrt(')
    .replace(/\bsin\s*\(/g, 'Math.sin(')
    .replace(/\bcos\s*\(/g, 'Math.cos(')
    .replace(/\btan\s*\(/g, 'Math.tan(')
    .replace(/\bsec\s*\(([^)]+)\)/g, '(1/Math.cos($1))')
    .replace(/\bcsc\s*\(([^)]+)\)/g, '(1/Math.sin($1))')
    .replace(/\bcot\s*\(([^)]+)\)/g, '(1/Math.tan($1))')
    .replace(/\bln\s*\(/g, 'Math.log(')
    .replace(/\blog\s*\(/g, 'Math.log10(')
    .replace(/\bexp\s*\(/g, 'Math.exp(')
    .replace(/\bfloor\s*\(/g, 'Math.floor(')
    .replace(/\bceil\s*\(/g, 'Math.ceil(')
    .replace(/\bround\s*\(/g, 'Math.round(')
    .replace(/\bpi\b/gi, 'Math.PI')
    .replace(/\be\b(?![a-zA-Z0-9_])/g, 'Math.E')
    .replace(/(\d+)\s*([a-zA-Z(])/g, '$1*$2')
    .replace(/(\))\s*(\()/g, '$1*$2')
    .replace(/(\))\s*([a-zA-Z0-9])/g, '$1*$2')
    .replace(/([a-zA-Z0-9_]+)\s*\^\s*([a-zA-Z0-9_]+|\([^)]+\))/g, 'Math.pow($1, $2)')
    .replace(/\^\s*([0-9.]+)/g, '**$1');

  try {
    const fn = new Function('x', 'Math', `with(Math){ try { return (${clean}); } catch(e){ return NaN; } }`);
    return (x) => fn(x, Math);
  } catch (e) {
    return () => NaN;
  }
}

/* =========================================================
   SVG Cartesian Plane & Piecewise Function Generator
   ========================================================= */
export function renderCartesianPlaneSvg(block) {
  if (!block) return '';
  const xMin = Number(block.xMin) || -10;
  const xMax = Number(block.xMax) || 10;
  const yMin = Number(block.yMin) || -10;
  const yMax = Number(block.yMax) || 10;
  const gridStep = Number(block.gridStep) || 1;
  const width = 540;
  const height = 380;
  const pad = 40;

  const toSvgX = (x) => pad + ((x - xMin) / (xMax - xMin)) * (width - 2 * pad);
  const toSvgY = (y) => height - pad - ((y - yMin) / (yMax - yMin)) * (height - 2 * pad);

  // Background & Grid lines
  let gridPaths = '';
  let axisTicks = '';

  // Vertical grid & X ticks
  const xRange = xMax - xMin;
  const stepX = gridStep <= 0 ? 1 : gridStep;
  const firstX = Math.ceil(xMin / stepX) * stepX;
  for (let x = firstX; x <= xMax; x += stepX) {
    const sx = toSvgX(x);
    if (sx >= pad && sx <= width - pad) {
      gridPaths += `<line x1="${sx}" y1="${pad}" x2="${sx}" y2="${height - pad}" stroke="currentColor" class="text-slate-200 dark:text-slate-800/80" stroke-width="0.8" />`;
      if (x !== 0) {
        axisTicks += `<line x1="${sx}" y1="${toSvgY(0) - 3}" x2="${sx}" y2="${toSvgY(0) + 3}" stroke="currentColor" class="text-slate-400 dark:text-slate-600" stroke-width="1.2" />`;
        axisTicks += `<text x="${sx}" y="${Math.min(height - pad + 15, Math.max(pad + 12, toSvgY(0) + 14))}" text-anchor="middle" font-size="9" font-family="monospace" class="fill-slate-400 dark:fill-slate-500 font-bold">${x}</text>`;
      }
    }
  }

  // Horizontal grid & Y ticks
  const yRange = yMax - yMin;
  const stepY = gridStep <= 0 ? 1 : gridStep;
  const firstY = Math.ceil(yMin / stepY) * stepY;
  for (let y = firstY; y <= yMax; y += stepY) {
    const sy = toSvgY(y);
    if (sy >= pad && sy <= height - pad) {
      gridPaths += `<line x1="${pad}" y1="${sy}" x2="${width - pad}" y2="${sy}" stroke="currentColor" class="text-slate-200 dark:text-slate-800/80" stroke-width="0.8" />`;
      if (y !== 0) {
        axisTicks += `<line x1="${toSvgX(0) - 3}" y1="${sy}" x2="${toSvgX(0) + 3}" y2="${sy}" stroke="currentColor" class="text-slate-400 dark:text-slate-600" stroke-width="1.2" />`;
        axisTicks += `<text x="${Math.max(pad - 6, Math.min(width - pad - 12, toSvgX(0) - 8))}" y="${sy + 3}" text-anchor="end" font-size="9" font-family="monospace" class="fill-slate-400 dark:fill-slate-500 font-bold">${y}</text>`;
      }
    }
  }

  // Origin (0,0) Axes
  const axisX_Y = toSvgY(0);
  const axisY_X = toSvgX(0);

  let axesSvg = '';
  // X-Axis
  if (axisX_Y >= pad && axisX_Y <= height - pad) {
    axesSvg += `
      <line x1="${pad - 10}" y1="${axisX_Y}" x2="${width - pad + 15}" y2="${axisX_Y}" stroke="currentColor" class="text-slate-700 dark:text-slate-300" stroke-width="1.8" />
      <polygon points="${width - pad + 18},${axisX_Y} ${width - pad + 10},${axisX_Y - 4} ${width - pad + 10},${axisX_Y + 4}" class="fill-slate-700 dark:fill-slate-300" />
      <text x="${width - pad + 24}" y="${axisX_Y + 3.5}" font-size="11" font-weight="bold" class="fill-slate-800 dark:fill-slate-200 font-mono">x</text>
    `;
  }
  // Y-Axis
  if (axisY_X >= pad && axisY_X <= width - pad) {
    axesSvg += `
      <line x1="${axisY_X}" y1="${height - pad + 10}" x2="${axisY_X}" y2="${pad - 15}" stroke="currentColor" class="text-slate-700 dark:text-slate-300" stroke-width="1.8" />
      <polygon points="${axisY_X},${pad - 18} ${axisY_X - 4},${pad - 10} ${axisY_X + 4},${pad - 10}" class="fill-slate-700 dark:fill-slate-300" />
      <text x="${axisY_X - 2}" y="${pad - 22}" font-size="11" font-weight="bold" text-anchor="middle" class="fill-slate-800 dark:fill-slate-200 font-mono">y</text>
    `;
  }

  // Origin label
  if (axisX_Y >= pad && axisX_Y <= height - pad && axisY_X >= pad && axisY_X <= width - pad) {
    axesSvg += `<text x="${axisY_X - 6}" y="${axisX_Y + 12}" font-size="9" font-weight="bold" class="fill-slate-400 font-mono">0</text>`;
  }

  // Render Function Pieces
  const pieces = block.pieces || [];
  let curvesSvg = '';
  let endpointsSvg = '';
  let piecewiseFormulaItems = [];

  const defaultColors = ['#10b981', '#3b82f6', '#ec4899', '#8b5cf6', '#f59e0b', '#06b6d4'];

  pieces.forEach((piece, pIdx) => {
    const expr = piece.expr || 'x';
    const fn = compileMathExpression(expr);
    const pColor = piece.color || defaultColors[pIdx % defaultColors.length];
    const pStyle = piece.style || 'solid';
    const dashArray = pStyle === 'dashed' ? '6,4' : pStyle === 'dotted' ? '2,3' : 'none';

    const pMin = (piece.domainMin !== undefined && piece.domainMin !== null && piece.domainMin !== '' && !isNaN(piece.domainMin)) 
      ? Number(piece.domainMin) 
      : xMin;
    const pMax = (piece.domainMax !== undefined && piece.domainMax !== null && piece.domainMax !== '' && !isNaN(piece.domainMax)) 
      ? Number(piece.domainMax) 
      : xMax;

    const startInc = piece.minInclusive !== false;
    const endInc = piece.maxInclusive !== false;

    // Build math condition text for legend
    let conditionText = '';
    if (pMin > xMin && pMax < xMax) {
      conditionText = `${pMin} ${startInc ? '\\le' : '<'} x ${endInc ? '\\le' : '<'} ${pMax}`;
    } else if (pMin > xMin) {
      conditionText = `x ${startInc ? '\\ge' : '>'} ${pMin}`;
    } else if (pMax < xMax) {
      conditionText = `x ${endInc ? '\\le' : '<'} ${pMax}`;
    } else {
      conditionText = '\\text{for all } x';
    }
    piecewiseFormulaItems.push({ expr, conditionText, color: pColor });

    // Sample Curve Points
    const clampStart = Math.max(xMin, pMin);
    const clampEnd = Math.min(xMax, pMax);
    if (clampStart < clampEnd) {
      const samples = 240;
      const dx = (clampEnd - clampStart) / samples;
      let pathD = '';
      let isDrawing = false;
      let prevY = null;

      for (let i = 0; i <= samples; i++) {
        const cx = clampStart + i * dx;
        const cy = fn(cx);

        if (isNaN(cy) || !isFinite(cy) || cy < (yMin - yRange * 2) || cy > (yMax + yRange * 2)) {
          isDrawing = false;
          prevY = null;
          continue;
        }

        // Check for asymptote jump
        if (prevY !== null && Math.abs(cy - prevY) > yRange * 0.75) {
          isDrawing = false;
        }

        const sx = toSvgX(cx);
        const sy = toSvgY(cy);

        if (!isDrawing) {
          pathD += `M ${sx.toFixed(1)} ${sy.toFixed(1)} `;
          isDrawing = true;
        } else {
          pathD += `L ${sx.toFixed(1)} ${sy.toFixed(1)} `;
        }
        prevY = cy;
      }

      if (pathD) {
        curvesSvg += `<path d="${pathD.trim()}" fill="none" stroke="${pColor}" stroke-width="2.5" stroke-dasharray="${dashArray}" stroke-linecap="round" stroke-linejoin="round" />`;
      }
    }

    // Endpoints (Open ○ / Closed ● Circles)
    // 1. Start boundary
    if (pMin >= xMin && pMin <= xMax && piece.domainMin !== undefined && piece.domainMin !== null && piece.domainMin !== '') {
      const yStart = fn(pMin);
      if (!isNaN(yStart) && isFinite(yStart) && yStart >= (yMin - 0.5) && yStart <= (yMax + 0.5)) {
        const cx = toSvgX(pMin);
        const cy = toSvgY(yStart);
        if (startInc) {
          endpointsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="${pColor}" stroke="#ffffff" stroke-width="1.8" />`;
        } else {
          endpointsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${pColor}" stroke-width="2.2" />`;
        }
      }
    }

    // 2. End boundary
    if (pMax >= xMin && pMax <= xMax && piece.domainMax !== undefined && piece.domainMax !== null && piece.domainMax !== '') {
      const yEnd = fn(pMax);
      if (!isNaN(yEnd) && isFinite(yEnd) && yEnd >= (yMin - 0.5) && yEnd <= (yMax + 0.5)) {
        const cx = toSvgX(pMax);
        const cy = toSvgY(yEnd);
        if (endInc) {
          endpointsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="${pColor}" stroke="#ffffff" stroke-width="1.8" />`;
        } else {
          endpointsSvg += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="#ffffff" stroke="${pColor}" stroke-width="2.2" />`;
        }
      }
    }
  });

  // Piecewise Mathematical Definition Panel
  let definitionBox = '';
  if (piecewiseFormulaItems.length > 0) {
    definitionBox = `
      <div class="mt-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        <div class="font-bold text-slate-500 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1.5">
          <span class="w-2 h-2 rounded-full bg-tagsci-600"></span>
          Piecewise Definition:
        </div>
        <div class="space-y-1 font-mono-math">
          ${piecewiseFormulaItems.map(item => `
            <div class="flex items-center justify-between text-xs sm:text-sm py-0.5 border-b border-slate-100 dark:border-slate-800/60 last:border-0">
              <span class="font-bold" style="color: ${item.color}">${parseMathSyntax(item.expr)}</span>
              <span class="text-slate-500 text-[11px]">${parseMathSyntax('\\text{if } ' + item.conditionText)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="my-4 p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      ${block.title ? `<h4 class="font-black text-xs sm:text-sm text-slate-900 dark:text-white mb-1 flex items-center gap-2"><span class="w-2.5 h-2.5 rounded-full bg-tagsci-600"></span>${renderMathInHtml(block.title)}</h4>` : ''}
      ${block.caption ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 mb-3">${renderMathInHtml(block.caption)}</p>` : ''}
      
      <div class="w-full flex justify-center items-center bg-slate-50/70 dark:bg-slate-900/50 rounded-xl p-2 border border-slate-100 dark:border-slate-800/80 overflow-x-auto">
        <svg viewBox="0 0 ${width} ${height}" class="w-full max-w-lg h-auto select-none" xmlns="http://www.w3.org/2000/svg">
          <!-- Clip Region -->
          <defs>
            <clipPath id="plot-clip-${Math.random().toString(36).substring(2, 8)}">
              <rect x="${pad}" y="${pad}" width="${width - 2 * pad}" height="${height - 2 * pad}" />
            </clipPath>
          </defs>

          <!-- Grid Background -->
          <rect x="${pad}" y="${pad}" width="${width - 2 * pad}" height="${height - 2 * pad}" fill="transparent" />
          <g>${gridPaths}</g>
          <g>${axesSvg}</g>
          <g>${axisTicks}</g>
          <g>${curvesSvg}</g>
          <g>${endpointsSvg}</g>
        </svg>
      </div>

      ${definitionBox}
    </div>
  `;
}
