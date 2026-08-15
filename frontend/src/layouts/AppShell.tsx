import { useMemo, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  Briefcase,
  ChevronRight,
  FileText,
  Folder,
  Home,
  LayoutDashboard,
  ListChecks,
  Settings,
  ShieldCheck,
  Sparkles,
  Sunset,
  SunMoon,
  Users,
} from "lucide-react";
import { cn } from "../lib/cn";
import { Button } from "../components/ui/Button";
import { Drawer } from "../components/ui/Drawer";
import { useTheme } from "../context/theme-context";
import { useLocation } from "react-router-dom";

const tabs = [
  { label: "Invoices", to: "/invoices", icon: LayoutDashboard },
  { label: "Customers", to: "/customers", icon: Users },
  { label: "Items", to: "/items", icon: Folder },
  { label: "Profile & GSTIN", to: "/business-profile", icon: Briefcase },
  { label: "Invoice Settings", to: "/invoice-settings", icon: FileText },
];

export function AppShell() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { theme, resolvedTheme, setTheme } = useTheme();

  const nextTheme = useMemo(() => {
    if (theme === "light") return "dark";
    if (theme === "dark") return "system";
    return "light";
  }, [theme]);

  const location = useLocation();

  const activeTitle = (() => {
    const path = location.pathname || "/";
    if (path === "/" || path.startsWith("/invoices")) return "Invoices";
    if (path.startsWith("/customers")) return "Customers";
    if (path.startsWith("/items")) return "Items";
    if (path.startsWith("/business-profile")) return "Profile & GSTIN";
    if (path.startsWith("/invoice-settings")) return "Invoice Settings";
    return "Invoice Management";
  })();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Horizontal tab navigation will appear below the header inside content area */}

      {/* Horizontal tab navigation will appear below the header inside content area */}

      <main className="app-content">
        {/* No duplicate page title here; tabs indicate active module */}

        <nav className="mb-4 flex w-full items-center gap-2 overflow-auto">
          {tabs.map((tab) => {
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 text-sm font-medium transition-base",
                    isActive
                      ? "text-primary border-b-2 border-primary"
                      : "text-muted-foreground hover:text-foreground"
                  )
                }
              >
                {tab.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="w-full">
          <Outlet />
        </div>
      </main>

      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <div className="space-y-6 rounded-3xl border border-border bg-background p-6 shadow-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Navigation</p>
              <p className="text-xs text-muted-foreground">Mobile menu</p>
            </div>
            <Button variant="ghost" onClick={() => setDrawerOpen(false)}>
              Close
            </Button>
          </div>
          <nav className="space-y-2">
            {tabs.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setDrawerOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 text-sm transition-base",
                      isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"
                    )
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </Drawer>
    </div>
  );
}
