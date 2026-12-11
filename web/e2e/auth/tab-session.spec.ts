import { expect, test, type Page } from "@playwright/test";
import { accounts, loginExpecting } from "../support/auth";

// Cada cenário faz dois logins e várias recargas; os 30 s padrão não cobrem dois logins lentos.
test.describe.configure({ timeout: 60_000 });

const chave = "clinicalstudypb.auth.session";

function loginAdministrator(page: Page) {
    return loginExpecting(page, accounts.administrator, /\/usuarios$/, "Usuários e acessos");
}

function loginCoordinator(page: Page) {
    return loginExpecting(
        page,
        accounts.coordinator,
        /\/recrutamento$/,
        "Candidatos e recrutamento"
    );
}

test("T24.5 — Perfis por aba: login e logout não substituem a outra sessão no mesmo contexto", async ({
    page: admin,
    context,
}) => {
    await loginAdministrator(admin);

    // As abas compartilham localStorage; cada uma deve manter sua própria sessão.
    const coordenador = await context.newPage();
    try {
        await coordenador.goto("/recrutamento");
        await expect(coordenador).toHaveURL(/\/login$/);
        await loginCoordinator(coordenador);

        await admin.reload();
        await coordenador.reload();
        await expect(admin.getByRole("heading", { name: "Usuários e acessos" })).toBeVisible();
        await expect(
            coordenador.getByRole("heading", { name: "Candidatos e recrutamento" })
        ).toBeVisible();
        for (const [aba, perfil] of [
            [admin, "ADMINISTRATOR"],
            [coordenador, "COORDINATOR"],
        ] as const) {
            expect(
                await aba.evaluate(
                    (key) => JSON.parse(sessionStorage.getItem(key)!).user.role,
                    chave
                )
            ).toBe(perfil);
            expect(await aba.evaluate((key) => localStorage.getItem(key), chave)).toBeNull();
        }

        await admin.getByRole("button", { name: "Sair", exact: true }).click();
        await expect(admin).toHaveURL(/\/login$/);
        await coordenador.reload();
        await expect(
            coordenador.getByRole("heading", { name: "Candidatos e recrutamento" })
        ).toBeVisible();
        await admin.goto("/usuarios");
        await expect(admin).toHaveURL(/\/login$/);
    } finally {
        await coordenador.close();
    }
});

test("T24.5 — Expiração por aba: o redirecionamento preserva a outra sessão", async ({
    page: admin,
    context,
}) => {
    await loginAdministrator(admin);
    const coordenador = await context.newPage();
    try {
        await loginCoordinator(coordenador);
        // Antecipa só o prazo desta aba; um relógio de contexto afetaria ambas as páginas.
        await admin.evaluate((key) => {
            const sessao = JSON.parse(sessionStorage.getItem(key)!);
            sessao.expiresAt = Date.now() + 2000;
            sessionStorage.setItem(key, JSON.stringify(sessao));
        }, chave);
        await admin.reload();
        await expect(admin).toHaveURL(/\/login$/);
        expect(await admin.evaluate((key) => sessionStorage.getItem(key), chave)).toBeNull();
        await coordenador.reload();
        await expect(
            coordenador.getByRole("heading", { name: "Candidatos e recrutamento" })
        ).toBeVisible();
        expect(
            await coordenador.evaluate(
                (key) => JSON.parse(sessionStorage.getItem(key)!).user.role,
                chave
            )
        ).toBe("COORDINATOR");
    } finally {
        await coordenador.close();
    }
});

test("T24.5 — Perfis distintos: dois contextos continuam operando após logout em um deles", async ({
    page: admin,
    browser,
    baseURL,
}) => {
    const contextoCoordenador = await browser.newContext({ baseURL });
    const coordenador = await contextoCoordenador.newPage();
    try {
        await Promise.all([loginAdministrator(admin), loginCoordinator(coordenador)]);
        await Promise.all([admin.reload(), coordenador.reload()]);

        for (const [aba, perfil, titulo] of [
            [admin, "ADMINISTRATOR", "Usuários e acessos"],
            [coordenador, "COORDINATOR", "Candidatos e recrutamento"],
        ] as const) {
            await expect(aba.getByRole("heading", { name: titulo })).toBeVisible();
            expect(
                await aba.evaluate(
                    (key) => JSON.parse(sessionStorage.getItem(key)!).user.role,
                    chave
                )
            ).toBe(perfil);
            expect(await aba.evaluate((key) => localStorage.getItem(key), chave)).toBeNull();
        }

        await admin.getByRole("button", { name: "Sair", exact: true }).click();
        await expect(admin).toHaveURL(/\/login$/);
        const consulta = coordenador.waitForResponse(
            (response) =>
                new URL(response.url()).pathname === "/api/studies" &&
                response.request().method() === "GET"
        );
        await coordenador.goto("/estudos");
        expect((await consulta).status()).toBe(200);
        await expect(coordenador.getByRole("heading", { name: "Estudos clínicos" })).toBeVisible();
        expect(await admin.evaluate((key) => sessionStorage.getItem(key), chave)).toBeNull();
    } finally {
        await contextoCoordenador.close();
    }
});
