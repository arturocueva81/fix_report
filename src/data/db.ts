// Base de datos simulada en localStorage.
// Todos los roles (administrador, coordinador y técnico) leen y escriben
// la MISMA clave, así lo que crea un usuario lo ve otro en el mismo navegador.
import type {
    Cliente,
    Tecnico,
    Informe,
    Equipo,
    HorarioAgenda,
    RegistroAuditoria,
    Notificacion,
} from "@/types";
import {
    clientes,
    tecnicos,
    informes,
    equipos,
    horariosAgenda,
    registrosAuditoria,
} from "@/data/mockData";

// Clave única donde se guarda toda la información
const CLAVE_DB = "fixreport_db";

// Forma completa de la base de datos
interface DB {
    clientes: Cliente[];
    tecnicos: Tecnico[];
    informes: Informe[];
    equipos: Equipo[];
    horarios: HorarioAgenda[];
    auditoria: RegistroAuditoria[];
    notificaciones: Notificacion[];
}

// Crea la base de datos inicial copiando los datos de prueba de mockData
function crearDBInicial(): DB {
    return {
        clientes: [...clientes],
        tecnicos: [...tecnicos],
        informes: [...informes],
        equipos: [...equipos],
        horarios: [...horariosAgenda],
        auditoria: [...registrosAuditoria],
        notificaciones: [],
    };
}

// Guarda la base de datos completa en localStorage
function saveDB(db: DB) {
    try {
        localStorage.setItem(CLAVE_DB, JSON.stringify(db));
    } catch (error) {
        // Ocurre si el navegador se queda sin espacio (por ejemplo, con muchas fotos)
        console.error("No se pudo guardar la base de datos", error);
        window.alert("No se pudo guardar: el almacenamiento del navegador está lleno.");
    }
}

// Lee la base de datos; si no existe (o está dañada) la crea con los datos semilla
function initDB(): DB {
    const texto = localStorage.getItem(CLAVE_DB);
    if (texto !== null) {
        try {
            return JSON.parse(texto) as DB;
        } catch {
            // Si el texto está dañado, se vuelve a crear desde cero
        }
    }
    const nueva = crearDBInicial();
    saveDB(nueva);
    return nueva;
}

// Devuelve la base de datos actual (la inicializa si hace falta)
function getDB(): DB {
    return initDB();
}

// ===== Funciones por colección =====

function getInformes(): Informe[] {
    return getDB().informes;
}
function saveInformes(lista: Informe[]) {
    const db = getDB();
    db.informes = lista;
    saveDB(db);
}

function getClientes(): Cliente[] {
    return getDB().clientes;
}
function saveClientes(lista: Cliente[]) {
    const db = getDB();
    db.clientes = lista;
    saveDB(db);
}

function getTecnicos(): Tecnico[] {
    return getDB().tecnicos;
}
function saveTecnicos(lista: Tecnico[]) {
    const db = getDB();
    db.tecnicos = lista;
    saveDB(db);
}

function getEquipos(): Equipo[] {
    return getDB().equipos;
}
function saveEquipos(lista: Equipo[]) {
    const db = getDB();
    db.equipos = lista;
    saveDB(db);
}

function getHorarios(): HorarioAgenda[] {
    return getDB().horarios;
}
function saveHorarios(lista: HorarioAgenda[]) {
    const db = getDB();
    db.horarios = lista;
    saveDB(db);
}

function getAuditoria(): RegistroAuditoria[] {
    return getDB().auditoria;
}
function saveAuditoria(lista: RegistroAuditoria[]) {
    const db = getDB();
    db.auditoria = lista;
    saveDB(db);
}

function getNotificaciones(): Notificacion[] {
    return getDB().notificaciones;
}
function saveNotificaciones(lista: Notificacion[]) {
    const db = getDB();
    db.notificaciones = lista;
    saveDB(db);
}

// ===== Fecha y hora actuales en formato "YYYY-MM-DD" y "HH:MM" =====
function dosDigitos(n: number): string {
    return n < 10 ? "0" + n : String(n);
}
function fechaActual(): string {
    const d = new Date();
    return d.getFullYear() + "-" + dosDigitos(d.getMonth() + 1) + "-" + dosDigitos(d.getDate());
}
function horaActual(): string {
    const d = new Date();
    return dosDigitos(d.getHours()) + ":" + dosDigitos(d.getMinutes());
}

// Agrega una notificación nueva al inicio del buzón (sin leer)
function addNotificacion(
    tipo: Notificacion["tipo"],
    titulo: string,
    mensaje: string,
    destinatarioRol: Notificacion["destinatarioRol"]
): Notificacion {
    const nueva: Notificacion = {
        id: "n" + Date.now() + Math.floor(Math.random() * 1000),
        tipo: tipo,
        titulo: titulo,
        mensaje: mensaje,
        fecha: fechaActual(),
        hora: horaActual(),
        leida: false,
        destinatarioRol: destinatarioRol,
    };
    saveNotificaciones([nueva, ...getNotificaciones()]);
    return nueva;
}

// Agrega un registro al log de auditoría (el más reciente queda primero)
function addAuditoria(
    usuarioId: string,
    usuarioNombre: string,
    accion: RegistroAuditoria["accion"],
    descripcion: string
): RegistroAuditoria {
    const nuevo: RegistroAuditoria = {
        id: "a" + Date.now() + Math.floor(Math.random() * 1000),
        usuarioId: usuarioId,
        usuarioNombre: usuarioNombre,
        accion: accion,
        descripcion: descripcion,
        fecha: fechaActual(),
        hora: horaActual(),
        activo: true,
    };
    saveAuditoria([nuevo, ...getAuditoria()]);
    return nuevo;
}

export type { DB };
export {
    CLAVE_DB,
    initDB,
    getDB,
    saveDB,
    getInformes,
    saveInformes,
    getClientes,
    saveClientes,
    getTecnicos,
    saveTecnicos,
    getEquipos,
    saveEquipos,
    getHorarios,
    saveHorarios,
    getAuditoria,
    saveAuditoria,
    getNotificaciones,
    saveNotificaciones,
    addNotificacion,
    addAuditoria,
};
