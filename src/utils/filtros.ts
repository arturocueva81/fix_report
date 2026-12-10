// ===== RF-NEW-2: filtros reutilizables (estado, fechas, técnico, técnicos activos) =====
// Funciones de filtrado reutilizables (se usan en los dashboards, reportes y pruebas)
import type { Informe, Tecnico, Usuario } from "@/types";

// Tipos de equipo que se reconocen dentro del título del informe
const TIPOS_EQUIPO = [
    "Refrigeradora",
    "Lavadora",
    "Celular",
    "Aire acondicionado",
    "Microondas",
    "Cocina",
    "Tomacorrientes",
    "Secadora",
    "Tablet",
    "Congelador",
];

// Devuelve el tipo de equipo según el título ("Otro" si no coincide ninguno)
function tipoDesdeTitulo(titulo: string): string {
    const texto = titulo.toLowerCase();
    const encontrado = TIPOS_EQUIPO.find(function (tipo) {
        return texto.includes(tipo.toLowerCase());
    });
    return encontrado === undefined ? "Otro" : encontrado;
}

// Informes con un estado concreto ("todos" = sin filtro)
function filtrarPorEstado(lista: Informe[], estado: string): Informe[] {
    return lista.filter(function (i) {
        return estado === "todos" || estado === "" ? true : i.estado === estado;
    });
}

// Informes entre dos fechas "YYYY-MM-DD" (vacío = sin límite)
function filtrarPorFechas(lista: Informe[], desde: string, hasta: string): Informe[] {
    return lista.filter(function (i) {
        const despuesDeDesde = desde === "" ? true : i.fechaCreacion >= desde;
        const antesDeHasta = hasta === "" ? true : i.fechaCreacion <= hasta;
        return despuesDeDesde && antesDeHasta;
    });
}

// Informes de un técnico por su id ("" = todos)
function filtrarPorTecnico(lista: Informe[], tecnicoId: string): Informe[] {
    return lista.filter(function (i) {
        return tecnicoId === "" ? true : i.tecnicoId === tecnicoId;
    });
}

// Informes del usuario en sesión.
// Se compara por id y por nombre: el usuario "u002" corresponde al técnico "t001".
function informesDelUsuario(lista: Informe[], usuario: Usuario | null): Informe[] {
    return lista.filter(function (i) {
        if (usuario === null) {
            return false;
        }
        return i.tecnicoId === usuario.id || i.tecnicoNombre === usuario.nombre;
    });
}

// Solo los técnicos activos (los inactivos no aparecen en listas de selección)
function soloTecnicosActivos(lista: Tecnico[]): Tecnico[] {
    return lista.filter(function (t) {
        return t.activo === true;
    });
}

// Horas trabajadas entre "HH:MM" de entrada y salida (0 si faltan datos)
function calcularHoras(horaEntrada?: string, horaSalida?: string): number {
    if (horaEntrada === undefined || horaSalida === undefined || horaEntrada === "" || horaSalida === "") {
        return 0;
    }
    const partesEntrada = horaEntrada.split(":");
    const partesSalida = horaSalida.split(":");
    const minutosEntrada = Number(partesEntrada[0]) * 60 + Number(partesEntrada[1]);
    const minutosSalida = Number(partesSalida[0]) * 60 + Number(partesSalida[1]);
    const diferencia = minutosSalida - minutosEntrada;
    if (diferencia <= 0) {
        return 0;
    }
    // Se redondea a un decimal
    return Math.round((diferencia / 60) * 10) / 10;
}

// Texto legible para cada estado
function textoEstado(estado: string): string {
    if (estado === "aprobado") {
        return "Aprobado";
    }
    if (estado === "rechazado") {
        return "Rechazado";
    }
    return "Pendiente";
}

export {
    TIPOS_EQUIPO,
    tipoDesdeTitulo,
    filtrarPorEstado,
    filtrarPorFechas,
    filtrarPorTecnico,
    informesDelUsuario,
    soloTecnicosActivos,
    calcularHoras,
    textoEstado,
};
