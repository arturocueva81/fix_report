// ===== RF-07: el técnico consulta solo sus informes =====
// ===== RF-NEW-2: dashboard del técnico con filtros y KPIs propios =====
import { useState } from "react";
import type { Informe } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { getInformes } from "@/data/db";
import {
    TIPOS_EQUIPO,
    tipoDesdeTitulo,
    filtrarPorEstado,
    filtrarPorFechas,
    informesDelUsuario,
    calcularHoras,
    textoEstado,
} from "@/utils/filtros";
import { GraficoDinamico } from "@/components/GraficoDinamico";
import { datosPorEstado, datosPorMes } from "@/utils/graficos";

// ===== Página: Mi Dashboard (solo informes del técnico en sesión) =====
function TecnicoDashboardPage() {
    const { usuario } = useAuth();

    // Informes del técnico leídos de la base de datos compartida
    const propios = informesDelUsuario(getInformes(), usuario);

    // Filtros
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [cliente, setCliente] = useState("");
    const [tipo, setTipo] = useState("");
    const [estado, setEstado] = useState("todos");

    // Modal de detalle
    const [seleccionado, setSeleccionado] = useState<Informe | null>(null);

    // Lista de clientes atendidos por el técnico (sin repetir)
    const clientesAtendidos: string[] = [];
    propios.forEach(function (i) {
        if (clientesAtendidos.includes(i.clienteNombre) !== true) {
            clientesAtendidos.push(i.clienteNombre);
        }
    });
    clientesAtendidos.sort();

    // Aplicar todos los filtros, uno detrás de otro
    let filtrados = filtrarPorFechas(propios, desde, hasta);
    filtrados = filtrarPorEstado(filtrados, estado);
    filtrados = filtrados.filter(function (i) {
        const coincideCliente = cliente === "" ? true : i.clienteNombre === cliente;
        const coincideTipo = tipo === "" ? true : tipoDesdeTitulo(i.titulo) === tipo;
        return coincideCliente && coincideTipo;
    });

    // KPIs calculados sobre la lista filtrada
    const aprobadas = filtrarPorEstado(filtrados, "aprobado").length;
    const pendientes = filtrarPorEstado(filtrados, "pendiente").length;
    let horasTotales = 0;
    filtrados.forEach(function (i) {
        horasTotales = horasTotales + calcularHoras(i.horaEntrada, i.horaSalida);
    });
    horasTotales = Math.round(horasTotales * 10) / 10;

    function handleLimpiarFiltros() {
        setDesde("");
        setHasta("");
        setCliente("");
        setTipo("");
        setEstado("todos");
    }

    function handleVerDetalle(informe: Informe) {
        setSeleccionado(informe);
    }

    function handleCerrarDetalle() {
        setSeleccionado(null);
    }

    return (
        <div className="dashboard">
            <div>
                <h2 className="pagina-titulo">Mi Dashboard</h2>
                <p className="pagina-subtitulo">Resumen de tus reparaciones</p>
            </div>

            {/* Filtros */}
            <div className="filtros-panel">
                <div className="filtros-panel__campo">
                    <label htmlFor="td-desde">Desde</label>
                    <input id="td-desde" type="date" value={desde} onChange={function (e) { setDesde(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="td-hasta">Hasta</label>
                    <input id="td-hasta" type="date" value={hasta} onChange={function (e) { setHasta(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="td-cliente">Cliente</label>
                    <select id="td-cliente" value={cliente} onChange={function (e) { setCliente(e.target.value); }}>
                        <option value="">Todos</option>
                        {clientesAtendidos.map(function (c) {
                            return <option key={c} value={c}>{c}</option>;
                        })}
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="td-tipo">Tipo</label>
                    <select id="td-tipo" value={tipo} onChange={function (e) { setTipo(e.target.value); }}>
                        <option value="">Todos</option>
                        {TIPOS_EQUIPO.map(function (t) {
                            return <option key={t} value={t}>{t}</option>;
                        })}
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="td-estado">Estado</label>
                    <select id="td-estado" value={estado} onChange={function (e) { setEstado(e.target.value); }}>
                        <option value="todos">Todos</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="aprobado">Aprobado</option>
                        <option value="rechazado">Rechazado</option>
                    </select>
                </div>
                <button className="btn btn--secundario" onClick={handleLimpiarFiltros}>Limpiar filtros</button>
            </div>

            {/* KPIs */}
            <div className="dashboard__tarjetas">
                <div className="tarjeta-indicador">
                    <div>
                        <p className="tarjeta-indicador__titulo">Total de informes</p>
                        <p className="tarjeta-indicador__valor">{filtrados.length}</p>
                    </div>
                </div>
                <div className="tarjeta-indicador">
                    <div>
                        <p className="tarjeta-indicador__titulo">Aprobadas</p>
                        <p className="tarjeta-indicador__valor">{aprobadas}</p>
                    </div>
                </div>
                <div className="tarjeta-indicador">
                    <div>
                        <p className="tarjeta-indicador__titulo">Pendientes</p>
                        <p className="tarjeta-indicador__valor">{pendientes}</p>
                    </div>
                </div>
                <div className="tarjeta-indicador">
                    <div>
                        <p className="tarjeta-indicador__titulo">Horas trabajadas</p>
                        <p className="tarjeta-indicador__valor">{horasTotales}</p>
                    </div>
                </div>
            </div>

            {/* Gráficos de mis informes (reaccionan a los filtros) */}
            <div className="dashboard__graficos">
                <GraficoDinamico titulo="Mis informes por estado" datos={datosPorEstado(filtrados)} />
                <GraficoDinamico titulo="Mis informes por mes" datos={datosPorMes(filtrados)} />
            </div>

            {/* Tabla de informes */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Ticket</th>
                            <th>Cliente</th>
                            <th>Título</th>
                            <th>Estado</th>
                            <th>Fecha</th>
                            <th>Horas</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.length === 0 ? (
                            <tr>
                                <td colSpan={7}>No hay informes para los filtros seleccionados.</td>
                            </tr>
                        ) : null}
                        {filtrados.map(function (i) {
                            return (
                                <tr key={i.id}>
                                    <td>{i.ticket}</td>
                                    <td>{i.clienteNombre}</td>
                                    <td>{i.titulo}</td>
                                    <td>
                                        <span className={"estado-chip estado-chip--" + i.estado}>{textoEstado(i.estado)}</span>
                                    </td>
                                    <td>{i.fechaCreacion}</td>
                                    <td>{calcularHoras(i.horaEntrada, i.horaSalida)}</td>
                                    <td>
                                        <button className="btn btn--secundario btn--pequeño" onClick={function () { handleVerDetalle(i); }}>
                                            Ver detalle
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal de detalle */}
            {seleccionado !== null ? (
                <div className="modal-fondo" onClick={handleCerrarDetalle}>
                    <div className="modal-caja" onClick={function (e) { e.stopPropagation(); }}>
                        <div className="modal-caja__cabecera">
                            <h3>Informe {seleccionado.ticket}</h3>
                            <span className={"estado-chip estado-chip--" + seleccionado.estado}>{textoEstado(seleccionado.estado)}</span>
                        </div>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Título: </span>{seleccionado.titulo}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Cliente: </span>{seleccionado.clienteNombre}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Fecha: </span>{seleccionado.fechaCreacion}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Horario: </span>{seleccionado.horaEntrada} - {seleccionado.horaSalida}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Descripción: </span>{seleccionado.descripcion}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Observaciones: </span>{seleccionado.observaciones}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Pago: </span>{seleccionado.modalidadPago}</p>
                        <button className="btn btn--secundario" onClick={handleCerrarDetalle}>Cerrar</button>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export { TecnicoDashboardPage };
