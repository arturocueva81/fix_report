// RF-13: generación del informe en PDF (se usa en Informes y en Reportes)
import type { Informe } from "@/types";
import { jsPDF } from "jspdf";
import { getClientes } from "@/data/db";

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

export { descargarPdf };
