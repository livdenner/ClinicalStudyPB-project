/**
 * Aquece o backend da stack E2E antes dos testes (T27.4, achado A3 da T26.5).
 *
 * O healthcheck do compose só confirma que a porta abriu. Com a JVM fria, o primeiro login
 * leva mais de 10 s. Aqui a API precisa responder, o login das contas da seed precisa
 * funcionar e a latência precisa estabilizar antes de o Playwright começar. Em máquina lenta
 * demais para a meta de latência, o script avisa e segue.
 *
 * Só a espera pela API é repetida. Depois dela, qualquer status inesperado encerra com erro,
 * para não esconder uma falha real de autenticação. Os logins não gravam dados no banco.
 *
 * Uso: npm run e2e:warmup (a e2e:stack:up já chama). E2E_API_URL muda o endereço.
 */
const API_URL = (process.env.E2E_API_URL ?? "http://127.0.0.1:18080").replace(/\/$/, "");
const READY_TIMEOUT_MS = 180_000;
const WARMUP_TIMEOUT_MS = 180_000;
const REQUEST_TIMEOUT_MS = 60_000;
/** Login considerado quente; folga em relação aos 5 s padrão do `expect`. */
const TARGET_MS = 2_000;
const STABLE_ROUNDS = 3;

const PASSWORD = "Demo@Clinical2026";
/** Cada conta da seed e uma rota de leitura que o perfil abre logo depois do login. */
const ACCOUNTS = [
    { email: "pesquisador@clinicalstudypb.test", route: "/api/studies" },
    { email: "coordenador@clinicalstudypb.test", route: "/api/studies" },
    { email: "administrador@clinicalstudypb.test", route: "/api/users" },
];

const log = (message) => console.log(`[e2e:warmup] ${message}`);
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function request(path, options = {}) {
    return fetch(`${API_URL}${path}`, {
        ...options,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
}

async function expectStatus(response, expected, what) {
    const body = await response.text();
    if (response.status !== expected) {
        throw new Error(`${what}: esperado HTTP ${expected}, recebido ${response.status}. ${body}`);
    }
    return body;
}

/** Sem actuator, o 401 de uma rota protegida mostra que a aplicação já atende requisições. */
async function waitForApi() {
    const deadline = Date.now() + READY_TIMEOUT_MS;
    let lastError;
    while (Date.now() < deadline) {
        let response;
        try {
            response = await request("/api/studies");
        } catch (error) {
            lastError = error.cause?.code ?? error.message;
            await pause(1_000);
            continue;
        }
        await expectStatus(response, 401, "GET /api/studies sem token");
        return;
    }
    throw new Error(`A API não respondeu em ${READY_TIMEOUT_MS / 1_000} s (${lastError}).`);
}

function postLogin(email, password) {
    return request("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
}

/** Login e primeira leitura do perfil; devolve o tempo do login em milissegundos. */
async function login({ email, route }) {
    const start = performance.now();
    const body = await expectStatus(await postLogin(email, PASSWORD), 200, `Login de ${email}`);
    const elapsed = performance.now() - start;

    const { accessToken } = JSON.parse(body);
    const headers = { Authorization: `Bearer ${accessToken}` };
    await expectStatus(await request(route, { headers }), 200, `GET ${route} com ${email}`);
    return elapsed;
}

async function warmUp() {
    const deadline = Date.now() + WARMUP_TIMEOUT_MS;
    log(`Primeiro login: ${Math.round(await login(ACCOUNTS[0]))} ms`);
    await expectStatus(
        await postLogin(ACCOUNTS[0].email, "senha-errada"),
        401,
        "Login com senha errada"
    );

    // Rodadas simultâneas: com vários workers, o Playwright também entra em paralelo.
    let stable = 0;
    for (let round = 1; stable < STABLE_ROUNDS; round += 1) {
        if (Date.now() > deadline) {
            // Só desempenho: os testes têm LOGIN_TIMEOUT. Falha de status encerra com erro acima.
            console.warn(
                `[e2e:warmup] AVISO: login acima de ${TARGET_MS} ms após ${WARMUP_TIMEOUT_MS / 1_000} s.`
            );
            return;
        }
        const slowest = Math.round(Math.max(...(await Promise.all(ACCOUNTS.map(login)))));
        stable = slowest <= TARGET_MS ? stable + 1 : 0;
        log(`Rodada ${round}: login mais lento em ${slowest} ms (${stable}/${STABLE_ROUNDS})`);
    }
}

try {
    log(`Aguardando ${API_URL}`);
    await waitForApi();
    await warmUp();
    log("Aquecimento concluído.");
} catch (error) {
    console.error(`[e2e:warmup] ${error.message}`);
    process.exitCode = 1;
}
