// ===== RF-01: pantalla de inicio de sesión =====
import { useState } from "react";
import type { FormEvent } from "react";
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

    function handleSubmit(event: FormEvent) {
        event.preventDefault();
        setError("");

        const exitoso = login(email, password);

        if (exitoso) {
            // LoginRoute (en App.tsx) decide a qué página ir según el rol
            navigate("/login");
        } else {
            // Mensaje genérico: no revelamos si falló el email o la contraseña
            setError("Correo o contraseña incorrectos. Verifica tus datos.");
        }
    }

    return (
        <div className="login-page">

            <div className="login-page__imagen">
                <div className="login-page__franja login-page__franja--1"></div>
                <div className="login-page__sep login-page__sep--1"></div>
                <div className="login-page__franja login-page__franja--2"></div>
                <div className="login-page__sep login-page__sep--2"></div>
                <div className="login-page__franja login-page__franja--3"></div>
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

            <div className="login-page__formulario">
                <div className="login-card">

                    {/* Insignia de marca: ícono de llave con degradado azul→verde */}
                    <div className="login-card__badge">
                        <Wrench size={20} />
                    </div>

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

                    {/* Recuadro de ayuda con cuentas de prueba para la evaluación */}
                    <div className="login-card__ayuda">
                        <p className="login-card__ayuda-titulo">Cuentas de prueba:</p>
                        <p>Administrador: admin@fixreport.com</p>
                        <p>Técnico: juan@fixreport.com</p>
                        <p>Coordinador: laura@fixreport.com</p>
                        <p>Contraseña admin: admin123</p>
                        <p>Contraseña técnico: tecnico123</p>
                        <p>Contraseña coordinador: coord123</p>
                    </div>

                </div>
            </div>

        </div>
    );
}

export { LoginPage };