// Tipos de datos para FIX-REPORT

export type Rol = "administrador" | "coordinador" | "tecnico";

// Estados actualizados: aprobado, pendiente, rechazado
export type EstadoInforme = "aprobado" | "pendiente" | "rechazado";

// Modalidades de pago del informe
export type ModalidadPago = "efectivo" | "transferencia" | "tarjeta";

// Acciones que se registran en el log de auditoría
export type AccionAuditoria =
    | "login"
    | "logout"
    | "crear"
    | "editar"
    | "aprobar"
    | "rechazar"
    | "observacion"
    | "eliminar"
    | "activar"
    | "desactivar";

export interface Usuario {
    id: string;
    nombre: string;
    email: string;
    contrasena: string; // en el prototipo se compara directamente
    rol: Rol;
}

export interface Cliente {
    id: string;
    nombre: string;
    telefono: string;
    email: string;
    direccion: string;
    totalServicios: number;
}

export interface Tecnico {
    id: string;
    nombre: string;
    especialidad: string;
    email: string;
    telefono: string;
    activo: boolean; // false = desactivado (no se elimina, conserva historial)
}

export interface Informe {
    id: string;
    ticket: string;         // número de ticket generado automáticamente, ej: "TK-001"
    titulo: string;
    descripcion: string;
    clienteId: string;
    clienteNombre: string;
    tecnicoId: string;
    tecnicoNombre: string;
    estado: EstadoInforme;
    fechaCreacion: string;  // "YYYY-MM-DD"
    fechaActualizacion: string;
    horaEntrada?: string;   // "HH:MM"
    horaSalida?: string;    // "HH:MM"
    fotoAntes?: string;     // URL o base64 (en prototipo: texto descriptivo)
    fotoDespues?: string;
    observaciones?: string;
    modalidadPago?: ModalidadPago;
    // RF-13: imágenes reales en formato data URL (opcionales: los datos de prueba no las tienen)
    fotoAntesUrl?: string;
    fotoDespuesUrl?: string;
    firmaUrl?: string;
}

// Registro de auditoría: acceso, desconexión y acciones del sistema
export interface RegistroAuditoria {
    id: string;
    usuarioId: string;
    usuarioNombre: string;
    accion: AccionAuditoria;
    descripcion: string;
    fecha: string;  // "YYYY-MM-DD"
    hora: string;   // "HH:MM"
    activo: boolean; // false = marcado como inactivo (nunca se elimina)
}

// Horario disponible en la agenda de cronogramas
export interface HorarioAgenda {
    id: string;
    fecha: string;       // "YYYY-MM-DD"
    hora: string;        // "HH:MM"
    tecnicoId: string;
    tecnicoNombre: string;
    disponible: boolean; // false = ya ocupado
}


// Equipo de técnicos
export interface Equipo {
    id: string;
    nombre: string;
    miembrosIds: string[]; // ids de los técnicos
}

// Notificación del buzón (se guarda en la base de datos compartida)
export interface Notificacion {
    id: string;
    tipo: "informe_creado" | "informe_aprobado" | "informe_rechazado" | "sistema";
    titulo: string;
    mensaje: string;
    fecha: string;  // "YYYY-MM-DD"
    hora: string;   // "HH:MM"
    leida: boolean;
    destinatarioRol: "administrador" | "coordinador" | "tecnico" | "todos";
}
