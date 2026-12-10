// ===== RF-09: dashboard con indicadores =====
// ===== RF-NEW-3: gráficos dinámicos con Recharts reactivos a filtros =====
import { useState } from "react";
import { ClipboardList, UserCheck, Store, CalendarClock, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { getInformes, getTecnicos, getClientes, getHorarios } from "@/data/db";
import { useAuth } from "@/context/AuthContext";
import { GraficoDinamico } from "@/components/GraficoDinamico";
import type { DatoGrafico } from "@/components/GraficoDinamico";
import { filtrarPorEstado, filtrarPorFechas, filtrarPorTecnico } from "@/utils/filtros";
import { datosPorEstado, datosPorMes, datosPorPago } from "@/utils/graficos";

// ===== Fecha de referencia del prototipo (hoy) =====
const HOY = "2026-12-09";
const MES_ACTUAL = "2026-12"; // diciembre 2026

// ===== Tipos internos de esta página =====
interface Indicador {
    titulo: string;
    valor: number;
    detalle: string;
    icono: ReactNode;
}

// ===== Componente: tarjeta de un indicador =====
function TarjetaIndicador({ indicador }: { indicador: Indicador }) {
    return (
        <div className="tarjeta-indicador">
            <div className="tarjeta-indicador__icono">{indicador.icono}</div>
            <div>
                <p className="tarjeta-indicador__titulo">{indicador.titulo}</p>
                <p className="tarjeta-indicador__valor">{indicador.valor}</p>
                <p className="tarjeta-indicador__detalle">{indicador.detalle}</p>
            </div>
        </div>
    );
}

// ===== Página: Dashboard (administrador y coordinador) =====
function DashboardPage() {
    const { esCoordinador } = useAuth();

    // Datos leídos de la base de datos compartida cada vez que se abre la página
    const informes = getInformes();
    const tecnicos = getTecnicos();
    const clientes = getClientes();
    const horarios = getHorarios();

    // Filtros que afectan a los gráficos
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [tecnicoId, setTecnicoId] = useState("");
    const [estado, setEstado] = useState("todos");

    let filtrados = filtrarPorFechas(informes, desde, hasta);
    filtrados = filtrarPorTecnico(filtrados, tecnicoId);
    filtrados = filtrarPorEstado(filtrados, estado);

    function handleLimpiarFiltros() {
        setDesde("");
        setHasta("");
        setTecnicoId("");
        setEstado("todos");
    }

    // ----- Indicadores -----
    const tecnicosActivos = tecnicos.filter(function (t) {
        return t.activo === true;
    }).length;
    const cronogramasVigentes = horarios.filter(function (h) {
        return h.disponible === false && h.fecha >= HOY;
    }).length;
    const informesDelMes = informes.filter(function (i) {
        return i.fechaCreacion.startsWith(MES_ACTUAL);
    }).length;

    const indicadores: Indicador[] = [
        { titulo: "Informes pendientes", valor: filtrarPorEstado(informes, "pendiente").length, detalle: "Esperan aprobación", icono: <ClipboardList size={22} /> },
        { titulo: "Técnicos activos", valor: tecnicosActivos, detalle: "De " + tecnicos.length + " registrados", icono: <UserCheck size={22} /> },
        { titulo: "Clientes / locales", valor: clientes.length, detalle: "Registrados en el sistema", icono: <Store size={22} /> },
        { titulo: "Cronogramas vigentes", valor: cronogramasVigentes, detalle: "Horarios ocupados desde hoy", icono: <CalendarClock size={22} /> },
        { titulo: "Informes del mes", valor: informesDelMes, detalle: "Diciembre 2026", icono: <FileText size={22} /> },
    ];

    // El coordinador ve un dashboard limitado: sin datos de clientes
    const indicadoresVisibles = indicadores.filter(function (ind) {
        return esCoordinador() ? ind.titulo !== "Clientes / locales" : true;
    });

    // Un dato por técnico (incluye inactivos porque tienen historial)
    const datosTecnico: DatoGrafico[] = tecnicos.map(function (t) {
        return { nombre: t.nombre, valor: filtrarPorTecnico(filtrados, t.id).length };
    });

    return (
        <div className="dashboard">
            <div>
                <h2 className="pagina-titulo">Dashboard</h2>
                <p className="pagina-subtitulo">Resumen general del sistema</p>
            </div>

            {/* Fila de tarjetas con los indicadores */}
            <div className="dashboard__tarjetas">
                {indicadoresVisibles.map(function (ind) {
                    return <TarjetaIndicador key={ind.titulo} indicador={ind} />;
                })}
            </div>

            {/* Filtros de los gráficos */}
            <div className="filtros-panel">
                <div className="filtros-panel__campo">
                    <label htmlFor="db-desde">Desde</label>
                    <input id="db-desde" type="date" value={desde} onChange={function (e) { setDesde(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="db-hasta">Hasta</label>
                    <input id="db-hasta" type="date" value={hasta} onChange={function (e) { setHasta(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="db-tecnico">Técnico</label>
                    <select id="db-tecnico" value={tecnicoId} onChange={function (e) { setTecnicoId(e.target.value); }}>
                        <option value="">Todos</option>
                        {tecnicos.map(function (t) {
                            return <option key={t.id} value={t.id}>{t.nombre}</option>;
                        })}
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="db-estado">Estado</label>
                    <select id="db-estado" value={estado} onChange={function (e) { setEstado(e.target.value); }}>
                        <option value="todos">Todos</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="aprobado">Aprobado</option>
                        <option value="rechazado">Rechazado</option>
                    </select>
                </div>
                <button className="btn btn--secundario" onClick={handleLimpiarFiltros}>Limpiar filtros</button>
            </div>

            {/* Gráficos dinámicos: se recalculan con cada cambio de filtro */}
            <div className="dashboard__graficos">
                <GraficoDinamico titulo="Informes por estado" datos={datosPorEstado(filtrados)} />
                <GraficoDinamico titulo="Informes por técnico" datos={datosTecnico} />
                <GraficoDinamico titulo="Informes por mes" datos={datosPorMes(filtrados)} />
                <GraficoDinamico titulo="Informes por modalidad de pago" datos={datosPorPago(filtrados)} />
            </div>
        </div>
    );
}

export { DashboardPage };
