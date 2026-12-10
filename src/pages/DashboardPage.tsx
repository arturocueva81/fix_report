import { ClipboardList, UserCheck, Store, CalendarClock, FileText } from "lucide-react";
import type { ReactNode } from "react";
import { getInformes, getTecnicos, getClientes, getHorarios } from "@/data/db";
import { useAuth } from "@/context/AuthContext";

// ===== Fecha de referencia del prototipo (hoy) =====
const HOY = "2026-12-09";
const MES_ACTUAL = "2026-12"; // diciembre 2026

// ===== Tipos internos de esta página =====
interface Indicador {
    titulo: string;
    valor: number;
    detalle: string;
    icono: ReactNode;
}

interface DatoGrafico {
    etiqueta: string;
    valor: number;
    color: string; // modificador BEM del color de la barra
}

// ===== Cálculo de indicadores a partir de la base de datos compartida =====
// Se calcula cada vez que se abre la página, así refleja los cambios de otros usuarios.
function calcularDatos() {
    const informes = getInformes();
    const tecnicos = getTecnicos();
    const clientes = getClientes();
    const horariosAgenda = getHorarios();

    // Informes que esperan revisión del administrador
    const informesPendientes = informes.filter(function (i) {
        return i.estado === "pendiente";
    }).length;

    // Técnicos que pueden recibir trabajo (activo = true)
    const tecnicosActivos = tecnicos.filter(function (t) {
        return t.activo === true;
    }).length;

    // Cronogramas vigentes: horarios ocupados (disponible = false) desde hoy en adelante
    const cronogramasVigentes = horariosAgenda.filter(function (h) {
        return h.disponible === false && h.fecha >= HOY;
    }).length;

    // Informes creados en el mes actual (las fechas son "YYYY-MM-DD")
    const informesDelMes = informes.filter(function (i) {
        return i.fechaCreacion.startsWith(MES_ACTUAL);
    }).length;

    const indicadores: Indicador[] = [
        {
            titulo: "Informes pendientes",
            valor: informesPendientes,
            detalle: "Esperan aprobación",
            icono: <ClipboardList size={22} />,
        },
        {
            titulo: "Técnicos activos",
            valor: tecnicosActivos,
            detalle: "De " + tecnicos.length + " registrados",
            icono: <UserCheck size={22} />,
        },
        {
            titulo: "Clientes / locales",
            valor: clientes.length,
            detalle: "Registrados en el sistema",
            icono: <Store size={22} />,
        },
        {
            titulo: "Cronogramas vigentes",
            valor: cronogramasVigentes,
            detalle: "Horarios ocupados desde hoy",
            icono: <CalendarClock size={22} />,
        },
        {
            titulo: "Informes del mes",
            valor: informesDelMes,
            detalle: "Diciembre 2026",
            icono: <FileText size={22} />,
        },
    ];

    // ===== Datos de los gráficos =====

    // Cuenta cuántos informes tienen un estado concreto
    function contarPorEstado(estado: string): number {
        return informes.filter(function (i) {
            return i.estado === estado;
        }).length;
    }

    const datosPorEstado: DatoGrafico[] = [
        { etiqueta: "Aprobados", valor: contarPorEstado("aprobado"), color: "verde" },
        { etiqueta: "Pendientes", valor: contarPorEstado("pendiente"), color: "azul" },
        { etiqueta: "Rechazados", valor: contarPorEstado("rechazado"), color: "rojo" },
    ];

    // Un dato por cada técnico (incluido el inactivo, porque tiene historial)
    const datosPorTecnico: DatoGrafico[] = tecnicos.map(function (t) {
        const total = informes.filter(function (i) {
            return i.tecnicoId === t.id;
        }).length;
        return { etiqueta: t.nombre, valor: total, color: "azul" };
    });

    // Cuenta cuántos informes se crearon en un mes ("YYYY-MM")
    function contarPorMes(mes: string): number {
        return informes.filter(function (i) {
            return i.fechaCreacion.startsWith(mes);
        }).length;
    }

    const datosPorMes: DatoGrafico[] = [
        { etiqueta: "Octubre", valor: contarPorMes("2026-10"), color: "azul" },
        { etiqueta: "Noviembre", valor: contarPorMes("2026-11"), color: "azul" },
        { etiqueta: "Diciembre", valor: contarPorMes("2026-12"), color: "verde" },
    ];

    return { indicadores, datosPorEstado, datosPorTecnico, datosPorMes };
}

// ===== Componente: tarjeta de un indicador =====
function TarjetaIndicador({ indicador }: { indicador: Indicador }) {
    return (
        <div className="tarjeta-indicador">
            <div className="tarjeta-indicador__icono">{indicador.icono}</div>
            <div>
                <p className="tarjeta-indicador__titulo">{indicador.titulo}</p>
                <p className="tarjeta-indicador__valor">{indicador.valor}</p>
                <p className="tarjeta-indicador__detalle">{indicador.detalle}</p>
            </div>
        </div>
    );
}

// ===== Componente: gráfico de barras horizontales hecho con divs =====
// El ancho de cada barra es un porcentaje respecto al valor más alto.
function GraficoBarras({ titulo, datos }: { titulo: string; datos: DatoGrafico[] }) {
    const valores = datos.map(function (d) {
        return d.valor;
    });
    const maximo = Math.max(...valores, 1); // 1 evita dividir entre cero

    return (
        <div className="grafico-barras">
            <h3 className="grafico-barras__titulo">{titulo}</h3>
            {datos.map(function (d) {
                const ancho = (d.valor / maximo) * 100;
                return (
                    <div key={d.etiqueta} className="grafico-barras__fila">
                        <span className="grafico-barras__etiqueta">{d.etiqueta}</span>
                        <div className="grafico-barras__pista">
                            <div
                                className={"grafico-barras__barra grafico-barras__barra--" + d.color}
                                style={{ width: ancho + "%" }}
                            ></div>
                        </div>
                        <span className="grafico-barras__valor">{d.valor}</span>
                    </div>
                );
            })}
        </div>
    );
}

// ===== Página: Dashboard (RF-09) =====
function DashboardPage() {
    const { indicadores, datosPorEstado, datosPorTecnico, datosPorMes } = calcularDatos();
    // El coordinador ve un dashboard limitado: sin datos de clientes
    const { esCoordinador } = useAuth();
    const indicadoresVisibles = indicadores.filter(function (ind) {
        return esCoordinador() ? ind.titulo !== "Clientes / locales" : true;
    });

    return (
        <div className="dashboard">
            <h2 className="pagina-titulo">Dashboard</h2>
            <p className="pagina-subtitulo">Resumen general del sistema</p>

            {/* Fila de tarjetas con los indicadores */}
            <div className="dashboard__tarjetas">
                {indicadoresVisibles.map(function (ind) {
                    return <TarjetaIndicador key={ind.titulo} indicador={ind} />;
                })}
            </div>

            {/* Gráficos */}
            <div className="dashboard__graficos">
                <GraficoBarras titulo="Informes por estado" datos={datosPorEstado} />
                <GraficoBarras titulo="Informes por técnico" datos={datosPorTecnico} />
                <GraficoBarras titulo="Informes por mes" datos={datosPorMes} />
            </div>
        </div>
    );
}

export { DashboardPage };
