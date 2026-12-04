import ast, contextlib, io, json, sqlite3, sys, time, traceback
from pathlib import Path

SCHEMA = """
CREATE TABLE robos (id INTEGER PRIMARY KEY, nome TEXT NOT NULL);
CREATE TABLE execucoes (
    id INTEGER PRIMARY KEY,
    robo_id INTEGER NOT NULL REFERENCES robos(id),
    status TEXT NOT NULL,
    segundos INTEGER
);
INSERT INTO robos VALUES (1, 'Fiscal'), (2, 'Estoque'), (3, 'Cadastro');
INSERT INTO execucoes VALUES (1,1,'ok',12), (2,1,'erro',8),
    (3,2,'ok',18), (4,2,'ok',20);
"""


class Saida(io.StringIO):
    def write(self, value):
        remaining = max(0, 14000 - self.tell())
        super().write(value[:remaining])
        return len(value)


def python_check(source, variables):
    tree = ast.parse(source)
    if tree.body and isinstance(tree.body[-1], ast.Expr):
        last = ast.Expression(tree.body.pop().value)
        exec(compile(tree, "<verificação>", "exec"), variables)
        if not eval(compile(last, "<verificação>", "eval"), variables):
            raise AssertionError("O resultado difere do esperado.")
    else:
        exec(compile(tree, "<verificação>", "exec"), variables)


def python_job(job):
    import types
    module = types.ModuleType("__laboratorio__")
    sys.modules[module.__name__] = module
    namespace = module.__dict__
    namespace.update(__file__=str(Path.cwd() / "exercicio.py"), __name__=module.__name__)
    output = Saida()
    result = {"output": "", "error": "", "checks": []}
    with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
        try:
            sys.stdin = io.StringIO(job["stdin"])
            source = Path("exercicio.py")
            source.write_text(job["code"], encoding="utf-8")
            compiled = compile(job["code"], str(source), "exec")
            if not job["check"]:
                sys.modules["__main__"] = module
                namespace["__name__"] = "__main__"
            try:
                exec(compiled, namespace)
            except SystemExit as exc:
                if exc.code not in (None, 0):
                    raise
        except BaseException:
            result["error"] = "".join(traceback.format_exception(*sys.exc_info(), limit=-4))[-3800:]
        result["output"] = output.getvalue()
        if not result["error"] and job["check"]:
            namespace["_saida"] = result["output"]
            for label, source in job["checks"]:
                try:
                    python_check(source, namespace.copy())
                    result["checks"].append({"label": label, "ok": True})
                except BaseException as exc:
                    result["checks"].append({"label": label, "ok": False, "detail": f"{type(exc).__name__}: {exc}"[:400]})
    return result


def sql_check(conn, table, spec):
    if not spec.startswith("@"):
        return table["rows"] == json.loads(spec)
    kind, name, *args = spec[1:].split(":")
    if kind == "table":
        pk, *required = args[0].split(",")
        columns = {r[1]: r for r in conn.execute("SELECT * FROM pragma_table_info(?)", (name,))}
        return pk in columns and columns[pk][5] == 1 and all(x in columns and columns[x][3] for x in required)
    if kind == "foreign":
        col, target, foreign_col = args
        return any(row[2:5] == (target, col, foreign_col) for row in conn.execute("SELECT * FROM pragma_foreign_key_list(?)", (name,)))
    if kind == "index":
        index, col = args
        names = {row[1] for row in conn.execute("SELECT * FROM pragma_index_list(?)", (name,))}
        return index in names and [row[2] for row in conn.execute("SELECT * FROM pragma_index_info(?)", (index,))] == [col]
    return False


def sql_job(job):
    result = {"output": "", "error": "", "checks": [], "table": {"columns": [], "rows": []}}
    with contextlib.closing(sqlite3.connect(":memory:", isolation_level=None)) as conn:
        conn.execute("PRAGMA foreign_keys = ON")
        conn.executescript(SCHEMA)
        conn.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action in (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH) else sqlite3.SQLITE_OK)
        deadline = time.monotonic() + 4
        conn.set_progress_handler(lambda: int(time.monotonic() > deadline), 1000)
        buffer = ""
        try:
            for char in job["code"] + "\n;":
                buffer += char
                if char == ";" and sqlite3.complete_statement(buffer):
                    cursor = conn.execute(buffer)
                    if cursor.description:
                        result["table"] = {
                            "columns": [item[0] for item in cursor.description],
                            "rows": [list(row) for row in cursor.fetchmany(200)],
                        }
                    buffer = ""
            if job["check"]:
                for label, spec in job["checks"]:
                    ok = sql_check(conn, result["table"], spec)
                    result["checks"].append({"label": label, "ok": bool(ok), "detail": "" if ok else "Confira as linhas, a ordem ou a estrutura pedida."})
            if not result["table"]["columns"]:
                result["output"] = "SQL executado. Uma consulta SELECT exibe os dados."
        except sqlite3.Error as exc:
            result["error"] = str(exc)
    return result

