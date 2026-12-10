// ===== RF-NEW-5: campana de notificaciones con contador de no leídas =====
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Bell } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { getNotificaciones, EVENTO_CAMBIO } from "@/data/db";

interface AppLayoutProps {
    children: ReactNode;
}

// Cuenta las notificaciones sin leer dirigidas a un rol (o a "todos")
function contarNoLeidas(rol: string): number {
    return getNotificaciones().filter(function (n) {
        const esMia = n.destinatarioRol === rol || n.destinatarioRol === "todos";
        return esMia && n.leida === false;
    }).length;
}

function AppLayout({ children }: AppLayoutProps) {
    const { usuario } = useAuth();
    const navigate = useNavigate();
    const rol = usuario === null ? "" : usuario.rol;
    const [noLeidas, setNoLeidas] = useState(function () {
        return contarNoLeidas(rol);
    });

    // Cuando cambia la base de datos (aquí u otra pestaña) se recalcula el contador
    useEffect(function () {
        function recalcular() {
            setNoLeidas(contarNoLeidas(rol));
        }
        recalcular();
        window.addEventListener(EVENTO_CAMBIO, recalcular);
        window.addEventListener("storage", recalcular);
        return function () {
            window.removeEventListener(EVENTO_CAMBIO, recalcular);
            window.removeEventListener("storage", recalcular);
        };
    }, [rol]);

    function handleIrNotificaciones() {
        navigate("/notificaciones");
    }

    if (usuario === null) {
        return <Navigate to="/login" replace />;
    }

    return (
        <div className="app-layout">
            <Sidebar />
            <div className="app-layout__principal">
                {/* Barra superior: campana de notificaciones y usuario conectado */}
                <header className="topbar">
                    <span className="topbar__titulo">FIX-REPORT</span>
                    <div className="topbar__acciones">
                        <button className="topbar__campana" onClick={handleIrNotificaciones} title="Notificaciones">
                            <Bell size={20} />
                            {noLeidas > 0 ? <span className="topbar__badge">{noLeidas}</span> : null}
                        </button>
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
