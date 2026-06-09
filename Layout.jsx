import { Outlet } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import Navbar from "./Navbar";

export default function Layout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar user={user} />
      <main>
        <Outlet />
      </main>
      <footer className="border-t border-border bg-card mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-primary rounded flex items-center justify-center">
                <span className="text-primary-foreground font-heading font-bold text-xs">D</span>
              </div>
              <span className="font-heading font-semibold text-sm">HSE DECA</span>
            </div>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} Hamilton Southeastern DECA. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}