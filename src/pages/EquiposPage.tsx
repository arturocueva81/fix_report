// ===== RF-04: gestión de equipos de trabajo =====
import { useState } from "react";
import type { FormEvent } from "react";
import type { Equipo } from "@/types";
import { addAuditoriaSesion, getEquipos, saveEquipos, getTecnicos } from "@/data/db";
import { soloTecnicosActivos } from "@/utils/filtros";

// Formulario vacío: se usa al crear y al cancelar
const FORM_VACIO: Equipo = { id: "", nombre: "", miembrosIds: [] };

// Devuelve el nombre de un técnico a partir de su id
function nombreTecnico(id: string): string {
    const encontrado = getTecnicos().find(function (t) {
        return t.id === id;
    });
    return encontrado === undefined ? "Técnico desconocido" : encontrado.nombre;
}

// ===== Página: Equipos de trabajo (RF-04) =====
function EquiposPage() {
    // Los equipos se leen de la base de datos compartida (localStorage)
    const [lista, setLista] = useState<Equipo[]>(getEquipos);
    // Solo los técnicos activos aparecen como miembros disponibles
    const tecnicosActivos = soloTecnicosActivos(getTecnicos());
    const [form, setForm] = useState<Equipo>(FORM_VACIO);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editando, setEditando] = useState(false);

    // Cambia la lista en pantalla y la guarda en la base de datos
    function actualizarLista(nueva: Equipo[]) {
        setLista(nueva);
        saveEquipos(nueva);
    }

    // Abre el formulario vacío para un equipo nuevo
    function abrirNuevo() {
        setForm(FORM_VACIO);
        setEditando(false);
        setMostrarForm(true);
    }

    // Abre el formulario con los datos del equipo elegido
    function abrirEditar(equipo: Equipo) {
        setForm({ ...equipo, miembrosIds: [...equipo.miembrosIds] });
        setEditando(true);
        setMostrarForm(true);
    }

    // Cierra el formulario y lo deja vacío
    function cancelar() {
        setForm(FORM_VACIO);
        setMostrarForm(false);
    }

    // Marca o desmarca un técnico como miembro del equipo
    function alternarMiembro(tecnicoId: string, marcado: boolean) {
        if (marcado) {
            setForm({ ...form, miembrosIds: [...form.miembrosIds, tecnicoId] });
        } else {
            const restantes = form.miembrosIds.filter(function (id) {
                return id !== tecnicoId;
            });
            setForm({ ...form, miembrosIds: restantes });
        }
    }

    // Guarda: crea un equipo nuevo o reemplaza el que se está editando
    function guardar(event: FormEvent) {
        event.preventDefault();

        if (editando) {
            const actualizada = lista.map(function (e) {
                return e.id === form.id ? form : e;
            });
            actualizarLista(actualizada);
            addAuditoriaSesion("editar", "Editó el equipo " + form.nombre);
        } else {
            actualizarLista([...lista, { ...form, id: `e${Date.now()}` }]);
            addAuditoriaSesion("crear", "Creó el equipo " + form.nombre);
        }

        cancelar();
    }

    // Elimina un equipo después de pedir confirmación
    function eliminar(id: string) {
        if (window.confirm("¿Eliminar este equipo?") !== true) {
            return;
        }
        const restante = lista.filter(function (e) {
            return e.id !== id;
        });
        actualizarLista(restante);
        addAuditoriaSesion("eliminar", "Eliminó el equipo con id " + id);
    }

    return (
        <div>
            {/* Cabecera: título y botón para crear */}
            <div className="equipos-cabecera">
                <div>
                    <h2 className="pagina-titulo">Equipos de trabajo</h2>
                    <p className="pagina-subtitulo">Asignación de técnicos a grupos de trabajo</p>
                </div>
                <button className="btn btn--primario" onClick={abrirNuevo}>
                    ＋ Nuevo equipo
                </button>
            </div>

            {/* Formulario inline */}
            {mostrarForm ? (
                <form className="equipo-form" onSubmit={guardar}>
                    <h3 className="cliente-form__titulo">
                        {editando ? "Editar equipo" : "Nuevo equipo"}
                    </h3>
                    <div className="cliente-form__campo">
                        <label htmlFor="eq-nombre">Nombre del equipo</label>
                        <input
                            id="eq-nombre"
                            type="text"
                            value={form.nombre}
                            onChange={function (e) { setForm({ ...form, nombre: e.target.value }); }}
                            required
                        />
                    </div>

                    {/* Un checkbox por cada técnico activo */}
                    <p className="equipo-form__subtitulo">Miembros</p>
                    <div className="equipo-form__checkboxes">
                        {tecnicosActivos.map(function (t) {
                            return (
                                <label key={t.id} className="equipo-form__opcion">
                                    <input
                                        type="checkbox"
                                        checked={form.miembrosIds.includes(t.id)}
                                        onChange={function (e) { alternarMiembro(t.id, e.target.checked); }}
                                    />
                                    {t.nombre} — {t.especialidad}
                                </label>
                            );
                        })}
                    </div>

                    <div className="cliente-form__acciones">
                        <button type="submit" className="btn btn--primario">Guardar</button>
                        <button type="button" className="btn btn--secundario" onClick={cancelar}>
                            Cancelar
                        </button>
                    </div>
                </form>
            ) : null}

            {/* Tarjetas: una por equipo */}
            <div className="equipos-lista">
                {lista.map(function (e) {
                    return (
                        <div key={e.id} className="tarjeta-equipo">
                            <h3 className="tarjeta-equipo__nombre">{e.nombre}</h3>
                            {e.miembrosIds.length === 0 ? (
                                <p className="tarjeta-equipo__vacio">Sin miembros asignados</p>
                            ) : (
                                <ul className="tarjeta-equipo__miembros">
                                    {e.miembrosIds.map(function (id) {
                                        return <li key={id}>{nombreTecnico(id)}</li>;
                                    })}
                                </ul>
                            )}
                            <div className="tarjeta-equipo__acciones">
                                <button
                                    className="btn btn--secundario btn--pequeño"
                                    onClick={function () { abrirEditar(e); }}
                                >
                                    Editar
                                </button>
                                <button
                                    className="btn btn--peligro btn--pequeño"
                                    onClick={function () { eliminar(e.id); }}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export { EquiposPage };
