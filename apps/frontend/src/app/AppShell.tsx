import { Outlet, NavLink, useNavigate } from "react-router";
import { useAuthStore } from "@/features/auth/auth.store";
import { useUIStore } from "@/store/uiStore";
import { ToastStack } from "@/components/ui/ToastStack";
import { cn } from "@/lib/cn";
import { 
  LayoutDashboard, GraduationCap, BookOpen, Award, 
  ClipboardList, LayoutTemplate, History, UserCircle, LogOut 
} from "lucide-react";

export function AppShell() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { modal, drawer, closeModal, closeDrawer } = useUIStore();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard, roles: ["SCHOOL_ADMIN", "TEACHER"] },
    { name: "Students", path: "/students", icon: GraduationCap, roles: ["SCHOOL_ADMIN"] },
    { name: "Subjects", path: "/subjects", icon: BookOpen, roles: ["SCHOOL_ADMIN", "TEACHER"] },
    { name: "Grade Rules", path: "/grade-rules", icon: Award, roles: ["SCHOOL_ADMIN", "TEACHER"] },
    { name: "Exams", path: "/exams", icon: ClipboardList, roles: ["SCHOOL_ADMIN", "TEACHER"] },
    { name: "Templates", path: "/templates", icon: LayoutTemplate, roles: ["SCHOOL_ADMIN"] },
    { name: "Audit Log", path: "/audit-log", icon: History, roles: ["SCHOOL_ADMIN"] },
  ];

  const visibleNav = navItems.filter((n) => n.roles.includes(user?.role || ""));

  return (
    <div className="flex h-screen overflow-hidden bg-canvas font-sans text-ink-900">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-700 text-white flex flex-col flex-shrink-0">
        <div className="p-6">
          <h1 className="font-display font-bold text-2xl tracking-tight text-white">SRS</h1>
        </div>
        
        <nav className="flex-1 px-3 space-y-1">
          {visibleNav.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors relative",
                  isActive
                    ? "bg-brand-600 text-white"
                    : "text-brand-100 hover:bg-brand-600/50 hover:text-white"
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <div className="absolute left-0 top-1 bottom-1 w-1 bg-gold-500 rounded-r-full" />}
                  <item.icon className="w-5 h-5 flex-shrink-0" />
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 bg-brand-900/50 mt-auto">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center font-bold">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-brand-300 truncate">{user?.role === "SCHOOL_ADMIN" ? "Admin" : "Teacher"}</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <NavLink
              to="/profile"
              className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-brand-100 hover:bg-brand-600/50 hover:text-white"
            >
              <UserCircle className="w-4 h-4" />
              Profile
            </NavLink>
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-brand-100 hover:bg-brand-600/50 hover:text-white"
            >
              <LogOut className="w-4 h-4" />
              Log out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-surface border-b flex items-center px-8 flex-shrink-0">
          <div className="flex-1">
            <p className="text-sm font-medium text-ink-600">{user?.school.name}</p>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-8 relative">
          <div className="max-w-7xl mx-auto h-full">
            <Outlet />
          </div>
        </main>
      </div>

      <ToastStack />

      {/* Modals and Drawers portal roots */}
      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative z-10 w-full max-w-lg bg-surface rounded-lg shadow-modal border">
            {modal}
          </div>
        </div>
      )}

      {drawer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-ink-900/50 backdrop-blur-sm" onClick={closeDrawer} />
          <div className="relative z-10 w-full max-w-md bg-surface shadow-modal h-full flex flex-col border-l">
            {drawer}
          </div>
        </div>
      )}
    </div>
  );
}
