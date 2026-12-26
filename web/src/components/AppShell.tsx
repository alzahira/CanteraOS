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
          <div className="brand-mark-wrap">
            <PitchMark />
          </div>
          <div className="brand-name leading-none">Cantera<span className="text-emerald-400">OS</span></div>
        </div>

        <div className="club-switch">
          <div className="club-crest">CDE</div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold truncate">{user?.clubName ?? "CD Encinar"}</div>
            <div className="mt-0.5 text-[10px] text-sidebar-muted">Temporada 2026 / 27</div>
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
                <Icon size={17} className={active ? "text-emerald-400" : ""} />
                <span className="nav-text ml-1 text-[13px]">{label}</span>
                {active && <ChevronRight className="nav-text ml-auto text-emerald-400" size={14} />}
              </Button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="season">
            <Trophy size={15} className="text-emerald-400 shrink-0" />
            <span>El futuro se juega en equipo.</span>
          </div>

          <div className="role-box">
            <div className="user-profile">
              <div className="avatar">{user ? initials(user.fullName) : "CO"}</div>
              <div className="user-info flex-1 min-w-0">
                <div className="text-xs font-semibold truncate">{user?.fullName}</div>
                <div className="mt-0.5 text-[10px] text-sidebar-muted truncate">
                  {coach ? `Entrenador · ${user?.teamName ?? "Infantil A"}` : "Directiva · Administración"}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={logout}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="text-sidebar-muted hover:text-sidebar-foreground hover:bg-white/10"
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
            <span className="w-8 h-8 rounded-lg bg-secondary text-primary grid place-items-center">
              <Shield size={16} />
            </span>
            <div>
              <div className="topbar-title">
                {user?.clubName ?? "CD Encinar"}
                {coach ? (
                  <span className="font-normal text-muted-foreground">
                    {" "}
                    · {user?.teamName ?? "Infantil A"}
                  </span>
                ) : (
                  <span className="font-normal text-muted-foreground"> · Directiva</span>
                )}
              </div>
            </div>
          </div>
          <div className="topbar-actions">
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-[11px] font-semibold text-muted-foreground shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              Temporada 2026 / 27
            </span>
            {topbarActions}
          </div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  );
}
