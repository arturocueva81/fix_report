import { useState, useRef, useEffect } from "react";
import type { FormEvent } from "react";
import type { Informe, ModalidadPago, EstadoInforme } from "@/types";
import { jsPDF } from "jspdf";
import { useAuth } from "@/context/AuthContext";
import { getClientes, getInformes, saveInformes, getTecnicos, addNotificacion, addAuditoria } from "@/data/db";
import { MapaCliente } from "@/components/MapaCliente";

// Fecha fija del prototipo (hoy)
const FECHA_HOY = "2026-12-09";

// RF-10: ruta simulada de la carpeta en la nube para cada informe
function carpetaNube(ticket: string) {
    return "Google Drive / FIX-REPORT / Informes / " + ticket;
}

// ===== RF-13: generación del informe en PDF =====

// Inserta una imagen (data URL) ajustada a una caja; si no se puede, escribe un texto.
// Devuelve la nueva posición vertical (y) después de lo dibujado.
function agregarImagen(doc: jsPDF, dataUrl: string | undefined, textoAlterno: string, x: number, y: number, anchoMax: number, altoMax: number): number {
    if (dataUrl === undefined || dataUrl === "") {
        doc.text(textoAlterno, x, y + 5);
        return y + 10;
    }
    try {
        const props = doc.getImageProperties(dataUrl);
        // Escala para que la imagen quepa en la caja sin deformarse
        const escala = Math.min(anchoMax / props.width, altoMax / props.height);
        const ancho = props.width * escala;
        const alto = props.height * escala;
        doc.addImage(dataUrl, x, y, ancho, alto);
        return y + alto + 4;
    } catch {
        doc.text(textoAlterno, x, y + 5);
        return y + 10;
    }
}

function descargarPdf(informe: Informe) {
    // Buscar los datos del cliente por id; si no, por nombre
    const cliente = getClientes().find(function (c) {
        return c.id === informe.clienteId || c.nombre === informe.clienteNombre;
    });

    const doc = new jsPDF();
    const margen = 15;
    const anchoTexto = 180;
    let y = 18;

    // Escribe "Etiqueta: valor" con salto de línea automático
    function linea(etiqueta: string, valor: string) {
        doc.setFont("helvetica", "bold");
        doc.text(etiqueta + ":", margen, y);
        doc.setFont("helvetica", "normal");
        const partes = doc.splitTextToSize(valor === "" ? "-" : valor, anchoTexto - 45);
        doc.text(partes, margen + 45, y);
        y = y + 6 * partes.length;
    }

    // Escribe un subtítulo de sección
    function seccion(titulo: string) {
        y = y + 3;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(12);
        doc.setTextColor(13, 59, 110);
        doc.text(titulo, margen, y);
        doc.setFontSize(10);
        doc.setTextColor(26, 35, 50);
        y = y + 7;
    }

    // Pasa a una página nueva si no queda espacio
    function verificarEspacio(necesario: number) {
        if (y + necesario > 280) {
            doc.addPage();
            y = 18;
        }
    }

    // Encabezado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(13, 59, 110);
    doc.text("FIX-REPORT - Informe de mantenimiento", margen, y);
    y = y + 8;
    doc.setFontSize(11);
    doc.setTextColor(45, 158, 95);
    doc.text("Ticket " + informe.ticket + "  |  Estado: " + informe.estado, margen, y);
    doc.setFontSize(10);
    doc.setTextColor(26, 35, 50);
    y = y + 4;

    seccion("Datos del cliente y del local");
    linea("Cliente", informe.clienteNombre);
    linea("Dirección", cliente ? cliente.direccion : "");
    linea("Teléfono", cliente ? cliente.telefono : "");

    seccion("Datos del servicio");
    linea("Título", informe.titulo);
    linea("Técnico", informe.tecnicoNombre);
    linea("Fecha", informe.fechaCreacion);
    linea("Hora de entrada", informe.horaEntrada ? informe.horaEntrada : "");
    linea("Hora de salida", informe.horaSalida ? informe.horaSalida : "");
    linea("Descripción", informe.descripcion);
    linea("Observaciones", informe.observaciones ? informe.observaciones : "");
    linea("Modalidad de pago", informe.modalidadPago ? informe.modalidadPago : "");

    verificarEspacio(50);
    seccion("Firma de conformidad");
    y = agregarImagen(doc, informe.firmaUrl, "Sin firma registrada", margen, y, 80, 32);

    verificarEspacio(80);
    seccion("Foto antes");
    y = agregarImagen(doc, informe.fotoAntesUrl, informe.fotoAntes ? informe.fotoAntes : "Sin foto", margen, y, 90, 65);

    verificarEspacio(80);
    seccion("Foto después");
    y = agregarImagen(doc, informe.fotoDespuesUrl, informe.fotoDespues ? informe.fotoDespues : "Sin foto", margen, y, 90, 65);

    doc.save("Informe_" + informe.ticket + ".pdf");
}

// Lee un archivo de imagen y devuelve su contenido como data URL
function leerComoDataUrl(archivo: File, alTerminar: (url: string) => void) {
    const lector = new FileReader();
    lector.onload = function () {
        alTerminar(typeof lector.result === "string" ? lector.result : "");
    };
    lector.readAsDataURL(archivo);
}

function InformesPage() {
    const { usuario, esAdmin } = useAuth();

    // Lista de informes leída de la base de datos compartida (localStorage)
    const [lista, setLista] = useState<Informe[]>(getInformes);
    const clientes = getClientes();
    const tecnicos = getTecnicos();

    // Cambia la lista en pantalla y la guarda en la base de datos
    function actualizarLista(nueva: Informe[]) {
        setLista(nueva);
        saveInformes(nueva);
    }

    // Mostrar u ocultar el formulario de nuevo informe
    const [mostrarFormNuevo, setMostrarFormNuevo] = useState(false);

    // Campos del formulario
    const [clienteId, setClienteId] = useState("");
    const [horaEntrada, setHoraEntrada] = useState("");
    const [horaSalida, setHoraSalida] = useState("");
    const [titulo, setTitulo] = useState("");
    const [descripcion, setDescripcion] = useState("");
    const [fotoAntes, setFotoAntes] = useState("");
    const [fotoDespues, setFotoDespues] = useState("");
    // RF-13: contenido real de las fotos (data URL)
    const [fotoAntesUrl, setFotoAntesUrl] = useState("");
    const [fotoDespuesUrl, setFotoDespuesUrl] = useState("");
    const [observaciones, setObservaciones] = useState("");
    const [modalidadPago, setModalidadPago] = useState<ModalidadPago>("efectivo");

    // Referencia al lienzo de la firma
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // RF-07: filtro por estado y modal de detalle
    const [filtroEstado, setFiltroEstado] = useState<"todos" | "pendiente" | "aprobado" | "rechazado">("todos");
    const [mostrarDetalle, setMostrarDetalle] = useState(false);
    const [informeSeleccionado, setInformeSeleccionado] = useState<Informe | null>(null);

    // RF-08: estado del administrador
    const [filtroEstadoAdmin, setFiltroEstadoAdmin] = useState<"todos" | "pendiente" | "aprobado" | "rechazado">("todos");
    const [filtroTecnicoAdmin, setFiltroTecnicoAdmin] = useState<string>("");

    // Lógica de dibujo de la firma (solo cuando el formulario está visible)
    useEffect(function () {
        const canvas = canvasRef.current;
        if (canvas === null) {
            return;
        }
        const ctx = canvas.getContext("2d");
        if (ctx === null) {
            return;
        }
        // Configuración del trazo
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#1A2332";
        ctx.lineCap = "round";

        let dibujando = false;

        // Calcula la posición del puntero dentro del lienzo
        function obtenerPosicion(clientX: number, clientY: number) {
            const rect = canvas!.getBoundingClientRect();
            return {
                x: (clientX - rect.left) * (canvas!.width / rect.width),
                y: (clientY - rect.top) * (canvas!.height / rect.height),
            };
        }

        function iniciar(x: number, y: number) {
            dibujando = true;
            const p = obtenerPosicion(x, y);
            ctx!.beginPath();
            ctx!.moveTo(p.x, p.y);
        }

        function mover(x: number, y: number) {
            if (dibujando === false) {
                return;
            }
            const p = obtenerPosicion(x, y);
            ctx!.lineTo(p.x, p.y);
            ctx!.stroke();
        }

        function terminar() {
            dibujando = false;
        }

        // Eventos de ratón
        function onMouseDown(e: MouseEvent) {
            e.preventDefault();
            iniciar(e.clientX, e.clientY);
        }
        function onMouseMove(e: MouseEvent) {
            e.preventDefault();
            mover(e.clientX, e.clientY);
        }

        // Eventos táctiles (celular / tablet)
        function onTouchStart(e: TouchEvent) {
            e.preventDefault();
            iniciar(e.touches[0].clientX, e.touches[0].clientY);
        }
        function onTouchMove(e: TouchEvent) {
            e.preventDefault();
            mover(e.touches[0].clientX, e.touches[0].clientY);
        }

        canvas.addEventListener("mousedown", onMouseDown);
        canvas.addEventListener("mousemove", onMouseMove);
        canvas.addEventListener("mouseup", terminar);
        canvas.addEventListener("mouseleave", terminar);
        canvas.addEventListener("touchstart", onTouchStart, { passive: false });
        canvas.addEventListener("touchmove", onTouchMove, { passive: false });
        canvas.addEventListener("touchend", terminar);

        // Limpieza: quitar los eventos al cerrar el formulario
        return function () {
            canvas.removeEventListener("mousedown", onMouseDown);
            canvas.removeEventListener("mousemove", onMouseMove);
            canvas.removeEventListener("mouseup", terminar);
            canvas.removeEventListener("mouseleave", terminar);
            canvas.removeEventListener("touchstart", onTouchStart);
            canvas.removeEventListener("touchmove", onTouchMove);
            canvas.removeEventListener("touchend", terminar);
        };
    }, [mostrarFormNuevo]);

    // Borra la firma dibujada
    function limpiarFirma() {
        const canvas = canvasRef.current;
        if (canvas === null) {
            return;
        }
        const ctx = canvas.getContext("2d");
        if (ctx !== null) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }

    // RF-13: devuelve la firma del lienzo como data URL ("" si no se dibujó nada)
    function obtenerFirma(): string {
        const canvas = canvasRef.current;
        if (canvas === null) {
            return "";
        }
        // Un lienzo vacío del mismo tamaño sirve para saber si hay firma
        const vacio = document.createElement("canvas");
        vacio.width = canvas.width;
        vacio.height = canvas.height;
        const firma = canvas.toDataURL("image/png");
        return firma === vacio.toDataURL("image/png") ? "" : firma;
    }

    // Deja todos los campos vacíos
    function limpiarFormulario() {
        setClienteId("");
        setHoraEntrada("");
        setHoraSalida("");
        setTitulo("");
        setDescripcion("");
        setFotoAntes("");
        setFotoDespues("");
        setFotoAntesUrl("");
        setFotoDespuesUrl("");
        setObservaciones("");
        setModalidadPago("efectivo");
    }

    function alternarFormulario() {
        setMostrarFormNuevo(!mostrarFormNuevo);
    }

    function cancelarFormulario() {
        limpiarFormulario();
        setMostrarFormNuevo(false);
    }

    // RF-12: cliente seleccionado en el formulario (undefined si no hay ninguno)
    const clienteElegido = clientes.find(function (c) {
        return c.id === clienteId;
    });

    // Guarda el nuevo informe
    function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (usuario === null) {
            return;
        }
        if (clienteId === "" || titulo.trim() === "") {
            window.alert("Selecciona un cliente y escribe un título.");
            return;
        }
        // Buscar el nombre del cliente elegido
        const cliente = clientes.find(function (c) {
            return c.id === clienteId;
        });

        // El técnico del usuario se busca por nombre (el usuario "u002" es el técnico "t001")
        const tecnico = tecnicos.find(function (t) {
            return t.nombre === usuario.nombre;
        });
        // El número de ticket sale del total guardado en la base de datos
        const totalGuardados = getInformes().length;

        const nuevo: Informe = {
            id: `i${Date.now()}`,
            ticket: `TK-${String(totalGuardados + 1).padStart(3, "0")}`,
            titulo: titulo,
            descripcion: descripcion,
            clienteId: clienteId,
            clienteNombre: cliente ? cliente.nombre : "",
            tecnicoId: tecnico === undefined ? usuario.id : tecnico.id,
            tecnicoNombre: usuario.nombre,
            estado: "pendiente",
            fechaCreacion: FECHA_HOY,
            fechaActualizacion: FECHA_HOY,
            horaEntrada: horaEntrada,
            horaSalida: horaSalida,
            fotoAntes: fotoAntes,
            fotoDespues: fotoDespues,
            fotoAntesUrl: fotoAntesUrl,
            fotoDespuesUrl: fotoDespuesUrl,
            firmaUrl: obtenerFirma(),
            observaciones: observaciones,
            modalidadPago: modalidadPago,
        };

        // Se guarda leyendo la lista más reciente (otro usuario pudo agregar informes)
        actualizarLista([nuevo, ...getInformes()]);
        // Avisos para administración y coordinación + registro de auditoría
        const textoAviso = usuario.nombre + " registró el informe " + nuevo.ticket + ": " + nuevo.titulo;
        addNotificacion("informe_creado", "Nuevo informe " + nuevo.ticket, textoAviso, "administrador");
        addNotificacion("informe_creado", "Nuevo informe " + nuevo.ticket, textoAviso, "coordinador");
        addAuditoria(usuario.id, usuario.nombre, "crear", "Creó el informe " + nuevo.ticket);
        // RF-10: respaldo simulado en la nube (no hay servidor real en el prototipo)
        window.alert(
            "Informe enviado correctamente.\n\n" +
            "Respaldo en la nube: el informe " + nuevo.ticket +
            " y sus fotografías se guardaron en la carpeta " + carpetaNube(nuevo.ticket)
        );
        limpiarFormulario();
        setMostrarFormNuevo(false);
    }

    // RF-07: informes propios del técnico.
    // Se compara por id y también por nombre, porque en los datos de prueba
    // el usuario técnico es "u002" pero sus informes usan el id "t001".
    const propios = lista.filter(function (i) {
        if (usuario === null) {
            return false;
        }
        return i.tecnicoId === usuario.id || i.tecnicoNombre === usuario.nombre;
    });

    // Aplicar el filtro de estado
    const informesFiltrados = propios.filter(function (i) {
        return filtroEstado === "todos" ? true : i.estado === filtroEstado;
    });

    // Abre el modal con el informe elegido
    function verDetalle(informe: Informe) {
        setInformeSeleccionado(informe);
        setMostrarDetalle(true);
    }

    function cerrarDetalle() {
        setMostrarDetalle(false);
        setInformeSeleccionado(null);
    }

    // Texto legible para cada estado
    function textoEstado(estado: string) {
        if (estado === "aprobado") {
            return "Aprobado";
        }
        if (estado === "rechazado") {
            return "Rechazado";
        }
        return "Pendiente";
    }

    // RF-08: cambia el estado de un informe y actualiza la lista
    function cambiarEstado(informeId: string, nuevoEstado: EstadoInforme) {
        const nueva = lista.map(function (i) {
            if (i.id === informeId) {
                return { ...i, estado: nuevoEstado, fechaActualizacion: FECHA_HOY };
            }
            return i;
        });
        actualizarLista(nueva);
        cerrarDetalle();
    }

    // RF-08: vista del administrador
    if (esAdmin()) {
        // Filtrar la lista completa según los selectores del administrador
        const informesAdmin = lista.filter(function (i) {
            const coincideEstado = filtroEstadoAdmin === "todos" ? true : i.estado === filtroEstadoAdmin;
            const coincideTecnico = filtroTecnicoAdmin === "" ? true : i.tecnicoId === filtroTecnicoAdmin;
            return coincideEstado && coincideTecnico;
        });

        return (
            <div>
                <h2 className="pagina-titulo">Gestión de informes</h2>
                <p className="pagina-subtitulo">Revisión y seguimiento de todos los informes recibidos</p>

                {/* Filtros del administrador */}
                <div className="admin-filtros">
                    <div className="admin-filtros__grupo">
                        <label htmlFor="admin-filtro-estado">Estado:</label>
                        <select
                            id="admin-filtro-estado"
                            className="select-filtro"
                            value={filtroEstadoAdmin}
                            onChange={function (e) {
                                setFiltroEstadoAdmin(e.target.value as "todos" | "pendiente" | "aprobado" | "rechazado");
                            }}
                        >
                            <option value="todos">Todos</option>
                            <option value="pendiente">Pendientes</option>
                            <option value="aprobado">Aprobados</option>
                            <option value="rechazado">Rechazados</option>
                        </select>
                    </div>
                    <div className="admin-filtros__grupo">
                        <label htmlFor="admin-filtro-tecnico">Técnico:</label>
                        <select
                            id="admin-filtro-tecnico"
                            className="select-filtro"
                            value={filtroTecnicoAdmin}
                            onChange={function (e) { setFiltroTecnicoAdmin(e.target.value); }}
                        >
                            <option value="">Todos los técnicos</option>
                            {tecnicos.map(function (t) {
                                return <option key={t.id} value={t.id}>{t.nombre}</option>;
                            })}
                        </select>
                    </div>
                    <span className="informes-filtros__total">{informesAdmin.length} informe(s)</span>
                </div>

                {/* Tabla de todos los informes */}
                <div className="tabla-contenedor">
                    <table className="clientes-tabla">
                        <thead>
                            <tr>
                                <th>Ticket</th>
                                <th>Título</th>
                                <th>Cliente</th>
                                <th>Técnico</th>
                                <th>Fecha</th>
                                <th>Estado</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {informesAdmin.length === 0 ? (
                                <tr>
                                    <td colSpan={7}>No hay informes para los filtros seleccionados.</td>
                                </tr>
                            ) : (
                                informesAdmin.map(function (i) {
                                    return (
                                        <tr key={i.id}>
                                            <td>{i.ticket}</td>
                                            <td>{i.titulo}</td>
                                            <td>{i.clienteNombre}</td>
                                            <td>{i.tecnicoNombre}</td>
                                            <td>{i.fechaCreacion}</td>
                                            <td>
                                                <span className={`estado-chip estado-chip--${i.estado}`}>
                                                    {textoEstado(i.estado)}
                                                </span>
                                            </td>
                                            <td className="tabla-acciones">
                                                <button
                                                    type="button"
                                                    className="btn btn--secundario btn--pequeño"
                                                    onClick={function () { verDetalle(i); }}
                                                >
                                                    Ver detalle
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Modal de detalle con cambio de estado */}
                {mostrarDetalle && informeSeleccionado !== null ? (
                    <div className="modal-fondo" onClick={cerrarDetalle}>
                        <div className="modal-caja" onClick={function (e) { e.stopPropagation(); }}>
                            <div className="modal-caja__cabecera">
                                <h3>Informe {informeSeleccionado.ticket}</h3>
                                <span className={`estado-chip estado-chip--${informeSeleccionado.estado}`}>
                                    {textoEstado(informeSeleccionado.estado)}
                                </span>
                            </div>

                            <p className="detalle-fila"><span className="detalle-etiqueta">Título: </span>{informeSeleccionado.titulo}</p>
                            <p className="detalle-fila"><span className="detalle-etiqueta">Cliente: </span>{informeSeleccionado.clienteNombre}</p>
                            <p className="detalle-fila"><span className="detalle-etiqueta">Técnico: </span>{informeSeleccionado.tecnicoNombre}</p>
                            <p className="detalle-fila"><span className="detalle-etiqueta">Fecha: </span>{informeSeleccionado.fechaCreacion}</p>
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Hora entrada / salida: </span>
                                {informeSeleccionado.horaEntrada ? informeSeleccionado.horaEntrada : "—"} / {informeSeleccionado.horaSalida ? informeSeleccionado.horaSalida : "—"}
                            </p>
                            <p className="detalle-fila"><span className="detalle-etiqueta">Descripción: </span>{informeSeleccionado.descripcion}</p>
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Foto antes: </span>
                                {informeSeleccionado.fotoAntes ? informeSeleccionado.fotoAntes : "Sin foto"}
                            </p>
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Foto después: </span>
                                {informeSeleccionado.fotoDespues ? informeSeleccionado.fotoDespues : "Sin foto"}
                            </p>
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Observaciones: </span>
                                {informeSeleccionado.observaciones ? informeSeleccionado.observaciones : "—"}
                            </p>
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Modalidad de pago: </span>
                                {informeSeleccionado.modalidadPago ? informeSeleccionado.modalidadPago : "—"}
                            </p>
                            {/* RF-10: respaldo en la nube (simulado) */}
                            <p className="detalle-fila">
                                <span className="detalle-etiqueta">Respaldo en la nube: </span>
                                {carpetaNube(informeSeleccionado.ticket)}
                            </p>

                            {/* Botones para cambiar el estado */}
                            <div className="admin-acciones-estado">
                                <p className="detalle-etiqueta">Cambiar estado:</p>
                                <div className="admin-acciones-estado__botones">
                                    {informeSeleccionado.estado !== "aprobado" ? (
                                        <button
                                            type="button"
                                            className="btn btn--aprobar"
                                            onClick={function () { cambiarEstado(informeSeleccionado.id, "aprobado"); }}
                                        >
                                            ✓ Aprobar
                                        </button>
                                    ) : null}
                                    {informeSeleccionado.estado !== "rechazado" ? (
                                        <button
                                            type="button"
                                            className="btn btn--peligro"
                                            onClick={function () { cambiarEstado(informeSeleccionado.id, "rechazado"); }}
                                        >
                                            ✗ Rechazar
                                        </button>
                                    ) : null}
                                    {informeSeleccionado.estado !== "pendiente" ? (
                                        <button
                                            type="button"
                                            className="btn btn--secundario"
                                            onClick={function () { cambiarEstado(informeSeleccionado.id, "pendiente"); }}
                                        >
                                            ↩ Marcar pendiente
                                        </button>
                                    ) : null}
                                </div>
                            </div>

                            <div className="cliente-form__acciones">
                                <button
                                    type="button"
                                    className="btn btn--pdf"
                                    onClick={function () { descargarPdf(informeSeleccionado); }}
                                >
                                    Descargar PDF
                                </button>
                                <button type="button" className="btn btn--secundario" onClick={cerrarDetalle}>Cerrar</button>
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>
        );
    }

    // Vista del técnico
    return (
        <div>
            <div className="informes-cabecera">
                <div>
                    <h2 className="pagina-titulo">Mis informes</h2>
                    <p className="pagina-subtitulo">Crea y consulta tus informes de mantenimiento</p>
                </div>
                <button type="button" className="btn btn--primario" onClick={alternarFormulario}>
                    {mostrarFormNuevo ? "Cerrar formulario" : "＋ Nuevo informe"}
                </button>
            </div>

            {mostrarFormNuevo ? (
                <form className="informe-form" onSubmit={handleSubmit}>
                    <h3 className="cliente-form__titulo">Nuevo informe de mantenimiento</h3>

                    <div className="informe-form__fila">
                        <div className="informe-form__campo">
                            <label>Cliente</label>
                            <select value={clienteId} onChange={function (e) { setClienteId(e.target.value); }}>
                                <option value="">-- Selecciona un cliente --</option>
                                {clientes.map(function (c) {
                                    return <option key={c.id} value={c.id}>{c.nombre}</option>;
                                })}
                            </select>
                        </div>
                        <div className="informe-form__campo">
                            <label>Fecha</label>
                            <input type="date" value={FECHA_HOY} readOnly />
                        </div>
                    </div>

                    {/* RF-12: mapa del local del cliente seleccionado */}
                    {clienteElegido !== undefined ? (
                        <MapaCliente nombre={clienteElegido.nombre} direccion={clienteElegido.direccion} />
                    ) : null}

                    <div className="informe-form__fila">
                        <div className="informe-form__campo">
                            <label>Hora de entrada</label>
                            <input type="time" value={horaEntrada} onChange={function (e) { setHoraEntrada(e.target.value); }} />
                        </div>
                        <div className="informe-form__campo">
                            <label>Hora de salida</label>
                            <input type="time" value={horaSalida} onChange={function (e) { setHoraSalida(e.target.value); }} />
                        </div>
                    </div>

                    <div className="informe-form__campo">
                        <label>Título</label>
                        <input type="text" value={titulo} onChange={function (e) { setTitulo(e.target.value); }} />
                    </div>

                    <div className="informe-form__campo">
                        <label>Descripción del trabajo</label>
                        <textarea rows={3} value={descripcion} onChange={function (e) { setDescripcion(e.target.value); }} />
                    </div>

                    <div className="informe-form__fila">
                        <div className="informe-form__campo">
                            <label>Foto antes</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={function (e) {
                                    const archivo = e.target.files ? e.target.files[0] : undefined;
                                    setFotoAntes(archivo ? archivo.name : "");
                                    setFotoAntesUrl("");
                                    if (archivo !== undefined) {
                                        leerComoDataUrl(archivo, setFotoAntesUrl);
                                    }
                                }}
                            />
                        </div>
                        <div className="informe-form__campo">
                            <label>Foto después</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={function (e) {
                                    const archivo = e.target.files ? e.target.files[0] : undefined;
                                    setFotoDespues(archivo ? archivo.name : "");
                                    setFotoDespuesUrl("");
                                    if (archivo !== undefined) {
                                        leerComoDataUrl(archivo, setFotoDespuesUrl);
                                    }
                                }}
                            />
                        </div>
                    </div>

                    <div className="informe-form__campo">
                        <label>Observaciones</label>
                        <textarea rows={2} value={observaciones} onChange={function (e) { setObservaciones(e.target.value); }} />
                    </div>

                    <div className="informe-form__campo">
                        <label>Modalidad de pago</label>
                        <select
                            value={modalidadPago}
                            onChange={function (e) { setModalidadPago(e.target.value as ModalidadPago); }}
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="transferencia">Transferencia</option>
                            <option value="tarjeta">Tarjeta</option>
                        </select>
                    </div>

                    <div className="informe-form__campo">
                        <label>Firma del cliente</label>
                        <canvas id="canvas-firma" width={300} height={120} className="canvas-firma" ref={canvasRef}></canvas>
                        <div>
                            <button type="button" className="btn btn--secundario btn--pequeño" onClick={limpiarFirma}>
                                Limpiar firma
                            </button>
                        </div>
                    </div>

                    <div className="cliente-form__acciones">
                        <button type="submit" className="btn btn--primario">Enviar informe</button>
                        <button type="button" className="btn btn--secundario" onClick={cancelarFormulario}>Cancelar</button>
                    </div>
                </form>
            ) : null}

            {/* RF-07: filtro por estado */}
            <div className="informes-filtros">
                <label htmlFor="filtro-estado">Estado:</label>
                <select
                    id="filtro-estado"
                    className="select-filtro"
                    value={filtroEstado}
                    onChange={function (e) {
                        setFiltroEstado(e.target.value as "todos" | "pendiente" | "aprobado" | "rechazado");
                    }}
                >
                    <option value="todos">Todos</option>
                    <option value="pendiente">Pendientes</option>
                    <option value="aprobado">Aprobados</option>
                    <option value="rechazado">Rechazados</option>
                </select>
                <span className="informes-filtros__total">{informesFiltrados.length} informe(s)</span>
            </div>

            {/* RF-07: tabla de informes propios */}
            <div className="tabla-contenedor">
                <table className="clientes-tabla">
                    <thead>
                        <tr>
                            <th>Ticket</th>
                            <th>Título</th>
                            <th>Cliente</th>
                            <th>Fecha</th>
                            <th>Estado</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {informesFiltrados.length === 0 ? (
                            <tr>
                                <td colSpan={6}>No hay informes para mostrar.</td>
                            </tr>
                        ) : (
                            informesFiltrados.map(function (i) {
                                return (
                                    <tr key={i.id}>
                                        <td>{i.ticket}</td>
                                        <td>{i.titulo}</td>
                                        <td>{i.clienteNombre}</td>
                                        <td>{i.fechaCreacion}</td>
                                        <td>
                                            <span className={`estado-chip estado-chip--${i.estado}`}>
                                                {textoEstado(i.estado)}
                                            </span>
                                        </td>
                                        <td className="tabla-acciones">
                                            <button
                                                type="button"
                                                className="btn btn--secundario btn--pequeño"
                                                onClick={function () { verDetalle(i); }}
                                            >
                                                Ver detalle
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })
                        )}
                    </tbody>
                </table>
            </div>

            {/* RF-07: modal de detalle */}
            {mostrarDetalle && informeSeleccionado !== null ? (
                <div className="modal-fondo" onClick={cerrarDetalle}>
                    <div className="modal-caja" onClick={function (e) { e.stopPropagation(); }}>
                        <div className="modal-caja__cabecera">
                            <h3>Informe {informeSeleccionado.ticket}</h3>
                            <span className={`estado-chip estado-chip--${informeSeleccionado.estado}`}>
                                {textoEstado(informeSeleccionado.estado)}
                            </span>
                        </div>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Título: </span>{informeSeleccionado.titulo}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Cliente: </span>{informeSeleccionado.clienteNombre}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Técnico: </span>{informeSeleccionado.tecnicoNombre}</p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Fecha: </span>{informeSeleccionado.fechaCreacion}</p>
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Hora entrada / salida: </span>
                            {informeSeleccionado.horaEntrada ? informeSeleccionado.horaEntrada : "—"} / {informeSeleccionado.horaSalida ? informeSeleccionado.horaSalida : "—"}
                        </p>
                        <p className="detalle-fila"><span className="detalle-etiqueta">Descripción: </span>{informeSeleccionado.descripcion}</p>
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Foto antes: </span>
                            {informeSeleccionado.fotoAntes ? informeSeleccionado.fotoAntes : "Sin foto"}
                        </p>
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Foto después: </span>
                            {informeSeleccionado.fotoDespues ? informeSeleccionado.fotoDespues : "Sin foto"}
                        </p>
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Observaciones: </span>
                            {informeSeleccionado.observaciones ? informeSeleccionado.observaciones : "—"}
                        </p>
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Modalidad de pago: </span>
                            {informeSeleccionado.modalidadPago ? informeSeleccionado.modalidadPago : "—"}
                        </p>
                        {/* RF-10: respaldo en la nube (simulado) */}
                        <p className="detalle-fila">
                            <span className="detalle-etiqueta">Respaldo en la nube: </span>
                            {carpetaNube(informeSeleccionado.ticket)}
                        </p>
                        <div className="cliente-form__acciones">
                            <button
                                type="button"
                                className="btn btn--pdf"
                                onClick={function () { descargarPdf(informeSeleccionado); }}
                            >
                                Descargar PDF
                            </button>
                            <button type="button" className="btn btn--primario" onClick={cerrarDetalle}>Cerrar</button>
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}

export { InformesPage };
