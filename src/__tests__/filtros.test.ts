// ===== Pruebas de RF-NEW-2: filtros reutilizables =====
import { describe, it, expect } from "vitest";
import { informes, tecnicos } from "@/data/mockData";
import {
    filtrarPorEstado,
    filtrarPorFechas,
    filtrarPorTecnico,
    soloTecnicosActivos,
} from "@/utils/filtros";

describe("filtros.ts", function () {
    it("filtrarPorEstado devuelve solo el estado pedido", function () {
        const aprobados = filtrarPorEstado(informes, "aprobado");
        expect(aprobados.length).toBeGreaterThan(0);
        aprobados.forEach(function (i) {
            expect(i.estado).toBe("aprobado");
        });
    });

    it("filtrarPorEstado con 'todos' no filtra nada", function () {
        expect(filtrarPorEstado(informes, "todos").length).toBe(informes.length);
    });

    it("filtrarPorFechas respeta el rango desde/hasta", function () {
        const desde = "2026-11-01";
        const hasta = "2026-11-30";
        const resultado = filtrarPorFechas(informes, desde, hasta);
        resultado.forEach(function (i) {
            expect(i.fechaCreacion >= desde).toBe(true);
            expect(i.fechaCreacion <= hasta).toBe(true);
        });
        // Sin fechas no se filtra nada
        expect(filtrarPorFechas(informes, "", "").length).toBe(informes.length);
    });

    it("filtrarPorTecnico devuelve solo los informes de ese técnico", function () {
        const deJuan = filtrarPorTecnico(informes, "t001");
        expect(deJuan.length).toBeGreaterThan(0);
        deJuan.forEach(function (i) {
            expect(i.tecnicoId).toBe("t001");
        });
    });

    it("soloTecnicosActivos excluye al técnico inactivo t005", function () {
        const activos = soloTecnicosActivos(tecnicos);
        const ids = activos.map(function (t) {
            return t.id;
        });
        expect(ids).not.toContain("t005");
        activos.forEach(function (t) {
            expect(t.activo).toBe(true);
        });
    });
});
