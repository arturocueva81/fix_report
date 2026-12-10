// ===== RF-08: consulta centralizada de informes por el administrador =====
// ===== RF-13: descarga del informe en PDF =====
// ===== RF-NEW-4: módulo de reportes con buscador y métricas =====
import { useState } from "react";
import type { Informe } from "@/types";
import { getInformes, getTecnicos } from "@/data/db";
import { filtrarPorEstado, filtrarPorFechas, filtrarPorTecnico, textoEstado } from "@/utils/filtros";
import { descargarPdf } from "@/utils/pdf";

// Devuelve el nombre que más se repite en una lista ("—" si está vacía)
function masFrecuente(nombres: string[]): string {
    let mejorNombre = "—";
    let mejorTotal = 0;
    nombres.forEach(function (nombre) {
        const total = nombres.filter(function (n) {
            return n === nombre;
        }).length;
        if (total > mejorTotal) {
            mejorTotal = total;
            mejorNombre = nombre + " (" + total + ")";
        }
    });
    return mejorNombre;
}

// ===== Página: Reportes (solo administrador) =====
function ReportesPage() {
    const informes = getInformes();
    const tecnicos = getTecnicos();

    // Buscador y filtros
    const [busqueda, setBusqueda] = useState("");
    const [estado, setEstado] = useState("todos");
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [pago, setPago] = useState("");
    const [tecnicoId, setTecnicoId] = useState("");
    const [seleccionado, setSeleccionado] = useState<Informe | null>(null);

    // Aplicar filtros uno por uno
    let filtrados = filtrarPorEstado(informes, estado);
    filtrados = filtrarPorFechas(filtrados, desde, hasta);
    filtrados = filtrarPorTecnico(filtrados, tecnicoId);
    filtrados = filtrados.filter(function (i) {
        const coincidePago = pago === "" ? true : i.modalidadPago === pago;
        // El buscador revisa ticket, título, cliente y técnico
        const texto = busqueda.trim().toLowerCase();
        const coincideTexto = texto === ""
            ? true
            : (i.ticket + " " + i.titulo + " " + i.clienteNombre + " " + i.tecnicoNombre).toLowerCase().includes(texto);
        return coincidePago && coincideTexto;
    });

    // Métricas de resumen (sobre la lista filtrada)
    const aprobados = filtrarPorEstado(filtrados, "aprobado").length;
    const pendientes = filtrarPorEstado(filtrados, "pendiente").length;
    const rechazados = filtrarPorEstado(filtrados, "rechazado").length;
    const topTecnico = masFrecuente(filtrados.map(function (i) { return i.tecnicoNombre; }));
    const topCliente = masFrecuente(filtrados.map(function (i) { return i.clienteNombre; }));

    function handleLimpiarFiltros() {
        setBusqueda("");
        setEstado("todos");
        setDesde("");
        setHasta("");
        setPago("");
        setTecnicoId("");
    }

    function handleCerrarDetalle() {
        setSeleccionado(null);
    }

    return (
        <div className="dashboard">
            <div>
                <h2 className="pagina-titulo">Reportes</h2>
                <p className="pagina-subtitulo">Búsqueda centralizada de todos los informes</p>
            </div>

            {/* Buscador único */}
            <input
                className="reportes-buscador"
                type="search"
                placeholder="Buscar por ticket, título, cliente o técnico..."
                value={busqueda}
                onChange={function (e) { setBusqueda(e.target.value); }}
            />

            {/* Filtros */}
            <div className="filtros-panel">
                <div className="filtros-panel__campo">
                    <label htmlFor="rp-estado">Estado</label>
                    <select id="rp-estado" value={estado} onChange={function (e) { setEstado(e.target.value); }}>
                        <option value="todos">Todos</option>
                        <option value="pendiente">Pendiente</option>
                        <option value="aprobado">Aprobado</option>
                        <option value="rechazado">Rechazado</option>
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="rp-desde">Desde</label>
                    <input id="rp-desde" type="date" value={desde} onChange={function (e) { setDesde(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="rp-hasta">Hasta</label>
                    <input id="rp-hasta" type="date" value={hasta} onChange={function (e) { setHasta(e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="rp-pago">Modalidad de pago</label>
                    <select id="rp-pago" value={pago} onChange={function (e) { setPago(e.target.value); }}>
                        <option value="">Todas</option>
                        <option value="efectivo">Efectivo</option>
                        <option value="transferencia">Transferencia</option>
                        <option value="tarjeta">Tarjeta</option>
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="rp-tecnico">Técnico</label>
                    <select id="rp-tecnico" value={tecnicoId} onChange={function (e) { setTecnicoId(e.target.value); }}>
                        <option value="">Todos</option>
                        {tecnicos.map(function (t) {
                            return <option key={t.id} value={t.id}>{t.nombre}</option>;
                        })}
                    </select>
                </div>
                <button className="btn btn--secundario" onClick={handleLimpiarFiltros}>Limpiar filtros</button>
            </div>

            {/* Métricas */}
            <div className="dashboard__tarjetas">
                <div className="tarjeta-indicador"><div>
                    <p className="tarjeta-indicador__titulo">Total de informes</p>
                    <p className="tarjeta-indicador__valor">{filtrados.length}</p>
                </div></div>
                <div className="tarjeta-indicador"><div>
                    <p className="tarjeta-indicador__titulo">Aprobados / Pendientes / Rechazados</p>
                    <p className="tarjeta-indicador__valor">{aprobados} / {pendientes} / {rechazados}</p>
                </div></div>
                <div className="tarjeta-indicador"><div>
                    <p className="tarjeta-indicador__titulo">Técnico con más informes</p>
                    <p className="tarjeta-indicador__texto">{topTecnico}</p>
                </div></div>
                <div className="tarjeta-indicador"><div>
                    <p className="tarjeta-indicador__titulo">Cliente con más servicios</p>
                    <p className="tarjeta-indicador__texto">{topCliente}</p>
                </div></div>
            </div>

            {/* Tabla de resultados */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Ticket</th>
                            <th>Título</th>
                            <th>Cliente</th>
                            <th>Técnico</th>
                            <th>Estado</th>
                            <th>Fecha</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtrados.length === 0 ? (
                            <tr>
                                <td colSpan={7}>No se encontraron informes.</td>
                            </tr>
                        ) : null}
                        {filtrados.map(function (i) {
                            return (
                                <tr key={i.id}>
                                    <td>{i.ticket}</td>
                                    <td>{i.titulo}</td>
                                    <td>{i.clienteNombre}</td>
                                    <td>{i.tecnicoNombre}</td>
                                    <td><span className={"estado-chip estado-chip--" + i.estado}>{textoEstado(i.estado)}</span></td>
                                    <td>{i.fechaCreacion}</td>
                                    <td>
                                        <div className="tabla-acciones">
                                            <button className="btn btn--secundario btn--pequeño" onClick={function () { setSeleccionado(i); }}>
                                                Ver detalle
                                            </button>
                                            <button className="btn btn--pdf btn--pequeño" onClick={function () { descargarPdf(i); }}>
                                                Generar PDF
                                            </button>
                                        </div>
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
                        <p className="detalle-fila"><span className="detalle-etiqueta">Técnico: </span>{seleccionado.tecnicoNombre}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Fecha: </span>{seleccionado.fechaCreacion}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Horario: </span>{seleccionado.horaEntrada} - {seleccionado.horaSalida}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Descripción: </span>{seleccionado.descripcion}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Pago: </span>{seleccionado.modalidadPago}</p>
                        <div className="tabla-acciones">
                            <button className="btn btn--pdf" onClick={function () { descargarPdf(seleccionado); }}>Generar PDF</button>
                            <button className="btn btn--secundario" onClick={handleCerrarDetalle}>Cerrar</button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export { ReportesPage };
