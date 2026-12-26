import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, Shield } from "lucide-react";
import { useAuth, type UserRole } from "@/context/AuthContext";
import { ApiHttpError } from "@/api/httpClient";
import { Button } from "@/components/ui/button";
import { PitchMark } from "@/components/PitchMark";

export function roleHomeRoute(role: UserRole): string {
  return role === "DIRECTIVA" ? "/despacho" : "/banquillo";
}

export function LoginPage() {
  const { login, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const profile = await login(email.trim(), password);
      if (profile.role === "FAMILIA") {
        logout();
        setError("Las cuentas de familia acceden desde la app móvil La Grada (Android).");
        return;
      }
      navigate(roleHomeRoute(profile.role), { replace: true });
    } catch (err) {
      if (err instanceof ApiHttpError) {
        setError(err.message);
      } else {
        setError("No se pudo conectar con el servidor de CanteraOS.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border rounded-lg p-7 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-md bg-sidebar text-sidebar-foreground grid place-items-center">
            <PitchMark className="w-6 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold leading-tight">
              CanteraOS<span className="text-primary">.</span>
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              CD Encinar · Panel Web de Club y Cuerpo Técnico
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="form-field">
            Correo electrónico
            <input
              type="email"
              required
              autoComplete="email"
              placeholder="mister@cantera.es"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>

          <label className="form-field">
            Contraseña
            <input
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>

          {error && (
            <div
              role="alert"
              className="rounded-md px-3 py-2 text-xs font-medium bg-danger-soft text-destructive border border-destructive/20"
            >
              {error}
            </div>
          )}

          <Button type="submit" className="w-full h-10" disabled={submitting}>
            <LogIn size={16} />
            {submitting ? "Accediendo..." : "Iniciar sesión"}
          </Button>
        </form>

        {import.meta.env.DEV && (
          <div className="pt-4 border-t space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
              <Shield size={13} />
              <span>Accesos rápidos de demo (dev)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail("mister@cantera.es");
                  setPassword("password123");
                }}
              >
                Entrenador
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEmail("directiva@cantera.es");
                  setPassword("password123");
                }}
              >
                Directiva
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
