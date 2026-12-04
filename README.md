# Instituto Python

Curso interativo em português com 46 lições de Python, algoritmos, Git, Windows, SQL e IA aplicada.

## Edição web

O GitHub Pages serve o material, os exercícios e o laboratório de Python e SQLite. O código executa em um Web Worker com Pyodide. O primeiro carregamento do laboratório precisa de acesso ao CDN do Pyodide.

O progresso fica no IndexedDB do navegador. Para retomar em outro computador, exporte o histórico em **Configurações** e importe o JSON na edição web de destino. Você também pode importar o JSON exportado pelo aplicativo Windows. Guarde o arquivo de histórico em um local privado.

Para consultar IA na edição web, use o tutor para preparar um pedido com contexto. Cole-o no ChatGPT ou no Claude e salve a resposta no histórico do curso. Escolha o modelo e o esforço na ferramenta externa.

## Edição Windows

Baixe e extraia `Instituto_Python.zip`. Com Python 3.10 ou superior, dê dois cliques em `Abrir_Curso.cmd`. Mantenha o terminal aberto enquanto estuda. O aplicativo abre em `http://127.0.0.1:8765/`.

Os exercícios de Git e PowerShell, a consulta de catálogo do Codex e a avaliação automática com as CLIs estão na edição Windows. Em **Configurações**, selecione o provedor e preencha modelo e esforço conforme as opções exibidas. O progresso local fica em `.dados/progresso.sqlite3`.

## Gerar a página

Com os arquivos da edição Windows extraídos, execute `python publicar_pages.py`. O diretório `.pages` contém os arquivos para publicar na raiz da branch configurada no GitHub Pages. A compilação inclui apenas materiais e código do curso.
