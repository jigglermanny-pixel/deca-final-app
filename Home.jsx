import { db } from "@/api/base44Client";

import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ClipboardCheck, Calendar, Star, BookOpen, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

const quickLinks = [
{ to: "/check-in", icon: ClipboardCheck, label: "Check In", desc: "Mark your attendance at today's meeting" },
{ to: "/dashboard", icon: BookOpen, label: "My Dashboard", desc: "View your attendance history and updates" },
{ to: "/events", icon: Calendar, label: "Events", desc: "See upcoming meetings and competitions" },
{ to: "/dashboard#points", icon: Star, label: "My Points", desc: "Submit activities and track your points" }];

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative text-primary-foreground py-16 sm:py-24 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://media.db.com/images/public/6a1dcf61999603808fd2f0da/493a86fc2_image.png"
            alt=""
            className="w-full h-full object-cover object-top" />
          
          <div className="absolute inset-0" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <img
            src="https://media.db.com/images/public/6a1dcf61999603808fd2f0da/580215d7f_image.png"
            alt="Southeastern Royals"
            className="h-28 sm:h-36 mx-auto mb-6 drop-shadow-lg" />
          
          <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-wide">
            Southeastern DECA
          </h1>
          <p className="mt-3 text-white/80 text-lg max-w-xl mx-auto font-body">
            Welcome back, {user?.full_name?.split(" ")[0] || "member"}! Ready to make an impact?
          </p>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h2 className="font-heading text-xl font-bold text-foreground mb-6 text-center">What would you like to do?</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {quickLinks.map((item) =>
          <Link key={item.to} to={item.to}>
              <div className="group flex items-center gap-4 p-5 bg-card border border-border rounded-xl hover:border-primary/40 hover:shadow-md transition-all duration-200">
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-heading font-semibold text-foreground">{item.label}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{item.desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </div>
            </Link>
          )}
        </div>
      </section>

      {/* Points reference */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="bg-primary/5 border-b border-border px-6 py-4">
            <h3 className="font-heading font-bold text-foreground flex items-center gap-2">
              <Star className="h-5 w-5 text-accent" /> Points System
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">Earn points by completing DECA activities</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-primary text-primary-foreground">
                  <th className="text-left px-6 py-3 font-semibold">Activity</th>
                  <th className="text-right px-6 py-3 font-semibold whitespace-nowrap">Points</th>
                </tr>
              </thead>
              <tbody>
                {[
                ["Join DECA (Mandatory)", "5 pts if on time"],
                ["Post about DECA on social media (tag chapter)", "2 pts each (up to 10)"],
                ["Attend Mandatory DECA Meeting", "5 pts each (up to 20)"],
                ["Create DECA flier", "5 pts each"],
                ["Participate in a mock Roleplay", "5 pts each"],
                ["Listen to and critique another member's roleplay", "5 pts each"],
                ["Meet first draft paper/Slide event deadline", "30 pts"],
                ["Attend a weekly meeting practice session", "5 pts each"],
                ["Practice presentation with leadership/advisor/mentor", "5 pts each"],
                ["Watch DECA training/prep videos + reflection", "5 pts each"],
                ["Create a video for recruitment", "10 pts"],
                ["Take 100-question Practice Test", "10 pts each"],
                ["Run for State office (Freshmen–Juniors)", "15 pts"],
                ["Serve as a mentor", "15 pts"],
                ["Compete at district / turn in final paper", "30 pts"],
                ["Participate in a community giving event", "Varies"]].
                map(([activity, pts], i) =>
                <tr key={i} className={i % 2 === 0 ? "bg-background" : "bg-card"}>
                    <td className="px-6 py-3 text-foreground">{activity}</td>
                    <td className="px-6 py-3 text-right font-medium text-accent whitespace-nowrap">{pts}</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>);

}
