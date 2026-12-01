<div align="center">

# mcp-scaffold

**Gera a estrutura de um servidor Model Context Protocol (MCP) em segundos.**

[![CI](https://img.shields.io/github/actions/workflow/status/RaihNoDev2/mcp-scaffold/ci.yml?style=for-the-badge&labelColor=0D1117&logo=github)](../../actions)
[![License: MIT](https://img.shields.io/badge/License-MIT-DC5368?style=for-the-badge&labelColor=0D1117)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0D1117)](https://www.typescriptlang.org)
[![MCP](https://img.shields.io/badge/MCP-compatible-9F3047?style=for-the-badge&labelColor=0D1117)](https://modelcontextprotocol.io)

</div>

---

## ✨ O que faz

Cria um projeto completo de **servidor MCP** com:

- `package.json` com a dependência `@modelcontextprotocol/sdk`
- `tsconfig.json` configurado
- `src/index.ts` — servidor funcional (stdio) com uma tool `echo` de exemplo
- `README.md` com instruções de configuração
- `.gitignore` e `.env.example`

## 📦 Instalação

```bash
npm install -g @raihnodev/mcp-scaffold
```

ou use direto com `npx`:

```bash
npx @raihnodev/mcp-scaffold meu-servidor
```

## 🚀 Uso

```bash
mcp-scaffold meu-servidor -d "Servidor MCP de exemplo"
```

Saída:

```
✅ Projeto MCP criado com sucesso!
   Diretório: /caminho/meu-servidor
   Arquivos:  package.json, tsconfig.json, src/index.ts, README.md, .gitignore, .env.example

Próximos passos:
   cd meu-servidor
   npm install
   npm run build
```

### Opções

| Flag | Descrição |
|------|-----------|
| `-d, --description` | Descrição do projeto |
| `--dir` | Diretório onde criar (padrão: atual) |
| `-h, --help` | Ajuda |
| `-v, --version` | Versão |

## 🧩 Uso programático

```ts
import { scaffold } from "@raihnodev/mcp-scaffold";

const result = await scaffold({ name: "meu-servidor", directory: "./apps" });
console.log(result.directory); // ./apps/meu-servidor
console.log(result.files);     // ["package.json", ...]
```

## 🧪 Testes

```bash
npm install
npm test
```

## 📄 Licença

MIT © [RaihNoDev](https://github.com/RaihNoDev2)
