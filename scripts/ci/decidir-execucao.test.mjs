import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import { arquivosAlterados, conclusaoAnterior, decidir } from "./decidir-execucao.mjs";

const ANTES = "a".repeat(40);
const DEPOIS = "b".repeat(40);
const RELATORIO = "docs/test-ci/pull-requests/7/README.md";
const evento = (extra = {}) => ({
    action: "synchronize",
    before: ANTES,
    pull_request: { number: 7, head: { sha: DEPOIS } },
    ...extra,
});
const deps = (arquivos, conclusao = "success") => ({
    alterados: () => arquivos,
    conclusao: async () => conclusao,
});
const executa = async (nome, dados, dependencias) =>
    (await decidir(nome, dados, dependencias)).executar;

describe("decidir", () => {
    it("dispensa a CI só com relatórios novos e CI anterior aprovada", async () => {
        assert.equal(await executa("pull_request", evento(), deps([RELATORIO])), false);
    });

    for (const arquivo of [
        "web/src/main.tsx",
        ".github/workflows/ci.yml",
        "README.md",
        "docs/test-runs/a.md",
        "docs/test-ci-outro/a.md",
        "docs/test-ci",
    ]) {
        it(`roda quando também muda ${arquivo}`, async () => {
            assert.equal(await executa("pull_request", evento(), deps([RELATORIO, arquivo])), true);
        });
    }

    for (const conclusao of ["failure", "cancelled", "timed_out", "skipped", null]) {
        it(`roda quando a CI anterior está ${conclusao}`, async () => {
            assert.equal(await executa("pull_request", evento(), deps([RELATORIO], conclusao)), true);
        });
    }

    it("roda em push, abertura de PR, force push, diff vazio e SHA inválido", async () => {
        const ok = deps([RELATORIO]);
        assert.equal(await executa("push", evento(), ok), true);
        assert.equal(await executa("pull_request", evento({ action: "opened" }), ok), true);
        assert.equal(await executa("pull_request", evento({ before: "--output=x" }), ok), true);
        assert.equal(await executa("pull_request", evento({ before: undefined }), ok), true);
        assert.equal(await executa("pull_request", evento(), deps(null)), true);
        assert.equal(await executa("pull_request", evento(), deps([])), true);
    });
});

describe("conclusaoAnterior", () => {
    const env = { GITHUB_API_URL: "https://api.test", GITHUB_REPOSITORY: "o/r", GH_TOKEN: "x" };
    const run = (run_number, conclusion, pr = 7, status = "completed") => ({
        run_number,
        conclusion,
        status,
        pull_requests: [{ number: pr }],
    });
    const consultar = (execucoes, ok = true) =>
        conclusaoAnterior(ANTES, 7, {
            env,
            buscar: async () => ({
                ok,
                status: 500,
                json: async () => ({ workflow_runs: execucoes }),
            }),
        });

    it("usa a execução mais recente deste PR", async () => {
        const runs = [run(1, "success"), run(3, "failure"), run(4, "success", 8)];
        assert.equal(await consultar(runs), "failure");
    });

    it("não aproveita execução em andamento, inexistente ou de outro PR", async () => {
        assert.equal(await consultar([run(1, "success"), run(2, null, 7, "in_progress")]), null);
        assert.equal(await consultar([]), null);
        assert.equal(await consultar([run(1, "success", 8)]), null);
    });

    it("falha quando a API falha, e a CI roda", async () => {
        await assert.rejects(consultar([], false), /500/);
    });
});

describe("arquivosAlterados", () => {
    it("lista arquivos movidos na origem e recusa pontas sem ancestralidade", (t) => {
        const raiz = fs.mkdtempSync(path.join(os.tmpdir(), "decidir-"));
        t.after(() => fs.rmSync(raiz, { recursive: true, force: true }));
        const git = (...args) =>
            execFileSync("git", args, { cwd: raiz, encoding: "utf8", stdio: "pipe" });
        const commit = () => {
            git("add", "-A");
            git("-c", "user.name=T", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false",
                "commit", "-qm", "c");
            return git("rev-parse", "HEAD").trim();
        };
        git("init", "-q");
        fs.mkdirSync(path.join(raiz, "docs/test-ci"), { recursive: true });
        fs.writeFileSync(path.join(raiz, "código.txt"), "conteúdo\n");
        const antes = commit();
        fs.renameSync(path.join(raiz, "código.txt"), path.join(raiz, "docs/test-ci/a.md"));
        const depois = commit();

        assert.deepEqual(arquivosAlterados(antes, depois, git).sort(), [
            "código.txt",
            "docs/test-ci/a.md",
        ]);
        assert.equal(arquivosAlterados(depois, antes, git), null);
    });
});
