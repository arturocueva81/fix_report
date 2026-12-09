import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import { LoginPage } from "@/pages/LoginPage";
import { DashboardPage } from "@/pages/DashboardPage";
import { InformesPage } from "@/pages/InformesPage";
import { ClientesPage } from "@/pages/ClientesPage";
import { TecnicosPage } from "@/pages/TecnicosPage";
import { EquiposPage } from "@/pages/EquiposPage";
import { CronogramasPage } from "@/pages/CronogramasPage";

interface RutaProps {
    children: ReactNode;
}

// ===== ProtectedRoute: solo deja pasar si hay sesión iniciada =====
function ProtectedRoute({ children }: RutaProps) {
    const { usuario } = useAuth();

    if (usuario === null) {
        return <Navigate to="/login" replace />;
    }
    return children;
}

// ===== AdminRoute: solo deja pasar al administrador =====
// Sin sesión -> /login. Técnico -> /informes.
function AdminRoute({ children }: RutaProps) {
    const { usuario, esAdmin } = useAuth();

    if (usuario === null) {
        return <Navigate to="/login" replace />;
    }
    if (esAdmin() !== true) {
        return <Navigate to="/informes" replace />;
    }
    return children;
}

// ===== LoginRoute: si ya hay sesión, redirige según el rol =====
// Administrador -> /dashboard. Técnico -> /informes.
function LoginRoute() {
    const { usuario, esAdmin } = useAuth();

    if (usuario === null) {
        return <LoginPage />;
    }
    return esAdmin() ? (
        <Navigate to="/dashboard" replace />
    ) : (
        <Navigate to="/informes" replace />
    );
}

// ===== App: definición de todas las rutas =====
function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Pública: inicio de sesión */}
                    <Route path="/login" element={<LoginRoute />} />

                    {/* Solo administrador */}
                    <Route
                        path="/dashboard"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <DashboardPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Administrador y técnico */}
                    <Route
                        path="/informes"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <InformesPage />
                                </AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/clientes"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <ClientesPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/tecnicos"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <TecnicosPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/equipos"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <EquiposPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/cronogramas"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <CronogramasPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Cualquier otra ruta vuelve al login */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
