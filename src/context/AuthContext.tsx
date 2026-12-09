import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { Usuario } from "@/types";
import { usuarios } from "@/data/mockData";

interface AuthContextType {
    usuario: Usuario | null;
    login: (email: string, password: string) => boolean;
    logout: () => void;
    esAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

function AuthProvider({ children }: { children: ReactNode }) {
    const [usuario, setUsuario] = useState<Usuario | null>(null);

    function login(email: string, _password: string): boolean {
        // Con mockData: cualquier contraseña es válida, solo verifica el email
        const encontrado = usuarios.find(function (u) {
            return u.email === email;
        });

        if (encontrado) {
            setUsuario(encontrado);
            return true;
        }
        return false;
    }

    function logout() {
        setUsuario(null);
    }

    function esAdmin(): boolean {
        if (usuario === null) {
            return false;
        }
        return usuario.rol === "administrador";
    }

    return (
        <AuthContext.Provider value={{ usuario, login, logout, esAdmin }}>
            {children}
        </AuthContext.Provider>
    );
}

function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (context === null) {
        throw new Error("useAuth debe usarse dentro de AuthProvider");
    }
    return context;
}

export { AuthProvider, useAuth };