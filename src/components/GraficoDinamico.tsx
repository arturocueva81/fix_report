// ===== RF-NEW-3: gráfico con selector de tipo (barras, líneas, pastel, área) =====
import { useState } from "react";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    LineChart,
    Line,
    PieChart,
    Pie,
    Cell,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

// Colores de la paleta de FIX-REPORT para los gráficos
const COLORES = ["#0D3B6E", "#2D9E5F", "#E9B44C", "#E84855"];

type TipoGrafico = "barras" | "lineas" | "pastel" | "area";

// Cada dato del gráfico: un nombre (eje X) y un valor numérico
interface DatoGrafico {
    nombre: string;
    valor: number;
}

interface GraficoDinamicoProps {
    titulo: string;
    datos: DatoGrafico[];
}

// ===== Gráfico con selector de tipo: Barras | Líneas | Pastel | Área =====
function GraficoDinamico({ titulo, datos }: GraficoDinamicoProps) {
    const [tipo, setTipo] = useState<TipoGrafico>("barras");

    // Dibuja el gráfico según el tipo elegido
    function dibujarGrafico() {
        if (tipo === "lineas") {
            return (
                <LineChart data={datos}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nombre" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="valor" name="Informes" stroke={COLORES[0]} strokeWidth={2} />
                </LineChart>
            );
        }
        if (tipo === "pastel") {
            return (
                <PieChart>
                    <Tooltip />
                    <Legend />
                    <Pie data={datos} dataKey="valor" nameKey="nombre" outerRadius={90} label>
                        {datos.map(function (d, indice) {
                            return <Cell key={d.nombre} fill={COLORES[indice % COLORES.length]} />;
                        })}
                    </Pie>
                </PieChart>
            );
        }
        if (tipo === "area") {
            return (
                <AreaChart data={datos}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="nombre" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="valor" name="Informes" stroke={COLORES[0]} fill={COLORES[1]} />
                </AreaChart>
            );
        }
        // Por defecto: barras (cada barra con un color de la paleta)
        return (
            <BarChart data={datos}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="nombre" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="valor" name="Informes" fill={COLORES[0]}>
                    {datos.map(function (d, indice) {
                        return <Cell key={d.nombre} fill={COLORES[indice % COLORES.length]} />;
                    })}
                </Bar>
            </BarChart>
        );
    }

    return (
        <div className="grafico-card">
            <div className="grafico-card__cabecera">
                <h3 className="grafico-card__titulo">{titulo}</h3>
                <select
                    className="grafico-card__selector"
                    value={tipo}
                    onChange={function (e) { setTipo(e.target.value as TipoGrafico); }}
                >
                    <option value="barras">Barras</option>
                    <option value="lineas">Líneas</option>
                    <option value="pastel">Pastel</option>
                    <option value="area">Área</option>
                </select>
            </div>
            <div className="grafico-card__lienzo">
                <ResponsiveContainer width="100%" height={280}>
                    {dibujarGrafico()}
                </ResponsiveContainer>
            </div>
        </div>
    );
}

export type { DatoGrafico };
export { GraficoDinamico };
