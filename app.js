const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const store = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const escapeHTML = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function addHistory(type, detail) {
  let h = store('lfHistory', []);
  h.unshift({ type, detail, when: new Date().toLocaleString() });
  save('lfHistory', h.slice(0, 60));
}

let user = null, currentPage = 'dashboard';

function paintAvatar(el, photo, name) {
  if (!el) return;
  if (photo) {
    el.innerHTML = `<img src="${photo}" alt="Profile picture">`;
    el.classList.add('has-photo');
  } else {
    el.textContent = (name || 'S').trim().charAt(0).toUpperCase();
    el.classList.remove('has-photo');
  }
}

/* ==================== AUTHENTICATION ==================== */
function authInit() {
  const setAuthMode = (register) => {
    $('#registerForm').classList.toggle('hidden', !register);
    $('#loginForm').classList.toggle('hidden', register);
    $('#authTitle').textContent = register ? 'Create Account' : 'Welcome Back!';
    $('#authSubtitle').textContent = register ? 'Create your student account to continue.' : 'Sign in to continue your journey.';
    $('#authSwitchText').textContent = register ? 'Already have an account?' : "Don't have an account?";
    $('#authSwitch').textContent = register ? 'Login here' : 'Register here';
    $('#authMessage').textContent = '';
  };

  $$('.eye-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetInput = $('#' + btn.dataset.target);
      if (!targetInput) return;
      const isHidden = targetInput.type === 'password';
      targetInput.type = isHidden ? 'text' : 'password';
      btn.textContent = isHidden ? '🙈' : '👁';
    });
  });

  $('#authSwitch').addEventListener('click', () => setAuthMode($('#registerForm').classList.contains('hidden')));

  $('#loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const users = store('lfUsers', []);
    const username = $('#loginUser').value.trim().toLowerCase();
    const password = $('#loginPass').value;
    const found = users.find(x => String(x.username).trim().toLowerCase() === username && x.password === password);
    if (!found) {
      $('#authMessage').textContent = 'Account not found or password is incorrect. Please register first or check your details.';
      return;
    }
    user = found;
    save('lfSession', found);
    startApp();
  });

  $('#registerForm').addEventListener('submit', e => {
    e.preventDefault();
    const users = store('lfUsers', []);
    const name = $('#regName').value.trim(), username = $('#regUser').value.trim(), password = $('#regPass').value;
    if (!name || !username || !password) { $('#authMessage').textContent = 'Please complete all required fields.'; return; }
    if (username.length < 3) { $('#authMessage').textContent = 'Username must contain at least 3 characters.'; return; }
    if (password.length < 4) { $('#authMessage').textContent = 'Password must contain at least 4 characters.'; return; }
    if (users.some(x => String(x.username).trim().toLowerCase() === username.toLowerCase())) {
      $('#authMessage').textContent = 'This username is already registered. Please choose another.';
      return;
    }
    const created = { name, username, password };
    users.push(created);
    save('lfUsers', users);
    user = created;
    save('lfSession', created);
    startApp();
  });

  setAuthMode(false);
}

/* ==================== NAVIGATION ==================== */
const pageInfo = {
  dashboard: ['Dashboard', "Let's explore the world of mathematics and logic."],
  numbers: ['Number Systems', 'Convert and understand values in different bases.'],
  propositional: ['Propositional Logic', 'Evaluate logical expressions and generate truth tables.'],
  predicate: ['Predicate Logic', 'Evaluate predicates and quantifiers over a selected domain.'],
  validity: ['Validity of Argument', 'Determine whether premises logically support a conclusion.'],
  practice: ['Practice Center', 'Try sample problems and receive instant feedback.'],
  quiz: ['Knowledge Quiz', 'Test your understanding of all four topics.'],
  progress: ['Learning Progress', 'Review your activity and quiz performance.'],
  history: ['Activity History', 'Review your recent computations and evaluations.'],
  profile: ['My Profile', 'View and update your student profile.'],
  about: ['About LogicForge', 'System background, objectives, modules, and developers.']
};

function startApp() {
  user = store('lfSession', user);
  $('#authScreen').classList.add('hidden');
  $('#app').classList.remove('hidden');
  $('#userName').textContent = user.name || user.username;
  paintAvatar($('#avatar'), user.photo, user.name || user.username);
  $('#logout').onclick = () => { localStorage.removeItem('lfSession'); location.reload(); };
  $$('a[data-page]').forEach(a => a.onclick = () => navigate(a.dataset.page));
  $('#topbarProfileBtn').onclick = () => navigate('profile');

  // Mobile sidebar controls
  $('#mobileMenuBtn').onclick = () => { $('#sidebar').classList.add('open'); $('#sidebarOverlay').classList.add('active'); };
  $('#closeSidebar').onclick = () => { $('#sidebar').classList.remove('open'); $('#sidebarOverlay').classList.remove('active'); };
  $('#sidebarOverlay').onclick = () => { $('#sidebar').classList.remove('open'); $('#sidebarOverlay').classList.remove('active'); };

  initFourmindAI();
  navigate('dashboard');
}

function navigate(p) {
  currentPage = p;
  $$('#navigation a').forEach(a => a.classList.toggle('active', a.dataset.page === p));
  $('#pageTitle').textContent = pageInfo[p][0];
  $('#pageSubtitle').textContent = pageInfo[p][1];
  $('#sidebar').classList.remove('open');
  $('#sidebarOverlay').classList.remove('active');
  ({ dashboard, numbers, propositional, predicate, validity, practice, quiz, progress, history, profile, about }[p] || dashboard)();
}

function render(s) {
  $('#view').innerHTML = s;
  $$('[data-go]').forEach(e => e.onclick = () => navigate(e.dataset.go));
}

/* ==================== PAGES ==================== */
function dashboard() {
  let h = store('lfHistory', []), scores = store('lfScores', []), best = scores.length ? Math.max(...scores.map(x => x.score)) : 0;
  render(`<section class="hero"><div class="eyebrow">MATHEMATICAL REASONING WORKSPACE</div><h1>Compute. Learn. Think.</h1><p>Explore number systems, logical expressions, predicates, and arguments through interactive mathematical tools — or ask <b>FOURMIND AI</b> with text or camera.</p></section><div class="module-grid">
<div class="module blue" data-go="numbers"><div><span class="num">01</span><span class="symbol">▦</span></div><div><h3>Number Systems</h3><p>Binary • Octal • Hex • Decimal</p></div></div>
<div class="module green" data-go="propositional"><div><span class="num">02</span><span class="symbol">∧</span></div><div><h3>Propositional Logic</h3><p>Logical operators • Truth tables</p></div></div>
<div class="module purple" data-go="predicate"><div><span class="num">03</span><span class="symbol">∀</span></div><div><h3>Predicate Logic</h3><p>Predicates • Quantifiers</p></div></div>
<div class="module orange" data-go="validity"><div><span class="num">04</span><span class="symbol">⚖</span></div><div><h3>Validity of Argument</h3><p>Premises • Conclusions</p></div></div></div>
<div class="section-head"><div><h3>Your Learning Progress</h3><p>Keep practicing to improve your results.</p></div></div><div class="progress-row"><div><div class="progress-label"><span class="trophy">🏆</span><div><b>Best quiz performance</b><div class="progress-track"><span style="width:${best}%"></span></div></div></div></div><div class="progress-percent">${best}%</div></div>
<div class="section-head"><div><h3>Quick access</h3><p>Continue learning with these activities.</p></div></div><div class="cards-2"><div class="panel"><h3>Practice Center</h3><p class="muted">Solve sample problems from your lessons.</p><button class="btn secondary" data-go="practice">Start Practice →</button></div><div class="panel"><h3>Knowledge Quiz</h3><p class="muted">Take a short quiz covering all four topics.</p><button class="btn secondary" data-go="quiz">Take Quiz →</button></div></div><div class="section-head"><div><h3>Activity overview</h3></div></div><div class="stat-grid"><div class="stat"><small>Activities completed</small><b>${h.length}</b></div><div class="stat"><small>Quizzes taken</small><b>${scores.length}</b></div><div class="stat"><small>Average quiz score</small><b>${scores.length ? Math.round(scores.reduce((a, x) => a + x.score, 0) / scores.length) : 0}%</b></div></div>`);
}

function numbers() {
  render(`<div class="cards-2"><section class="panel"><h3>Number System Converter</h3><p class="muted">Convert a whole number between Binary, Octal, Decimal, and Hexadecimal.</p><div class="field"><label>Enter number</label><input id="numValue" placeholder="Example: 101011"></div><div class="field-row"><div class="field"><label>From base</label><select id="fromBase"><option value="2">Binary (2)</option><option value="8">Octal (8)</option><option value="10">Decimal (10)</option><option value="16">Hexadecimal (16)</option></select></div><div class="field"><label>To base</label><select id="toBase"><option value="10">Decimal (10)</option><option value="2">Binary (2)</option><option value="8">Octal (8)</option><option value="16">Hexadecimal (16)</option></select></div></div><button class="btn primary" id="doConvert">Convert Number</button><div id="numResult" class="result muted">Your converted value and working will appear here.</div></section><aside class="panel"><h3>Number system guide</h3><div class="operator-chips"><span class="chip">Binary: 0–1</span><span class="chip">Octal: 0–7</span><span class="chip">Decimal: 0–9</span><span class="chip">Hex: 0–9, A–F</span></div><p class="hint">The converter validates digits for the selected base. It also displays the decimal equivalent and positional expansion.</p></aside></div>`);
  $('#doConvert').onclick = () => {
    let raw = $('#numValue').value.trim().toUpperCase(), b = +$('#fromBase').value, t = +$('#toBase').value;
    if (!raw) { $('#numResult').textContent = 'Please enter a number.'; return; }
    let n = parseInt(raw, b);
    if (!Number.isSafeInteger(n) || n < 0 || n.toString(b).toUpperCase() !== raw) {
      $('#numResult').innerHTML = '<span class="bad">Invalid number for the selected base. Check the allowed digits.</span>';
      return;
    }
    let converted = n.toString(t).toUpperCase(), digits = [...raw].reverse(), exp = digits.map((d, i) => `${parseInt(d, b)} × ${b}<sup>${i}</sup>`).reverse().join(' + ');
    $('#numResult').innerHTML = `<div class="eyebrow">CONVERSION RESULT</div><h2>${converted}</h2><b>${raw}<sub>${b}</sub> = ${converted}<sub>${t}</sub></b><p>Decimal value: <b>${n}</b></p><p class="hint">Positional expansion: ${exp} = ${n}</p>`;
    addHistory('Number conversion', `${raw} (base ${b}) → ${converted} (base ${t})`);
  };
}

function tokenize(s) {
  let out = [], i = 0;
  while (i < s.length) {
    let c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    let two = s.slice(i, i + 2);
    if (['->', '=>'].includes(two)) { out.push('→'); i += 2; continue; }
    if (['<->', '<=>'].includes(s.slice(i, i + 3))) { out.push('↔'); i += 3; continue; }
    if (c === '~' || c === '!') { out.push('¬'); i++; continue; }
    if (c === '&') { out.push('∧'); i++; continue; }
    if (c === '|') { out.push('∨'); i++; continue; }
    if (c === '(' || c === ')' || c === '¬' || c === '∧' || c === '∨' || c === '→' || c === '↔') { out.push(c); i++; continue; }
    if (/[pqr]/i.test(c)) { out.push(c.toLowerCase()); i++; continue; }
    throw Error('Unknown character: ' + c);
  }
  return out;
}

function parseExpr(input) {
  let tok = tokenize(input), i = 0;
  function atom() {
    let x = tok[i++];
    if (x === '¬') return { op: 'not', a: atom() };
    if (x === '(') { let n = iff(); if (tok[i++] !== ')') throw Error('Missing closing parenthesis.'); return n; }
    if (['p', 'q', 'r'].includes(x)) return { op: 'var', v: x };
    throw Error('Expected p, q, r, NOT, or ( .');
  }
  function and() { let n = atom(); while (tok[i] === '∧') { i++; n = { op: 'and', a: n, b: atom() }; } return n; }
  function or() { let n = and(); while (tok[i] === '∨') { i++; n = { op: 'or', a: n, b: and() }; } return n; }
  function cond() { let n = or(); if (tok[i] === '→') { i++; n = { op: 'imp', a: n, b: cond() }; } return n; }
  function iff() { let n = cond(); while (tok[i] === '↔') { i++; n = { op: 'iff', a: n, b: cond() }; } return n; }
  let tree = iff();
  if (i < tok.length) throw Error('Unexpected operator or variable: ' + tok[i]);
  return tree;
}

function evalTree(n, v) {
  switch (n.op) {
    case 'var': return !!v[n.v];
    case 'not': return !evalTree(n.a, v);
    case 'and': return evalTree(n.a, v) && evalTree(n.b, v);
    case 'or': return evalTree(n.a, v) || evalTree(n.b, v);
    case 'imp': return !evalTree(n.a, v) || evalTree(n.b, v);
    case 'iff': return evalTree(n.a, v) === evalTree(n.b, v);
  }
}

function varsIn(tree, setv = new Set()) {
  if (tree.op === 'var') setv.add(tree.v);
  if (tree.a) varsIn(tree.a, setv);
  if (tree.b) varsIn(tree.b, setv);
  return [...setv].sort();
}

function rowsFor(vars, fn) {
  return Array.from({ length: 2 ** vars.length }, (_, i) => {
    let v = {};
    vars.forEach((x, j) => v[x] = !!(i & (1 << (vars.length - j - 1))));
    return { v, out: fn(v) };
  });
}

function tableHTML(vars, rows, extra = 'Result') {
  return `<div class="table-wrap"><table><thead><tr>${vars.map(x => `<th>${x.toUpperCase()}</th>`).join('')}<th>${extra}</th></tr></thead><tbody>${rows.map(r => `<tr>${vars.map(x => `<td>${r.v[x] ? 'T' : 'F'}</td>`).join('')}<td><b>${r.out ? 'T' : 'F'}</b></td></tr>`).join('')}</tbody></table></div>`;
}

function propositional() {
  render(`<div class="cards-2"><section class="panel"><h3>Truth Table Generator</h3><p class="muted">Enter an expression using p, q, r and logical operators.</p><div class="field"><label>Logical expression</label><input id="expr" value="(p ∧ q) → r" placeholder="Example: (p AND q) -> r"></div><div class="operator-chips">${[['¬ NOT', '¬'], ['∧ AND', ' ∧ '], ['∨ OR', ' ∨ '], ['→ IF THEN', ' → '], ['↔ IFF', ' ↔ ']].map(x => `<span class="chip" data-ins="${x[1]}">${x[0]}</span>`).join('')}</div><p class="hint">You may type symbols (¬ ∧ ∨ → ↔) or use ~, &, |, ->, <->. Use parentheses. Variables: p, q, r.</p><button class="btn primary" id="makeTable">Generate Truth Table</button><div id="truthResult" class="result muted">Truth table will appear here.</div></section><aside class="panel"><h3>De Morgan's Laws</h3><p>Use the presets to compare both sides of each law.</p><button class="btn secondary full" id="dm1">Verify ¬(p ∧ q) ≡ ¬p ∨ ¬q</button><button class="btn secondary full" id="dm2">Verify ¬(p ∨ q) ≡ ¬p ∧ ¬q</button><div id="dmResult" class="result muted">Choose a law to verify equivalence.</div></aside></div>`);
  $$('[data-ins]').forEach(c => c.onclick = () => { $('#expr').value += c.dataset.ins; $('#expr').focus(); });
  $('#makeTable').onclick = () => {
    try {
      let tree = parseExpr($('#expr').value), vars = varsIn(tree);
      if (!vars.length) throw Error('Include at least one variable: p, q, or r.');
      let rows = rowsFor(vars, v => evalTree(tree, v));
      $('#truthResult').innerHTML = `<b>${escapeHTML($('#expr').value)}</b>${tableHTML(vars, rows)}`;
      addHistory('Truth table', $('#expr').value);
    } catch (e) { $('#truthResult').innerHTML = `<span class="bad">${escapeHTML(e.message)}</span>`; }
  };
  function verify(which) {
    let left = which === 1 ? '¬(p ∧ q)' : '¬(p ∨ q)', right = which === 1 ? '¬p ∨ ¬q' : '¬p ∧ ¬q', a = parseExpr(left), b = parseExpr(right), vars = ['p', 'q'], rs = rowsFor(vars, v => ({ a: evalTree(a, v), b: evalTree(b, v) })), same = rs.every(x => x.out.a === x.out.b);
    $('#dmResult').innerHTML = `<b class="good">${same ? 'Equivalent expressions ✓' : 'Not equivalent'}</b><table><thead><tr><th>p</th><th>q</th><th>${left}</th><th>${right}</th></tr></thead><tbody>${rs.map(x => `<tr><td>${x.v.p ? 'T' : 'F'}</td><td>${x.v.q ? 'T' : 'F'}</td><td>${x.out.a ? 'T' : 'F'}</td><td>${x.out.b ? 'T' : 'F'}</td></tr>`).join('')}</tbody></table>`;
    addHistory('De Morgan verification', `Law ${which}: ${same ? 'equivalent' : 'not equivalent'}`);
  }
  $('#dm1').onclick = () => verify(1);
  $('#dm2').onclick = () => verify(2);
}

function predicate() {
  render(`<div class="cards-2"><section class="panel"><h3>Predicate & Quantifier Evaluator</h3><p class="muted">Choose a finite numeric domain and evaluate P(x) using a quantifier.</p><div class="field"><label>Domain (comma-separated values)</label><input id="domain" value="1, 2, 3, 4, 5"></div><div class="field"><label>Predicate P(x)</label><select id="pred"><option value="even">x is even</option><option value="odd">x is odd</option><option value="positive">x is positive</option><option value="negative">x is negative</option><option value="gt">x is greater than 2</option><option value="lt">x is less than 5</option><option value="div3">x is divisible by 3</option><option value="eq">x equals 3</option></select></div><div class="field"><label>Quantifier</label><select id="quant"><option value="all">Universal (∀x P(x))</option><option value="some">Existential (∃x P(x))</option></select></div><button class="btn primary" id="evalPred">Evaluate Predicate</button><div id="predResult" class="result muted">Evaluation will appear here.</div></section><aside class="panel"><h3>Quantifier guide</h3><div class="operator-chips"><span class="chip">∀ For all</span><span class="chip">∃ There exists</span><span class="chip">P(x) Predicate</span></div><p><b>Universal (∀):</b> True only if every value in the domain satisfies P(x).</p><p><b>Existential (∃):</b> True if at least one value in the domain satisfies P(x).</p></aside></div>`);
  $('#evalPred').onclick = () => {
    let raw = $('#domain').value.split(',').map(x => x.trim());
    if (!raw.length || raw.some(x => x === '' || !Number.isFinite(Number(x)))) {
      $('#predResult').innerHTML = '<span class="bad">Enter a valid numeric domain, separated by commas.</span>';
      return;
    }
    let vals = raw.map(Number), kind = $('#pred').value, fn = x => ({ even: x % 2 === 0, odd: x % 2 !== 0, positive: x > 0, negative: x < 0, gt: x > 2, lt: x < 5, div3: x % 3 === 0, eq: x === 3 })[kind], res = vals.map(x => ({ x, ok: fn(x) })), all = $('#quant').value === 'all', answer = all ? res.every(x => x.ok) : res.some(x => x.ok);
    $('#predResult').innerHTML = `<b class="${answer ? 'good' : 'bad'}">${all ? '∀x P(x)' : '∃x P(x)'} = ${answer ? 'TRUE' : 'FALSE'}</b><table><thead><tr><th>x</th><th>P(x)</th></tr></thead><tbody>${res.map(x => `<tr><td>${x.x}</td><td>${x.ok ? 'T' : 'F'}</td></tr>`).join('')}</tbody></table><p class="hint">${all ? 'Every domain element must satisfy the predicate.' : 'At least one domain element must satisfy the predicate.'}</p>`;
    addHistory('Predicate evaluation', `${all ? '∀' : '∃'} ${kind} over {${vals.join(', ')}} = ${answer}`);
  };
}

function validity() {
  render(`<div class="cards-2"><section class="panel"><h3>Argument Validity Checker</h3><p class="muted">Enter premises and a conclusion using p, q, r and logical symbols. One premise per line.</p><div class="field"><label>Premises</label><textarea id="premises" rows="4" placeholder="p -> q&#10;p">p → q
p</textarea></div><div class="field"><label>Conclusion</label><input id="conclusion" value="q" placeholder="Enter conclusion"></div><button class="btn primary" id="checkValid">Check Argument</button><div id="validResult" class="result muted">The validity result and counterexamples will appear here.</div></section><aside class="panel"><h3>How the checker decides</h3><p>An argument is valid when there is no possible truth-value row where all premises are true and the conclusion is false.</p><p class="hint">Example: p → q, p ∴ q (Modus Ponens).</p></aside></div>`);
  $('#checkValid').onclick = () => {
    try {
      let ps = $('#premises').value.split('\n').map(x => x.trim()).filter(Boolean);
      if (!ps.length) throw Error('Enter at least one premise.');
      let trees = ps.map(parseExpr), con = parseExpr($('#conclusion').value), vars = [...new Set([...trees.flatMap(t => varsIn(t)), ...varsIn(con)])].sort();
      if (!vars.length) throw Error('Enter expressions using p, q, or r.');
      if (vars.length > 3) throw Error('This version supports up to three variables (p, q, r).');
      let rs = rowsFor(vars, v => ({ prem: trees.map(t => evalTree(t, v)), con: evalTree(con, v) })), counter = rs.filter(x => x.out.prem.every(Boolean) && !x.out.con), valid = counter.length === 0;
      let tbl = `<table><thead><tr>${vars.map(x => `<th>${x.toUpperCase()}</th>`).join('')}<th>All premises</th><th>Conclusion</th></tr></thead><tbody>${rs.map(x => `<tr>${vars.map(v => `<td>${x.v[v] ? 'T' : 'F'}</td>`).join('')}<td>${x.out.prem.every(Boolean) ? 'T' : 'F'}</td><td>${x.out.con ? 'T' : 'F'}</td></tr>`).join('')}</tbody></table>`;
      $('#validResult').innerHTML = `<h2 class="${valid ? 'good' : 'bad'}">${valid ? 'VALID ✓' : 'INVALID ✕'}</h2><p>${valid ? 'No counterexample exists.' : 'Counterexample rows show all premises true and the conclusion false.'}</p>${counter.length ? `<p class="hint">Counterexample(s): ${counter.map(x => vars.map(v => `${v.toUpperCase()}=${x.v[v] ? 'T' : 'F'}`).join(', ')).join(' | ')}</p>` : ''}${tbl}`;
      addHistory('Argument validity', valid ? 'Valid argument' : 'Invalid argument');
    } catch (e) { $('#validResult').innerHTML = `<span class="bad">${escapeHTML(e.message)}</span>`; }
  };
}

function practice() {
  let tasks = [
    { q: 'Convert decimal 13 to binary.', a: '1101', ex: '13 ÷ 2 remainders give 1101.' },
    { q: 'If p = T and q = F, what is p ∧ q?', a: 'f', ex: 'Conjunction is true only when both values are true.' },
    { q: 'What does ∃ mean?', a: 'there exists', ex: 'Existential quantifier means at least one element satisfies the predicate.' },
    { q: 'When is p → q false?', a: 'p true q false', ex: 'A conditional is false only when p is true and q is false.' }
  ];
  let i = 0;
  render(`<section class="panel" style="max-width:850px"><div class="eyebrow">QUICK PRACTICE</div><h3 id="pracQuestion">${tasks[0].q}</h3><div class="field"><label>Your answer</label><input id="pracAnswer" placeholder="Type your answer"></div><button class="btn primary" id="checkPrac">Check Answer</button><div id="pracFeedback" class="result muted">Answer the question to see feedback.</div><button class="btn secondary" id="nextPrac" style="margin-top:12px">Next Question →</button><p class="hint" id="pracCount">Question 1 of ${tasks.length}</p></section>`);
  function show() { let t = tasks[i]; $('#pracQuestion').textContent = t.q; $('#pracAnswer').value = ''; $('#pracFeedback').textContent = 'Answer the question to see feedback.'; $('#pracCount').textContent = `Question ${i + 1} of ${tasks.length}`; }
  $('#checkPrac').onclick = () => {
    let a = $('#pracAnswer').value.trim().toLowerCase(), t = tasks[i], ok = a === t.a || (i === 1 && a === 'false') || (i === 2 && a.includes('exist')) || (i === 3 && a.includes('true') && a.includes('false'));
    $('#pracFeedback').innerHTML = `<b class="${ok ? 'good' : 'bad'}">${ok ? 'Correct!' : 'Not quite.'}</b><p>${t.ex}</p>`;
    addHistory('Practice', `${t.q} — ${ok ? 'correct' : 'review needed'}`);
  };
  $('#nextPrac').onclick = () => { i = (i + 1) % tasks.length; show(); };
}

const quizQs = [
  ['What is decimal 10 in binary?', ['1010', '1001', '1100'], 0],
  ['Which symbol means conjunction?', ['∨', '∧', '¬'], 1],
  ['What does ∀ represent?', ['There exists', 'For all', 'Not'], 1],
  ['When is p → q false?', ['p=T, q=F', 'p=F, q=T', 'p=F, q=F'], 0],
  ['An argument is valid if…', ['Conclusion is always true', 'No true-premise/false-conclusion row exists', 'All variables are true'], 1],
  ['What does ∃ mean?', ['There exists', 'For all', 'If and only if'], 0]
];

function quiz() {
  render(`<section class="panel" style="max-width:900px"><div class="section-head"><div><h3>LogicForge Knowledge Quiz</h3><p>Six questions from the four major topics.</p></div><span class="chip">6 questions</span></div><form id="quizForm">${quizQs.map((q, i) => `<div class="question"><b>${i + 1}. ${q[0]}</b>${q[1].map((a, j) => `<label><input type="radio" name="q${i}" value="${j}">${a}</label>`).join('')}</div>`).join('')}<button class="btn primary" style="margin-top:18px">Submit Quiz</button></form><div id="quizResult" class="result muted">Your score will appear here after submission.</div></section>`);
  $('#quizForm').onsubmit = e => {
    e.preventDefault();
    let score = 0;
    quizQs.forEach((q, i) => { let a = $(`input[name="q${i}"]:checked`); if (a && +a.value === q[2]) score++; });
    let pct = Math.round(score / quizQs.length * 100), s = store('lfScores', []);
    s.push({ score: pct, when: new Date().toLocaleString() });
    save('lfScores', s);
    $('#quizResult').innerHTML = `<h2>${score}/${quizQs.length} (${pct}%)</h2><b class="${pct >= 70 ? 'good' : 'bad'}">${pct >= 70 ? 'Well done!' : 'Keep practicing!'}</b><p>You can retake the quiz to improve your score.</p>`;
    addHistory('Quiz', `${score}/${quizQs.length} (${pct}%)`);
  };
}

function progress() {
  let s = store('lfScores', []), h = store('lfHistory', []), avg = s.length ? Math.round(s.reduce((a, x) => a + x.score, 0) / s.length) : 0, best = s.length ? Math.max(...s.map(x => x.score)) : 0;
  render(`<div class="stat-grid"><div class="stat"><small>Activities completed</small><b>${h.length}</b></div><div class="stat"><small>Quizzes taken</small><b>${s.length}</b></div><div class="stat"><small>Average quiz score</small><b>${avg}%</b></div></div><section class="panel" style="margin-top:17px"><h3>Best quiz performance</h3><h2>${best}%</h2><div class="progress-track"><span style="width:${best}%"></span></div><p class="hint">Your scores and activity are saved in this browser.</p></section><section class="panel" style="margin-top:17px"><h3>Recent quiz scores</h3>${s.length ? s.slice(-8).reverse().map(x => `<div class="history-item"><b>${x.score}%</b><small>${escapeHTML(x.when)}</small></div>`).join('') : '<p class="muted">No quiz scores yet. Take the Knowledge Quiz to begin.</p>'}</section>`);
}

function history() {
  let h = store('lfHistory', []);
  render(`<section class="panel"><div class="section-head"><div><h3>Recent activity</h3><p>${h.length} saved activities</p></div><button class="btn secondary" id="clearHistory">Clear History</button></div>${h.length ? h.map(x => `<div class="history-item"><b>${escapeHTML(x.type)}</b><div class="muted">${escapeHTML(x.detail)}</div><small>${escapeHTML(x.when)}</small></div>`).join('') : '<p class="muted">No activity recorded yet.</p>'}</section>`);
  $('#clearHistory').onclick = () => { save('lfHistory', []); history(); };
}

const schoolSuggestions = [
  "ABE International Business College - Cainta", "ABE International Business College - Quezon", "ABE International College of Business and Accountancy",
  "ACLC College - Tacloban", "ACLC College of Manila", "ACLC College of Ormoc City", "Adamson University", "Adventist University of the Philippines",
  "Angeles University Foundation", "Ateneo de Davao University", "Ateneo de Manila University", "Ateneo de Naga University", "Ateneo de Zamboanga University",
  "Batangas State University", "Benguet State University", "Bicol University", "Biliran Province State University", "Bohol Island State University",
  "Bulacan State University", "Camarines Norte State College", "Camarines Sur Polytechnic Colleges", "Caraga State University", "Catanduanes State University",
  "Cavite State University", "Cebu Doctors' University", "Cebu Institute of Medicine", "Cebu Institute of Technology - University", "Cebu Normal University",
  "Cebu Technological University", "Central Bicol State University of Agriculture", "Central Luzon State University", "Central Mindanao University",
  "Central Philippine University", "Colegio de San Juan de Letran", "Davao del Norte State College", "Davao Oriental State University",
  "De La Salle University", "De La Salle University - Dasmariñas", "Don Honorio Ventura State University", "Don Mariano Marcos Memorial State University",
  "Eastern Samar State University", "Eastern Visayas State University", "Emilio Aguinaldo College", "Eulogio 'Amang' Rodriguez Institute of Science and Technology",
  "Far Eastern University", "Far Eastern University - Institute of Technology", "Father Saturnino Urios University", "Foundation University",
  "Guimaras State University", "Holy Angel University", "Holy Cross of Davao College", "Holy Name University", "Ilocos Sur Polytechnic State College",
  "Iloilo Science and Technology University", "Isabela State University", "J.H. Cerilles State College", "Jose Rizal University", "Kalinga State University",
  "Laguna State Polytechnic University", "Leyte Normal University", "Liceo de Cagayan University", "Lyceum of the Philippines University",
  "Mandaue City College", "Mapúa University", "Mariano Marcos State University", "Marinduque State University", "Mindanao State University",
  "Misamis University", "National Teachers College", "National University", "Negros Oriental State University", "New Era University",
  "Northwest Samar State University", "Northwestern University", "Notre Dame of Dadiangas University", "Notre Dame of Marbel University",
  "Nueva Ecija University of Science and Technology", "Nueva Vizcaya State University", "Our Lady of Fatima University", "Palawan State University",
  "Pampanga State Agricultural University", "Pangasinan State University", "Partido State University", "Philippine Christian University",
  "Philippine Normal University", "Philippine Women's University", "Polytechnic University of the Philippines", "President Ramon Magsaysay State University",
  "Quezon City University", "Quirino State University", "Rizal Technological University", "Romblon State University", "Saint Louis University",
  "Saint Mary's University", "Saint Paul University Philippines", "Samar State University", "San Beda University", "San Sebastian College-Recoletos",
  "Silliman University", "Siquijor State College", "Southern Luzon State University", "Southwestern University PHINMA",
  "St. Cecilia's College - Cebu, Inc.", "Sultan Kudarat State University", "Surigao del Norte State University", "Surigao del Sur State University",
  "Talisay City College", "Tarlac Agricultural University", "Tarlac State University", "Technological Institute of the Philippines",
  "Technological University of the Philippines", "Trinity University of Asia", "University of Antique", "University of Asia and the Pacific",
  "University of Baguio", "University of Batangas", "University of Bohol", "University of Cebu", "University of Eastern Philippines",
  "University of Iloilo", "University of Makati", "University of Mindanao", "University of Negros Occidental - Recoletos",
  "University of Nueva Caceres", "University of Perpetual Help System DALTA", "University of Rizal System", "University of San Agustin",
  "University of San Carlos", "University of San Jose-Recoletos", "University of Santo Tomas", "University of Southeastern Philippines",
  "University of Southern Mindanao", "University of St. La Salle", "University of the Cordilleras", "University of the East - Manila",
  "University of the Philippines Baguio", "University of the Philippines Cebu", "University of the Philippines Diliman",
  "University of the Philippines Los Baños", "University of the Philippines Manila", "University of the Philippines Mindanao",
  "University of the Philippines Visayas", "University of the Visayas", "Visayas State University", "Wesleyan University-Philippines",
  "West Visayas State University", "Western Mindanao State University", "Western Philippines University",
  "Xavier University - Ateneo de Cagayan", "Zamboanga Peninsula Polytechnic State University"
];

function profile() {
  render(`<section class="panel profile-panel" style="max-width:760px">
<div class="profile-photo-area">
 <div class="avatar profile-avatar" id="profileAvatar">${escapeHTML((user.name || user.username)[0].toUpperCase())}</div>
 <div class="profile-photo-actions">
  <h3>Student Profile</h3><p class="muted">Manage your personal information and profile picture.</p>
  <label class="btn secondary upload-photo-btn" for="profilePhotoInput">＋ Add / Change Picture</label>
  <input id="profilePhotoInput" type="file" accept="image/png,image/jpeg,image/webp" hidden>
  <button class="link-btn remove-photo-btn" type="button" id="removeProfilePhoto">Remove picture</button>
  <p class="hint">Choose a JPG, PNG, or WEBP image. The picture is saved in this browser.</p>
 </div>
</div>
<div class="field"><label>Full name</label><input id="profileName" value="${escapeHTML(user.name || '')}" placeholder="Enter your full name"></div>
<div class="field"><label>Username</label><input value="${escapeHTML(user.username)}" disabled></div>
<div class="field"><label>School / College / University / Institution</label><input id="profileSchool" list="schoolOptions" value="${escapeHTML(user.school || '')}" placeholder="Search or type your institution name"><datalist id="schoolOptions">${schoolSuggestions.map(s => `<option value="${escapeHTML(s)}"></option>`).join('')}</datalist></div>
<div class="field-row"><div class="field"><label>Institution classification</label><select id="profileSchoolType"><option value="">Select classification</option><option value="Public / Government">Public / Government</option><option value="Private">Private</option><option value="Local College / University (LUC)">Local College / University (LUC)</option><option value="Other / Not sure">Other / Not sure</option></select></div><div class="field"><label>Region</label><select id="profileRegion"><option value="">Select region</option>${["NCR", "CAR", "Region I - Ilocos Region", "Region II - Cagayan Valley", "Region III - Central Luzon", "Region IV-A - CALABARZON", "MIMAROPA", "Region V - Bicol Region", "Region VI - Western Visayas", "Region VII - Central Visayas", "Region VIII - Eastern Visayas", "Region IX - Zamboanga Peninsula", "Region X - Northern Mindanao", "Region XI - Davao Region", "Region XII - SOCCSKSARGEN", "Region XIII - Caraga", "BARMM", "Negros Island Region"].map(r => `<option value="${r}">${r}</option>`).join('')}</select></div></div>
<div class="field"><label>Campus / Branch (optional)</label><input id="profileCampus" value="${escapeHTML(user.campus || '')}" placeholder="Enter campus or branch"></div>
<button class="btn primary" id="saveProfile">Save Profile</button><div id="profileMsg" class="message"></div></section>`);
  paintAvatar($('#profileAvatar'), user.photo, user.name || user.username);
  $('#profileSchoolType').value = user.schoolType || '';
  $('#profileRegion').value = user.region || '';
  $('#profilePhotoInput').onchange = async e => {
    const file = e.target.files && e.target.files[0]; if (!file) return;
    try {
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      user.photo = data;
      paintAvatar($('#profileAvatar'), user.photo, user.name || user.username);
      $('#profileMsg').textContent = 'Picture selected. Click Save Profile to keep your changes.';
    } catch { $('#profileMsg').textContent = 'Could not read image.'; }
  };
  $('#removeProfilePhoto').onclick = () => { user.photo = ''; paintAvatar($('#profileAvatar'), '', user.name || user.username); $('#profileMsg').textContent = 'Picture removed. Click Save Profile to confirm.'; };
  $('#saveProfile').onclick = () => {
    let name = $('#profileName').value.trim(); if (!name) { $('#profileMsg').textContent = 'Name cannot be empty.'; return; }
    user = { ...user, name, school: $('#profileSchool').value.trim(), schoolType: $('#profileSchoolType').value, region: $('#profileRegion').value, campus: $('#profileCampus').value.trim() };
    save('lfSession', user);
    save('lfUsers', store('lfUsers', []).map(x => x.username === user.username ? user : x));
    $('#userName').textContent = name;
    paintAvatar($('#avatar'), user.photo, name);
    paintAvatar($('#profileAvatar'), user.photo, name);
    $('#profileMsg').textContent = 'Profile updated successfully.';
  };
}

function about() {
  const devs = [
    { name: 'Uy, Hanz Jesury', role: 'BSIT2A • Group 5', img: 'dev-uy.png' },
    { name: 'Ubal Goldwin', role: 'BSIT2A • Group 5', img: 'dev-ubal.png' },
    { name: 'Solatorio, John Wave', role: 'BSIT2A • Group 5', img: 'dev-solatorio.png' },
    { name: 'Tañedo, Carlo', role: 'BSIT2A • Group 5', img: 'dev-tanedo.png' }
  ];

  render(`<section class="panel" style="max-width:980px">
<div class="eyebrow">SYSTEM OVERVIEW</div>
<h2>About LogicForge: Mathematical Reasoning System</h2>
<p class="muted">LogicForge is an interactive learning workspace built to explore discrete mathematics, formal logic, and AI-assisted problem scanning.</p>
<div class="cards-2" style="margin-top:18px">
  <div class="panel" style="background:#0a1d38">
    <h3>System Background & Objectives</h3>
    <p class="muted">Designed for foundational computing and mathematics coursework so learners can verify concepts step by step.</p>
    <p class="hint">• Convert numbers across Binary (2), Octal (8), Decimal (10), and Hexadecimal (16).</p>
    <p class="hint">• Generate truth tables and verify De Morgan's Laws.</p>
    <p class="hint">• Evaluate Universal (∀) and Existential (∃) quantifiers.</p>
    <p class="hint">• Check argument validity and scan problems via FOURMIND AI.</p>
  </div>
  <div class="panel" style="background:#0a1d38">
    <h3>Core Modules & FOURMIND AI</h3>
    <p class="muted">Integrated workspace tools with camera OCR & conversational AI support.</p>
    <p class="hint"><b>01 Number Systems:</b> Base converter & positional expansion</p>
    <p class="hint"><b>02 Propositional Logic:</b> Truth tables & De Morgan verifiers</p>
    <p class="hint"><b>03 Predicate Logic:</b> Domain & quantifier evaluator</p>
    <p class="hint"><b>04 Validity of Argument:</b> Premise & conclusion checker</p>
    <p class="hint"><b>FOURMIND AI:</b> Chat & Take Picture problem solver</p>
  </div>
</div>
<div class="panel" style="background:#0a1d38;margin-top:18px">
  <div class="eyebrow">GROUP 5 • BSIT2A</div>
  <h3>LOGICFORGE DEVELOPERS</h3>
  <p class="muted">LOGICFORGE DEVELOPERS come from BSIT2A, Group number 5. They developed this system for their final output in Logic, course code HUM1, at St. Cecilia's College - Cebu, Inc.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:14px;margin-top:16px">
    ${devs.map((d, idx) => `
      <div style="background:#10274b;border:1px solid #24466e;border-radius:14px;padding:14px;text-align:center">
        <img src="${d.img}" alt="${escapeHTML(d.name)}" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'" style="width:92px;height:92px;border-radius:50%;object-fit:cover;border:2px solid #39d6f4;margin:0 auto 10px;display:block">
        <div style="display:none;width:92px;height:92px;border-radius:50%;place-items:center;background:linear-gradient(135deg,#1684ff,#39d6f4);font-weight:800;font-size:26px;margin:0 auto 10px">${escapeHTML(d.name.charAt(0))}</div>
        <div class="eyebrow" style="margin-bottom:4px">MEMBER ${idx + 1}</div>
        <b style="display:block;font-size:14px">${escapeHTML(d.name)}</b>
        <small class="muted" style="display:block;margin-top:3px">${escapeHTML(d.role)}</small>
      </div>
    `).join('')}
  </div>
</div>
</section>`);
}

/* ==================== FOURMIND AI (CHAT + CAMERA / IMAGE OCR) ==================== */
let cameraStream = null;
let fourmindInitialized = false;

function initFourmindAI() {
  if (fourmindInitialized) return;
  fourmindInitialized = true;

  const drawer = $('#fourmindDrawer');
  const toggleBtn = $('#fourmindToggle');
  const closeBtn = $('#fourmindClose');
  const msgFeed = $('#fourmindMessages');
  const form = $('#fourmindForm');
  const input = $('#fourmindInput');
  const camPanel = $('#cameraPanel');
  const video = $('#cameraVideo');
  const canvas = $('#cameraCanvas');

  toggleBtn.onclick = () => drawer.classList.toggle('hidden');
  closeBtn.onclick = () => { stopCamera(); drawer.classList.add('hidden'); };

  $$('.ai-chip').forEach(chip => {
    chip.onclick = () => handleFourmindPrompt(chip.dataset.prompt);
  });

  form.onsubmit = e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    handleFourmindPrompt(text);
  };

  $('#openCameraBtn').onclick = async () => {
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      video.srcObject = cameraStream;
      camPanel.classList.remove('hidden');
    } catch {
      appendAIMsg('bot', 'Unable to access the camera or no camera found. You can use <b>Upload Photo</b> instead!');
    }
  };

  $('#closeCameraBtn').onclick = () => stopCamera();

  $('#captureSnapBtn').onclick = () => {
    if (!video.videoWidth) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/png');
    stopCamera();
    processScannedImage(dataUrl);
  };

  $('#aiImageUpload').onchange = e => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => processScannedImage(reader.result);
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  function stopCamera() {
    if (cameraStream) {
      cameraStream.getTracks().forEach(t => t.stop());
      cameraStream = null;
    }
    camPanel.classList.add('hidden');
  }

  function appendAIMsg(sender, htmlContent) {
    const div = document.createElement('div');
    div.className = `ai-msg ${sender}`;
    div.innerHTML = sender === 'bot' ? `<strong>FOURMIND AI</strong><div>${htmlContent}</div>` : htmlContent;
    msgFeed.appendChild(div);
    msgFeed.scrollTop = msgFeed.scrollHeight;
    return div;
  }

  async function processScannedImage(imageDataUrl) {
    appendAIMsg('user', `<div>Scanned problem image:</div><img class="chat-snap" src="${imageDataUrl}" alt="Scanned problem" />`);
    const statusBubble = appendAIMsg('bot', '🔍 Scanning text and symbols from the image...');

    try {
      if (typeof Tesseract === 'undefined') {
        statusBubble.innerHTML = `<strong>FOURMIND AI</strong><div>OCR scanner is not loaded yet (check your connection for the CDN). You can type the expression here instead!</div>`;
        return;
      }
      const { data: { text } } = await Tesseract.recognize(imageDataUrl, 'eng');
      const cleaned = text.replace(/\s+/g, ' ').trim();
      if (!cleaned) {
        statusBubble.innerHTML = `<strong>FOURMIND AI</strong><div>No clear text was detected in the image. Try capturing closer under good lighting!</div>`;
        return;
      }
      statusBubble.innerHTML = `<strong>FOURMIND AI</strong><div><b>Detected text:</b> <code>${escapeHTML(cleaned)}</code></div>`;
      addHistory('FOURMIND AI Scan', cleaned);
      generateSmartReply(cleaned);
    } catch {
      statusBubble.innerHTML = `<strong>FOURMIND AI</strong><div>There was an error scanning the image. Please try again or type the problem directly.</div>`;
    }
  }

  function handleFourmindPrompt(text) {
    appendAIMsg('user', escapeHTML(text));
    generateSmartReply(text);
  }

  function generateSmartReply(raw) {
    const trimmed = raw.trim();
    const q = trimmed.toLowerCase();
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const firstName = (user && (user.name || user.username)) ? (user.name || user.username).split(' ')[0] : 'friend';

    // 1. Greetings
    if (/^(hi|hello|hey|yo|sup|kumusta|musta|oy|uy|good morning|good afternoon|good evening|maayong buntag|maayong hapon|maayong gabii)[!.?]*$/i.test(q)) {
      appendAIMsg('bot', pick([
        `Hey ${escapeHTML(firstName)}! 👋 How's your day going? Ready to solve some problems, chat, or hear a joke?`,
        `Hello ${escapeHTML(firstName)}! 😊 What's on your mind today — math & logic, random stories, or a quick study break?`,
        `Yo ${escapeHTML(firstName)}! ✨ I'm right here. Tell me anything or drop a problem to solve!`
      ]));
      return;
    }

    // 2. Who are you / capabilities
    if (q.includes('who are you') || q.includes('what can you do') || q.includes('kinsa ka') || q.includes('unsa imong mabuhat')) {
      appendAIMsg(
        'bot',
        `I'm <b>FOURMIND AI</b> — part study buddy, part everyday chat companion! 🤖✨<br><br>• <b>Casual Chat & Jokes:</b> Share how your day is going, vent about school, or ask for a joke.<br>• <b>Math & Logic:</b> Base conversions, truth tables, quantifiers, argument validity, and quick calculations.<br>• <b>Camera OCR:</b> Snap or upload a photo of any problem!`
      );
      return;
    }

    // 3. Jokes & Boredom
    if (q.includes('joke') || q.includes('patawa') || q.includes('lingaw') || q.includes('bored') || q.includes('laay') || q.includes('make me laugh') || q.includes('funny')) {
      appendAIMsg('bot', pick([
        `😂 <b>Math joke:</b> Why was the math book so sad?<br><i>Because it had too many problems!</i> Just like us right now, but we've got this!`,
        `😂 <b>Logic joke:</b> There are <b>10</b> types of people in the world — those who understand binary, and those who don't!`,
        `😂 <b>Programmer joke:</b> Why do Java and JavaScript developers wear glasses?<br><i>Because they don't C#!</i>`,
        `😂 <b>Student life:</b> They told me "Follow your dreams"... so I rolled over and went back to sleep! 🛌💤`,
        `😂 <b>Truth table humor:</b> When <code>p = "I will study right now"</code> and <code>q = "Let me check my phone for 5 minutes"</code>... it almost always evaluates to <code>p → F</code>!`
      ]));
      return;
    }

    // 4. Sharing feelings: Tired / Stressed / Overwhelmed / Kapoy
    if (/(kapoy|stress|stressed|tired|exhausted|burnout|burnt out|overwhelmed|lisod|lisud|give up|suko|drained|antok|katulgon|sleepy|pagod)/.test(q)) {
      appendAIMsg('bot', pick([
        `Take a deep breath, ${escapeHTML(firstName)} 🫂 It's completely normal to feel drained when coursework piles up. Drink some water, rest for 5–10 minutes, and we'll tackle things one step at a time.`,
        `What you're feeling is totally valid, ${escapeHTML(firstName)}. 💙 You don't have to finish everything all at once. Which subject or task is stressing you out? Vent away!`,
        `Time for a quick breather! 🌿 Even small progress counts as progress. I'm right here whenever you want to chat or need help.`
      ]));
      return;
    }

    // 5. Sharing feelings: Sad / Down / Heartbroken / Crush / Lovelife
    if (/(sad|guol|hilak|cry|crying|heartbroken|broken|crush|uyab|gimingaw|miss ko|miss you|love|relasyon|relationship|ghost|ghosted|lonely)/.test(q)) {
      appendAIMsg('bot', pick([
        `Aww, sounds like something heavy is on your mind 💙 I'm all ears if you want to talk about it — what happened?`,
        `If this is about a crush or relationship: remember that in Logic, <code>If I like you (p)</code> doesn't always guarantee <code>You like me back (q)</code> — but you deserve a crystal-clear <code>p ↔ q</code>! 😉✨`,
        `Sending a virtual hug your way, ${escapeHTML(firstName)}! 🤍 Feel free to let it all out here — no judgment at all.`
      ]));
      return;
    }

    // 6. Food / Gutom / Kaon / Coffee
    if (/(gutom|hungry|kaon|eat|eating|lunch|dinner|breakfast|pamahaw|paniudto|panihapon|snack|kape|coffee|starving)/.test(q)) {
      appendAIMsg('bot', pick([
        `Go grab something to eat! 🍚 Your brain can't run truth tables on an empty stomach. What are you craving right now?`,
        `Coffee + snacks = instant +50 brain cells! ☕🥐 Don't forget to drink some water too!`
      ]));
      return;
    }

    // 7. Happy / Excited / Good news
    if (/(happy|lipay|excited|pasar|passed|goods|nindot|yehey|yay|woohoo|great|awesome|proud)/.test(q)) {
      appendAIMsg('bot', pick([
        `Yay!! 🎉 You totally deserve that, ${escapeHTML(firstName)}! Let's celebrate — what's the good news?`,
        `Love that energy! 🔥 Keep that awesome momentum going!`
      ]));
      return;
    }

    // 8. Thanks / Acknowledgments
    if (/^(thanks|thank you|ty|thx|salamat|matsalam|ok|okay|nice|cool|gege|sige|got it|sounds good|alright)[!.?]*$/i.test(q)) {
      appendAIMsg('bot', pick([
        `You're very welcome, ${escapeHTML(firstName)}! 😊 Message me anytime if you want to chat, share a story, or solve another problem.`,
        `Anytime! 🙌 I'm always here whenever you need a study buddy.`
      ]));
      return;
    }

    // 9. Base conversion
    const convMatch = q.match(/([0-9a-f]+)\s*(?:base\s*(\d+)|₂|₈|₁₀|₁₆)?\s*(?:to|->|→|in)\s*(binary|octal|decimal|hex|hexadecimal|base\s*\d+|\d+)/i);
    if (convMatch) {
      const numStr = convMatch[1].toUpperCase();
      const mapBase = b => {
        if (!b) return /^[01]+$/.test(numStr) ? 2 : 10;
        if (b.includes('bin')) return 2;
        if (b.includes('oct')) return 8;
        if (b.includes('dec')) return 10;
        if (b.includes('hex')) return 16;
        return parseInt(b.replace(/\D/g, ''), 10) || 10;
      };
      const fromB = mapBase(convMatch[2]);
      const toB = mapBase(convMatch[3]);
      const dec = parseInt(numStr, fromB);
      if (!isNaN(dec) && dec.toString(fromB).toUpperCase() === numStr) {
        const res = dec.toString(toB).toUpperCase();
        appendAIMsg(
          'bot',
          `Here is the conversion:<br><code>${numStr}</code> (Base ${fromB}) = <b><code>${res}</code></b> (Base ${toB})<br><small>Decimal value: ${dec}</small>`
        );
        addHistory('FOURMIND AI', `Converted ${numStr} (${fromB}) → ${res} (${toB})`);
        return;
      }
    }

    // 10. Logical expression truth table
    const formulaMatch = trimmed.replace(/truth table( for)?/i, '').trim();
    if (/[pqr]/i.test(formulaMatch) && /(->|→|<->|↔|∧|∨|¬|~|&|\|)/.test(formulaMatch)) {
      try {
        const tree = parseExpr(formulaMatch);
        const vars = varsIn(tree);
        const rows = rowsFor(vars, v => evalTree(tree, v));
        const allTrue = rows.every(r => r.out);
        const allFalse = rows.every(r => !r.out);
        const status = allTrue ? 'Tautology (Always True)' : allFalse ? 'Contradiction (Always False)' : 'Contingency';
        appendAIMsg(
          'bot',
          `Evaluated <code>${escapeHTML(formulaMatch)}</code> — <b>${status}</b>.${tableHTML(vars, rows)}`
        );
        addHistory('FOURMIND AI', `Analyzed formula: ${formulaMatch}`);
        return;
      } catch {}
    }

    // 11. De Morgan's Law
    if (q.includes('morgan')) {
      appendAIMsg(
        'bot',
        `<b>De Morgan's Laws:</b><br>• <code>¬(p ∧ q) ≡ ¬p ∨ ¬q</code><br>• <code>¬(p ∨ q) ≡ ¬p ∧ ¬q</code><br><br>Negate each component statement and flip <code>∧</code> and <code>∨</code>.`
      );
      return;
    }

    // 12. Quantifiers
    if (q.includes('quantifier') || q.includes('universal') || q.includes('existential') || trimmed.includes('∀') || trimmed.includes('∃')) {
      appendAIMsg(
        'bot',
        `<b>Quantifiers:</b><br>• <b>∀x P(x):</b> True when <i>every</i> element in the domain satisfies P(x).<br>• <b>∃x P(x):</b> True when <i>at least one</i> element in the domain satisfies P(x).`
      );
      return;
    }

    // 13. Argument Validity
    if (q.includes('valid') || q.includes('modus') || q.includes('premise')) {
      appendAIMsg(
        'bot',
        `<b>Argument Validity:</b> Valid when there is no truth-value assignment where all premises are <b>True</b> and the conclusion is <b>False</b> (e.g., Modus Ponens: <code>p → q, p ⊢ q</code>).`
      );
      return;
    }

    // 14. Basic calculator expression
    const mathClean = trimmed.replace(/[?=]/g, '').replace(/x/gi, '*').trim();
    if (/^[0-9+\-*/().\s%]+$/.test(mathClean) && /[+\-*/%]/.test(mathClean)) {
      try {
        const calcVal = Function(`"use strict"; return (${mathClean})`)();
        if (Number.isFinite(calcVal)) {
          appendAIMsg('bot', `🧮 Result: <code>${escapeHTML(mathClean)}</code> = <b>${calcVal}</b>`);
          return;
        }
      } catch {}
    }

    // 15. Natural conversational fallback
    appendAIMsg('bot', pick([
      `That's really interesting, ${escapeHTML(firstName)}! 🤔 Tell me more about <i>"${escapeHTML(trimmed)}"</i> — what's the story behind it?`,
      `I hear you! 👀 Keep sharing, I'm listening. (Or if you want to switch to math/logic or hear a joke, just say the word!)`,
      `Ooh, good point! ✨ What are you planning to do next about that?`,
      `Hmm, thinking about what you just said: <i>"${escapeHTML(trimmed)}"</i> 💭 Want to break it down together, or just keep chatting casually?`
    ]));
  }
}

/* ==================== BOOT ==================== */
authInit();
let saved = store('lfSession', null);
if (saved) {
  user = saved;
  startApp();
}