// ===== RF-03: gestión de usuarios del sistema (técnicos) =====
import { useState } from "react";
import type { FormEvent } from "react";
import type { Tecnico } from "@/types";
import { getTecnicos, saveTecnicos, addAuditoriaSesion } from "@/data/db";
import { useAuth } from "@/context/AuthContext";

// ===== Datos del formulario =====
interface FormTecnico {
    id: string;
    nombre: string;
    especialidad: string;
    email: string;
    telefono: string;
    contrasena: string; // solo se pide al crear
    activo: boolean;
}

type FiltroEstado = "todos" | "activo" | "inactivo";

// Formulario vacío: se usa al crear y al cancelar
const FORM_VACIO: FormTecnico = {
    id: "",
    nombre: "",
    especialidad: "",
    email: "",
    telefono: "",
    contrasena: "",
    activo: true,
};

// ===== Página: Usuarios / Técnicos (RF-03) =====
function TecnicosPage() {
    // Los técnicos se leen de la base de datos compartida (localStorage)
    const [lista, setLista] = useState<Tecnico[]>(getTecnicos);
    // El coordinador solo puede consultar: no ve los botones de cambios
    const { esAdmin } = useAuth();
    const puedeEditar = esAdmin();
    const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todos");
    const [form, setForm] = useState<FormTecnico>(FORM_VACIO);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editando, setEditando] = useState(false);

    // Cambia la lista en pantalla y la guarda en la base de datos
    function actualizarLista(nueva: Tecnico[]) {
        setLista(nueva);
        saveTecnicos(nueva);
    }

    // Lista que se muestra según el filtro elegido
    const listaFiltrada = lista.filter(function (t) {
        if (filtroEstado === "todos") {
            return true;
        }
        if (filtroEstado === "activo") {
            return t.activo === true;
        }
        return t.activo === false;
    });

    // Abre el formulario vacío para un técnico nuevo
    function abrirNuevo() {
        setForm(FORM_VACIO);
        setEditando(false);
        setMostrarForm(true);
    }

    // Abre el formulario con los datos del técnico elegido
    function abrirEditar(tecnico: Tecnico) {
        setForm({ ...tecnico, contrasena: "" });
        setEditando(true);
        setMostrarForm(true);
    }

    // Cierra el formulario y lo deja vacío
    function cancelar() {
        setForm(FORM_VACIO);
        setMostrarForm(false);
    }

    // Actualiza un campo de texto del formulario
    function cambiarCampo(campo: "nombre" | "especialidad" | "email" | "telefono" | "contrasena", valor: string) {
        setForm({ ...form, [campo]: valor });
    }

    // Guarda: crea o reemplaza. La contraseña no forma parte del tipo Tecnico;
    // en el prototipo solo se pide para simular el alta del usuario.
    function guardar(event: FormEvent) {
        event.preventDefault();

        const datos: Tecnico = {
            id: form.id,
            nombre: form.nombre,
            especialidad: form.especialidad,
            email: form.email,
            telefono: form.telefono,
            activo: form.activo,
        };

        if (editando) {
            const actualizada = lista.map(function (t) {
                return t.id === datos.id ? datos : t;
            });
            actualizarLista(actualizada);
            addAuditoriaSesion("editar", "Editó el técnico " + datos.nombre);
        } else {
            actualizarLista([...lista, { ...datos, id: `t${Date.now()}` }]);
            addAuditoriaSesion("crear", "Creó el técnico " + datos.nombre);
        }

        cancelar();
    }

    // Activa o desactiva (los técnicos nunca se eliminan: conservan historial)
    function cambiarEstado(id: string) {
        const actualizada = lista.map(function (t) {
            return t.id === id ? { ...t, activo: !t.activo } : t;
        });
        actualizarLista(actualizada);
        const tecnico = lista.find(function (t) {
            return t.id === id;
        });
        if (tecnico !== undefined) {
            // Si estaba activo, ahora queda desactivado (y al revés)
            if (tecnico.activo) {
                addAuditoriaSesion("desactivar", "Desactivó al técnico " + tecnico.nombre);
            } else {
                addAuditoriaSesion("activar", "Activó al técnico " + tecnico.nombre);
            }
        }
    }

    return (
        <div>
            <h2 className="pagina-titulo">Usuarios / Técnicos</h2>
            <p className="pagina-subtitulo">Gestión de técnicos y control de acceso</p>

            {/* Fila superior: filtro a la izquierda, botón a la derecha */}
            <div className="tecnicos-cabecera">
                <div className="tecnicos-filtros">
                    <select
                        className="select-filtro"
                        value={filtroEstado}
                        onChange={function (e) { setFiltroEstado(e.target.value as FiltroEstado); }}
                    >
                        <option value="todos">Todos</option>
                        <option value="activo">Solo activos</option>
                        <option value="inactivo">Solo inactivos</option>
                    </select>
                </div>
                {puedeEditar ? (
                    <button className="btn btn--primario" onClick={abrirNuevo}>
                        ＋ Nuevo técnico
                    </button>
                ) : (
                    <span className="aviso-lectura">Modo solo lectura</span>
                )}
            </div>

            {/* Formulario inline (reutiliza los estilos de .cliente-form) */}
            {mostrarForm ? (
                <form className="cliente-form" onSubmit={guardar}>
                    <h3 className="cliente-form__titulo">
                        {editando ? "Editar técnico" : "Nuevo técnico"}
                    </h3>
                    <div className="cliente-form__fila">
                        <div className="cliente-form__campo">
                            <label htmlFor="tec-nombre">Nombre</label>
                            <input
                                id="tec-nombre"
                                type="text"
                                value={form.nombre}
                                onChange={function (e) { cambiarCampo("nombre", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="tec-especialidad">Especialidad</label>
                            <input
                                id="tec-especialidad"
                                type="text"
                                value={form.especialidad}
                                onChange={function (e) { cambiarCampo("especialidad", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="tec-email">Email</label>
                            <input
                                id="tec-email"
                                type="email"
                                value={form.email}
                                onChange={function (e) { cambiarCampo("email", e.target.value); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="tec-telefono">Teléfono</label>
                            <input
                                id="tec-telefono"
                                type="tel"
                                value={form.telefono}
                                onChange={function (e) { cambiarCampo("telefono", e.target.value); }}
                                required
                            />
                        </div>
                        {/* La contraseña solo se pide al crear */}
                        {editando ? null : (
                            <div className="cliente-form__campo">
                                <label htmlFor="tec-contrasena">Contraseña</label>
                                <input
                                    id="tec-contrasena"
                                    type="password"
                                    value={form.contrasena}
                                    onChange={function (e) { cambiarCampo("contrasena", e.target.value); }}
                                    required
                                />
                            </div>
                        )}
                        <div className="cliente-form__campo">
                            <label htmlFor="tec-activo" className="campo-check">
                                <input
                                    id="tec-activo"
                                    type="checkbox"
                                    checked={form.activo}
                                    onChange={function (e) { setForm({ ...form, activo: e.target.checked }); }}
                                />
                                Activo
                            </label>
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

            {/* Tabla de técnicos (reutiliza los estilos de la tabla de clientes) */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Nombre</th>
                            <th>Especialidad</th>
                            <th>Email</th>
                            <th>Teléfono</th>
                            <th>Estado</th>
                            {puedeEditar ? <th>Acciones</th> : null}
                        </tr>
                    </thead>
                    <tbody>
                        {listaFiltrada.map(function (t) {
                            return (
                                <tr key={t.id}>
                                    <td>{t.nombre}</td>
                                    <td>{t.especialidad}</td>
                                    <td>{t.email}</td>
                                    <td>{t.telefono}</td>
                                    <td>
                                        <span className={t.activo ? "estado-chip estado-chip--activo" : "estado-chip estado-chip--inactivo"}>
                                            {t.activo ? "Activo" : "Inactivo"}
                                        </span>
                                    </td>
                                    {puedeEditar ? (
                                    <td>
                                        <div className="tabla-acciones">
                                            <button
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { abrirEditar(t); }}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                className={t.activo ? "btn btn--peligro btn--pequeño" : "btn btn--primario btn--pequeño"}
                                                onClick={function () { cambiarEstado(t.id); }}
                                            >
                                                {t.activo ? "Desactivar" : "Activar"}
                                            </button>
                                        </div>
                                    </td>
                                    ) : null}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export { TecnicosPage };
