// ===== RF-NEW-3: datos agrupados para los gráficos =====
// Funciones que preparan los datos de los gráficos (Recharts)
import type { Informe } from "@/types";
import type { DatoGrafico } from "@/components/GraficoDinamico";
import { filtrarPorEstado } from "@/utils/filtros";

// Nombres de los meses para el eje X
const NOMBRES_MES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

// ===== Funciones para preparar los datos de los gráficos =====

// Informes agrupados por estado
function datosPorEstado(lista: Informe[]): DatoGrafico[] {
    return [
        { nombre: "Aprobados", valor: filtrarPorEstado(lista, "aprobado").length },
        { nombre: "Pendientes", valor: filtrarPorEstado(lista, "pendiente").length },
        { nombre: "Rechazados", valor: filtrarPorEstado(lista, "rechazado").length },
    ];
}

// Informes agrupados por mes ("2026-10" -> "Oct 2026"), ordenados por fecha
function datosPorMes(lista: Informe[]): DatoGrafico[] {
    const meses: string[] = [];
    lista.forEach(function (i) {
        const mes = i.fechaCreacion.substring(0, 7);
        if (meses.includes(mes) !== true) {
            meses.push(mes);
        }
    });
    meses.sort();
    return meses.map(function (mes) {
        const total = lista.filter(function (i) {
            return i.fechaCreacion.startsWith(mes);
        }).length;
        const numeroMes = Number(mes.substring(5, 7));
        return { nombre: NOMBRES_MES[numeroMes - 1] + " " + mes.substring(0, 4), valor: total };
    });
}

// Informes agrupados por modalidad de pago
function datosPorPago(lista: Informe[]): DatoGrafico[] {
    function contar(modalidad: string): number {
        return lista.filter(function (i) {
            return i.modalidadPago === modalidad;
        }).length;
    }
    return [
        { nombre: "Efectivo", valor: contar("efectivo") },
        { nombre: "Transferencia", valor: contar("transferencia") },
        { nombre: "Tarjeta", valor: contar("tarjeta") },
    ];
}

export { datosPorEstado, datosPorMes, datosPorPago };
