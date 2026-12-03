import { expect, type Page, type Response } from "@playwright/test";

/**
 * Contas fictícias criadas por backend/dev/seed_demo_users.sql na stack de teste
 * (compose.e2e.yaml). Todas usam a mesma senha de demonstração do README.
 */
export const DEMO_PASSWORD = "Demo@Clinical2026";

export const accounts = {
    researcher: "pesquisador@clinicalstudypb.test",
    coordinator: "coordenador@clinicalstudypb.test",
    administrator: "administrador@clinicalstudypb.test",
} as const;

/**
 * Limite da resposta do login e da tela seguinte. O bcrypt é caro por definição e, com vários
 * workers, os logins concorrem pela CPU; os 5 s padrão do `expect` não bastam (T27.4).
 */
export const LOGIN_TIMEOUT = 15_000;

/**
 * Preenche e envia o formulário a partir de /login e devolve a resposta da API. Esperar a
 * resposta separa a lentidão do backend do que a tela mostra; quem chama confere o status.
 */
export async function submitLogin(page: Page, email: string, password: string): Promise<Response> {
    await page.goto("/login");
    await page.getByLabel("E-mail").fill(email);
    await page.getByLabel("Senha").fill(password);
    const answered = page.waitForResponse(
        (response) =>
            response.request().method() === "POST" &&
            new URL(response.url()).pathname === "/api/auth/login",
        { timeout: LOGIN_TIMEOUT }
    );
    await Promise.all([answered, page.getByRole("button", { name: "Entrar" }).click()]);
    return answered;
}

/** Entra com credenciais válidas e exige 200, a URL e o título da tela inicial do perfil. */
export async function loginExpecting(page: Page, email: string, url: RegExp, heading: string) {
    const response = await submitLogin(page, email, DEMO_PASSWORD);
    expect(response.status(), "status do login").toBe(200);
    await expect(page).toHaveURL(url, { timeout: LOGIN_TIMEOUT });
    await expect(page.getByRole("heading", { name: heading })).toBeVisible({
        timeout: LOGIN_TIMEOUT,
    });
}

/** Entra como pesquisador e espera a tela de estudos carregar. */
export async function loginAsResearcher(page: Page) {
    await loginExpecting(page, accounts.researcher, /\/estudos$/, "Estudos clínicos");
}
