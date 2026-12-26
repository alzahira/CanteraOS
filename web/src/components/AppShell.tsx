import type { ReactNode } from "react";
import { ChevronRight, LogOut, Shield, Trophy, type LucideIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { PitchMark } from "@/components/PitchMark";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface AppShellProps {
  areaLabel: string;
  navItems: NavItem[];
  activeNavId: string;
  onSelectNav?: (id: string) => void;
  topbarActions?: ReactNode;
  children: ReactNode;
}

const initials = (name: string) =>
  name
    .split(" ")
    .map((s) => s.charAt(0))
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function AppShell({
  areaLabel,
  navItems,
  activeNavId,
  onSelectNav,
  topbarActions,
  children,
}: AppShellProps) {
  const { user, logout } = useAuth();
  const coach = user?.role === "ENTRENADOR";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <PitchMark />
          <span className="brand-name">
            CanteraOS<span className="text-sidebar-muted">.</span>
          </span>
        </div>

        <div className="club-switch">
          <div className="club-crest">CDE</div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold truncate">{user?.clubName ?? "CD Encinar"}</div>
            <div className="mt-1 text-[10px] text-sidebar-muted">Temporada 2026 / 27</div>
          </div>
        </div>

        <div className="nav-label">{areaLabel}</div>
        <nav className="sidebar-nav" aria-label="Navegación principal">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = activeNavId === id;
            return (
              <Button
                key={id}
                variant={active ? "navigationActive" : "navigation"}
                onClick={() => onSelectNav?.(id)}
                title={label}
              >
                <Icon size={18} />
                <span className="nav-text ml-1 text-xs">{label}</span>
                {active && <ChevronRight className="nav-text ml-auto" size={14} />}
              </Button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="season">
            <Trophy size={15} />
            <span>El futuro se juega en equipo.</span>
          </div>

          <div className="role-box">
            <div className="user-profile" style={{ paddingTop: 0 }}>
              <div className="avatar">{user ? initials(user.fullName) : "CO"}</div>
              <div className="user-info flex-1 min-w-0">
                <div className="text-xs font-semibold truncate">{user?.fullName}</div>
                <div className="mt-1 text-[10px] text-sidebar-muted truncate">
                  {coach ? `Entrenador · ${user?.teamName ?? "Infantil A"}` : "Directiva · Administración"}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="text-sidebar-muted hover:text-sidebar-foreground hover:bg-sidebar-accent"
              >
                <LogOut size={16} />
              </Button>
            </div>
          </div>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="flex items-center gap-3">
            <Shield size={19} className="text-primary" />
            <span className="topbar-title">
              {user?.clubName ?? "CD Encinar"}
              {coach ? (
                <span className="font-normal text-muted-foreground">
                  {" "}
                  · {user?.teamName ?? "Infantil A"}
                </span>
              ) : (
                " · Directiva"
              )}
            </span>
          </div>
          <div className="topbar-actions">
            <span className="text-[11px] text-muted-foreground">Temporada 2026 / 27</span>
            {topbarActions}
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
