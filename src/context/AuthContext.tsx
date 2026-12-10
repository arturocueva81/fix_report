// ===== RF-01: autenticación de usuarios por rol (login, logout y sesión) =====
// ===== RF-NEW-1: rol coordinador (esCoordinador) =====
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Usuario } from "@/types";
import { usuarios } from "@/data/mockData";
import { addAuditoria } from "@/data/db";

// Clave con la que se guarda la sesión en el navegador
const CLAVE_SESION = "fix_usuario";

// ===== Forma del contexto: lo que cualquier componente puede usar =====
interface AuthContextType {
    usuario: Usuario | null;
    login: (email: string, contrasena: string) => boolean;
    logout: () => void;
    esAdmin: () => boolean;
    esCoordinador: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

// ===== Leer la sesión guardada en localStorage (si existe) =====
function leerSesionGuardada(): Usuario | null {
    const texto = localStorage.getItem(CLAVE_SESION);
    if (texto === null) {
        return null;
    }
    try {
        return JSON.parse(texto) as Usuario;
    } catch {
        // Si el dato está dañado, se descarta
        localStorage.removeItem(CLAVE_SESION);
        return null;
    }
}

// ===== Proveedor: guarda el usuario y expone login/logout/esAdmin =====
function AuthProvider({ children }: { children: ReactNode }) {
    // Al iniciar, se intenta restaurar la sesión guardada
    const [usuario, setUsuario] = useState<Usuario | null>(leerSesionGuardada);

    // Busca un usuario cuyo email Y contraseña coincidan
    function login(email: string, contrasena: string): boolean {
        const encontrado = usuarios.find(function (u) {
            return u.email === email && u.contrasena === contrasena;
        });

        if (encontrado === undefined) {
            return false;
        }

        setUsuario(encontrado);
        localStorage.setItem(CLAVE_SESION, JSON.stringify(encontrado));
        addAuditoria(encontrado.id, encontrado.nombre, "login", "Inició sesión en el sistema");
        return true;
    }

    // Cierra la sesión: limpia el estado y el localStorage
    function logout() {
        if (usuario !== null) {
            addAuditoria(usuario.id, usuario.nombre, "logout", "Cerró sesión");
        }
        setUsuario(null);
        localStorage.removeItem(CLAVE_SESION);
    }

    // Devuelve true solo si hay sesión y el rol es administrador
    function esAdmin(): boolean {
        return usuario !== null && usuario.rol === "administrador";
    }

    // Devuelve true solo si hay sesión y el rol es coordinador
    function esCoordinador(): boolean {
        return usuario !== null && usuario.rol === "coordinador";
    }

    return (
        <AuthContext.Provider value={{ usuario, login, logout, esAdmin, esCoordinador }}>
            {children}
        </AuthContext.Provider>
    );
}

// ===== Hook para usar el contexto desde cualquier componente =====
function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error("useAuth debe usarse dentro de AuthProvider");
    }
    return context;
}

export { AuthProvider, useAuth };
