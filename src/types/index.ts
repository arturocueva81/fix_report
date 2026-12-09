// Tipos de datos para FIX-REPORT

export type Rol = "administrador" | "tecnico";

export type EstadoInforme = "pendiente" | "en_proceso" | "completado";

export interface Usuario {
    id: string;
    nombre: string;
    email: string;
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
}

export interface Informe {
    id: string;
    titulo: string;
    descripcion: string;
    clienteId: string;
    clienteNombre: string;
    tecnicoId: string;
    tecnicoNombre: string;
    estado: EstadoInforme;
    fechaCreacion: string;
    fechaActualizacion: string;
    fotoAntes?: string;
    fotoDespues?: string;
    observaciones?: string;
}