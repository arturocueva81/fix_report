// ===== Pruebas de RF-NEW-7: base de datos compartida en localStorage =====
import { describe, it, expect, beforeEach } from "vitest";
import type { Informe } from "@/types";
import {
    CLAVE_DB,
    initDB,
    getDB,
    getInformes,
    saveInformes,
    getNotificaciones,
    addNotificacion,
    getAuditoria,
    addAuditoria,
} from "@/data/db";

describe("db.ts", function () {
    // Cada prueba empieza con el localStorage vacío
    beforeEach(function () {
        localStorage.clear();
    });

    it("initDB crea la base con los 50 informes y 7 notificaciones semilla", function () {
        const db = initDB();
        expect(db.informes.length).toBe(50);
        expect(db.notificaciones.length).toBe(7);
        expect(localStorage.getItem(CLAVE_DB)).not.toBeNull();
    });

    it("getDB devuelve lo mismo que quedó guardado", function () {
        initDB();
        const db = getDB();
        expect(db.informes.length).toBe(50);
        expect(db.tecnicos.length).toBeGreaterThan(0);
    });

    it("saveInformes guarda un informe nuevo y getInformes lo devuelve (compartido entre roles)", function () {
        const lista = getInformes();
        const nuevo: Informe = { ...lista[0], id: "prueba-51", ticket: "TX-51" };
        saveInformes([nuevo, ...lista]);

        const leidos = getInformes();
        expect(leidos.length).toBe(51);
        expect(leidos[0].ticket).toBe("TX-51");
    });

    it("addNotificacion agrega una notificación sin leer al inicio", function () {
        const nueva = addNotificacion("informe_creado", "Nuevo informe TX-51", "Prueba", "administrador");
        const lista = getNotificaciones();
        expect(lista.length).toBe(8);
        expect(lista[0].id).toBe(nueva.id);
        expect(lista[0].leida).toBe(false);
        expect(lista[0].destinatarioRol).toBe("administrador");
    });

    it("addAuditoria registra la acción al inicio del log", function () {
        const antes = getAuditoria().length;
        addAuditoria("u002", "Juan Pérez", "crear", "Creó el informe TX-51");
        const despues = getAuditoria();
        expect(despues.length).toBe(antes + 1);
        expect(despues[0].accion).toBe("crear");
        expect(despues[0].usuarioNombre).toBe("Juan Pérez");
    });
});
