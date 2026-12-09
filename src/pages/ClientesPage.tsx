import { useState } from "react";
import type { FormEvent } from "react";
import type { Cliente } from "@/types";
import { clientes } from "@/data/mockData";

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

// ===== Página: Clientes / Locales (RF-02) =====
function ClientesPage() {
    // Copia local de los clientes de mockData (los cambios no salen de esta página)
    const [lista, setLista] = useState<Cliente[]>([...clientes]);
    const [form, setForm] = useState<FormCliente>(FORM_VACIO);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editando, setEditando] = useState(false); // true = editar, false = crear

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
            setLista(actualizada);
        } else {
            const nuevo: Cliente = { ...form, id: `c${Date.now()}`, totalServicios: 0 };
            setLista([...lista, nuevo]);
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
        setLista(restante);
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
                        {lista.map(function (c) {
                            return (
                                <tr key={c.id}>
                                    <td>{c.nombre}</td>
                                    <td>{c.direccion}</td>
                                    <td>{c.telefono}</td>
                                    <td>{c.email}</td>
                                    <td>{c.totalServicios}</td>
                                    <td>
                                        <div className="tabla-acciones">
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
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export { ClientesPage };
