import { db } from "@/api/base44Client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { generateCode } from "@/lib/codeUtils";
import { toast } from "sonner";

export default function CheckIn() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [code, setCode] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ["sessions-open"],
    queryFn: () => db.entities.AttendanceSession.filter({ status: "open" }),
    refetchInterval: 5000,
  });

  const { data: myRecords = [] } = useQuery({
    queryKey: ["my-attendance", user?.id],
    queryFn: () => db.entities.AttendanceRecord.filter({ created_by_id: user.id }),
    enabled: !!user?.id,
  });

  const openSession = sessions[0];
  const alreadyCheckedIn = myRecords.some((r) => r.session_id === openSession?.id);

  const checkInMutation = useMutation({
    mutationFn: async () => {
      if (!openSession) throw new Error("No open session");
      const currentCode = generateCode(openSession.id);
      if (code.toUpperCase().trim() !== currentCode) {
        throw new Error("Invalid code. Make sure you're entering the code currently displayed.");
      }
      return db.entities.AttendanceRecord.create({
        session_id: openSession.id,
        session_title: openSession.title,
        user_name: user.full_name,
        user_email: user.email,
        checked_in_at: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      setSuccess(true);
      setError("");
      queryClient.invalidateQueries({ queryKey: ["my-attendance"] });
      toast.success("You're checked in!");
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!openSession) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h2 className="font-heading text-xl font-bold">No Active Meeting</h2>
        <p className="text-muted-foreground mt-2">There's no meeting session open right now. Check back during a meeting!</p>
        <Link to="/dashboard">
          <Button variant="outline" className="mt-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  if (alreadyCheckedIn || success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="font-heading text-2xl font-bold text-foreground">You're Checked In!</h2>
        <p className="text-muted-foreground mt-2">
          Your attendance for <span className="font-medium text-foreground">{openSession.title}</span> has been recorded.
        </p>
        <Link to="/dashboard">
          <Button variant="outline" className="mt-6">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-20">
      <Link to="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4 mr-1" /> Dashboard
      </Link>

      <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse mx-auto mb-3" />
          <h1 className="font-heading text-2xl font-bold text-foreground">Check In</h1>
          <p className="text-muted-foreground text-sm mt-1">{openSession.title}</p>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-foreground mb-2 block">
              Enter the code shown on screen
            </label>
            <Input
              value={code}
              onChange={(e) => {
                setCode(e.target.value.toUpperCase());
                setError("");
              }}
              placeholder="XXXXXX"
              className="text-center text-2xl font-mono tracking-widest h-14"
              maxLength={6}
              autoFocus
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-destructive text-sm">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}

          <Button
            onClick={() => checkInMutation.mutate()}
            disabled={code.length < 6 || checkInMutation.isPending}
            className="w-full h-12 text-base font-semibold"
          >
            {checkInMutation.isPending ? "Checking in..." : "Submit Code"}
          </Button>
        </div>
      </div>
    </div>
  );
}
