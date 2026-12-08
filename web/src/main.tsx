import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toast } from "@heroui/react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { getDefaultRouteForRole } from "./config/navigation";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PrototiposProvider } from "./context/PrototiposContext";

import "./styles.css";
import { ForbiddenPage } from "./pages/forbidden";
import { NotFoundPage } from "./pages/not-found";
import { VisaoGeralPage } from "./pages/dashboard/visao-geral";
import { ListagemEstudosPage } from "./pages/estudos/listagem";
import { VisualizarEstudoPage } from "./pages/estudos/visualizar";
import { LoginPage } from "./pages/login/login";
import { RecrutamentoPage } from "./pages/recrutamento/recrutamento";
import { RelatoriosPage } from "./pages/relatorios/relatorios";
import { VisitasPage } from "./pages/visitas/visitas";
import { ListagemUsuariosPage } from "./pages/usuarios/listagem";
import { ListagemPacientesPage } from "./pages/pacientes/listagem";

function RootRedirect() {
    const { isAuthenticated, user } = useAuth();

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
}

export function App() {
    return (
        <PrototiposProvider>
            <Routes>
                <Route path="/" element={<RootRedirect />} />
                <Route path="/login" element={<LoginPage />} />

                <Route element={<ProtectedRoute />}>
                    <Route element={<Layout />}>
                        <Route path="/acesso-negado" element={<ForbiddenPage />} />

                        <Route
                            path="/estudos"
                            element={
                                <ProtectedRoute allowedRoles={["RESEARCHER", "COORDINATOR"]}>
                                    <ListagemEstudosPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/estudos/:id"
                            element={
                                <ProtectedRoute allowedRoles={["RESEARCHER", "COORDINATOR"]}>
                                    <VisualizarEstudoPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/usuarios"
                            element={
                                <ProtectedRoute allowedRoles={["ADMINISTRATOR"]}>
                                    <ListagemUsuariosPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/pacientes"
                            element={
                                <ProtectedRoute allowedRoles={["COORDINATOR"]}>
                                    <ListagemPacientesPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/recrutamento"
                            element={
                                <ProtectedRoute allowedRoles={["COORDINATOR", "RESEARCHER"]}>
                                    <RecrutamentoPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/visitas"
                            element={
                                <ProtectedRoute allowedRoles={["RESEARCHER", "COORDINATOR"]}>
                                    <VisitasPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/dashboard"
                            element={
                                <ProtectedRoute
                                    allowedRoles={["ADMINISTRATOR", "RESEARCHER", "COORDINATOR"]}
                                >
                                    <VisaoGeralPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="/relatorios"
                            element={
                                <ProtectedRoute
                                    allowedRoles={["ADMINISTRATOR", "RESEARCHER", "COORDINATOR"]}
                                >
                                    <RelatoriosPage />
                                </ProtectedRoute>
                            }
                        />

                        <Route
                            path="*"
                            element={
                                <ProtectedRoute
                                    allowedRoles={["ADMINISTRATOR", "RESEARCHER", "COORDINATOR"]}
                                >
                                    <NotFoundPage />
                                </ProtectedRoute>
                            }
                        />
                    </Route>
                </Route>
            </Routes>
        </PrototiposProvider>
    );
}

const rootElement = document.getElementById("root");

if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <AuthProvider>
                <BrowserRouter>
                    <App />
                    <Toast.Provider placement="top end" aria-label="Notificações" />
                </BrowserRouter>
            </AuthProvider>
        </StrictMode>
    );
}
