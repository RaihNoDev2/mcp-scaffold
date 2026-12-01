import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface ScaffoldOptions {
  /** Nome do projeto/servidor. */
  name: string;
  /** Descrição do projeto. */
  description?: string;
  /** Diretório onde o projeto será criado (padrão: cwd). */
  directory?: string;
}

export interface ScaffoldResult {
  directory: string;
  files: string[];
}

/** Normaliza o nome para kebab-case seguro. */
export function sanitizeName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function packageJson(name: string, description: string): string {
  return (
    JSON.stringify(
      {
        name,
        version: "1.0.0",
        description,
        type: "module",
        main: "dist/index.js",
        scripts: {
          build: "tsc",
          start: "node dist/index.js",
          dev: "tsc --watch",
        },
        dependencies: {
          "@modelcontextprotocol/sdk": "^1.6.1",
        },
        devDependencies: {
          "@types/node": "^22.0.0",
          typescript: "^5.7.0",
        },
      },
      null,
      2
    ) + "\n"
  );
}

function tsconfig(): string {
  return (
    JSON.stringify(
      {
        compilerOptions: {
          target: "ES2022",
          module: "NodeNext",
          moduleResolution: "NodeNext",
          lib: ["ES2022"],
          outDir: "dist",
          rootDir: "src",
          strict: true,
          esModuleInterop: true,
          skipLibCheck: true,
          types: ["node"],
        },
        include: ["src"],
      },
      null,
      2
    ) + "\n"
  );
}

const SERVER_TEMPLATE = `import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "__NAME__", version: "1.0.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "echo",
      description: "Repete a mensagem recebida. Substitua por suas ferramentas.",
      inputSchema: {
        type: "object",
        properties: {
          message: { type: "string", description: "Mensagem a repetir." },
        },
        required: ["message"],
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "echo") {
    return {
      content: [{ type: "text", text: String(args?.message ?? "") }],
    };
  }

  return {
    isError: true,
    content: [{ type: "text", text: "Ferramenta desconhecida: " + name }],
  };
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Erro ao iniciar o servidor MCP:", err);
  process.exit(1);
});
`;

function readme(name: string, description: string): string {
  return [
    "# " + name,
    "",
    description,
    "",
    "## Instalação",
    "",
    "```bash",
    "npm install",
    "npm run build",
    "```",
    "",
    "## Uso",
    "",
    "Configure no seu cliente MCP (ex: `claude_desktop_config.json`):",
    "",
    "```json",
    "{",
    '  "mcpServers": {',
    '    "' + name + '": {',
    '      "command": "node",',
    '      "args": ["/caminho/para/' + name + '/dist/index.js"]',
    "    }",
    "  }",
    "}",
    "```",
    "",
    "## Ferramentas",
    "",
    "| Tool | Descrição |",
    "|------|-----------|",
    "| `echo` | Repete a mensagem recebida. |",
    "",
    "Adicione suas ferramentas em `src/index.ts`.",
    "",
    "## Licença",
    "",
    "MIT",
    "",
  ].join("\n");
}

const GITIGNORE = "node_modules/\ndist/\n*.log\n.env\n.DS_Store\n";
const ENV_EXAMPLE = "# Variáveis de ambiente\n# API_KEY=\n";

/**
 * Gera um projeto de servidor MCP completo no disco.
 */
export async function scaffold(options: ScaffoldOptions): Promise<ScaffoldResult> {
  const name = sanitizeName(options.name);
  if (!name) throw new Error("Nome de projeto inválido.");

  const description = options.description?.trim() || `Servidor MCP ${name}`;
  const targetDir = join(options.directory ?? process.cwd(), name);

  const files: Record<string, string> = {
    "package.json": packageJson(name, description),
    "tsconfig.json": tsconfig(),
    "src/index.ts": SERVER_TEMPLATE.replace(/__NAME__/g, name),
    "README.md": readme(name, description),
    ".gitignore": GITIGNORE,
    ".env.example": ENV_EXAMPLE,
  };

  await mkdir(join(targetDir, "src"), { recursive: true });

  const created: string[] = [];
  for (const [relative, content] of Object.entries(files)) {
    await writeFile(join(targetDir, relative), content, "utf8");
    created.push(relative);
  }

  return { directory: targetDir, files: created };
}
