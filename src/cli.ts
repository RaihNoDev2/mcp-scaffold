#!/usr/bin/env node
import { scaffold } from "./generator.js";

const VERSION = "1.0.0";

function printHelp(): void {
  console.log(
    [
      "",
      "mcp-scaffold — gera servidores Model Context Protocol",
      "",
      "Uso:",
      "  mcp-scaffold <nome> [opções]",
      "",
      "Opções:",
      "  -d, --description <texto>  Descrição do projeto",
      "      --dir <caminho>        Diretório onde criar (padrão: atual)",
      "  -h, --help                 Mostra esta ajuda",
      "  -v, --version              Mostra a versão",
      "",
      "Exemplo:",
      "  mcp-scaffold meu-servidor -d \"Servidor MCP de exemplo\"",
      "",
    ].join("\n")
  );
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);

  let name: string | undefined;
  let description: string | undefined;
  let directory: string | undefined;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      printHelp();
      return;
    }
    if (arg === "-v" || arg === "--version") {
      console.log(VERSION);
      return;
    }
    if (arg === "-d" || arg === "--description") {
      description = argv[++i];
      continue;
    }
    if (arg === "--dir") {
      directory = argv[++i];
      continue;
    }
    if (!arg.startsWith("-") && name === undefined) {
      name = arg;
    }
  }

  if (!name) {
    printHelp();
    process.exitCode = 1;
    return;
  }

  const result = await scaffold({ name, description, directory });

  console.log("");
  console.log("✅ Projeto MCP criado com sucesso!");
  console.log("   Diretório: " + result.directory);
  console.log("   Arquivos:  " + result.files.join(", "));
  console.log("");
  console.log("Próximos passos:");
  console.log("   cd " + name);
  console.log("   npm install");
  console.log("   npm run build");
  console.log("");
}

main().catch((err) => {
  console.error("Erro:", err instanceof Error ? err.message : err);
  process.exit(1);
});
