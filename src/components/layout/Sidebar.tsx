import { useState } from "react";
import type { ReactNode } from "react";
import type { Rol } from "@/types";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import {
    LayoutDashboard,
    FileText,
    Users,
    UserCog,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Wrench,
    UsersRound,
    CalendarClock,
    BarChart3,
    Bell,
    ShieldCheck,
} from "lucide-react";

interface MenuItem {
    ruta: string;
    etiqueta: string;
    icono: ReactNode;
    roles: Rol[]; // roles que pueden ver este ítem
}

// Menú completo: cada ítem indica qué roles lo ven
const menuItems: MenuItem[] = [
    { ruta: "/dashboard", etiqueta: "Dashboard", icono: <LayoutDashboard size={20} />, roles: ["administrador", "coordinador"] },
    { ruta: "/tecnico-dashboard", etiqueta: "Mi Dashboard", icono: <LayoutDashboard size={20} />, roles: ["tecnico"] },
    { ruta: "/informes", etiqueta: "Informes", icono: <FileText size={20} />, roles: ["administrador"] },
    { ruta: "/informes", etiqueta: "Mis Informes", icono: <FileText size={20} />, roles: ["tecnico"] },
    { ruta: "/clientes", etiqueta: "Clientes", icono: <Users size={20} />, roles: ["administrador"] },
    { ruta: "/cronogramas", etiqueta: "Cronogramas", icono: <CalendarClock size={20} />, roles: ["coordinador"] },
    { ruta: "/equipos", etiqueta: "Equipos", icono: <UsersRound size={20} />, roles: ["coordinador"] },
    { ruta: "/tecnicos", etiqueta: "Técnicos", icono: <UserCog size={20} />, roles: ["administrador", "coordinador"] },
    { ruta: "/equipos", etiqueta: "Equipos", icono: <UsersRound size={20} />, roles: ["administrador"] },
    { ruta: "/cronogramas", etiqueta: "Cronogramas", icono: <CalendarClock size={20} />, roles: ["administrador"] },
    { ruta: "/notificaciones", etiqueta: "Notificaciones", icono: <Bell size={20} />, roles: ["coordinador", "tecnico"] },
    { ruta: "/reportes", etiqueta: "Reportes", icono: <BarChart3 size={20} />, roles: ["administrador"] },
    { ruta: "/auditoria", etiqueta: "Auditoría", icono: <ShieldCheck size={20} />, roles: ["administrador"] },
];

function Sidebar() {
    const [colapsado, setColapsado] = useState(false);
    const { usuario, logout } = useAuth();
    const location = useLocation();

    function toggleSidebar() {
        setColapsado(!colapsado);
    }

    function handleLogout() {
        logout();
    }

    return (
        <aside className={colapsado ? "sidebar sidebar--colapsado" : "sidebar"}>

            <div className="sidebar__header">
                {colapsado ? null : (
                    <div className="sidebar__logo">
                        <Wrench size={22} />
                        <span className="sidebar__titulo">FIX-REPORT</span>
                    </div>
                )}
                <button className="sidebar__toggle" onClick={toggleSidebar}>
                    {colapsado ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
                </button>
            </div>

            <nav className="sidebar__nav">
                {menuItems.map(function (item) {
                    // Solo se muestran los ítems del rol del usuario
                    if (usuario === null || item.roles.includes(usuario.rol) !== true) {
                        return null;
                    }
                    const estaActivo = location.pathname === item.ruta;
                    return (
                        <Link
                            key={item.ruta + item.etiqueta}
                            to={item.ruta}
                            className={estaActivo ? "sidebar__link sidebar__link--activo" : "sidebar__link"}
                        >
                            <span className="sidebar__link-icono">{item.icono}</span>
                            {colapsado ? null : (
                                <span className="sidebar__link-texto">{item.etiqueta}</span>
                            )}
                        </Link>
                    );
                })}
            </nav>

            <div className="sidebar__footer">
                {colapsado ? null : (
                    <div className="sidebar__usuario">
                        <p className="sidebar__usuario-nombre">{usuario?.nombre}</p>
                        <p className="sidebar__usuario-rol">{usuario?.rol}</p>
                    </div>
                )}
                <button className="sidebar__logout" onClick={handleLogout}>
                    <LogOut size={18} />
                    {colapsado ? null : <span>Salir</span>}
                </button>
            </div>

        </aside>
    );
}

export { Sidebar };