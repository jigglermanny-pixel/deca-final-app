import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight } from "lucide-react";

const steps = [
  "Pick up the sign up form from Mrs. Lidstrom's Class.",
  "Sign up in class and pay any applicable dues.",
  "Create an account on this site to access meeting check-ins and resources.",
  "Attend your first chapter meeting — we'll take care of the rest!"
];

export default function Join() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <h1 className="font-display text-4xl font-bold text-foreground">Join HSE DECA</h1>
        <div className="w-16 h-1 bg-accent mt-4 rounded-full" />
        <p className="mt-4 text-lg text-muted-foreground">
          Getting started is easy. Follow these steps to become a member.
        </p>
      </div>

      <div className="space-y-4">
        {steps.map((step, i) => (
          <div key={i} className="flex gap-4 p-5 bg-card border border-border rounded-xl">
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
              <span className="text-primary-foreground text-sm font-bold">{i + 1}</span>
            </div>
            <p className="text-foreground pt-1">{step}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 p-8 bg-card border border-border rounded-2xl">
        <h2 className="font-heading text-xl font-bold text-foreground flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5 text-accent" />
          Already enrolled in class?
        </h2>
        <p className="text-muted-foreground mt-2">
          Create your account to start checking in to meetings and accessing member resources. Your advisor will approve your account.
        </p>
        <Link to="/register">
          <Button className="mt-4">
            Create Account <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
