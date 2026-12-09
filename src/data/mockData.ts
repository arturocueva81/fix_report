import type { Usuario, Cliente, Tecnico, Informe } from "@/types";

export const usuarios: Usuario[] = [
    {
        id: "u001",
        nombre: "Admin Principal",
        email: "admin@fixreport.com",
        rol: "administrador",
    },
    {
        id: "u002",
        nombre: "Juan Técnico",
        email: "juan@fixreport.com",
        rol: "tecnico",
    },
];

export const clientes: Cliente[] = [
    {
        id: "c001",
        nombre: "Empresa ABC",
        telefono: "0991234567",
        email: "contacto@abc.com",
        direccion: "Av. Principal 123, Quito",
        totalServicios: 5,
    },
    {
        id: "c002",
        nombre: "Negocio XYZ",
        telefono: "0987654321",
        email: "info@xyz.com",
        direccion: "Calle Secundaria 456, Quito",
        totalServicios: 2,
    },
    {
        id: "c003",
        nombre: "Comercial López",
        telefono: "0912345678",
        email: "lopez@comercial.com",
        direccion: "Sector Norte, Quito",
        totalServicios: 8,
    },
];

export const tecnicos: Tecnico[] = [
    {
        id: "t001",
        nombre: "Juan Técnico",
        especialidad: "Redes y telecomunicaciones",
        email: "juan@fixreport.com",
        telefono: "0991111111",
    },
    {
        id: "t002",
        nombre: "María García",
        especialidad: "Hardware y servidores",
        email: "maria@fixreport.com",
        telefono: "0992222222",
    },
];

export const informes: Informe[] = [
    {
        id: "inf001",
        titulo: "Revisión de red corporativa",
        descripcion: "Revisión y mantenimiento de la red interna",
        clienteId: "c001",
        clienteNombre: "Empresa ABC",
        tecnicoId: "t001",
        tecnicoNombre: "Juan Técnico",
        estado: "completado",
        fechaCreacion: "2026-12-01",
        fechaActualizacion: "2026-12-03",
        observaciones: "Red en buen estado, se reemplazó un switch.",
    },
    {
        id: "inf002",
        titulo: "Instalación de servidor",
        descripcion: "Instalación y configuración de servidor nuevo",
        clienteId: "c002",
        clienteNombre: "Negocio XYZ",
        tecnicoId: "t002",
        tecnicoNombre: "María García",
        estado: "en_proceso",
        fechaCreacion: "2026-12-05",
        fechaActualizacion: "2026-12-08",
    },
    {
        id: "inf003",
        titulo: "Soporte técnico general",
        descripcion: "Atención a múltiples equipos con problemas",
        clienteId: "c003",
        clienteNombre: "Comercial López",
        tecnicoId: "t001",
        tecnicoNombre: "Juan Técnico",
        estado: "pendiente",
        fechaCreacion: "2026-12-09",
        fechaActualizacion: "2026-12-09",
    },
];