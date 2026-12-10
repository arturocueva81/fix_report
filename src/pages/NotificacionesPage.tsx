// ===== RF-NEW-5: buzón de notificaciones =====
import { useState } from "react";
import { Bell, FileText, CheckCircle, XCircle, Trash2 } from "lucide-react";
import type { Notificacion } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { getNotificaciones, saveNotificaciones } from "@/data/db";

// Icono según el tipo de notificación
function iconoPorTipo(tipo: Notificacion["tipo"]) {
    if (tipo === "informe_creado") {
        return <FileText size={20} />;
    }
    if (tipo === "informe_aprobado") {
        return <CheckCircle size={20} />;
    }
    if (tipo === "informe_rechazado") {
        return <XCircle size={20} />;
    }
    return <Bell size={20} />;
}

// Devuelve solo las notificaciones dirigidas a un rol (o a "todos")
function notificacionesDelRol(lista: Notificacion[], rol: string): Notificacion[] {
    return lista.filter(function (n) {
        return n.destinatarioRol === rol || n.destinatarioRol === "todos";
    });
}

// ===== Página: Buzón de notificaciones (todos los roles) =====
function NotificacionesPage() {
    const { usuario } = useAuth();
    const [todas, setTodas] = useState<Notificacion[]>(getNotificaciones);

    const rol = usuario === null ? "" : usuario.rol;
    const visibles = notificacionesDelRol(todas, rol);

    // Guarda los cambios en pantalla y en la base de datos
    function actualizar(nueva: Notificacion[]) {
        setTodas(nueva);
        saveNotificaciones(nueva);
    }

    function handleMarcarLeida(id: string) {
        actualizar(todas.map(function (n) {
            return n.id === id ? { ...n, leida: true } : n;
        }));
    }

    // Marca como leídas solo las que ve este rol
    function handleMarcarTodas() {
        actualizar(todas.map(function (n) {
            const esMia = n.destinatarioRol === rol || n.destinatarioRol === "todos";
            return esMia ? { ...n, leida: true } : n;
        }));
    }

    function handleEliminar(id: string) {
        actualizar(todas.filter(function (n) {
            return n.id !== id;
        }));
    }

    return (
        <div>
            <div className="clientes-cabecera">
                <div>
                    <h2 className="pagina-titulo">Notificaciones</h2>
                    <p className="pagina-subtitulo">Avisos del sistema y de tus informes</p>
                </div>
                <button className="btn btn--secundario" onClick={handleMarcarTodas}>Marcar todas como leídas</button>
            </div>

            {visibles.length === 0 ? (
                <p className="notificaciones__vacio">No tienes notificaciones.</p>
            ) : null}

            <ul className="notificaciones">
                {visibles.map(function (n) {
                    return (
                        <li key={n.id} className={n.leida ? "notificacion" : "notificacion notificacion--nueva"}>
                            <div className={"notificacion__icono notificacion__icono--" + n.tipo}>{iconoPorTipo(n.tipo)}</div>
                            <div className="notificacion__cuerpo">
                                <p className="notificacion__titulo">
                                    {n.titulo}
                                    {n.leida ? null : <span className="notificacion__badge">Nueva</span>}
                                </p>
                                <p className="notificacion__mensaje">{n.mensaje}</p>
                                <p className="notificacion__fecha">{n.fecha} · {n.hora}</p>
                            </div>
                            <div className="notificacion__acciones">
                                {n.leida ? null : (
                                    <button className="btn btn--secundario btn--pequeño" onClick={function () { handleMarcarLeida(n.id); }}>
                                        Marcar leída
                                    </button>
                                )}
                                <button className="btn btn--peligro btn--pequeño" onClick={function () { handleEliminar(n.id); }} title="Eliminar">
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export { NotificacionesPage };
