#!/usr/bin/env node
/**
 * Decide se a CI completa precisa rodar num PR (T27.5).
 *
 * No evento pull_request, o `paths-ignore` compara o diff inteiro do PR, então não evita a
 * segunda CI disparada pelo commit do bot num PR que também tem código. Aqui a comparação é só
 * entre a ponta anterior e a nova, e a CI só é dispensada quando as três condições valem:
 *
 *  1. o evento é um push novo no PR (`synchronize`) que avança a ponta anterior;
 *  2. todos os arquivos alterados estão em docs/test-ci/;
 *  3. a execução mais recente da CI da ponta anterior, neste PR, terminou com sucesso.
 *
 * A condição 3 é necessária porque jobs pulados contam como aprovados: sem ela, o commit do bot
 * esconderia uma CI que falhou. Qualquer dúvida ou erro resulta em rodar tudo.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const PASTA = "docs/test-ci/";
const SHA = /^[0-9a-f]{40}$/;

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });

/** Arquivos alterados entre as pontas, ou null se a nova não avança a anterior (force push). */
export function arquivosAlterados(antes, depois, executar = git) {
    try {
        executar("merge-base", "--is-ancestor", antes, depois);
    } catch {
        return null;
    }
    // --no-renames: um arquivo movido para docs/test-ci/ também aparece na pasta de origem.
    return executar("diff", "--name-only", "--no-renames", "-z", antes, depois)
        .split("\0")
        .filter(Boolean);
}

/** Conclusão da execução mais recente da CI para o commit neste PR, ou null se não houver. */
export async function conclusaoAnterior(sha, pr, { buscar = fetch, env = process.env } = {}) {
    const base = `${env.GITHUB_API_URL}/repos/${env.GITHUB_REPOSITORY}`;
    const consulta = `head_sha=${sha}&event=pull_request&per_page=100`;
    const resposta = await buscar(`${base}/actions/workflows/ci.yml/runs?${consulta}`, {
        headers: {
            Accept: "application/vnd.github+json",
            Authorization: `Bearer ${env.GH_TOKEN}`,
        },
    });
    if (!resposta.ok) {
        throw new Error(`API do GitHub respondeu ${resposta.status}`);
    }
    const { workflow_runs: execucoes } = await resposta.json();
    const [ultima] = execucoes
        .filter((item) => (item.pull_requests ?? []).some(({ number }) => number === pr))
        .sort((a, b) => b.run_number - a.run_number);
    return ultima?.status === "completed" ? ultima.conclusion : null;
}

export async function decidir(nomeEvento, evento, deps = {}) {
    const { alterados = arquivosAlterados, conclusao = conclusaoAnterior } = deps;
    const executar = (motivo) => ({ executar: true, motivo });

    if (nomeEvento !== "pull_request" || evento.action !== "synchronize") {
        return executar("não é um novo push em PR");
    }
    const depois = evento.pull_request.head.sha;
    if (!SHA.test(evento.before) || !SHA.test(depois)) {
        return executar("commits do evento não identificados");
    }
    const arquivos = alterados(evento.before, depois);
    if (!arquivos?.length) {
        return executar("a ponta anterior não é ancestral da nova ou não há arquivos alterados");
    }
    const fora = arquivos.find((nome) => !nome.startsWith(PASTA));
    if (fora) {
        return executar(`há alteração fora de ${PASTA}: ${fora}`);
    }
    const anterior = await conclusao(evento.before, evento.pull_request.number);
    if (anterior !== "success") {
        return executar(`a CI de ${evento.before.slice(0, 7)} não terminou com sucesso`);
    }
    return {
        executar: false,
        motivo: `só ${PASTA} mudou e a CI de ${evento.before.slice(0, 7)} passou`,
    };
}

async function main() {
    let resultado;
    try {
        const evento = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
        resultado = await decidir(process.env.GITHUB_EVENT_NAME, evento);
    } catch (erro) {
        resultado = { executar: true, motivo: `decisão indisponível (${erro.message})` };
    }
    const texto = `CI completa: ${resultado.executar ? "sim" : "não"} — ${resultado.motivo}`;
    console.log(texto);
    fs.appendFileSync(process.env.GITHUB_OUTPUT, `executar=${resultado.executar}\n`);
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${texto}\n`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
    await main();
}
