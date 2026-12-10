// ===== Pruebas de RF-01 y RF-NEW-1: validación de credenciales =====
import { describe, it, expect } from "vitest";
import { validarCredenciales } from "@/utils/auth";

describe("validarCredenciales", function () {
    it("acepta al técnico con su contraseña correcta", function () {
        const usuario = validarCredenciales("juan@fixreport.com", "tecnico123");
        expect(usuario).not.toBeNull();
        expect(usuario?.rol).toBe("tecnico");
    });

    it("rechaza una contraseña incorrecta", function () {
        expect(validarCredenciales("juan@fixreport.com", "clave-mala")).toBeNull();
    });

    it("rechaza un email que no existe", function () {
        expect(validarCredenciales("nadie@fixreport.com", "tecnico123")).toBeNull();
    });

    it("la coordinadora entra con rol coordinador", function () {
        const usuario = validarCredenciales("laura@fixreport.com", "coord123");
        expect(usuario).not.toBeNull();
        expect(usuario?.rol).toBe("coordinador");
    });
});
