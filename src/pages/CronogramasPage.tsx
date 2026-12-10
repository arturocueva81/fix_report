// ===== RF-05: programación de cronogramas =====
import { useState } from "react";
import type { FormEvent } from "react";
import type { HorarioAgenda } from "@/types";
import { addAuditoriaSesion, getHorarios, saveHorarios, getTecnicos } from "@/data/db";
import { soloTecnicosActivos } from "@/utils/filtros";

// Formulario vacío: se usa al crear y al cancelar
const FORM_VACIO: HorarioAgenda = {
    id: "",
    fecha: "",
    hora: "",
    tecnicoId: "",
    tecnicoNombre: "",
    disponible: true,
};

// ===== Página: Cronogramas (RF-05) =====
function CronogramasPage() {
    // La agenda se lee de la base de datos compartida (localStorage)
    const [lista, setLista] = useState<HorarioAgenda[]>(getHorarios);
    const tecnicos = getTecnicos();
    // Solo los técnicos activos pueden recibir horarios nuevos
    const tecnicosActivos = soloTecnicosActivos(tecnicos);
    const [form, setForm] = useState<HorarioAgenda>(FORM_VACIO);
    const [mostrarForm, setMostrarForm] = useState(false);
    const [editando, setEditando] = useState(false);

    // Cambia la lista en pantalla y la guarda en la base de datos
    function actualizarLista(nueva: HorarioAgenda[]) {
        setLista(nueva);
        saveHorarios(nueva);
    }

    // Lista ordenada por fecha y hora ("YYYY-MM-DD" y "HH:MM" se ordenan como texto)
    const listaOrdenada = [...lista].sort(function (a, b) {
        const claveA = a.fecha + " " + a.hora;
        const claveB = b.fecha + " " + b.hora;
        return claveA.localeCompare(claveB);
    });

    function abrirNuevo() {
        setForm(FORM_VACIO);
        setEditando(false);
        setMostrarForm(true);
    }

    function abrirEditar(horario: HorarioAgenda) {
        setForm({ ...horario });
        setEditando(true);
        setMostrarForm(true);
    }

    function cancelar() {
        setForm(FORM_VACIO);
        setMostrarForm(false);
    }

    // Al elegir un técnico se guarda también su nombre
    function elegirTecnico(tecnicoId: string) {
        const encontrado = tecnicos.find(function (t) {
            return t.id === tecnicoId;
        });
        setForm({
            ...form,
            tecnicoId: tecnicoId,
            tecnicoNombre: encontrado === undefined ? "" : encontrado.nombre,
        });
    }

    // Guarda: crea un horario nuevo o reemplaza el que se está editando
    function guardar(event: FormEvent) {
        event.preventDefault();

        if (editando) {
            const actualizada = lista.map(function (h) {
                return h.id === form.id ? form : h;
            });
            actualizarLista(actualizada);
            addAuditoriaSesion("editar", "Editó el horario " + form.fecha + " " + form.hora + " de " + form.tecnicoNombre);
        } else {
            actualizarLista([...lista, { ...form, id: `h${Date.now()}` }]);
            addAuditoriaSesion("crear", "Creó el horario " + form.fecha + " " + form.hora + " de " + form.tecnicoNombre);
        }

        cancelar();
    }

    // Elimina un horario después de pedir confirmación
    function eliminar(id: string) {
        if (window.confirm("¿Eliminar este horario?") !== true) {
            return;
        }
        const restante = lista.filter(function (h) {
            return h.id !== id;
        });
        actualizarLista(restante);
        addAuditoriaSesion("eliminar", "Eliminó el horario con id " + id);
    }

    return (
        <div>
            {/* Cabecera: título y botón para crear */}
            <div className="cronogramas-cabecera">
                <div>
                    <h2 className="pagina-titulo">Cronogramas</h2>
                    <p className="pagina-subtitulo">Programación de horarios de trabajo</p>
                </div>
                <button className="btn btn--primario" onClick={abrirNuevo}>
                    ＋ Nuevo horario
                </button>
            </div>

            {/* Formulario inline (reutiliza los estilos de .cliente-form) */}
            {mostrarForm ? (
                <form className="cliente-form" onSubmit={guardar}>
                    <h3 className="cliente-form__titulo">
                        {editando ? "Editar horario" : "Nuevo horario"}
                    </h3>
                    <div className="cliente-form__fila">
                        <div className="cliente-form__campo">
                            <label htmlFor="cr-fecha">Fecha</label>
                            <input
                                id="cr-fecha"
                                type="date"
                                value={form.fecha}
                                onChange={function (e) { setForm({ ...form, fecha: e.target.value }); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cr-hora">Hora</label>
                            <input
                                id="cr-hora"
                                type="time"
                                value={form.hora}
                                onChange={function (e) { setForm({ ...form, hora: e.target.value }); }}
                                required
                            />
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cr-tecnico">Técnico</label>
                            <select
                                id="cr-tecnico"
                                value={form.tecnicoId}
                                onChange={function (e) { elegirTecnico(e.target.value); }}
                                required
                            >
                                <option value="">Seleccione un técnico</option>
                                {tecnicosActivos.map(function (t) {
                                    return (
                                        <option key={t.id} value={t.id}>{t.nombre}</option>
                                    );
                                })}
                            </select>
                        </div>
                        <div className="cliente-form__campo">
                            <label htmlFor="cr-estado">Estado</label>
                            <select
                                id="cr-estado"
                                value={form.disponible ? "disponible" : "ocupado"}
                                onChange={function (e) { setForm({ ...form, disponible: e.target.value === "disponible" }); }}
                            >
                                <option value="disponible">Disponible</option>
                                <option value="ocupado">Ocupado</option>
                            </select>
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

            {/* Tabla de horarios ordenados por fecha */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Hora</th>
                            <th>Técnico</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {listaOrdenada.map(function (h) {
                            return (
                                <tr key={h.id}>
                                    <td>{h.fecha}</td>
                                    <td>{h.hora}</td>
                                    <td>{h.tecnicoNombre}</td>
                                    <td>
                                        <span className={h.disponible ? "estado-horario estado-horario--disponible" : "estado-horario estado-horario--ocupado"}>
                                            {h.disponible ? "Disponible" : "Ocupado"}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="tabla-acciones">
                                            <button
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { abrirEditar(h); }}
                                            >
                                                Editar
                                            </button>
                                            <button
                                                className="btn btn--peligro btn--pequeño"
                                                onClick={function () { eliminar(h.id); }}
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

export { CronogramasPage };
