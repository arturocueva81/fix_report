import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";

interface AppLayoutProps {
    children: ReactNode;
}

function AppLayout({ children }: AppLayoutProps) {
    const { usuario } = useAuth();

    if (usuario === null) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-layout__principal">
                {/* Barra superior: muestra quién está conectado */}
                <header className="topbar">
                    <span className="topbar__titulo">FIX-REPORT</span>
                    <div className="topbar__acciones">
                        <span className="topbar__usuario">{usuario.nombre}</span>
                    </div>
                </header>
                <main className="app-layout__contenido">
                    {children}
                </main>
            </div>
        </div>
    );
}

export { AppLayout };
