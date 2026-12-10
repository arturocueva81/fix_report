// ===== RF-01: rutas protegidas según el rol del usuario =====
// ===== RF-NEW-1: rutas permitidas para el coordinador =====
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
import { TecnicoDashboardPage } from "@/pages/TecnicoDashboardPage";
import { ReportesPage } from "@/pages/ReportesPage";
import { NotificacionesPage } from "@/pages/NotificacionesPage";
import { AuditoriaPage } from "@/pages/AuditoriaPage";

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

// ===== CoordinadorRoute: deja pasar al administrador y al coordinador =====
// Sin sesión -> /login. Técnico -> /informes.
function CoordinadorRoute({ children }: RutaProps) {
    const { usuario, esAdmin, esCoordinador } = useAuth();

    if (usuario === null) {
        return <Navigate to="/login" replace />;
    }
    if (esAdmin() !== true && esCoordinador() !== true) {
        return <Navigate to="/informes" replace />;
    }
    return children;
}

// ===== LoginRoute: si ya hay sesión, redirige según el rol =====
// Administrador y coordinador -> /dashboard. Técnico -> /tecnico-dashboard.
function LoginRoute() {
    const { usuario, esAdmin, esCoordinador } = useAuth();

    if (usuario === null) {
        return <LoginPage />;
    }
    if (esAdmin() || esCoordinador()) {
        return <Navigate to="/dashboard" replace />;
    }
    return <Navigate to="/tecnico-dashboard" replace />;
}

// ===== App: definición de todas las rutas =====
function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Routes>
                    {/* Pública: inicio de sesión */}
                    <Route path="/login" element={<LoginRoute />} />

                    {/* Administrador y coordinador (el coordinador ve un resumen limitado) */}
                    <Route
                        path="/dashboard"
                        element={
                            <CoordinadorRoute>
                                <AppLayout>
                                    <DashboardPage />
                                </AppLayout>
                            </CoordinadorRoute>
                        }
                    />

                    {/* Dashboard personal del técnico */}
                    <Route
                        path="/tecnico-dashboard"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <TecnicoDashboardPage />
                                </AppLayout>
                            </ProtectedRoute>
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

                    {/* Administrador y coordinador (el coordinador solo puede consultar) */}
                    <Route
                        path="/tecnicos"
                        element={
                            <CoordinadorRoute>
                                <AppLayout>
                                    <TecnicosPage />
                                </AppLayout>
                            </CoordinadorRoute>
                        }
                    />

                    {/* Administrador y coordinador */}
                    <Route
                        path="/equipos"
                        element={
                            <CoordinadorRoute>
                                <AppLayout>
                                    <EquiposPage />
                                </AppLayout>
                            </CoordinadorRoute>
                        }
                    />

                    {/* Administrador y coordinador */}
                    <Route
                        path="/cronogramas"
                        element={
                            <CoordinadorRoute>
                                <AppLayout>
                                    <CronogramasPage />
                                </AppLayout>
                            </CoordinadorRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/reportes"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <ReportesPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Solo administrador */}
                    <Route
                        path="/auditoria"
                        element={
                            <AdminRoute>
                                <AppLayout>
                                    <AuditoriaPage />
                                </AppLayout>
                            </AdminRoute>
                        }
                    />

                    {/* Todos los roles: buzón de notificaciones */}
                    <Route
                        path="/notificaciones"
                        element={
                            <ProtectedRoute>
                                <AppLayout>
                                    <NotificacionesPage />
                                </AppLayout>
                            </ProtectedRoute>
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
