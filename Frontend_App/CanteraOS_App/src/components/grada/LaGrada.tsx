import { useEffect, useState, type ReactNode } from "react";
import {
  Home, Bell, Wallet, User, MapPin, Clock, Navigation, Check, X, Megaphone,
  Trophy, ChevronLeft, CircleDot, Sparkles, CalendarClock, Info, Shield, Heart, Users,
} from "lucide-react";

type Tab = "inicio" | "avisos" | "cuotas" | "perfil";
type View = Tab | "marcador" | "cromo";
type Asistencia = "pendiente" | "si" | "no";
type Evento = { min: number; texto: string; equipo: "local" | "visitante" };

const PARTIDO = {
  local: "CD Encinar", visitante: "Atlético Norte", cuando: "Sábado · 10:30",
  lugar: "Campo Municipal", equipo: "CD Encinar · Infantil A",
};

const AVISOS_INI = [
  { id: "conv", icon: CalendarClock, titulo: "Convocatoria publicada", texto: "Álvaro está convocado para CD Encinar – Atlético Norte.", hace: "Hace 1 h", nuevo: true },
  { id: "hora", icon: Clock, titulo: "Cambio de hora de entrenamiento", texto: "El jueves el entrenamiento pasa a las 18:30.", hace: "Ayer", nuevo: true },
  { id: "club", icon: Megaphone, titulo: "Aviso del club", texto: "La tienda del club abre el sábado de 9:00 a 13:00.", hace: "Hace 3 días", nuevo: false },
];

const KEY = "lagrada-asistencia";

export default function LaGrada() {
  const [view, setView] = useState<View>("inicio");
  const [asis, setAsis] = useState<Asistencia>("pendiente");
  const [avisos, setAvisos] = useState(AVISOS_INI);
  const [goles, setGoles] = useState({ local: 1, visitante: 0 });
  const [eventos, setEventos] = useState<Evento[]>([{ min: 15, texto: "Gol de Álvaro", equipo: "local" }]);
  const [minuto, setMinuto] = useState(24);

  useEffect(() => {
    const v = localStorage.getItem(KEY) as Asistencia | null;
    if (v === "si" || v === "no") setAsis(v);
  }, []);
  const responder = (v: Asistencia) => { setAsis(v); localStorage.setItem(KEY, v); };

  const simular = () => {
    const m = minuto + 7;
    const local = eventos.length % 2 === 1;
    setMinuto(m);
    setGoles((g) => local ? { ...g, visitante: g.visitante + 1 } : { ...g, local: g.local + 1 });
    setEventos((e) => [...e, local
      ? { min: m, texto: "Gol del Atlético Norte", equipo: "visitante" }
      : { min: m, texto: "Gol de Hugo", equipo: "local" }]);
  };

  const tabActiva: Tab = view === "marcador" ? "inicio" : view === "cromo" ? "perfil" : view;
  const nuevos = avisos.filter((a) => a.nuevo).length;

  return (
    <div className="min-h-screen bg-muted/60 flex justify-center">
      <div className="relative w-full max-w-[390px] min-h-screen bg-background flex flex-col shadow-xl">
        <main className="flex-1 overflow-y-auto pb-24">
          {view === "inicio" && <Inicio asis={asis} responder={responder} goles={goles} abrir={() => setView("marcador")} />}
          {view === "avisos" && <Avisos avisos={avisos} abrir={(id) => {
            setAvisos((a) => a.map((x) => x.id === id ? { ...x, nuevo: false } : x));
            if (id === "conv") setView("inicio");
          }} />}
          {view === "cuotas" && <Cuotas />}
          {view === "perfil" && <Perfil abrir={() => setView("cromo")} />}
          {view === "marcador" && <Marcador goles={goles} eventos={eventos} minuto={minuto} simular={simular} volver={() => setView("inicio")} />}
          {view === "cromo" && <Cromo volver={() => setView("perfil")} />}
        </main>
        <nav className="fixed bottom-0 w-full max-w-[390px] bg-card border-t grid grid-cols-4" aria-label="Navegación principal">
          {([["inicio", "Inicio", Home], ["avisos", "Avisos", Bell], ["cuotas", "Cuotas", Wallet], ["perfil", "Perfil", User]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setView(id)} aria-current={tabActiva === id ? "page" : undefined}
              className={`relative flex flex-col items-center gap-1 py-3 min-h-16 text-xs font-medium ${tabActiva === id ? "text-primary" : "text-muted-foreground"}`}>
              {tabActiva === id && <span className="absolute top-0 h-1 w-10 rounded-b bg-primary" />}
              <Icon className="size-6" />
              {label}
              {id === "avisos" && nuevos > 0 && <span className="absolute top-2 right-[30%] min-w-5 h-5 rounded-full bg-destructive text-primary-foreground text-[11px] grid place-items-center">{nuevos}</span>}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Header({ titulo, sub, volver }: { titulo: string; sub?: string; volver?: () => void }) {
  return (
    <header className="bg-primary text-primary-foreground px-5 pt-6 pb-5">
      {volver && <button onClick={volver} className="flex items-center gap-1 text-sm mb-3 -ml-1 min-h-10"><ChevronLeft className="size-5" />Volver</button>}
      <p className="text-xs uppercase tracking-widest opacity-70">La Grada · CanteraOS</p>
      <h1 className="text-2xl font-bold mt-1">{titulo}</h1>
      {sub && <p className="text-sm opacity-80 mt-1">{sub}</p>}
    </header>
  );
}
const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) =>
  <section className={`bg-card rounded-2xl border p-4 ${className}`}>{children}</section>;

function Inicio({ asis, responder, goles, abrir }: { asis: Asistencia; responder: (v: Asistencia) => void; goles: { local: number; visitante: number }; abrir: () => void }) {
  const estado = {
    pendiente: { t: "Pendiente de confirmar", c: "bg-warning/15 text-foreground border-warning", I: Info },
    si: { t: "Asistirá", c: "bg-success/15 text-foreground border-success", I: Check },
    no: { t: "No asistirá", c: "bg-destructive/10 text-foreground border-destructive", I: X },
  }[asis];
  return (
    <>
      <Header titulo="Hola, familia de Álvaro" sub={PARTIDO.equipo} />
      <div className="p-4 space-y-4 -mt-2">
        <Card className="p-0 overflow-hidden">
          <div className="p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Próximo partido</p>
            <h2 className="text-xl font-bold mt-1 leading-tight">{PARTIDO.local} – {PARTIDO.visitante}</h2>
            <div className="mt-3 space-y-1.5 text-sm">
              <p className="flex items-center gap-2"><Clock className="size-4 text-muted-foreground" />{PARTIDO.cuando}</p>
              <p className="flex items-center gap-2"><MapPin className="size-4 text-muted-foreground" />{PARTIDO.lugar}</p>
              <p className="flex items-center gap-2"><Shield className="size-4 text-muted-foreground" />Equipo: {PARTIDO.equipo}</p>
            </div>
          </div>
          <div className="relative h-28 bg-secondary overflow-hidden" aria-label="Mapa ilustrativo del Campo Municipal">
            <svg viewBox="0 0 390 112" className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
              <path d="M0 70 L390 40" className="stroke-card" strokeWidth="10" fill="none" />
              <path d="M120 0 L170 112" className="stroke-card" strokeWidth="8" fill="none" />
              <path d="M260 0 L240 112" className="stroke-card" strokeWidth="6" fill="none" />
              <rect x="190" y="58" width="44" height="28" rx="3" className="fill-success/40" />
            </svg>
            <MapPin className="absolute left-[52%] top-6 size-8 text-destructive fill-card" />
            <a href="https://maps.google.com/?q=Campo+Municipal" target="_blank" rel="noreferrer"
              className="absolute right-3 bottom-3 flex items-center gap-1.5 bg-card rounded-full px-4 py-2 text-sm font-semibold shadow">
              <Navigation className="size-4" />Cómo llegar
            </a>
          </div>
          <div className="p-4 space-y-3">
            <div className={`flex items-center gap-2 rounded-xl border-l-4 px-3 py-2.5 text-sm font-semibold ${estado.c}`} role="status">
              <estado.I className="size-5" />{estado.t}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => responder("si")} aria-pressed={asis === "si"}
                className={`min-h-14 rounded-xl font-semibold flex items-center justify-center gap-2 border-2 ${asis === "si" ? "bg-primary text-primary-foreground border-primary" : "border-primary text-primary"}`}>
                <Check className="size-5" />Asistiré
              </button>
              <button onClick={() => responder("no")} aria-pressed={asis === "no"}
                className={`min-h-14 rounded-xl font-semibold flex items-center justify-center gap-2 border-2 ${asis === "no" ? "bg-destructive text-primary-foreground border-destructive" : "border-border text-foreground"}`}>
                <X className="size-5" />No asistiré
              </button>
            </div>
            {asis !== "pendiente" && <p className="text-xs text-muted-foreground text-center">Puedes cambiar tu respuesta cuando quieras.</p>}
          </div>
        </Card>
        <button onClick={abrir} className="w-full bg-primary text-primary-foreground rounded-2xl p-4 flex items-center gap-3 text-left">
          <span className="relative flex size-3"><span className="absolute inset-0 rounded-full bg-destructive animate-ping" /><span className="relative size-3 rounded-full bg-destructive" /></span>
          <span className="flex-1"><span className="block text-xs opacity-75">En directo · {goles.local}–{goles.visitante}</span><span className="font-semibold">Ver marcador</span></span>
          <Trophy className="size-5" />
        </button>
        <Card className="flex gap-3">
          <Megaphone className="size-5 text-primary shrink-0 mt-0.5" />
          <div><p className="font-semibold text-sm">Anuncio del club</p><p className="text-sm text-muted-foreground">Recordad traer la equipación verde este sábado. ¡Vamos Encinar!</p></div>
        </Card>
      </div>
    </>
  );
}

function Avisos({ avisos, abrir }: { avisos: typeof AVISOS_INI; abrir: (id: string) => void }) {
  return (
    <>
      <Header titulo="Avisos" sub={`${avisos.filter((a) => a.nuevo).length} sin leer`} />
      <ul className="p-4 space-y-3">
        {avisos.map((a) => (
          <li key={a.id}>
            <button onClick={() => abrir(a.id)} className={`w-full text-left rounded-2xl border p-4 flex gap-3 ${a.nuevo ? "bg-card border-primary/40 border-l-4 border-l-primary" : "bg-card/50"}`}>
              <a.icon className={`size-6 shrink-0 ${a.nuevo ? "text-primary" : "text-muted-foreground"}`} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={`text-sm ${a.nuevo ? "font-bold" : "font-medium text-muted-foreground"}`}>{a.titulo}</p>
                  {a.nuevo ? <span className="ml-auto text-[11px] font-bold bg-primary text-primary-foreground rounded-full px-2 py-0.5">Nuevo</span>
                    : <span className="ml-auto text-[11px] text-muted-foreground flex items-center gap-1"><Check className="size-3" />Leído</span>}
                </div>
                <p className="text-sm text-muted-foreground mt-1">{a.texto}</p>
                <p className="text-xs text-muted-foreground mt-2">{a.hace}{a.id === "conv" && " · Toca para ver el partido"}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Cuotas() {
  const cuotas = [
    { p: "Octubre 2026", imp: "35,00 €", pagada: false, info: "Vence el 31 de octubre" },
    { p: "Septiembre 2026", imp: "35,00 €", pagada: true, info: "Pagada el 5 de septiembre" },
  ];
  return (
    <>
      <Header titulo="Cuotas de Álvaro" sub={PARTIDO.equipo} />
      <div className="p-4 space-y-3">
        {cuotas.map((c) => (
          <Card key={c.p} className={`border-l-4 ${c.pagada ? "border-l-success" : "border-l-warning"}`}>
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-xs text-muted-foreground">Periodo</p><p className="font-semibold">{c.p}</p></div>
              <p className="text-xl font-bold">{c.imp}</p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${c.pagada ? "bg-success/15" : "bg-warning/20"}`}>
                {c.pagada ? <Check className="size-4" /> : <Clock className="size-4" />}{c.pagada ? "Pagada" : "Pendiente"}
              </span>
              <span className="text-xs text-muted-foreground">{c.info}</span>
            </div>
          </Card>
        ))}
        <p className="flex gap-2 text-sm text-muted-foreground px-1"><Info className="size-4 shrink-0 mt-0.5" />Consulta aquí el estado de tus cuotas. La directiva registra los cobros desde El Despacho.</p>
      </div>
    </>
  );
}

function Marcador({ goles, eventos, minuto, simular, volver }: { goles: { local: number; visitante: number }; eventos: Evento[]; minuto: number; simular: () => void; volver: () => void }) {
  return (
    <>
      <Header titulo="Marcador en directo" volver={volver} />
      <div className="p-4 space-y-4">
        <Card className="text-center">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-destructive"><CircleDot className="size-4 animate-pulse" />En juego · {minuto}′</p>
          <div className="mt-4 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
            <p className="font-semibold">{PARTIDO.local}</p>
            <p className="text-5xl font-bold tabular-nums" aria-live="polite">{goles.local}–{goles.visitante}</p>
            <p className="font-semibold">{PARTIDO.visitante}</p>
          </div>
          <p className="text-xs text-muted-foreground mt-3">{PARTIDO.lugar} · {PARTIDO.equipo}</p>
        </Card>
        <Card>
          <h2 className="font-semibold mb-3">Cronología</h2>
          <ol className="space-y-3">
            {[...eventos].reverse().map((e, i) => (
              <li key={i} className={`flex items-center gap-3 ${e.equipo === "visitante" ? "flex-row-reverse text-right" : ""}`}>
                <span className="w-10 shrink-0 text-center rounded-md bg-secondary py-1 text-sm font-bold">{e.min}′</span>
                <span className="text-sm">⚽ {e.texto}</span>
              </li>
            ))}
            <li className="flex items-center gap-3 text-muted-foreground"><span className="w-10 text-center text-sm">0′</span><span className="text-sm">Inicio del partido</span></li>
          </ol>
        </Card>
        <button onClick={simular} className="w-full min-h-12 rounded-xl border-2 border-primary text-primary font-semibold flex items-center justify-center gap-2">
          <Sparkles className="size-4" />Simular actualización
        </button>
        <p className="text-xs text-muted-foreground text-center">Demo: la confirmación real de goles la realiza el entrenador.</p>
      </div>
    </>
  );
}

function Perfil({ abrir }: { abrir: () => void }) {
  return (
    <>
      <Header titulo="Perfil" />
      <div className="p-4 space-y-4">
        <Card className="flex items-center gap-4">
          <div className="size-16 rounded-full bg-primary text-primary-foreground grid place-items-center text-2xl font-bold">Á</div>
          <div><p className="text-lg font-bold">Álvaro Martín</p><p className="text-sm text-muted-foreground">{PARTIDO.equipo}</p><p className="text-sm text-muted-foreground">Dorsal 9 · Delantero</p></div>
        </Card>
        <button onClick={abrir} className="w-full min-h-14 rounded-xl bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2">
          <Sparkles className="size-5" />Ver mi cromo
        </button>
        <Card className="space-y-2 text-sm">
          <p className="flex justify-between"><span className="text-muted-foreground">Familia</span><span>Laura Martín</span></p>
          <p className="flex justify-between"><span className="text-muted-foreground">Club</span><span>CD Encinar</span></p>
          <p className="flex justify-between"><span className="text-muted-foreground">Temporada</span><span>2026/27</span></p>
        </Card>
      </div>
    </>
  );
}

function Cromo({ volver }: { volver: () => void }) {
  const asistencia = 92;
  const fairPlay = 80;
  const teamwork = 75;
  const rawRating = asistencia * 0.5 + fairPlay * 0.25 + teamwork * 0.25;
  const overallRating = Math.round(rawRating);
  const tier = rawRating >= 85 ? "ORO" : rawRating >= 70 ? "PLATA" : "BRONCE";
  const tierLabel = tier === "ORO" ? "Nivel Oro" : tier === "PLATA" ? "Nivel Plata" : "Nivel Bronce";
  const stats = [
    { l: "Asistencia", v: asistencia, I: CalendarClock },
    { l: "Juego limpio", v: fairPlay, I: Shield },
    { l: "Compañerismo", v: teamwork, I: Heart },
  ];
  return (
    <>
      <Header titulo="Mi cromo" sub="Solo visible para ti y tu familia" volver={volver} />
      <div className="p-4 space-y-4">
        <div className="mx-auto w-64 rounded-3xl p-1.5 bg-linear-to-br from-silver via-card to-silver shadow-xl">
          <div className="rounded-[20px] bg-primary text-primary-foreground p-4 text-center">
            <div className="flex justify-between text-xs font-semibold"><span>9 · {overallRating}</span><span className="rounded-full bg-silver text-primary px-2 py-0.5">{tier}</span></div>
            <div className="mx-auto my-4 size-32 rounded-full bg-primary-foreground/10 grid place-items-center">
              <Users className="size-16 opacity-80" aria-label="Ilustración neutra de jugador" />
            </div>
            <p className="text-xl font-bold">Álvaro Martín</p>
            <p className="text-xs opacity-75">{PARTIDO.equipo}</p>
            <p className="mt-3 text-sm font-semibold">{tierLabel}</p>
          </div>
        </div>
        <Card className="space-y-4">
          <h2 className="font-semibold">Mi progreso</h2>
          {stats.map((s) => (
            <div key={s.l}>
              <div className="flex justify-between text-sm mb-1"><span className="flex items-center gap-2"><s.I className="size-4 text-primary" />{s.l}</span><span className="font-semibold">{s.v}%</span></div>
              <div className="h-2.5 rounded-full bg-secondary"><div className="h-full rounded-full bg-primary" style={{ width: `${s.v}%` }} /></div>
            </div>
          ))}
        </Card>
      </div>
    </>
  );
}
