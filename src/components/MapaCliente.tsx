// ===== RF-12: mapa de Google Maps de un local de cliente =====
// Se usa en ClientesPage (ficha del cliente) y en InformesPage (formulario del técnico).
// No necesita API key: usa el modo "embed" público de Google Maps.

interface MapaClienteProps {
    nombre: string;
    direccion: string;
}

function MapaCliente({ nombre, direccion }: MapaClienteProps) {
    // La dirección se codifica para poder ponerla dentro de una URL
    const direccionCodificada = encodeURIComponent(direccion);
    const urlMapa = "https://maps.google.com/maps?q=" + direccionCodificada + "&output=embed";
    const urlRuta = "https://www.google.com/maps/dir/?api=1&destination=" + direccionCodificada;

    return (
        <div className="mapa-cliente">
            <p className="mapa-cliente__titulo">Ubicación de {nombre}</p>
            <p className="mapa-cliente__direccion">{direccion}</p>
            <iframe
                className="mapa-cliente__iframe"
                title={"Mapa de " + nombre}
                src={urlMapa}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
            <a className="mapa-cliente__enlace" href={urlRuta} target="_blank" rel="noopener noreferrer">
                Abrir ruta en Google Maps
            </a>
        </div>
    );
}

export { MapaCliente };
