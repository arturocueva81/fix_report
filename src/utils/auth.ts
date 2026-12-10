// ===== RF-01: validación de credenciales (función pura, se usa en AuthContext y en las pruebas) =====
import type { Usuario } from "@/types";
import { usuarios } from "@/data/mockData";

// Devuelve el usuario cuyo email Y contraseña coinciden, o null si no existe
function validarCredenciales(email: string, contrasena: string): Usuario | null {
    const encontrado = usuarios.find(function (u) {
        return u.email === email && u.contrasena === contrasena;
    });
    return encontrado === undefined ? null : encontrado;
}

export { validarCredenciales };
