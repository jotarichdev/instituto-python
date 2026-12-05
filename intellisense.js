(() => {
  "use strict";

  function catalog(lines) {
    return lines.trim().split("\n").map(line => {
      const [label, detail = label, description = ""] = line.trim().split("|");
      return {label, detail, description};
    });
  }

  const python = catalog(`
    print|print(*objetos, sep=" ", end="\\n")|Mostra valores na saída do laboratório.
    len|len(objeto)|Conta os itens de uma coleção ou os caracteres de um texto.
    range|range(início, fim, passo)|Gera uma sequência de inteiros. O fim fica de fora.
    input|input(mensagem)|Lê uma linha da entrada do laboratório.
    enumerate|enumerate(iterável, start=0)|Percorre os itens acompanhados de seus índices.
    zip|zip(*iteráveis)|Agrupa os itens que ocupam a mesma posição.
    sorted|sorted(iterável, key=None, reverse=False)|Cria uma nova lista ordenada.
    sum|sum(iterável, start=0)|Soma os valores de uma sequência.
    open|open(arquivo, modo="r", encoding=None)|Abre um arquivo para leitura ou escrita.
    str|str(valor)|Converte o valor em texto.
    int|int(valor)|Converte o valor em inteiro.
    float|float(valor)|Converte o valor em número decimal.
    bool|bool(valor)|Converte o valor em True ou False.
    list|list(iterável)|Cria uma lista.
    dict|dict(**pares)|Cria um dicionário de chaves e valores.
    set|set(iterável)|Cria um conjunto com elementos únicos.
    tuple|tuple(iterável)|Cria uma tupla.
    abs|abs(número)|Retorna o valor absoluto.
    round|round(número, casas)|Arredonda um número.
    min|min(iterável)|Retorna o menor elemento.
    max|max(iterável)|Retorna o maior elemento.
    any|any(iterável)|Retorna True se algum item for verdadeiro.
    all|all(iterável)|Retorna True se todos os itens forem verdadeiros.
    isinstance|isinstance(objeto, tipo)|Verifica o tipo de um objeto.
    type|type(objeto)|Mostra a classe do objeto.
    super|super()|Acessa métodos de classes ancestrais.
    ValueError|ValueError(mensagem)|Exceção para um valor inadequado.
    TypeError|TypeError(mensagem)|Exceção para um tipo inadequado.
    Exception|Exception(mensagem)|Exceção de propósito geral.
    FileNotFoundError|FileNotFoundError|Exceção para um arquivo ausente.
  `).concat("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield".split(" ").map(label => ({
    label, detail: label, description: "Palavra-chave de Python."
  })));

  const pythonMembers = {
    str: catalog(`
      strip|strip(chars=None)|Remove espaços ou os caracteres indicados das duas pontas.
      lower|lower()|Converte o texto em minúsculas.
      upper|upper()|Converte o texto em maiúsculas.
      split|split(sep=None, maxsplit=-1)|Divide o texto em uma lista.
      join|join(iterável)|Une textos usando a própria string como separador.
      replace|replace(antigo, novo, count=-1)|Substitui trechos do texto.
      startswith|startswith(prefixo)|Testa o início do texto.
      endswith|endswith(sufixo)|Testa o fim do texto.
      find|find(trecho)|Retorna a posição do trecho ou -1.
      isdigit|isdigit()|Verifica se o texto é formado por dígitos.
    `),
    list: catalog(`
      append|append(item)|Adiciona um item ao fim da lista.
      extend|extend(iterável)|Adiciona vários itens ao fim da lista.
      insert|insert(índice, item)|Insere um item na posição escolhida.
      pop|pop(índice=-1)|Remove e retorna um item.
      remove|remove(item)|Remove a primeira ocorrência do item.
      sort|sort(key=None, reverse=False)|Ordena a própria lista.
      reverse|reverse()|Inverte a própria lista.
      index|index(item)|Busca o índice de um item.
      count|count(item)|Conta as ocorrências de um item.
    `),
    dict: catalog(`
      get|get(chave, padrão=None)|Busca uma chave com um valor padrão opcional.
      items|items()|Percorre pares de chave e valor.
      keys|keys()|Percorre as chaves.
      values|values()|Percorre os valores.
      update|update(pares)|Inclui ou atualiza pares de chave e valor.
      setdefault|setdefault(chave, padrão=None)|Busca a chave e a cria se estiver ausente.
      pop|pop(chave)|Remove uma chave e retorna seu valor.
    `),
    set: catalog(`
      add|add(item)|Adiciona um elemento.
      discard|discard(item)|Remove um elemento se estiver presente.
      union|union(*outros)|Une os elementos dos conjuntos.
      intersection|intersection(*outros)|Mantém os elementos em comum.
      difference|difference(*outros)|Mantém os elementos exclusivos deste conjunto.
    `),
    "pathlib.Path": catalog(`
      exists|exists()|Verifica se o caminho existe.
      is_file|is_file()|Verifica se o caminho aponta para um arquivo.
      is_dir|is_dir()|Verifica se o caminho aponta para uma pasta.
      read_text|read_text(encoding=None)|Lê o conteúdo de um arquivo de texto.
      write_text|write_text(texto, encoding=None)|Grava texto no arquivo.
      mkdir|mkdir(parents=False, exist_ok=False)|Cria uma pasta.
      glob|glob(padrão)|Busca caminhos com um padrão.
      iterdir|iterdir()|Percorre os itens de uma pasta.
      name|name|Nome do último componente do caminho.
      suffix|suffix|Extensão do arquivo.
      parent|parent|Pasta que contém o caminho.
    `),
  };

  const modules = {
    csv: "reader writer DictReader DictWriter",
    collections: "Counter defaultdict deque namedtuple",
    dataclasses: "dataclass field asdict",
    datetime: "date datetime timedelta timezone",
    itertools: "chain product combinations permutations",
    json: "load loads dump dumps",
    logging: "getLogger basicConfig DEBUG INFO WARNING ERROR",
    math: "ceil floor sqrt pi isclose",
    os: "environ getcwd listdir path",
    pathlib: "Path PurePath",
    random: "choice randint random sample shuffle",
    re: "search match fullmatch findall finditer sub split compile",
    shutil: "copy copy2 copytree move",
    sqlite3: "connect Row Error",
    statistics: "mean median mode stdev",
    subprocess: "run PIPE CompletedProcess",
    typing: "Any Iterable Optional Protocol",
    unittest: "TestCase main",
  };

  const sqlKeywords = catalog(`
    SELECT|SELECT colunas FROM tabela|Consulta dados.
    WHERE|WHERE condição|Filtra linhas por uma condição.
    JOIN|JOIN tabela ON condição|Relaciona linhas de duas tabelas.
    LEFT JOIN|LEFT JOIN tabela ON condição|Preserva todas as linhas da tabela à esquerda.
    GROUP BY|GROUP BY colunas|Agrupa linhas para cálculos como COUNT e SUM.
    HAVING|HAVING condição|Filtra os grupos depois da agregação.
    ORDER BY|ORDER BY coluna ASC/DESC|Ordena as linhas do resultado.
    COUNT|COUNT(*)|Conta linhas.
    SUM|SUM(coluna)|Soma os valores de uma coluna.
    AVG|AVG(coluna)|Calcula a média.
    ROUND|ROUND(valor, casas)|Arredonda um número.
    COALESCE|COALESCE(valor, alternativa)|Retorna o primeiro argumento diferente de NULL.
    LIMIT|LIMIT quantidade|Limita o número de linhas retornadas.
  `).concat("AS ASC BEGIN BY CASE COMMIT CREATE DELETE DESC DISTINCT ELSE END EXISTS FROM IN INSERT INTO IS LIKE MAX MIN NOT NULL OFFSET ON OR AND ROLLBACK SET TABLE THEN UNION UPDATE VALUES WHEN WITH".split(" ").map(label => ({
    label, detail: label, description: "Palavra-chave ou função do SQLite."
  })));
  const tables = {
    robos: ["id", "nome"],
    execucoes: ["id", "robo_id", "status", "segundos"],
  };

  const powershell = catalog(`
    Get-ChildItem|Get-ChildItem -Path caminho|Lista arquivos e pastas.
    Get-Content|Get-Content -Path caminho|Lê o conteúdo de um arquivo.
    Get-Location|Get-Location|Mostra a pasta atual.
    Set-Location|Set-Location -Path caminho|Muda a pasta atual.
    Test-Path|Test-Path -Path caminho|Verifica se o caminho existe.
    Join-Path|Join-Path pasta nome|Combina partes de um caminho.
    Set-Content|Set-Content -Path caminho -Value valor|Grava conteúdo em um arquivo.
    New-Item|New-Item -ItemType Directory -Path caminho|Cria um item, como uma pasta.
    Select-Object|Select-Object -Property nome|Seleciona propriedades dos objetos.
    Where-Object|Where-Object { condição }|Filtra os objetos que passam pela condição.
    Sort-Object|Sort-Object -Property nome|Ordena os objetos.
    ForEach-Object|ForEach-Object { ação }|Executa uma ação para cada objeto.
    Write-Output|Write-Output valor|Envia um valor para a saída.
    Get-Command|Get-Command nome|Localiza um comando disponível.
    Get-Help|Get-Help nome -Examples|Mostra a ajuda e exemplos do comando.
    Get-Acl|Get-Acl -Path caminho|Consulta as permissões do caminho.
    Get-FileHash|Get-FileHash -Path caminho|Calcula o hash de um arquivo.
    Get-NetIPConfiguration|Get-NetIPConfiguration|Mostra a configuração de rede.
    Resolve-DnsName|Resolve-DnsName nome|Consulta um nome no DNS.
    Test-NetConnection|Test-NetConnection host -Port porta|Testa a conexão com o destino.
    Get-Process|Get-Process|Lista os processos em execução.
    git|git comando|Executa o Git.
    $env:Path|$env:Path|Lista os caminhos onde o Windows procura comandos.
    $PWD|$PWD|Pasta atual da sessão.
    $LASTEXITCODE|$LASTEXITCODE|Código de saída do último executável.
    $_|$_|Objeto atual do pipeline.
    $true|$true|Valor booleano verdadeiro.
    $false|$false|Valor booleano falso.
    $null|$null|Ausência de valor.
  `);
  const git = catalog(`
    status|git status|Mostra o estado dos arquivos da cópia de trabalho.
    diff|git diff|Mostra diferenças nas alterações.
    add|git add arquivo|Prepara alterações para o próximo commit.
    commit|git commit -m "mensagem"|Registra as alterações preparadas.
    log|git log --oneline|Exibe o histórico de commits.
    branch|git branch|Lista branches locais.
    switch|git switch branch|Troca a branch atual.
    merge|git merge branch|Integra os commits de outra branch.
    restore|git restore arquivo|Restaura um arquivo a partir do índice.
    fetch|git fetch remoto|Busca atualizações do remoto.
    pull|git pull|Busca e integra as alterações do remoto.
    push|git push|Envia commits ao remoto.
    clone|git clone URL|Cria uma cópia de um repositório.
    init|git init|Inicializa um repositório.
    remote|git remote -v|Mostra os repositórios remotos.
  `);

  const entry = (label, description, detail = label) => ({label, detail, description});
  const moduleMembers = name => (modules[name] || "").split(" ").filter(Boolean)
    .map(label => entry(label, "Membro do módulo " + name + ".", name + "." + label));

  const quoted = {
    python: /("""|'''|"|')|(#)/g,
    sql: /(["'`]|\[)|(--|\/\*)/g,
    powershell: /(["'])|(#|<#)/g,
  };

  function readSource(source, caret, language) {
    const tokens = new RegExp(quoted[language]);
    const before = source.slice(0, caret);
    let code = "";
    let pos = 0;
    let inside = false;
    for (let marker; (marker = tokens.exec(source));) {
      const [start, quote, comment] = marker;
      code += source.slice(pos, marker.index);
      const multiline = comment === "/*" || comment === "<#";
      const end = multiline ? (comment === "/*" ? "*/" : "#>") : comment ? "\n" : quote === "[" ? "]" : quote;
      let index = tokens.lastIndex;
      let closed = false;
      while (index < source.length) {
        if (quote && quote.length === 1 && source[index] === "\n" && language === "python") break;
        if (quote && ((language === "python" && source[index] === "\\")
          || (language === "powershell" && quote === '"' && source[index] === "`"))) {
          index = Math.min(index + 2, source.length);
        } else if (source.startsWith(end, index)) {
          index += end.length;
          if (!quote || language === "python" || !source.startsWith(end, index)) {
            closed = true;
            break;
          }
          index += end.length;
        } else {
          index++;
        }
      }
      if (marker.index < caret && (index > caret || (index === caret && !closed))) inside = true;
      const masked = source.slice(marker.index, index).replace(/[^\n]/g, " ");
      code += quote && language === "python" ? '"' + masked.slice(1) : masked;
      tokens.lastIndex = pos = index;
    }
    return {before, code: code + source.slice(pos), inside};
  }

  function pythonOptions(code, line, receiver) {
    const imports = new Map();
    const locals = new Map();
    const types = new Map();
    for (const match of code.matchAll(/^\s*import ([\w.]+)(?:[ \t]+as[ \t]+(\w+))?|^\s*from ([\w.]+) import (\w+)(?:[ \t]+as[ \t]+(\w+))?/gm)) {
      const [, module, alias, parent, name, importedAs] = match;
      imports.set(importedAs || alias || name || module.split(".")[0], parent ? parent + "." + name : (alias ? module : module.split(".")[0]));
    }
    for (const [, kind, name, args] of code.matchAll(/^[ \t]*(?:async[ \t]+)?(def|class)[ \t]+([\p{L}_][\p{L}\p{N}\p{M}_]*)[ \t]*(?:\(([^)\n]*)\))?/gmu)) {
      locals.set(name, entry(name, kind === "def" ? "Função definida no seu código." : "Classe definida no seu código.", name + "(" + (args || "") + ")"));
      if (kind === "def") {
        for (const param of (args || "").split(",")) {
          const arg = /^\s*\**([\p{L}_][\p{L}\p{N}\p{M}_]*)/u.exec(param)?.[1];
          if (arg && !locals.has(arg)) locals.set(arg, entry(arg, "Parâmetro de " + name + "."));
        }
      }
    }
    for (const [, name, value] of code.matchAll(/^[ \t]*([\p{L}_][\p{L}\p{N}\p{M}_]*)[ \t]*(?::[^=\n]+)?=[ \t]*(?!=)([^\n]+)/gmu)) {
      if (!locals.has(name)) locals.set(name, entry(name, "Variável do seu código."));
      const expr = value.trimStart();
      const constructor = /^([\w.]+)\(/.exec(expr)?.[1];
      const module = constructor?.split(".")[0];
      const type = constructor ? (imports.get(module) || module) + constructor.slice(module.length)
        : expr.startsWith('"') ? "str" : expr.startsWith("[") ? "list"
          : expr.startsWith("{") ? (expr.includes(":") || /^\{\s*\}/.test(expr) ? "dict" : "set") : null;
      if (type && Object.hasOwn(pythonMembers, type)) types.set(name, type);
      else types.delete(name);
    }
    for (const [, targets] of code.matchAll(/\bfor\s+([\p{L}\p{N}\p{M}_, \t]+?)\s+in\b/gu)) {
      for (const item of targets.split(",").map(name => name.trim())) {
        if (item && !locals.has(item)) locals.set(item, entry(item, "Variável do laço for."));
      }
    }
    if (receiver !== undefined) {
      const target = imports.get(receiver) || receiver;
      const members = pythonMembers[types.get(receiver) || target];
      if (members) return members;
      if (Object.hasOwn(modules, target)) return moduleMembers(target);
      return Object.values(pythonMembers).flat();
    }
    const from = /^\s*from\s+([\w.]+)\s+import\s+[^#]*$/.exec(line);
    if (from) return Object.hasOwn(modules, from[1]) ? moduleMembers(from[1]) : [];
    const importsList = Object.keys(modules).map(label => entry(label, "Módulo da biblioteca padrão."));
    if (/^\s*(?:from|import)\s+[\w.]*$/.test(line)) return importsList;
    return [...locals.values(), ...Array.from(imports, ([label, module]) => entry(label, "Importado de " + module + ".")), ...python, ...importsList];
  }

  function sqlOptions(code, receiver) {
    const schema = new Map(Object.entries(tables));
    const aliases = new Map();
    for (const [, table, definitions] of code.matchAll(/\bCREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([^;]+)/gi)) {
      const columns = definitions.split(",").map(part => /^\s*(\w+)\s+\w+/.exec(part)?.[1])
        .filter(name => name && !/^(PRIMARY|UNIQUE|CHECK|FOREIGN|CONSTRAINT)$/i.test(name));
      if (columns.length) schema.set(table.toLowerCase(), columns);
    }
    for (const [, table, alias] of code.matchAll(/\b(?:FROM|JOIN)\s+(\w+)(?=(?:\s+AS)?\s+(\w+))/gi)) {
      if (!/^(WHERE|ON|JOIN|INNER|LEFT|RIGHT|CROSS|GROUP|HAVING|ORDER|LIMIT|UNION)$/i.test(alias)) aliases.set(alias.toLowerCase(), table.toLowerCase());
    }
    const columnEntries = (table, columns) => columns.map(label => entry(label, "Coluna da tabela " + table + ".", table + "." + label));
    if (receiver) {
      const table = aliases.get(receiver.toLowerCase()) || receiver.toLowerCase();
      return columnEntries(table, schema.get(table) || []);
    }
    return [...Array.from(schema, ([table, columns]) => [entry(table, "Tabela do banco de treino.", table + "(" + columns.join(", ") + ")"), ...columnEntries(table, columns)]).flat(), ...sqlKeywords];
  }

  function powershellOptions(code, line) {
    if (/(?:^|[|;])\s*git\s+[\w-]*$/i.test(line)) return git;
    return [...Array.from(code.matchAll(/(\$[\w:]+)[ \t]*=(?!=)|\bfunction\s+([\w-]+)/gi), match => (
      entry(match[1] || match[2], match[1] ? "Variável do seu script." : "Função do seu script.")
    )), ...powershell];
  }

  function suggest(source, caret, language, manual = false) {
    if (!Object.hasOwn(quoted, language)) return null;
    const {before, code, inside} = readSource(source, caret, language);
    if (inside) return null;
    const line = before.slice(before.lastIndexOf("\n") + 1);
    const identifier = language === "powershell" ? /[\p{L}\p{N}\p{M}_$:-]+$/u : /[\p{L}\p{N}\p{M}_]+$/u;
    const prefix = line.match(identifier)?.[0] || "";
    const start = caret - prefix.length;
    const rest = source.slice(caret).match(language === "powershell" ? /^[\p{L}\p{N}\p{M}_$:-]*/u : /^[\p{L}\p{N}\p{M}_]*/u)[0];
    const left = before.slice(0, start);
    const receiver = left.match(/([\p{L}_][\p{L}\p{N}\p{M}_]*)\.$/u)?.[1];
    const member = language === "python" && /[\]}'")]\.$/.test(left);
    if (!manual && !prefix && !receiver && !member) return null;
    const clean = code.slice(0, start) + " ".repeat(prefix.length + rest.length) + code.slice(caret + rest.length);
    const options = language === "python"
      ? pythonOptions(clean, line, receiver ?? (member ? "" : undefined))
      : language === "sql" ? sqlOptions(clean, receiver) : powershellOptions(clean, line);
    const normalize = language === "python" ? value => value : value => value.toLowerCase();
    const normalized = normalize(prefix);
    const matches = new Map();
    for (const item of options) {
      const key = normalize(item.label);
      if (key.startsWith(normalized) && (manual || key !== normalized) && !matches.has(key)) matches.set(key, item);
      if (matches.size === 10) break;
    }
    return matches.size ? {items: [...matches.values()], start, end: caret + rest.length} : null;
  }

  function attach(area, language) {
    const popup = document.createElement("div");
    popup.className = "code-suggestions";
    popup.hidden = true;
    popup.innerHTML = '<ul id="code-suggestion-list" role="listbox" aria-label="Sugestões de código"></ul><div class="code-suggestion-detail" aria-hidden="true"></div>';
    area.after(popup);
    area.setAttribute("aria-autocomplete", "list");
    area.setAttribute("aria-controls", "code-suggestion-list");
    const list = popup.firstElementChild;
    const detail = popup.lastElementChild;
    let result, current, anchor;
    let inserting = false;

    function close() {
      result = null;
      popup.hidden = true;
      area.removeAttribute("aria-activedescendant");
    }

    function select(index) {
      current = (index + result.items.length) % result.items.length;
      for (const [i, option] of Array.from(list.children).entries()) {
        option.setAttribute("aria-selected", String(i === current));
      }
      const option = list.children[current];
      area.setAttribute("aria-activedescendant", option.id);
      option.scrollIntoView({block: "nearest", inline: "nearest"});
      const {detail: signature, description} = result.items[current];
      detail.textContent = signature + (description ? " · " + description : "");
    }

    function update(manual = false) {
      if (inserting || area.selectionStart !== area.selectionEnd) return close();
      anchor = area.selectionStart;
      result = suggest(area.value, anchor, language, manual);
      if (!result) return close();
      const row = area.value.slice(0, anchor).split("\n").length;
      popup.classList.toggle("above", row * 21 - area.scrollTop > area.clientHeight / 2);
      list.replaceChildren(...result.items.map((item, index) => {
        const option = document.createElement("li");
        option.id = "code-suggestion-" + index;
        option.dataset.index = index;
        option.setAttribute("role", "option");
        option.textContent = item.label;
        option.setAttribute("aria-label", [item.detail, item.description].filter(Boolean).join(". "));
        return option;
      }));
      list.scrollTop = 0;
      popup.hidden = false;
      select(0);
    }

    function accept(index) {
      if (!result || area.selectionStart !== anchor || area.selectionEnd !== anchor) return close();
      const {items, start, end} = result;
      close();
      area.setRangeText(items[index].label, start, end, "end");
      inserting = true;
      area.dispatchEvent(new Event("input", {bubbles: true}));
      inserting = false;
    }

    area.addEventListener("input", event => event.isComposing ? close() : update());
    area.addEventListener("compositionend", () => update());
    for (const event of ["blur", "pointerdown", "scroll"]) area.addEventListener(event, close);
    area.addEventListener("selectionchange", () => {
      if (area.selectionStart !== anchor || area.selectionEnd !== anchor) close();
    });
    popup.addEventListener("pointerdown", event => event.preventDefault());
    popup.addEventListener("click", event => {
      const option = event.target.closest("[data-index]");
      if (option) accept(Number(option.dataset.index));
    });
    area.addEventListener("keydown", event => {
      if (event.isComposing) return;
      const {key, ctrlKey, metaKey, altKey, shiftKey} = event;
      if ((ctrlKey || metaKey) && event.code === "Space" && !altKey && !shiftKey) update(true);
      else if (!result) return;
      else if (key === "Escape") close();
      else if (!ctrlKey && !metaKey && !altKey && !shiftKey && (key === "ArrowDown" || key === "ArrowUp")) select(current + (key === "ArrowDown" ? 1 : -1));
      else if (!ctrlKey && !metaKey && !altKey && !shiftKey && (key === "Enter" || key === "Tab")) accept(current);
      else {
        if (["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown", "Tab", "Enter"].includes(key)) close();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    });
  }

  globalThis.LabIntelliSense = {attach, suggest};
})();
