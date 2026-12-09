import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wrench } from "lucide-react";

function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const { login } = useAuth();
    const navigate = useNavigate();

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        setError("");
        const exitoso = login(email, password);
        if (exitoso) {
            navigate("/dashboard");
        } else {
            setError("Email no encontrado. Verifica tus datos.");
        }
    }

    return (
        <div className="login-page">

            {/* Panel izquierdo — tres imágenes con separadores diagonales */}
            <div className="login-page__imagen">

                {/* Franja 1: Electrodomésticos */}
                <div className="login-page__franja login-page__franja--1"></div>

                {/* Separador inclinado difuminado entre franja 1 y 2 */}
                <div className="login-page__sep login-page__sep--1"></div>

                {/* Franja 2: Celulares */}
                <div className="login-page__franja login-page__franja--2"></div>

                {/* Separador inclinado difuminado entre franja 2 y 3 */}
                <div className="login-page__sep login-page__sep--2"></div>

                {/* Franja 3: Línea blanca */}
                <div className="login-page__franja login-page__franja--3"></div>

                {/* Overlay oscuro con logo — encima de todo */}
                <div className="login-page__imagen-overlay">
                    <div className="login-page__imagen-contenido">
                        <Wrench size={48} className="login-page__imagen-icono" />
                        <h2 className="login-page__imagen-titulo">FIX-REPORT</h2>
                        <p className="login-page__imagen-frase">
                            Gestión profesional de informes de mantenimiento técnico
                        </p>
                    </div>
                </div>

            </div>

            {/* Panel derecho — formulario */}
            <div className="login-page__formulario">
                <div className="login-card">

                    <div className="login-card__logo">
                        <h1 className="login-card__titulo">Iniciar sesión</h1>
                        <p className="login-card__subtitulo">Ingresa tus credenciales para continuar</p>
                    </div>

                    <form onSubmit={handleSubmit} className="login-card__form">
                        <div className="login-card__campo">
                            <Label htmlFor="email">Correo electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="usuario@fixreport.com"
                                value={email}
                                onChange={function (e) { setEmail(e.target.value); }}
                                required
                            />
                        </div>

                        <div className="login-card__campo">
                            <Label htmlFor="password">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={function (e) { setPassword(e.target.value); }}
                                required
                            />
                        </div>

                        {error !== "" ? (
                            <p className="login-card__error">{error}</p>
                        ) : null}

                        <Button type="submit" className="login-card__boton">
                            Iniciar sesión
                        </Button>
                    </form>

                    <div className="login-card__ayuda">
                        <p className="login-card__ayuda-titulo">Cuentas de prueba:</p>
                        <p>Administrador: admin@fixreport.com</p>
                        <p>Técnico: juan@fixreport.com</p>
                        <p>(cualquier contraseña)</p>
                    </div>

                </div>
            </div>

        </div>
    );
}

export { LoginPage };