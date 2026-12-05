const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const glyph = {
  terminal:'<path d="m4 7 5 5-5 5m8 0h7"/>',
  home:'<path d="m3 11 9-8 9 8M5 10v10h14V10M9 20v-6h6v6"/>',
  layers:'<path d="m12 3 9 5-9 5-9-5 9-5zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  box:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 9h18m-11 4h4"/>',
  cube:'<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3zm-8 4.5L12 12l8-4.5M12 12v9"/>',
  branch:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10m0-2c0-4 12-2 12-6"/>',
  windows:'<path d="M3 5l18-2v18L3 19V5zm9-1v16M3 12h18"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
  spark:'<path d="M12 3c1.2 5.5 3.5 7.8 9 9-5.5 1.2-7.8 3.5-9 9-1.2-5.5-3.5-7.8-9-9 5.5-1.2 7.8-3.5 9-9z"/>',
  flag:'<path d="M5 22V3m0 2c5-5 9 4 14 0v10c-5 4-9-5-14 0"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back:'<path d="M20 12H5m6-6-6 6 6 6"/>',
  checks:'<path d="m4 12 4 4 9-9m-6 9 8-8"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/>',
  repeat:'<path d="M5 7h13l-3-3m3 3-3 3M19 17H6l3 3m-3-3 3-3"/>',
  book:'<path d="M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3V4zm9 2v15"/>',
  history:'<path d="M3 12a9 9 0 1 1 2 6m-2-9v4h4m5-6v5l4 2"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/><circle cx="12" cy="12" r="7"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  play:'<path d="m8 5 12 7-12 7V5z"/>',
  search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  bulb:'<path d="M9 18h6m-5 3h4M9 16c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7"/>'
};
const icon = (name) => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyph[name] || glyph.book}</svg>`;
const shades = ["","teal","blue","pink","coral","blue","teal","pink","yellow"];
const stageKeys = ["read", "quiz", "recall", "lab"];
const languageNames = {python:"Python", sql:"SQLite", powershell:"PowerShell"};
const hosted = Boolean(window.CursoPages);
const effortNames = {none:"Sem raciocínio adicional", minimal:"Mínimo", low:"Baixo", medium:"Médio", high:"Alto", xhigh:"Muito alto", max:"Máximo", ultra:"Ultra"};
const eventNames = {read:"Leitura registrada", quiz:"Questão objetiva", recall:"Resposta escrita", run:"Código executado", check:"Testes do laboratório", ask:"Resposta do tutor", grade:"Avaliação por IA", review:"Revisão espaçada", solution:"Solução consultada", question:"Pedido ao tutor", ai_error:"Falha de conexão com IA"};
let app, modules, lessons, byId, token, historyItems, toastTimer;
let route = ["inicio", ""];
let activeTab = "estudo";
let tutorOpen = false;
let tutorPending = false;
let tutorInput = "";
let editorManualTab = false;
let models, modelsLoading = false;
let externalRequest = null;
let sessionTasks = {};
const drafts = new Map();
const localResults = new Map();
const tutorMessages = [];
const lastFailures = new Map();

function status(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $("toast").hidden = true; }, 3400);
}

async function request(path, options = {}) {
  if (hosted) return window.CursoPages.request(path, options);
  const res = await fetch(path, options);
  const value = await res.json();
  if (!res.ok) throw new Error(value.error || "O aplicativo não conseguiu concluir a ação.");
  return value;
}

const act = (kind, fields = {}) => request("/api/action", {
  method:"POST", headers:{"Content-Type":"application/json","X-Curso-Token":token},
  body:JSON.stringify({kind, lesson: currentLesson().id, ...fields})
});

function currentLesson() { return byId[route[1]] || byId[app.state.last] || lessons[0]; }
function reviewed() { return lessons.filter(l => app.state.progress[l.id]?.due && app.state.progress[l.id].due <= app.state.today); }
function progressOf(lesson) { return app.state.progress[lesson.id] || {}; }
function done(lesson) { return stageKeys.every(key => progressOf(lesson)[key]); }
function moduleDone(module) { return module.lessons.filter(done).length; }
function ratio(value, total) { return Math.round(value / Math.max(total,1) * 100); }
function bar(pct) { return `<span class="progress" aria-label="${pct}%"><span style="width:${pct}%"></span></span>`; }
function tile(name, shade = "") { return `<span class="tile ${shade}">${icon(name)}</span>`; }
function button(label, name, data = "", type = "outline") { return `<button class="btn ${type}" type="button" ${data}>${name ? icon(name) : ""}${esc(label)}</button>`; }
function go(kind, id = "") {
  const target = "#" + kind + (id ? "/" + id : "");
  if (location.hash === target) applyRoute();
  else location.hash = target;
}
function formatDate(iso) {
  if (!iso) return "";
  const [y,m,d] = iso.slice(0,10).split("-");
  return `${d}/${m}/${y}`;
}
function stageCount(l) { return stageKeys.filter(key => progressOf(l)[key]).length; }
function updateState() {
  return request("/api/state").then(state => { app.state = state; renderSidebar(); });
}
function linkNav(kind, id, text, glyphName, extra = "") {
  const selected = route[0] === kind && (id ? route[1] === id : true);
  const related = kind === "trilha" && route[0] === "aula" && currentLesson().module.id === id;
  return `<button class="nav-item${selected || related ? " active" : ""}" type="button" data-go="${kind}${id ? "/" + id : ""}" ${selected ? 'aria-current="page"' : ""}>${icon(glyphName)}<span>${esc(text)}</span>${extra}</button>`;
}
function renderSidebar() {
  const open = $("sidebar").classList.contains("open");
  $("sidebar").innerHTML = `
    <button class="brand" type="button" data-go="inicio"><span class="brand-mark">${icon("terminal")}</span><span>Instituto Python<small>Seu ambiente de estudo</small></span></button>
    <div class="side-nav">
      ${linkNav("inicio","","Visão geral","home")}
      ${linkNav("revisao","","Revisões","repeat",reviewed().length ? `<span class="tiny">${reviewed().length}</span>` : "")}
      ${linkNav("historico","","Meu histórico","history")}
    </div>
    <p class="side-caption">Trilhas do curso</p>
    <div class="side-nav side-tracks">${modules.map(m => linkNav("trilha",m.id,m.title,m.icon, moduleDone(m) ? `<span class="tiny">${moduleDone(m)}/${m.lessons.length}</span>` : "")).join("")}</div>
    <div class="side-footer">${linkNav("ajustes","","Configurações","gear")}</div>`;
  $("sidebar").classList.toggle("open", open);
}

function renderTopbar() {
  const label = {inicio:"Visão geral", trilha:modules.find(m=>m.id===route[1])?.title, aula:currentLesson().title, revisao:"Revisões", historico:"Meu histórico", ajustes:"Configurações"}[route[0]];
  $("topbar").innerHTML = `
    <div class="topbar-label"><button class="icon-btn mobile-menu" data-action="menu" aria-label="Abrir menu">${icon("menu")}</button>${icon(route[0] === "aula" ? "book" : "layers")}<strong>${esc(label)}</strong></div>
    <div class="top-actions">${button("Tutor IA","spark",'data-action="tutor"',"soft")}<span class="avatar" title="Perfil de estudo">P</span></div>`;
}
function heading(title, description, decoration="") {
  return `<header class="page-head">${decoration}<h1>${esc(title)}</h1><p>${esc(description)}</p></header>`;
}
function streak() {
  const days = new Set(app.state.activity);
  let day = new Date(app.state.today + "T12:00:00");
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
  if (!days.has(iso(day))) day.setDate(day.getDate() - 1);
  let total = 0;
  while (days.has(iso(day))) { total++; day.setDate(day.getDate() - 1); }
  return total;
}
function renderHome() {
  const count = lessons.filter(done).length;
  const started = lessons.some(l => stageCount(l) || progressOf(l).code !== undefined);
  let next = currentLesson();
  if (done(next)) next = lessons.find(l => !done(l)) || next;
  const due = reviewed();
  const miss = app.state.recent.find(e => e.kind === "quiz" && !e.data.ok && !app.state.progress[e.lesson]?.quiz);
  const follow = due.length ? `<section class="card" style="margin:0 0 21px"><h3>${due.length} ${due.length === 1 ? "revisão disponível" : "revisões disponíveis"}</h3><p class="subtle">Comece com ${esc(due[0].title)}. Tente responder de memória.</p><div class="actions" style="margin-top:9px">${button("Ir para revisões","repeat",'data-go="revisao"',"soft")}</div></section>`
    : miss ? `<section class="card" style="margin:0 0 21px"><h3>Retome ${esc(byId[miss.lesson].title)}</h3><p class="subtle">Confira o exemplo e tente novamente a questão da última sessão.</p><div class="actions" style="margin-top:9px">${button("Abrir a lição","arrow",`data-go="aula/${miss.lesson}"`,"soft")}</div></section>` : "";
  return `
    <section class="hero" aria-labelledby="welcome-title">
      <div><p class="eyebrow">Seu curso de programação</p>
      <h1 id="welcome-title">Instituto Python<br>Vamos aprender?</h1>
      <p>Aprenda Python do zero à orientação a objetos e conecte código, dados e IA em projetos que você pode levar para o trabalho.</p>
      ${button(started ? "Continuar estudo" : "Começar a estudar", "arrow", `data-go="aula/${next.id}"`)}
      ${started ? `<p style="margin:11px 0 0;font-size:12px">Próxima lição · ${esc(next.title)}</p>` : ""}</div>
      <div class="hero-art" aria-hidden="true"><div class="hero-grid"></div><div class="art-decoration a">${icon("spark")}</div><div class="art-decoration b">${icon("cube")}</div>
      <div class="code-art"><div class="art-bar"><i></i><i></i><i></i><span>laboratorio.py</span></div><div><span class="art-accent">def</span> aprender(trilhas):</div><div>&nbsp;&nbsp;&nbsp;&nbsp;<span class="art-accent">for</span> tema <span class="art-accent">in</span> trilhas:</div><div>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;praticar(tema)</div><div>&nbsp;&nbsp;&nbsp;&nbsp;<span class="art-accent">return</span> <span class="art-mint">"próximo desafio"</span></div></div>
      </div>
    </section>
    <div class="stats" aria-label="Resumo do progresso">
      <div class="stat">${tile("checks")}<div><strong>${count}/${lessons.length}</strong><small>Lições concluídas</small></div></div>
      <div class="stat">${tile("flag","teal")}<div><strong>${streak()}</strong><small>Dias em sequência</small></div></div>
      <div class="stat">${tile("repeat","coral")}<div><strong>${due.length}</strong><small>Revisões de hoje</small></div></div>
    </div>
    ${follow}
    <section aria-labelledby="tracks-title"><div class="section-head"><div><h2 id="tracks-title">Trilhas de aprendizado</h2><p>Estude na sequência ou avance nos temas que você quer praticar.</p></div></div>
    <div class="grid">${modules.map((m,i)=>`
      <button class="track-card" type="button" data-go="trilha/${m.id}">
        <div class="track-top">${tile(m.icon, shades[i])}${icon("arrow")}</div>
        <h3>${esc(m.title)}</h3><p>${esc(m.summary)}</p>
        <div class="track-bottom"><span>${moduleDone(m)} de ${m.lessons.length} lições</span>${bar(ratio(moduleDone(m),m.lessons.length))}</div>
      </button>`).join("")}</div></section>`;
}

function lessonLink(l, suffix = "") {
  return `<button class="lesson-link" type="button" data-go="aula/${l.id}">${tile(done(l) ? "check" : "book", done(l) ? "teal" : "")}<span class="link-content"><strong>${esc(l.title)}</strong><small>${esc(suffix || l.minutes + " min · " + stageCount(l) + " de 4 etapas")}</small></span>${icon("arrow")}</button>`;
}
function renderTrack() {
  const m = modules.find(item => item.id === route[1]);
  const time = m.lessons.reduce((n,l) => n + l.minutes,0);
  return heading(m.title, m.summary, tile(m.icon,shades[modules.indexOf(m)])) +
    `<section class="panel" style="margin-bottom:14px"><h2>Seu progresso</h2><p class="subtle">${moduleDone(m)} de ${m.lessons.length} lições concluídas · ${time} minutos estimados</p><div style="margin-top:10px">${bar(ratio(moduleDone(m),m.lessons.length))}</div></section><div class="list">${m.lessons.map(l => lessonLink(l)).join("")}</div>`;
}
function studySection(section) {
  const paragraphs = section.text.split(/\n{2,}/).map(paragraph => {
    const parts = paragraph.split("`").map((part, index) =>
      index % 2 ? `<code>${esc(part)}</code>` : esc(part)
    );
    return `<p>${parts.join("")}</p>`;
  });
  return `<section class="study-section"><h3>${esc(section.title)}</h3>${paragraphs.join("")}</section>`;
}

function studyContent(l) {
  const p = progressOf(l);
  const terminalExample = l.id === "win-rede" || l.id === "sql-server";
  return `<div class="prose">
    ${l.sections.map(studySection).join("")}
    <div class="example"><div class="code-head"><span>Exemplo · ${esc(l.id === "win-rede" ? "PowerShell" : l.id === "sql-server" ? "T-SQL" : languageNames[l.lab.language])}</span>
    ${terminalExample ? "" : '<button class="btn soft" type="button" data-action="example" title="Coloca o exemplo no editor">Testar exemplo</button>'}</div><pre>${esc(l.example)}</pre></div>
    <div class="application"><strong>Na prática</strong><br>${esc(l.scenario)}</div>
    ${l.lab.terminal ? `<details class="application"><summary>Prática complementar no seu ambiente</summary><pre class="history-code">${esc(l.lab.terminal)}</pre></details>` : ""}
    <div class="actions">${button(p.read ? "Leitura registrada" : "Marcar como lida", "check", 'data-action="read"', p.read ? "soft" : "primary")}
    ${button("Fazer exercícios","arrow",'data-tab="pratica"',"ghost")}</div></div>`;
}
function practiceContent(l) {
  const p = progressOf(l);
  const task = sessionTasks[l.id] || {};
  return `
    <h3>Múltipla escolha ${p.quiz ? '<span class="pill good">Concluída</span>' : ""}</h3>
    <p class="subtle">${esc(l.quiz.prompt)}</p>
    <div class="choices">${l.quiz.options.map((item,i) => `<button class="choice ${task.quiz?.choice === i ? (task.quiz.ok ? "correct" : "wrong") : ""}" type="button" data-choice="${i}">${"ABC"[i]}. ${esc(item)}</button>`).join("")}</div>
    <div id="quiz-feedback" class="subtle" aria-live="polite">${esc(task.quiz?.why || "")}</div>
    <h3 style="margin-top:22px">Explique com suas palavras ${p.recall ? '<span class="pill good">Respondida</span>' : ""}</h3>
    <p>${esc(l.recall.prompt)}</p><label class="subtle" for="theory">Sua explicação</label>
    <textarea id="theory" class="field field-area" placeholder="Tente responder antes de consultar a lição.">${esc(task.draft ?? task.answer ?? "")}</textarea>
    <div class="actions" style="margin-top:9px">${button("Comparar resposta","check",'data-action="recall"',"primary")}
    ${button("Avaliar escrita com IA","spark",'data-action="grade-theory"',"soft")}</div>
    ${task.reference ? `<div class="reference"><strong>Resposta de referência</strong><div>${esc(task.reference)}</div></div>` : ""}`;
}
function labContent(l) {
  const draft = drafts.get(l.id);
  const p = progressOf(l);
  const shown = draft?.code ?? p.code ?? l.lab.starter;
  return `<section class="panel lab" aria-label="Laboratório de código">
    <div class="lab-heading"><h2>Laboratório de código</h2><p>${esc(l.lab.task)}</p>
    ${l.lab.contract?.length ? `<div class="lab-contract" id="lab-contract"><strong>O que o verificador espera</strong>
      <ul>${l.lab.contract.map(line => `<li><code>${esc(line)}</code></li>`).join("")}</ul></div>` : ""}
    <span class="subtle">${esc(languageNames[l.lab.language])} · ${hosted && l.lab.language === "powershell" ? "Execute este laboratório na edição local." : "Ctrl+Enter executa o código" + (l.lab.language === "sql" ? " · Banco reiniciado a cada execução" : " · Pasta temporária por execução")}</span>
    <div id="code-help" class="code-help"><kbd>Ctrl</kbd>+<kbd>Espaço</kbd> abre sugestões · <kbd>Tab</kbd> aceita</div></div>
    <div class="editor"><div id="lines" class="lines" aria-hidden="true"></div><div class="editor-box"><pre id="code-paint" class="code-paint" aria-hidden="true"></pre><textarea id="code" wrap="off" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Editor do laboratório" aria-describedby="code-help${l.lab.contract?.length ? ' lab-contract' : ''}">${esc(shown)}</textarea></div></div>
    <div class="toolbar">
    ${hosted && l.lab.language === "powershell" ? '<a class="btn primary" href="./Instituto_Python.zip">Baixar edição Windows</a>' : button("Executar","play",'data-action="run"',"primary") + button("Verificar","checks",'data-action="check"')}
    ${button("Avaliar com IA","spark",'data-action="grade-code"',"soft")}
    ${button("Restaurar início","repeat",'data-action="reset"',"ghost")}
    </div>
    <section id="output" class="console" aria-label="Resultado do laboratório" aria-live="polite">${consoleHtml(localResults.get(l.id))}</section>
    ${l.lab.language === "python" ? `<details class="lab-details"><summary>Entrada para input()</summary><label class="subtle" for="stdin">Uma entrada por linha</label><textarea id="stdin" class="field" rows="2">${esc(draft?.stdin ?? p.stdin ?? "")}</textarea></details>` : ""}
    ${l.lab.language === "sql" ? '<details class="lab-details"><summary>Esquema de dados de treino</summary><pre class="history-code">robos(id, nome)\nexecucoes(id, robo_id, status, segundos)</pre></details>' : ""}
    <details class="lab-details"><summary>Dicas e solução comentada</summary><p class="subtle" style="margin:6px 0">Comece pelo contrato. Use o exemplo para conferir a sintaxe e verifique primeiro um caso pequeno.</p>${button("Ver solução de referência","bulb",'data-action="solution"',"ghost")}<pre id="solution" class="history-code" hidden></pre></details>
    </section>`;
}
function consoleHtml(result) {
  if (!result) return '<h3>Saída e testes</h3><span class="subtle">Execute o código ou verifique a solução para ver o resultado aqui.</span>';
  const table = result.table;
  return `<h3>${result.pass ? '<span class="test-ok">Todos os testes passaram</span>' : "Saída e testes"}</h3>
    ${result.error ? `<pre class="test-bad">${esc(result.error)}</pre>` : ""}
    ${result.output ? `<pre>${esc(result.output)}</pre>` : ""}
    ${table?.columns.length ? `<div class="sheet"><table class="data-table"><thead><tr>${table.columns.map(c=>`<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${table.rows.map(row=>`<tr>${row.map(val=>`<td>${esc(val === null ? "NULL" : val)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : ""}
    ${result.checks?.length ? `<ul>${result.checks.map(t=>`<li class="${t.ok ? "test-ok" : "test-bad"}">${t.ok ? "✓" : "×"} ${esc(t.label)}${!t.ok && t.detail ? `<br><small>${esc(t.detail)}</small>` : ""}</li>`).join("")}</ul>` : ""}
    ${!result.error && !result.output && !table?.columns.length && !result.checks?.length ? '<span class="subtle">Execução concluída sem texto de saída.</span>' : ""}`;
}
function renderLesson() {
  const l = currentLesson();
  const i = lessons.indexOf(l);
  return `
    <div class="actions">${button(l.module.title,"back",`data-go="trilha/${l.module.id}"`,"ghost")}<span class="pill ${done(l) ? "good" : ""}">${done(l) ? "Lição concluída" : stageCount(l) + " de 4 etapas"}</span></div>
    ${heading(l.title, l.hook + " · " + l.minutes + " min")}
    <div class="lesson-layout"><section class="panel">
      <div class="lesson-tabs" aria-label="Seções da lição">${[["estudo","Lição"],["pratica","Exercícios"]].map(([key,label]) => `<button type="button" data-tab="${key}" class="${activeTab === key ? "active" : ""}" aria-pressed="${activeTab === key}">${label}</button>`).join("")}</div>
      <div id="lesson-body">${activeTab === "estudo" ? studyContent(l) : practiceContent(l)}</div></section>
      ${labContent(l)}</div>
    <div class="lesson-nav">${i>0 ? button("Lição anterior","back",`data-go="aula/${lessons[i-1].id}"`) : "<span></span>"}${i < lessons.length-1 ? button("Próxima lição","arrow",`data-go="aula/${lessons[i+1].id}"`,"soft") : button("Ver meu progresso","arrow",'data-go="inicio"',"soft")}</div>`;
}

function renderReviews() {
  const due = reviewed();
  const queued = lessons.filter(l => progressOf(l).due && !due.includes(l)).sort((a,b) => progressOf(a).due.localeCompare(progressOf(b).due));
  return heading("Revisões", "Recupere a ideia de memória antes de consultar a resposta. O intervalo aumenta a cada revisão bem-sucedida.", tile("repeat","coral")) +
    `<div class="stack">${due.length ? due.map(l=>`<section class="card"><h2>${esc(l.title)}</h2><p>${esc(l.recall.prompt)}</p><textarea class="field field-area" aria-label="Resposta de revisão para ${esc(l.title)}" placeholder="Escreva de memória"></textarea><div class="actions" style="margin-top:8px">${button("Comparar","check",`data-compare="${l.id}"`,"primary")}</div><div class="review-answer"></div></section>`).join("") : '<div class="empty">Nenhuma revisão pendente hoje. Ao responder uma questão escrita, a primeira revisão é marcada para o dia seguinte.</div>'}
    ${queued.length ? `<section class="panel"><h2>Próximas revisões</h2><div class="list">${queued.map(l=>lessonLink(l,"Revisar em "+formatDate(progressOf(l).due))).join("")}</div></section>` : ""}</div>`;
}
function renderHistoryCards(filter="") {
  const q = filter.trim().toLocaleLowerCase("pt-BR");
  const items = (historyItems || app.state.recent).filter(e => !q || (eventNames[e.kind] + " " + byId[e.lesson]?.title + " " + JSON.stringify(e.data)).toLocaleLowerCase("pt-BR").includes(q));
  if (!items.length) return '<div class="empty">Nenhuma atividade encontrada.</div>';
  return items.map(e => `<details class="card history-card">
    <summary>${esc(eventNames[e.kind] || e.kind)} · ${esc(byId[e.lesson]?.title || e.lesson)} <span class="small">${formatDate(e.day)} ${e.data.pass ? "✓" : ""}</span></summary>
    ${e.data.answer ? `<p><strong>Sua resposta</strong><br>${esc(e.data.answer)}</p>` : ""}
    ${e.data.code != null ? `<pre class="history-code">${esc(e.data.code)}</pre>` : ""}
    ${e.data.why ? `<p>${esc(e.data.why)}</p>` : ""}
    ${e.data.text ? `<p>${esc(e.data.text)}</p>` : ""}
    ${e.data.question ? `<p>${esc(e.data.question)}</p>` : ""}
    ${e.data.reply ? `<p class="reply">${esc(e.data.reply)}</p>` : ""}
    ${e.data.checks?.length ? `<p>${e.data.checks.filter(t=>t.ok).length} de ${e.data.checks.length} testes passaram.</p>` : ""}
    ${e.data.error ? `<pre class="history-code">${esc(e.data.error)}</pre>` : ""}
    ${e.data.due ? `<p>Próxima revisão em ${formatDate(e.data.due)}.</p>` : ""}
    ${button("Abrir lição","arrow",`data-go="aula/${e.lesson}"`,"ghost")}</details>`).join("");
}
function renderHistory() {
  return heading("Meu histórico", "Reencontre suas respostas, versões do código, resultados e conversas com o tutor.", tile("history","blue")) +
    `<div class="history-tools"><label class="subtle" for="history-search">Buscar</label><input id="history-search" class="field" type="search" placeholder="Lição, atividade ou palavra">${exportLink()}</div><div id="history-results" class="stack">${renderHistoryCards()}</div>`;
}
function exportLink() {
  return hosted ? button("Exportar histórico","download",'data-action="export"') : `<a class="btn outline" href="/api/export">${icon("download")}Exportar histórico</a>`;
}
function providerOptions() {
  return Object.entries(app.providers).map(([key, provider]) => `<option value="${key}" ${app.state.provider === key ? "selected" : ""}>${esc(provider.name)}${hosted || provider.available ? "" : " · CLI ausente"}</option>`).join("");
}
function modelControls() {
  if (!models) return `<p class="subtle">${modelsLoading ? "Consultando os modelos dos provedores…" : "Consulte os modelos disponíveis."}</p>${button("Consultar modelos", "repeat", 'data-action="refresh-models"',"ghost")}`;
  return `<div class="ai-config">${Object.entries(app.providers).map(([key, provider]) => {
    const entry = models[key] || {};
    const selection = app.state.ai?.[key] || {};
    const choices = entry.models || [];
    const current = choices.find(m => m.id === selection.model);
    const option = (value, label, selected, disabled=false) => `<option value="${esc(value)}"${selected ? " selected" : ""}${disabled ? " disabled" : ""}>${esc(label)}</option>`;
    return `<section class="ai-config-item"><h3>${esc(provider.name)}</h3>
      <label for="model-${key}">Modelo</label><select class="field" id="model-${key}" data-ai-model="${key}">
        ${option("", "Automático do provedor", !selection.model)}
        ${selection.model && !current ? option(selection.model, selection.model + " · não listado", true, true) : ""}
        ${choices.map(m=>option(m.id,m.name,m.id===selection.model)).join("")}</select>
      <label for="effort-${key}">Esforço de raciocínio</label><select class="field" id="effort-${key}" data-ai-effort="${key}" ${current?.efforts.length ? "" : "disabled"}>
        ${option("",current?.default ? "Padrão · " + (effortNames[current.default] || current.default) : "Padrão do modelo",!selection.effort)}
        ${(current?.efforts || []).map(e=>option(e,effortNames[e] || e,e===selection.effort)).join("")}</select>
      ${entry.notice ? `<p class="subtle" style="margin-top:8px">${esc(entry.notice)}</p>` : ""}</section>`;
  }).join("")}</div>${hosted ? "" : button("Atualizar lista de modelos","repeat",'data-action="refresh-models"',"ghost")}`;
}
async function loadModels(refresh=false) {
  if (modelsLoading || (models && !refresh)) return;
  modelsLoading = true;
  try { models = await request("/api/catalog" + (refresh ? "?refresh=1" : "")); }
  catch (error) { status(error.message); }
  finally {
    modelsLoading = false;
    if ($("model-settings")) $("model-settings").innerHTML = modelControls();
  }
}
function activeModelText(provider) {
  const selection = app.state.ai?.[provider] || {};
  const name = models?.[provider]?.models?.find(m=>m.id===selection.model)?.name || selection.model || "Modelo automático";
  return name + " · " + (effortNames[selection.effort] || selection.effort || "esforço padrão");
}
function renderSettings() {
  return heading("Configurações", "Escolha quem responde como tutor e veja como retomar seus estudos.", tile("gear")) +
    `<div class="stack">
      <section class="card settings-card"><h2>Tutor e avaliação por IA</h2><p>${hosted ? "Prepare um pedido com o contexto do curso e cole no ChatGPT ou no Claude. Selecione o modelo e o esforço na própria ferramenta ao enviar." : "O tutor usa a CLI selecionada e a conta já autenticada nela. As escolhas de modelo e esforço são salvas para cada provedor e usadas nas próximas perguntas e avaliações."}</p>
      <label for="provider-settings">Provedor de IA</label><select class="field" id="provider-settings" data-provider>${providerOptions()}</select>
      <div id="model-settings">${modelControls()}</div>
      ${hosted ? "" : '<p class="subtle" style="margin-top:11px">Para reautenticar, use <code>codex login</code> ou <code>claude auth login</code> em um terminal do Windows.</p>'}</section>
      ${hosted ? '<section class="card settings-card"><h2>Laboratório</h2><p>Python e SQLite rodam no navegador. Use a edição Windows para executar laboratórios de Git e PowerShell e usar o tutor automático com as CLIs locais.</p><a class="btn outline" href="./Instituto_Python.zip">Baixar edição Windows</a></section>'
        : `<section class="card settings-card"><h2>Laboratório local</h2><p>Python e PowerShell executam código com as permissões da sua conta. Execute apenas código que você conhece. Os exercícios SQL usam dados fictícios.</p><p class="subtle">Git ${app.tools.git ? "encontrado" : "ausente"} · PowerShell ${app.tools.powershell ? "encontrado" : "ausente"}</p></section>`}
      <section class="card settings-card"><h2>Progresso e backup</h2><p>${hosted ? "Seu progresso fica neste navegador. Exporte o arquivo JSON e importe-o no outro computador para retomar. Você também pode importar o histórico exportado da edição Windows." : "O progresso fica no arquivo .dados/progresso.sqlite3. Para continuar na edição web, exporte seu histórico e importe o JSON na página publicada."}</p>
      <div class="actions">${exportLink()}${hosted ? button("Importar progresso","download",'data-action="import"') + '<input type="file" id="import-progress" accept=".json,application/json" hidden>' : ""}</div></section></div>`;
}

function render() {
  renderSidebar();
  renderTopbar();
  const renderers = {inicio:renderHome,trilha:renderTrack,aula:renderLesson,revisao:renderReviews,historico:renderHistory,ajustes:renderSettings};
  $("main").innerHTML = renderers[route[0]]();
  const editor = $("code");
  if (editor) {
    paint();
    LabIntelliSense.attach(editor, currentLesson().lab.language);
  }
}
function changeTab(tab) {
  if (tab !== "estudo" && tab !== "pratica") return;
  activeTab = tab;
  for (const item of document.querySelectorAll(".lesson-tabs [data-tab]")) {
    const active = item.dataset.tab === tab;
    item.classList.toggle("active",active);
    item.setAttribute("aria-pressed",String(active));
  }
  $("lesson-body").innerHTML = activeTab === "estudo" ? studyContent(currentLesson()) : practiceContent(currentLesson());
}

function syncTutorDraft() {
  if ($("tutor-question")) tutorInput = $("tutor-question").value;
}
function applyRoute() {
  const [kind, id] = location.hash.slice(1).split("/");
  if (kind === "aula" && byId[id] || kind === "trilha" && modules.some(m=>m.id===id) || ["inicio","revisao","historico","ajustes"].includes(kind)) route = [kind,id || ""];
  else route = ["inicio",""];
  activeTab = "estudo";
  $("sidebar").classList.remove("open");
  render();
  syncTutorDraft();
  if (tutorOpen) renderTutor();
  window.scrollTo(0,0);
  if (!tutorOpen) $("main").focus({preventScroll:true});
  if (route[0] === "aula") {
    app.state.last = id;
    act("visit",{lesson:id}).catch(e=>status(e.message));
    if (!sessionTasks[id]) {
      request("/api/history?lesson=" + id).then(events=>{
        if (sessionTasks[id]) return;
        const recall = events.find(e=>e.kind==="recall");
        const quiz = events.find(e=>e.kind==="quiz");
        sessionTasks[id] = {answer:recall?.data.answer, quiz:quiz?.data};
        if (route[0] === "aula" && route[1] === id && activeTab === "pratica") changeTab(activeTab);
      }).catch(()=>{});
    }
  }
  if (route[0] === "historico") {
    request("/api/history").then(rows=>{
      historyItems = rows;
      if (route[0] === "historico") $("history-results").innerHTML = renderHistoryCards($("history-search").value);
    }).catch(e=>status(e.message));
  }
  if (route[0] === "ajustes") loadModels();
}

function highlight(source) {
  const pattern = /('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|#[^\n]*|--[^\n]*|\b(?:def|class|return|for|if|elif|else|in|import|from|try|except|with|as|and|or|not|True|False|None|pass|while|break|yield|raise|SELECT|FROM|WHERE|JOIN|LEFT|ON|GROUP|ORDER|BY|CREATE|INSERT|INTO|VALUES|LIMIT|function|foreach|throw)\b|\b\d+(?:\.\d+)?\b)/gi;
  let output="", last=0;
  for (const match of source.matchAll(pattern)) {
    const value = match[0];
    const type = /^#|^--/.test(value) ? "comment" : /^['"]/.test(value) ? "str" : /^\d/.test(value) ? "num" : "kw";
    output += esc(source.slice(last,match.index)) + `<span class="${type}">${esc(value)}</span>`;
    last = match.index + value.length;
  }
  return output + esc(source.slice(last)) + "\n";
}
function alignEditor() {
  const code = $("code"), pre = $("code-paint");
  if (!code || !pre) return;
  pre.scrollLeft = code.scrollLeft;
  pre.scrollTop = code.scrollTop;
  $("lines").scrollTop = code.scrollTop;
}
function paint() {
  if (!$("code")) return;
  const input = $("code");
  $("code-paint").innerHTML = highlight(input.value);
  $("lines").textContent = input.value.split("\n").map((_,i)=>i+1).join("\n");
  alignEditor();
}
function saveDraft() {
  const l = currentLesson();
  if (!$("code")) return;
  const code = $("code").value;
  const stdin = $("stdin")?.value || "";
  const record = drafts.get(l.id) || {chain:Promise.resolve()};
  clearTimeout(record.timer);
  Object.assign(record,{code,stdin});
  record.timer = setTimeout(() => {
    const fields = {lesson:l.id,code:record.code,stdin:record.stdin};
    record.chain = record.chain.catch(()=>{}).then(()=>act("draft",fields)).catch(e=>status(e.message));
  }, 260);
  drafts.set(l.id,record);
}
function setCode(value) {
  $("code").value = value;
  paint();
  saveDraft();
  $("code").focus();
}
async function runLab(kind, clicked) {
  const l = currentLesson();
  if (!$("code") || localResults.get(l.id)?.waiting) return;
  const code = $("code").value;
  const stdin = $("stdin")?.value || "";
  localResults.set(l.id,{waiting:true,output:"Executando no laboratório…"});
  $("output").innerHTML = consoleHtml(localResults.get(l.id));
  if (clicked) clicked.disabled = true;
  try {
    const result = await act(kind,{lesson:l.id,code,stdin});
    localResults.set(l.id,result);
    if (route[0] === "aula" && route[1] === l.id) $("output").innerHTML = consoleHtml(result);
    if (result.pass) { await updateState(); updateLessonPill(l); status("Laboratório concluído. Seu progresso foi salvo."); }
  } catch (e) {
    const result = {error:e.message,checks:[]};
    localResults.set(l.id,result);
    if (route[0] === "aula" && route[1] === l.id) $("output").innerHTML = consoleHtml(result);
  } finally { if (clicked) clicked.disabled = false; }
}
function updateLessonPill(l) {
  if (route[0] !== "aula" || route[1] !== l.id) return;
  const pill = $("main").querySelector(".actions > .pill");
  if (!pill) return;
  pill.textContent = done(l) ? "Lição concluída" : stageCount(l) + " de 4 etapas";
  pill.classList.toggle("good", done(l));
}

function hydrateTutor(events) {
  for (const row of [...events].reverse()) {
    if (!["ask","grade"].includes(row.kind) || !row.data.reply) continue;
    if (tutorMessages.some(m=>m.id===row.id)) continue;
    tutorMessages.push({id:row.id, lesson:row.lesson, question:row.data.question, reply:row.data.reply, provider:row.data.provider, model:row.data.model, effort:row.data.effort});
  }
}
function renderTutor() {
  const root = $("drawer-root");
  if (!tutorOpen) { root.replaceChildren(); return; }
  const l = currentLesson();
  const messages = tutorMessages.slice(-60);
  root.innerHTML = `<div class="drawer-scrim" data-action="close-tutor"></div><aside class="drawer" role="dialog" aria-labelledby="tutor-title">
    <header class="drawer-head">${tile("spark")}<div><h2 id="tutor-title">Tutor de IA</h2><small>Contexto atual · ${esc(l.title)}</small></div><button class="icon-btn" type="button" data-action="close-tutor" aria-label="Fechar tutor">${icon("close")}</button></header>
    <div class="drawer-tools"><label for="provider-chat">Provedor da conversa</label><select class="field" id="provider-chat" data-provider>${providerOptions()}</select>
    <div id="tutor-model" style="margin-top:5px">${esc(activeModelText(app.state.provider))}</div>
    <div>${hosted ? "Prepare o pedido com contexto e envie na ferramenta de IA de sua escolha." : "O tutor consulta suas atividades e as lições. Use exemplos sem dados sensíveis."}</div></div>
    <div id="chat-body" class="dialog-body" aria-live="polite">
    ${messages.length ? messages.map(m=>`<div class="chat user"><strong>Você · ${esc(byId[m.lesson]?.title || "")}</strong>${esc(m.question)}</div>${m.reply ? `<div class="chat"><strong>${esc(app.providers[m.provider]?.name || "Tutor")}${m.model ? " · " + esc(m.model) : ""}</strong>${esc(m.reply)}</div>` : ""}`).join("") : `<div class="chat"><strong>Tutor</strong>Pergunte sobre o exercício, peça uma pista ou retome um tema que você estudou.</div>
      <div class="suggestions">${button("Uma pista para o exercício","bulb",'data-suggest="Me dê uma pista para o exercício desta lição."',"soft")}
      ${button("O que eu deveria revisar?","repeat",'data-suggest="Pelo meu progresso, o que faz sentido revisar agora?"',"soft")}</div>`}
    ${tutorPending ? '<p class="subtle">Aguardando resposta do provedor…</p>' : ""}
    ${lastFailures.get(l.id) ? `<p class="test-bad">${esc(lastFailures.get(l.id))}</p>` : ""}
    ${hosted && externalRequest ? `<div class="reference"><label for="external-prompt">Pedido com contexto</label><textarea id="external-prompt" class="field" rows="3" readonly>${esc(externalRequest.prompt)}</textarea>
      <div class="actions" style="margin:8px 0">${button("Copiar pedido","checks",'data-action="copy-ai"',"soft")}<a class="btn outline" href="${externalRequest.provider === "claude" ? "https://claude.ai/new" : "https://chatgpt.com/"}" target="_blank" rel="noopener noreferrer">Abrir ${externalRequest.provider === "claude" ? "Claude" : "ChatGPT"}</a></div>
      <label for="external-reply">Resposta da IA</label><textarea id="external-reply" class="field" rows="3" maxlength="16000" placeholder="Cole a resposta para registrá-la no curso."></textarea>
      <div class="actions" style="margin-top:8px">${button("Salvar resposta","check",'data-action="save-ai"')}</div></div>` : ""}
    </div>
    <form id="tutor-form" class="chat-compose"><label class="subtle" for="tutor-question">Sua pergunta</label><textarea id="tutor-question" class="field" maxlength="8000" placeholder="Como posso começar?">${esc(tutorInput)}</textarea>
    <button class="btn primary" type="submit" ${tutorPending ? "disabled" : ""}>${icon("arrow")}${hosted ? "Preparar pergunta" : "Enviar pergunta"}</button></form></aside>`;
  $("chat-body").scrollTop = $("chat-body").scrollHeight;
}
async function openTutor() {
  if (tutorOpen) { $("tutor-question")?.focus(); return; }
  tutorOpen = true;
  renderTutor();
  $("tutor-question")?.focus();
  try {
    const rows = await request("/api/history");
    if (tutorPending) return;
    syncTutorDraft();
    hydrateTutor(rows);
    if (tutorOpen) renderTutor();
  } catch (e) { status(e.message); }
}
async function askTutor(kind, target="code", question="") {
  if (tutorPending) { status("O tutor está respondendo ao pedido anterior."); return; }
  const l = currentLesson(), provider = app.state.provider;
  const code = $("code")?.value ?? progressOf(l).code ?? "";
  const stdin = $("stdin")?.value ?? progressOf(l).stdin ?? "";
  const answer = $("theory")?.value || "";
  if (kind === "grade" && target === "theory" && !answer.trim()) { status("Escreva sua explicação para pedir uma avaliação."); return; }
  if (kind === "ask") tutorInput = "";
  else syncTutorDraft();
  tutorOpen = true;
  tutorPending = true;
  lastFailures.delete(l.id);
  const message = {lesson:l.id, provider, question: kind === "ask" ? question : target === "theory" ? "Avalie minha resposta escrita: " + answer : "Avalie meu código no laboratório."};
  tutorMessages.push(message);
  renderTutor();
  try {
    const result = await act(kind,{lesson:l.id,provider,question,code,answer,stdin,target});
    if (hosted) externalRequest = {...result, message};
    else Object.assign(message,{reply:result.reply,id:result.id,model:result.model,effort:result.effort});
    await updateState();
    updateLessonPill(l);
  } catch (e) { lastFailures.set(l.id,e.message); }
  finally {
    tutorPending = false;
    syncTutorDraft();
    if (tutorOpen) renderTutor();
  }
}

document.addEventListener("click", async event => {
  const el = event.target.closest("button,[data-action]");
  if (!el || !app) return;
  const l = currentLesson();
  const d = el.dataset;
  try {
    if (d.go) { go(...d.go.split("/")); return; }
    if (d.tab) { changeTab(d.tab); return; }
    if (d.suggest) { $("tutor-question").value = d.suggest; $("tutor-question").focus(); return; }
    if (d.choice !== undefined) {
      const result = await act("quiz",{lesson:l.id,choice:Number(d.choice)});
      sessionTasks[l.id] = {...sessionTasks[l.id],quiz:result};
      await updateState();
      if (route[1] === l.id && activeTab === "pratica") { changeTab("pratica"); updateLessonPill(l); }
      return;
    }
    if (d.compare) {
      const card = el.closest("section");
      const result = await act("recall",{lesson:d.compare,answer:card.querySelector("textarea").value});
      card.querySelector(".review-answer").innerHTML = `<div class="reference"><strong>Resposta de referência</strong><p>${esc(result.reference)}</p><div class="actions">${button("Preciso praticar","repeat",`data-review="${d.compare}" data-rating="again"`)}${button("Lembrei bem","check",`data-review="${d.compare}" data-rating="good"`,"primary")}</div></div>`;
      return;
    }
    if (d.review) {
      const result = await act("review",{lesson:d.review,rating:d.rating});
      await updateState();
      if (route[0] === "revisao") $("main").innerHTML = renderReviews();
      status("Próxima revisão em " + formatDate(result.due) + ".");
      return;
    }
    switch (d.action) {
      case "menu": $("sidebar").classList.toggle("open"); break;
      case "tutor": await openTutor(); break;
      case "refresh-models": await loadModels(true); break;
      case "export": window.CursoPages.download(); break;
      case "import": $("import-progress")?.click(); break;
      case "copy-ai":
        $("external-prompt").select();
        await navigator.clipboard.writeText($("external-prompt").value);
        status("Pedido copiado.");
        break;
      case "save-ai": {
        const reply = $("external-reply").value.trim();
        if (!reply) { status("Cole a resposta da IA."); break; }
        const {message, ...pending} = externalRequest;
        const result = await act("external_reply",{...pending,reply});
        Object.assign(message,{reply,id:result.id,model:result.model,effort:result.effort});
        externalRequest = null;
        await updateState(); renderTutor(); status("Resposta salva.");
        break;
      }
      case "close-tutor": syncTutorDraft(); tutorOpen=false; renderTutor(); document.querySelector('#topbar [data-action="tutor"]')?.focus(); break;
      case "example": setCode(l.example); status("Exemplo carregado no editor. Execute para comparar com sua previsão."); break;
      case "reset": if (confirm("Restaurar o código inicial desta lição? As tentativas já executadas ficam no histórico.")) setCode(l.lab.starter); break;
      case "read":
        if (!progressOf(l).read) {
          await act("read",{lesson:l.id}); await updateState();
          if (route[1] === l.id) { changeTab(activeTab); updateLessonPill(l); status("Leitura registrada."); }
        }
        break;
      case "recall": {
        const answer = $("theory").value;
        const result = await act("recall",{lesson:l.id,answer});
        sessionTasks[l.id] = {...sessionTasks[l.id],answer,draft:answer,reference:result.reference};
        await updateState();
        if (route[1] === l.id && activeTab === "pratica") { changeTab("pratica"); updateLessonPill(l); }
        status("Resposta salva. Revisão em " + formatDate(result.due) + ".");
        break;
      }
      case "run": case "check": await runLab(d.action,el); break;
      case "grade-code": await askTutor("grade"); break;
      case "grade-theory": await askTutor("grade","theory"); break;
      case "solution": {
        const result = await act("solution",{lesson:l.id});
        if (route[1] === l.id && $("solution")) { $("solution").hidden = false; $("solution").textContent = result.solution; }
        break;
      }
    }
  } catch (e) { status(e.message); }
});

document.addEventListener("input", event => {
  const el = event.target;
  if (el.id === "code") { paint(); saveDraft(); }
  if (el.id === "stdin") saveDraft();
  if (el.id === "theory") {
    const id = currentLesson().id;
    sessionTasks[id] = {...sessionTasks[id],draft:el.value};
  }
  if (el.id === "history-search") $("history-results").innerHTML = renderHistoryCards(el.value);
});
document.addEventListener("scroll",event=>{ if (event.target.id === "code") alignEditor(); },true);
document.addEventListener("change",async event=>{
  const el = event.target;
  try {
    if (el.id === "import-progress" && el.files[0]) {
      await window.CursoPages.importProgress(el.files[0]);
      await updateState();
      historyItems = await request("/api/history");
      tutorMessages.length = 0; hydrateTutor(historyItems);
      if (route[0] === "ajustes") render();
      status("Progresso importado.");
    } else if (el.matches("[data-provider]")) {
      const result = await act("provider",{provider:el.value});
      app.state.provider = result.provider;
      for (const select of document.querySelectorAll("[data-provider]")) select.value = result.provider;
      if ($("tutor-model")) $("tutor-model").textContent = activeModelText(result.provider);
      status("Provedor atualizado.");
    } else if (el.matches("[data-ai-model], [data-ai-effort]")) {
      const provider = el.dataset.aiModel || el.dataset.aiEffort;
      const model = $("model-"+provider).value;
      const compatible = models[provider].models.find(m=>m.id===model)?.efforts || [];
      const effort = compatible.includes($("effort-"+provider).value) ? $("effort-"+provider).value : "";
      el.disabled = true;
      const result = await act("ai_settings",{provider,model,effort});
      app.state.ai[result.provider] = result.selection;
      if ($("tutor-model") && result.provider === app.state.provider) $("tutor-model").textContent = activeModelText(provider);
      if ($("model-settings")) $("model-settings").innerHTML = modelControls();
      status("Modelo e esforço salvos.");
    }
  } catch(e){
    if (el.matches("[data-ai-model], [data-ai-effort]") && $("model-settings")) $("model-settings").innerHTML = modelControls();
    status(e.message);
  }
});
document.addEventListener("submit",event=>{
  if (event.target.id !== "tutor-form") return;
  event.preventDefault();
  const question = $("tutor-question").value.trim();
  if (question) askTutor("ask","code",question);
});
document.addEventListener("keydown",event=>{
  if (event.key === "Escape") {
    if (event.target.id === "code") editorManualTab = true;
    if (tutorOpen) {
      syncTutorDraft(); tutorOpen=false; renderTutor(); document.querySelector('#topbar [data-action="tutor"]')?.focus();
    }
    $("sidebar").classList.remove("open");
  }
  if (event.target.id !== "code") return;
  const area=event.target;
  if (event.key === "Tab" && !event.shiftKey && !editorManualTab) {
    event.preventDefault(); area.setRangeText("    ",area.selectionStart,area.selectionEnd,"end"); paint(); saveDraft();
  } else if (event.key === "Tab") {
    editorManualTab = false;
  } else if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault(); runLab("run");
  } else if (event.key === "Enter" && !event.shiftKey) {
    const line=area.value.slice(0,area.selectionStart).split("\n").at(-1);
    const whitespace=/^\s*/.exec(line)[0];
    if (whitespace || line.trimEnd().endsWith(":")) {
      event.preventDefault();
      area.setRangeText("\n"+whitespace+(line.trimEnd().endsWith(":")?"    ":""),area.selectionStart,area.selectionEnd,"end");
      paint(); saveDraft();
    }
  }
});

async function initialize() {
  try {
    app = await request("/api/init");
    token = app.token;
    modules = app.modules;
    lessons = modules.flatMap(m=>m.lessons.map(l=>({...l,module:m})));
    byId = Object.fromEntries(lessons.map(l=>[l.id,l]));
    hydrateTutor(app.state.recent);
    applyRoute();
    window.addEventListener("hashchange",applyRoute);
  } catch (e) {
    $("main").innerHTML = `<div class="empty">O curso não carregou. ${esc(e.message)}</div>`;
  }
}
initialize();
