import { useState } from "react";
import { Flag, Users, Wallet } from "lucide-react";
import { AppShell, type NavItem } from "@/components/AppShell";

const NAV_ITEMS: NavItem[] = [
  { id: "plantillas", label: "Plantillas", icon: Users },
  { id: "cuotas", label: "Cuotas", icon: Wallet },
  { id: "patrocinadores", label: "Patrocinadores", icon: Flag },
];

export function DespachoPlaceholder() {
  const [section, setSection] = useState("cuotas");

  return (
    <AppShell
      areaLabel="EL DESPACHO"
      navItems={NAV_ITEMS}
      activeNavId={section}
      onSelectNav={setSection}
    >
      <div className="page-heading">
        <div>
          <h1>El Despacho</h1>
          <p className="subtitle">Módulo M2 (ROL 4) listo para conectar con /api/v1/despacho</p>
        </div>
      </div>

      <div className="table-panel p-6 space-y-2">
        <p className="text-sm font-semibold">Espacio reservado para el módulo `web/src/modules/despacho`</p>
        <p className="text-xs text-muted-foreground">
          Sección seleccionada: <strong>{section}</strong>. Usa `httpClient` (`src/api/httpClient.ts`) y el diseño de `Frontend_Web/CanteraOS-main`.
        </p>
      </div>
    </AppShell>
  );
}
