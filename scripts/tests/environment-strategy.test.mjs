import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import test from "node:test";

const environmentGuide = readFileSync(resolve("docs", "environments.md"), "utf8");

test("environment strategy documents ownership, isolation, redirects, and promotion", () => {
  for (const environment of ["Desenvolvimento", "Homologação", "Produção"]) {
    assert.match(environmentGuide, new RegExp(`\\| ${environment} \\|`, "u"));
  }

  for (const requiredText of [
    "Proprietário operacional",
    "Dados permitidos",
    "Supabase e credenciais",
    "Redirects autorizados",
    "Projetos separados",
    "Dados separados",
    "Credenciais separadas",
    "Build separado",
    "Redirects exatos",
    "Promoção entre ambientes",
  ]) {
    assert.match(environmentGuide, new RegExp(requiredText, "u"));
  }

  assert.match(environmentGuide, /não compartilham projeto Supabase,\s*credenciais, buckets ou dados/iu);
  assert.match(environmentGuide, /Promova uma alteração pelo commit ou tag aprovado/iu);
});
