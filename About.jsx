import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Target, Lightbulb, Award, Handshake } from "lucide-react";

const values = [
  { icon: Target, title: "Competence", description: "Developing business skills through real-world application and competition." },
  { icon: Lightbulb, title: "Innovation", description: "Encouraging creative thinking and entrepreneurial problem-solving." },
  { icon: Award, title: "Integrity", description: "Building ethical leaders who make responsible decisions." },
  { icon: Handshake, title: "Teamwork", description: "Collaborating to achieve more than any individual could alone." },
];

export default function About() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <h1 className="font-display text-4xl font-bold text-foreground">About HSE DECA</h1>
        <div className="w-16 h-1 bg-accent mt-4 rounded-full" />
      </div>

      <div className="prose prose-slate max-w-none">
        <p className="text-lg text-muted-foreground leading-relaxed">
          DECA is an international association of high school and college students studying marketing, management, finance, hospitality, and entrepreneurship. The HSE DECA chapter at Hamilton Southeastern High School empowers students to become academically prepared, community oriented, professionally responsible, and experienced leaders.
        </p>
      </div>

      <section className="mt-16">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-8">Our Values</h2>
        <div className="grid sm:grid-cols-2 gap-6">
          {values.map((v) => (
            <div key={v.title} className="flex gap-4 p-5 bg-card border border-border rounded-xl">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <v.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-foreground">{v.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{v.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-16">
        <h2 className="font-heading text-2xl font-bold text-foreground mb-4">What We Do</h2>
        <div className="space-y-4 text-muted-foreground">
          <p>Our chapter meets regularly to prepare for DECA district, state, and international competitions. Members develop business plans, practice role-plays, take written exams, and present to judges — all building skills that translate directly to college and career success.</p>
          <p>Beyond competition, we host guest speakers, organize community service events, and build a network of ambitious, business-minded students.</p>
        </div>
      </section>

      <div className="mt-12 p-8 bg-primary/5 border border-primary/10 rounded-2xl text-center">
        <h3 className="font-heading text-xl font-bold text-foreground">Interested in joining?</h3>
        <p className="text-muted-foreground mt-2">We welcome students of all grade levels and experience.</p>
        <Link to="/join">
          <Button className="mt-4">Learn How to Join</Button>
        </Link>
      </div>
    </div>
  );
}
