const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, LogOut } from "lucide-react";
import { useState } from "react";

export default function Navbar({ user }) {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  const authLinks = user ? [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/check-in", label: "Check In" },
  { to: "/events", label: "Events" }] :
  [];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 bg-primary shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <img
              src="https://media.db.com/images/public/6a1dcf61999603808fd2f0da/580215d7f_image.png"
              alt="Southeastern Royals"
              className="h-10 w-auto" />
            
            <span className="font-display font-bold text-xl text-white tracking-wide">HSE DECA</span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-1">
            {authLinks.map((link) =>
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              isActive(link.to) ?
              "bg-white/20 text-white" :
              "text-white/80 hover:text-white hover:bg-white/10"}`
              }>
              
                {link.label}
              </Link>
            )}
          </div>

          {/* Desktop auth */}
          <div className="hidden md:flex items-center gap-2">
            {user ?
            <div className="flex items-center gap-3">
                <span className="text-sm text-white/80">{user.full_name}</span>
                <Button
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/20"
                onClick={() => db.auth.logout()}>
                
                  <LogOut className="h-4 w-4" />
                </Button>
              </div> :

            <Link to="/login">
                <Button size="sm" className="bg-white text-primary hover:bg-white/90">Sign In</Button>
              </Link>
            }
          </div>

          {/* Mobile */}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" className="text-white hover:bg-white/20">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <div className="flex flex-col gap-2 mt-8">
                {authLinks.map((link) =>
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className={`px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  isActive(link.to) ?
                  "bg-primary text-primary-foreground" :
                  "text-foreground hover:bg-muted"}`
                  }>
                  
                    {link.label}
                  </Link>
                )}
                <div className="border-t border-border my-2" />
                {user ?
                <Button
                  variant="ghost"
                  className="justify-start"
                  onClick={() => {setOpen(false);db.auth.logout();}}>
                  
                    <LogOut className="h-4 w-4 mr-2" /> Sign Out
                  </Button> :

                <Link to="/login" onClick={() => setOpen(false)}>
                    <Button className="w-full">Sign In</Button>
                  </Link>
                }
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </nav>);

}