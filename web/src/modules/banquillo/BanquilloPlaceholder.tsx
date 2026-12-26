import { useState } from "react";
import { CalendarDays, ClipboardList, FileText, Shirt } from "lucide-react";
import { AppShell, type NavItem } from "@/components/AppShell";

const NAV_ITEMS: NavItem[] = [
  { id: "convocatorias", label: "Convocatorias", icon: ClipboardList },
  { id: "entrenamientos", label: "Entrenamientos", icon: CalendarDays },
  { id: "alineaciones", label: "Alineaciones", icon: Shirt },
  { id: "actas", label: "Actas", icon: FileText },
];

export function BanquilloPlaceholder() {
  const [section, setSection] = useState("convocatorias");

  return (
    <AppShell
      areaLabel="EL BANQUILLO"
      navItems={NAV_ITEMS}
      activeNavId={section}
      onSelectNav={setSection}
    >
      <div className="page-heading">
        <div>
          <h1>El Banquillo</h1>
          <p className="subtitle">Módulo M1 (ROL 2) listo para conectar con /api/v1/banquillo</p>
        </div>
      </div>

      <div className="table-panel p-6 space-y-2">
        <p className="text-sm font-semibold">Espacio reservado para el módulo `web/src/modules/banquillo`</p>
        <p className="text-xs text-muted-foreground">
          Sección seleccionada: <strong>{section}</strong>. Usa `httpClient` (`src/api/httpClient.ts`) y el diseño de `Frontend_Web/CanteraOS-main`.
        </p>
      </div>
    </AppShell>
  );
}
