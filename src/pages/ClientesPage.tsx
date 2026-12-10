// ===== RF-02: gestión de locales y clientes =====
// ===== RF-11: seguimiento de clientes y candidatos a promoción =====
// ===== RF-12: ubicación de clientes en Google Maps =====
import { useState, Fragment } from "react";
import type { FormEvent } from "react";
import type { Cliente } from "@/types";
import { getClientes, saveClientes, getInformes, addAuditoriaSesion } from "@/data/db";
import { MapaCliente } from "@/components/MapaCliente";

// ===== Datos del formulario (sin totalServicios, que no se edita) =====
interface FormCliente {
    id: string;
    nombre: string;
    telefono: string;
    email: string;
    direccion: string;
}

// Formulario vacío: se usa al crear y al cancelar
const FORM_VACIO: FormCliente = { id: "", nombre: "", telefono: "", email: "", direccion: "" };

// RF-11: valor inicial del mínimo de servicios para promoción
const MINIMO_PROMOCION_INICIAL = 6;

// RF-11: texto legible para cada estado de informe
function textoEstado(estado: string): string {
    if (estado === "aprobado") {
        return "Aprobado";
    }
    if (estado === "rechazado") {
        return "Rechazado";
    }
    return "Pendiente";
}

// ===== Página: Clientes / Locales (RF-02) =====
function ClientesPage() {
    // Los clientes se leen de la base de datos compartida (localStorage)
    const [lista, setLista] = useState<Cliente[]>(getClientes);
    // Informes de todos los técnicos (para el historial de cada cliente)
    const informes = getInformes();

    // Cambia la lista en pantalla y la guarda en la base de datos
    function actualizarLista(nueva: Cliente[]) {
        setLista(nueva);
        saveClientes(nueva);
    }
    const [form, setForm] = useState<FormCliente>(FORM_VACIO);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editando, setEditando] = useState(false); // true = editar, false = crear

    // RF-11: mínimo definido por el administrador y filtro de candidatos
    const [minimoPromocion, setMinimoPromocion] = useState(MINIMO_PROMOCION_INICIAL);
    const [soloCandidatos, setSoloCandidatos] = useState(false);
    // RF-11: id del cliente cuyo historial está desplegado ("" = ninguno)
    const [historialAbierto, setHistorialAbierto] = useState("");
    // RF-12: id del cliente cuyo mapa está desplegado ("" = ninguno)
    const [mapaAbierto, setMapaAbierto] = useState("");

    // RF-11: un cliente es candidato si supera el mínimo de servicios
    function esCandidato(cliente: Cliente): boolean {
        return cliente.totalServicios > minimoPromocion;
    }

    // RF-11: abre o cierra el historial de un cliente
    function alternarHistorial(id: string) {
        setHistorialAbierto(historialAbierto === id ? "" : id);
    }

    // RF-12: abre o cierra el mapa de un cliente
    function alternarMapa(id: string) {
        setMapaAbierto(mapaAbierto === id ? "" : id);
    }

    // RF-11: lista que se muestra en la tabla según el filtro
    const clientesVisibles = lista.filter(function (c) {
        return soloCandidatos ? esCandidato(c) : true;
    });

    // Abre el formulario vacío para registrar un cliente nuevo
    function abrirNuevo() {
        setForm(FORM_VACIO);
        setEditando(false);
        setMostrarForm(true);
    }

    // Abre el formulario con los datos del cliente elegido
    function abrirEditar(cliente: Cliente) {
        setForm({
            id: cliente.id,
            nombre: cliente.nombre,
            telefono: cliente.telefono,
            email: cliente.email,
            direccion: cliente.direccion,
        });
        setEditando(true);
        setMostrarForm(true);
    }

    // Cierra el formulario y lo deja vacío
    function cancelar() {
        setForm(FORM_VACIO);
        setMostrarForm(false);
    }

    // Actualiza un campo del formulario por su nombre
    function cambiarCampo(campo: keyof FormCliente, valor: string) {
        setForm({ ...form, [campo]: valor });
    }

    // Guarda: crea un cliente nuevo o reemplaza el que se está editando
    function guardar(event: FormEvent) {
        event.preventDefault();

        if (editando) {
            const actualizada = lista.map(function (c) {
                if (c.id === form.id) {
                    return { ...c, ...form };
                }
                return c;
            });
            actualizarLista(actualizada);
            addAuditoriaSesion("editar", "Editó el cliente " + form.nombre);
        } else {
            const nuevo: Cliente = { ...form, id: `c${Date.now()}`, totalServicios: 0 };
            actualizarLista([...lista, nuevo]);
            addAuditoriaSesion("crear", "Creó el cliente " + form.nombre);
        }

        cancelar();
    }

    // Elimina un cliente después de pedir confirmación
    function eliminar(id: string) {
        if (window.confirm("¿Eliminar este cliente?") !== true) {
            return;
        }
        const restante = lista.filter(function (c) {
            return c.id !== id;
        });
        actualizarLista(restante);
        const eliminado = lista.find(function (c) {
            return c.id === id;
        });
        addAuditoriaSesion("eliminar", "Eliminó el cliente " + (eliminado === undefined ? id : eliminado.nombre));
    }

    return (
        <div>
            {/* Cabecera: título y botón para crear */}
            <div className="clientes-cabecera">
                <div>
                    <h2 className="pagina-titulo">Clientes / Locales</h2>
                    <p className="pagina-subtitulo">Gestión de locales de clientes</p>
                </div>
                <button className="btn btn--primario" onClick={abrirNuevo}>
                    ＋ Nuevo cliente
                </button>
            </div>

            {/* Formulario inline (aparece encima de la tabla) */}
            {mostrarForm ? (
                <form className="cliente-form" onSubmit={guardar}>
                    <h3 className="cliente-form__titulo">
                        {editando ? "Editar cliente" : "Nuevo cliente"}
                    </h3>
                    <div className="cliente-form__fila">
                        <div className="cliente-form__campo">
                            <label htmlFor="cli-nombre">Nombre</label>
                            <input
                                id="cli-nombre"
                                type="text"
                                value={form.nombre}
                                onChange={function (e) { cambiarCampo("nombre", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cli-telefono">Teléfono</label>
                            <input
                                id="cli-telefono"
                                type="tel"
                                value={form.telefono}
                                onChange={function (e) { cambiarCampo("telefono", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cli-email">Email</label>
                            <input
                                id="cli-email"
                                type="email"
                                value={form.email}
                                onChange={function (e) { cambiarCampo("email", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cli-direccion">Dirección</label>
                            <input
                                id="cli-direccion"
                                type="text"
                                value={form.direccion}
                                onChange={function (e) { cambiarCampo("direccion", e.target.value); }}
                                required
                            />
                        </div>
                    </div>
                    <div className="cliente-form__acciones">
                        <button type="submit" className="btn btn--primario">Guardar</button>
                        <button type="button" className="btn btn--secundario" onClick={cancelar}>
                            Cancelar
                        </button>
                    </div>
                </form>
            ) : null}

            {/* RF-11: filtro de candidatos a promoción */}
            <div className="promocion-filtros">
                <div className="promocion-filtros__grupo">
                    <label htmlFor="minimo-promocion">Mínimo de servicios para promoción:</label>
                    <input
                        id="minimo-promocion"
                        className="promocion-filtros__numero"
                        type="number"
                        min={0}
                        value={minimoPromocion}
                        onChange={function (e) { setMinimoPromocion(Number(e.target.value)); }}
                    />
                </div>
                <label className="promocion-filtros__casilla">
                    <input
                        type="checkbox"
                        checked={soloCandidatos}
                        onChange={function (e) { setSoloCandidatos(e.target.checked); }}
                    />
                    Mostrar solo candidatos a promoción
                </label>
                <span className="promocion-filtros__total">{clientesVisibles.length} cliente(s)</span>
            </div>

            {/* Tabla de clientes */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Dirección</th>
                            <th>Teléfono</th>
                            <th>Email</th>
                            <th>Servicios</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {clientesVisibles.length === 0 ? (
                            <tr>
                                <td colSpan={6}>Ningún cliente supera el mínimo de servicios.</td>
                            </tr>
                        ) : null}
                        {clientesVisibles.map(function (c) {
                            // RF-11: informes de este cliente (historial de servicios)
                            const historial = informes.filter(function (i) {
                                return i.clienteId === c.id;
                            });
                            return (
                                <Fragment key={c.id}>
                                <tr>
                                    <td>{c.nombre}</td>
                                    <td>{c.direccion}</td>
                                    <td>{c.telefono}</td>
                                    <td>{c.email}</td>
                                    <td>
                                        {c.totalServicios}
                                        {esCandidato(c) ? (
                                            <span className="chip-promocion">Candidato a promoción</span>
                                        ) : null}
                                    </td>
                                    <td>
                                        <div className="tabla-acciones">
                                            <button
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { alternarHistorial(c.id); }}
                                            >
                                                {historialAbierto === c.id ? "Ocultar historial" : "Historial"}
                                            </button>
                                            <button
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { alternarMapa(c.id); }}
                                            >
                                                {mapaAbierto === c.id ? "Ocultar mapa" : "Ver mapa"}
                                            </button>
                                            <button
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { abrirEditar(c); }}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                className="btn btn--peligro btn--pequeño"
                                                onClick={function () { eliminar(c.id); }}
                                            >
                                                Eliminar
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                                {/* RF-11: fila desplegable con el historial de servicios */}
                                {historialAbierto === c.id ? (
                                    <tr className="historial-cliente">
                                        <td colSpan={6}>
                                            <p className="historial-cliente__titulo">
                                                Historial de servicios de {c.nombre} ({historial.length})
                                            </p>
                                            {historial.length === 0 ? (
                                                <p className="historial-cliente__vacio">Este cliente aún no tiene informes.</p>
                                            ) : (
                                                <table className="historial-cliente__tabla">
                                                    <thead>
                                                        <tr>
                                                            <th>Ticket</th>
                                                            <th>Fecha</th>
                                                            <th>Título</th>
                                                            <th>Estado</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {historial.map(function (i) {
                                                            return (
                                                                <tr key={i.id}>
                                                                    <td>{i.ticket}</td>
                                                                    <td>{i.fechaCreacion}</td>
                                                                    <td>{i.titulo}</td>
                                                                    <td>{textoEstado(i.estado)}</td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            )}
                                        </td>
                                    </tr>
                                ) : null}
                                {/* RF-12: fila desplegable con el mapa del local */}
                                {mapaAbierto === c.id ? (
                                    <tr className="mapa-fila">
                                        <td colSpan={6}>
                                            <MapaCliente nombre={c.nombre} direccion={c.direccion} />
                                        </td>
                                    </tr>
                                ) : null}
                                </Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export { ClientesPage };
