import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarCheck2, LogIn, Mic, Shield, Smartphone, Sparkles, Users } from "lucide-react";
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
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Left Sports-Tech Showcase Panel */}
      <section className="hidden lg:flex lg:col-span-7 relative overflow-hidden flex-col justify-between p-12 text-sidebar-foreground bg-[#081914]">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(640px 480px at 15% 15%, rgba(22, 156, 109, 0.34), transparent 65%), radial-gradient(520px 420px at 90% 85%, rgba(16, 185, 129, 0.16), transparent 65%)",
          }}
        />
        <svg
          className="absolute -right-24 -bottom-24 w-[520px] h-[520px] text-emerald-400/10 pointer-events-none"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <rect x="10" y="10" width="180" height="180" rx="16" stroke="currentColor" strokeWidth="2" />
          <path d="M10 100h180M60 10v34h80V10M60 190v-34h80v34" stroke="currentColor" strokeWidth="2" />
          <circle cx="100" cy="100" r="28" stroke="currentColor" strokeWidth="2" />
          <circle cx="100" cy="100" r="3" fill="currentColor" />
        </svg>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="brand-mark-wrap">
              <PitchMark />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight">Cantera<span className="text-emerald-400">OS</span></span>
              <p className="text-[11px] text-sidebar-muted">Club Management &amp; Matchday Suite</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/8 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-emerald-300">
            <Sparkles size={13} />
            Temporada 2026 / 27
          </span>
        </div>

        <div className="relative z-10 max-w-xl space-y-7 my-auto py-8">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/25 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
              CD Encinar · Plataforma Integral
            </span>
            <h2 className="text-4xl font-extrabold tracking-tight leading-[1.12] text-white">
              Adiós grupos de WhatsApp y hojas de cálculo.
            </h2>
            <p className="text-sm text-sidebar-muted leading-relaxed">
              Unifica en un único panel el <strong className="text-white">Despacho</strong> de la directiva, el{" "}
              <strong className="text-white">Banquillo</strong> táctico del cuerpo técnico y la sincronización en
              tiempo real con las familias en <strong className="text-white">La Grada</strong>.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-white/10 bg-white/6 backdrop-blur-md p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 grid place-items-center">
                <CalendarCheck2 size={16} />
              </div>
              <div className="text-sm font-bold text-white">El Banquillo</div>
              <p className="text-xs text-sidebar-muted">
                Convocatorias GPS, pizarra 1-4-3-3, actas y pase de lista en segundos.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/6 backdrop-blur-md p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 grid place-items-center">
                <Users size={16} />
              </div>
              <div className="text-sm font-bold text-white">El Despacho</div>
              <p className="text-xs text-sidebar-muted">
                Plantillas, vinculación familiar, cuotas manuales y patrocinadores del club.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/6 backdrop-blur-md p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 grid place-items-center">
                <Mic size={16} />
              </div>
              <div className="text-sm font-bold text-white">Marcador por Voz IA</div>
              <p className="text-xs text-sidebar-muted">
                Notas de audio en Telegram procesadas con n8n para validar goles al instante.
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/6 backdrop-blur-md p-4 space-y-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-300 grid place-items-center">
                <Smartphone size={16} />
              </div>
              <div className="text-sm font-bold text-white">La Grada Android</div>
              <p className="text-xs text-sidebar-muted">
                Confirmación en 1 clic, modo sin conexión, ruta GPS y cromo FIFA gamificado.
              </p>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-sidebar-muted">
          <span>CD Encinar · Infantil A</span>
          <span>Spring Boot 3 · React · Android</span>
        </div>
      </section>

      {/* Right Login Card Panel */}
      <section className="lg:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-card border rounded-2xl p-8 shadow-[var(--shadow-elevated)] space-y-6">
            <div className="flex items-center gap-3.5">
              <div className="brand-mark-wrap">
                <PitchMark />
              </div>
              <div>
                <h1 aria-label="CanteraOS" className="text-2xl font-extrabold leading-tight tracking-tight">Cantera<span className="text-primary">OS</span></h1>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Acceso para Directiva y Cuerpo Técnico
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
                  className="rounded-xl px-3.5 py-2.5 text-xs font-medium bg-danger-soft text-destructive border border-destructive/20"
                >
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-11 rounded-xl text-sm" disabled={submitting}>
                <LogIn size={16} />
                {submitting ? "Accediendo..." : "Iniciar sesión"}
              </Button>
            </form>

            <p className="text-[11px] text-center text-muted-foreground">
              ¿Eres familia o jugador? Entra desde la app móvil <strong className="text-foreground">La Grada</strong>.
            </p>

            {import.meta.env.DEV && (
              <div className="pt-4 border-t space-y-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-muted-foreground">
                  <Shield size={13} className="text-primary" />
                  <span>Cuentas demo rápidas (entorno local)</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl justify-start px-3"
                    onClick={() => {
                      setEmail("mister@cantera.es");
                      setPassword("password123");
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    Entrenador
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="rounded-xl justify-start px-3"
                    onClick={() => {
                      setEmail("directiva@cantera.es");
                      setPassword("password123");
                    }}
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500" />
                    Directiva
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
