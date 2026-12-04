import {loadPyodide} from "https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs";

const runtime = Promise.all([
  loadPyodide(),
  fetch("./runner.py").then(response => {
    if (!response.ok) throw new Error("O código do laboratório não está disponível.");
    return response.text();
  }),
]);

self.onmessage = async ({data:{language,job}}) => {
  try {
    const [python,source] = await runtime;
    self.postMessage({ready:true});
    python.FS.mkdir("/exercicio");
    python.FS.chdir("/exercicio");
    const globals = python.toPy({__name__:"curso_lab",job_payload:JSON.stringify(job),lab_language:language});
    try {
      python.runPython(source,{globals});
      const raw = python.runPython(
        "json.dumps((python_job if lab_language == 'python' else sql_job)(json.loads(job_payload)), default=str)",
        {globals},
      );
      const result = JSON.parse(raw);
      result.pass = Boolean(result.checks.length && result.checks.every(check=>check.ok) && !result.error);
      self.postMessage({result});
    } finally { globals.destroy(); }
  } catch (error) {
    self.postMessage({result:{output:"",error:String(error.message||error).slice(0,2000),checks:[],pass:false}});
  }
};
