import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { scaffold, sanitizeName } from "../dist/index.js";

test("sanitizeName gera kebab-case", () => {
  assert.equal(sanitizeName("  My Cool Server!! "), "my-cool-server");
  assert.equal(sanitizeName("Meu_Servidor"), "meu_servidor");
  assert.equal(sanitizeName("a  b   c"), "a-b-c");
});

test("scaffold cria a estrutura completa", async () => {
  const tmp = await mkdtemp(join(tmpdir(), "mcp-scaffold-"));
  try {
    const result = await scaffold({ name: "Meu Servidor", directory: tmp });

    assert.ok(result.files.includes("package.json"));
    assert.ok(result.files.includes("src/index.ts"));
    assert.ok(result.files.includes("README.md"));
    assert.ok(result.directory.endsWith("meu-servidor"));

    const pkg = JSON.parse(await readFile(join(result.directory, "package.json"), "utf8"));
    assert.equal(pkg.name, "meu-servidor");
    assert.ok(pkg.dependencies["@modelcontextprotocol/sdk"]);

    const server = await readFile(join(result.directory, "src/index.ts"), "utf8");
    assert.match(server, /StdioServerTransport/);
    assert.match(server, /meu-servidor/);
    assert.doesNotMatch(server, /__NAME__/);
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});

test("scaffold respeita descrição customizada", async () => {
  const tmp = await mkdtemp(join(tmpdir(), "mcp-scaffold-"));
  try {
    const result = await scaffold({ name: "x", description: "Meu servidor incrível", directory: tmp });
    const pkg = JSON.parse(await readFile(join(result.directory, "package.json"), "utf8"));
    assert.equal(pkg.description, "Meu servidor incrível");
  } finally {
    await rm(tmp, { recursive: true, force: true });
  }
});
