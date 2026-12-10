// ===== RF-NEW-6: módulo de auditoría (filtros, paginación y CSV) =====
import { useState } from "react";
import type { RegistroAuditoria } from "@/types";
import { getAuditoria } from "@/data/db";

// Cantidad de registros por página
const POR_PAGINA = 25;

// Acciones que se pueden filtrar
const ACCIONES = ["login", "logout", "crear", "editar", "eliminar", "aprobar", "rechazar", "activar", "desactivar", "observacion"];

// Ordena del más reciente al más antiguo (fecha + hora como texto)
function ordenarRecientes(lista: RegistroAuditoria[]): RegistroAuditoria[] {
    return [...lista].sort(function (a, b) {
        const claveA = a.fecha + " " + a.hora;
        const claveB = b.fecha + " " + b.hora;
        if (claveA < claveB) {
            return 1;
        }
        if (claveA > claveB) {
            return -1;
        }
        return 0;
    });
}

// Convierte la lista a texto CSV (los textos van entre comillas)
function convertirACsv(lista: RegistroAuditoria[]): string {
    function celda(valor: string): string {
        return '"' + valor.replace(/"/g, '""') + '"';
    }
    const filas = ["Fecha,Hora,Usuario,Acción,Descripción"];
    lista.forEach(function (r) {
        filas.push([celda(r.fecha), celda(r.hora), celda(r.usuarioNombre), celda(r.accion), celda(r.descripcion)].join(","));
    });
    return filas.join("\n");
}

// ===== Página: Auditoría (solo administrador) =====
function AuditoriaPage() {
    const registros = ordenarRecientes(getAuditoria());

    const [usuario, setUsuario] = useState("");
    const [accion, setAccion] = useState("");
    const [desde, setDesde] = useState("");
    const [hasta, setHasta] = useState("");
    const [pagina, setPagina] = useState(1);

    // Lista de usuarios que aparecen en el log (sin repetir)
    const usuarios: string[] = [];
    registros.forEach(function (r) {
        if (usuarios.includes(r.usuarioNombre) !== true) {
            usuarios.push(r.usuarioNombre);
        }
    });

    // Aplicar filtros
    const filtrados = registros.filter(function (r) {
        const coincideUsuario = usuario === "" ? true : r.usuarioNombre === usuario;
        const coincideAccion = accion === "" ? true : r.accion === accion;
        const coincideDesde = desde === "" ? true : r.fecha >= desde;
        const coincideHasta = hasta === "" ? true : r.fecha <= hasta;
        return coincideUsuario && coincideAccion && coincideDesde && coincideHasta;
    });

    // Paginación
    const totalPaginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
    const paginaActual = Math.min(pagina, totalPaginas);
    const inicio = (paginaActual - 1) * POR_PAGINA;
    const visibles = filtrados.slice(inicio, inicio + POR_PAGINA);

    // Cada cambio de filtro vuelve a la página 1
    function cambiarFiltro(setter: (valor: string) => void, valor: string) {
        setter(valor);
        setPagina(1);
    }

    function handleLimpiarFiltros() {
        setUsuario("");
        setAccion("");
        setDesde("");
        setHasta("");
        setPagina(1);
    }

    function handleAnterior() {
        setPagina(paginaActual - 1);
    }

    function handleSiguiente() {
        setPagina(paginaActual + 1);
    }

    // Descarga el archivo CSV con los registros filtrados
    function handleExportarCsv() {
        try {
            // "\uFEFF" ayuda a Excel a reconocer las tildes
            const blob = new Blob(["\uFEFF" + convertirACsv(filtrados)], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const enlace = document.createElement("a");
            enlace.href = url;
            enlace.download = "auditoria_fixreport.csv";
            enlace.click();
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("No se pudo exportar el CSV", error);
            window.alert("No se pudo exportar el archivo CSV.");
        }
    }

    return (
        <div className="dashboard">
            <div className="clientes-cabecera">
                <div>
                    <h2 className="pagina-titulo">Auditoría</h2>
                    <p className="pagina-subtitulo">Registro de todas las acciones del sistema</p>
                </div>
                <button className="btn btn--primario" onClick={handleExportarCsv}>Exportar CSV</button>
            </div>

            {/* Filtros */}
            <div className="filtros-panel">
                <div className="filtros-panel__campo">
                    <label htmlFor="au-usuario">Usuario</label>
                    <select id="au-usuario" value={usuario} onChange={function (e) { cambiarFiltro(setUsuario, e.target.value); }}>
                        <option value="">Todos</option>
                        {usuarios.map(function (u) {
                            return <option key={u} value={u}>{u}</option>;
                        })}
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="au-accion">Acción</label>
                    <select id="au-accion" value={accion} onChange={function (e) { cambiarFiltro(setAccion, e.target.value); }}>
                        <option value="">Todas</option>
                        {ACCIONES.map(function (a) {
                            return <option key={a} value={a}>{a}</option>;
                        })}
                    </select>
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="au-desde">Desde</label>
                    <input id="au-desde" type="date" value={desde} onChange={function (e) { cambiarFiltro(setDesde, e.target.value); }} />
                </div>
                <div className="filtros-panel__campo">
                    <label htmlFor="au-hasta">Hasta</label>
                    <input id="au-hasta" type="date" value={hasta} onChange={function (e) { cambiarFiltro(setHasta, e.target.value); }} />
                </div>
                <button className="btn btn--secundario" onClick={handleLimpiarFiltros}>Limpiar filtros</button>
            </div>

            {/* Tabla */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Usuario</th>
                            <th>Acción</th>
                            <th>Descripción</th>
                        </tr>
                    </thead>
                    <tbody>
                        {visibles.length === 0 ? (
                            <tr>
                                <td colSpan={5}>No hay registros para los filtros seleccionados.</td>
                            </tr>
                        ) : null}
                        {visibles.map(function (r) {
                            return (
                                <tr key={r.id}>
                                    <td>{r.fecha}</td>
                                    <td>{r.hora}</td>
                                    <td>{r.usuarioNombre}</td>
                                    <td><span className={"accion-chip accion-chip--" + r.accion}>{r.accion}</span></td>
                                    <td>{r.descripcion}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Paginación */}
            <div className="paginacion">
                <button className="btn btn--secundario btn--pequeño" onClick={handleAnterior} disabled={paginaActual <= 1}>
                    Anterior
                </button>
                <span className="paginacion__texto">
                    Página {paginaActual} de {totalPaginas} · {filtrados.length} registro(s)
                </span>
                <button className="btn btn--secundario btn--pequeño" onClick={handleSiguiente} disabled={paginaActual >= totalPaginas}>
                    Siguiente
                </button>
            </div>
        </div>
    );
}

export { AuditoriaPage };
