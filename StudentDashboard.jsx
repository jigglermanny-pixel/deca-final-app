import { db } from "@/api/base44Client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "@/lib/AuthContext";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { CheckCircle2, Clock, ArrowRight, AlertCircle, Calendar, Star, FileText, BookOpen, Shield } from "lucide-react";
import moment from "moment";
import { toast } from "sonner";

const POINTS_ACTIVITIES = [
  { label: "Join DECA", pts: 5 },
  { label: "Post about DECA on social media", pts: 2 },
  { label: "Attend Mandatory DECA Meeting", pts: 5 },
  { label: "Create DECA flier", pts: 5 },
  { label: "Participate in a mock Roleplay", pts: 5 },
  { label: "Listen to and critique a member's roleplay", pts: 5 },
  { label: "Meet first draft paper/Slide deadline", pts: 30 },
  { label: "Attend a weekly meeting practice session", pts: 5 },
  { label: "Practice presentation with leadership/advisor/mentor", pts: 5 },
  { label: "Watch DECA training/prep videos + reflection", pts: 5 },
  { label: "Create a video for recruitment", pts: 10 },
  { label: "Take 100-question Practice Test", pts: 10 },
  { label: "Run for State office", pts: 15 },
  { label: "Serve as a mentor", pts: 15 },
  { label: "Compete at district / turn in final paper", pts: 30 },
  { label: "Participate in a community giving event", pts: 0 },
];

export default function StudentDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [pointsForm, setPointsForm] = useState({ activity_type: "", proof_description: "", points_value: 0 });

  const { data: sessions = [] } = useQuery({
    queryKey: ["sessions"],
    queryFn: () => db.entities.AttendanceSession.list("-created_date", 20),
  });

  const { data: myRecords = [] } = useQuery({
    queryKey: ["my-attendance", user?.id],
    queryFn: () => db.entities.AttendanceRecord.filter({ created_by_id: user.id }),
    enabled: !!user?.id,
  });

  const { data: myPoints = [] } = useQuery({
    queryKey: ["my-points", user?.id],
    queryFn: () => db.entities.PointSubmission.filter({ created_by_id: user.id }),
    enabled: !!user?.id,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["events-upcoming"],
    queryFn: () => db.entities.Event.list("-date", 5),
  });

  const submitPoints = useMutation({
    mutationFn: (data) => db.entities.PointSubmission.create({
      ...data,
      student_name: user.full_name,
      student_email: user.email,
      status: "pending",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-points"] });
      setPointsForm({ activity_type: "", proof_description: "", points_value: 0 });
      toast.success("Points submitted! Waiting for advisor approval.");
    },
  });

  const openSession = sessions.find((s) => s.status === "open");
  const mySessionIds = new Set(myRecords.map((r) => r.session_id));
  const isPending = user?.status === "pending";
  const upcomingEvents = events.filter(e => moment(e.date).isSameOrAfter(moment(), "day")).slice(0, 3);
  const approvedPoints = myPoints.filter(p => p.status === "approved").reduce((sum, p) => sum + (p.points_value || 0), 0);
  const pastSessionsWithNotes = sessions.filter(s => s.status === "closed" && (s.meeting_notes || s.agenda));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-foreground">
          Welcome back, {user?.full_name?.split(" ")[0] || "Member"}
        </h1>
        <p className="text-muted-foreground mt-1">Your DECA member dashboard</p>
      </div>

      {isPending && (
        <div className="mb-6 p-4 bg-accent/10 border border-accent/20 rounded-xl flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-accent shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-foreground">Account Pending Approval</p>
            <p className="text-sm text-muted-foreground">Your advisor needs to approve your account before you can check in.</p>
          </div>
        </div>
      )}

      {/* Active Session Banner */}
      {openSession && (
        <div className="mb-6 p-5 bg-primary text-primary-foreground rounded-2xl">
          <div className="flex items-start justify-between">
            <div>
              <Badge className="bg-white/20 text-white border-0 mb-2">Meeting In Progress</Badge>
              <h2 className="font-heading text-xl font-bold">{openSession.title}</h2>
              <p className="text-white/70 text-sm mt-1">Started {moment(openSession.starts_at).fromNow()}</p>
            </div>
            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse mt-1" />
          </div>
          {!isPending && (
            mySessionIds.has(openSession.id) ? (
              <div className="mt-3 flex items-center gap-2 text-white/90">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">You're checked in!</span>
              </div>
            ) : (
              <Link to="/check-in">
                <Button size="sm" className="mt-3 bg-white text-primary hover:bg-white/90 font-semibold">
                  Check In Now <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            )
          )}
        </div>
      )}

      <Tabs defaultValue="overview">
        <TabsList className="mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-1.5"><BookOpen className="h-3.5 w-3.5" /> Overview</TabsTrigger>
          <TabsTrigger value="notes" className="flex items-center gap-1.5"><FileText className="h-3.5 w-3.5" /> Meeting Notes</TabsTrigger>
          <TabsTrigger value="points" className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5" /> My Points</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid sm:grid-cols-2 gap-6">
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-heading font-semibold text-foreground mb-4">Your Attendance</h3>
              {myRecords.length === 0 ? (
                <p className="text-sm text-muted-foreground">No check-ins yet. Attend a meeting to get started!</p>
              ) : (
                <div className="space-y-2">
                  {myRecords.slice(0, 6).map((r) => (
                    <div key={r.id} className="flex items-center justify-between text-sm py-2 border-b border-border last:border-0">
                      <span className="text-foreground">{r.session_title || "Meeting"}</span>
                      <span className="text-muted-foreground text-xs">{moment(r.checked_in_at).format("MMM D")}</span>
                    </div>
                  ))}
                  <p className="text-xs text-muted-foreground pt-1">
                    Total: <span className="font-semibold text-foreground">{myRecords.length}</span> meetings attended
                  </p>
                </div>
              )}
            </div>

            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-heading font-semibold text-foreground mb-4">Upcoming Events</h3>
              {upcomingEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">No upcoming events scheduled.</p>
              ) : (
                <div className="space-y-2">
                  {upcomingEvents.map((e) => (
                    <div key={e.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                      <div className="text-center w-10 shrink-0">
                        <div className="text-[10px] font-semibold text-primary uppercase">{moment(e.date).format("MMM")}</div>
                        <div className="text-lg font-bold text-foreground">{moment(e.date).format("D")}</div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">{e.title}</p>
                        {e.location && <p className="text-xs text-muted-foreground">{e.location}</p>}
                      </div>
                    </div>
                  ))}
                  <Link to="/events" className="text-xs text-primary font-medium hover:underline block pt-1">View all events →</Link>
                </div>
              )}
            </div>
          </div>
          <Link to="/advisor" className="group flex items-center gap-4 p-5 bg-card border border-border rounded-xl hover:border-primary/40 hover:shadow-md transition-all duration-200 mt-4">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <div className="flex-1">
              <p className="font-heading font-semibold text-foreground">Admin Panel</p>
              <p className="text-sm text-muted-foreground mt-0.5">Manage meetings, attendance, events &amp; members</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
          </Link>
        </TabsContent>

        <TabsContent value="notes">
          {pastSessionsWithNotes.length === 0 ? (
            <div className="text-center py-16 bg-card border border-border rounded-2xl">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading text-lg font-semibold">No Meeting Notes Yet</h3>
              <p className="text-muted-foreground mt-1">Your advisor will post notes after each meeting.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pastSessionsWithNotes.map((s) => (
                <div key={s.id} className="bg-card border border-border rounded-xl p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-heading font-semibold">{s.title}</h3>
                      <p className="text-xs text-muted-foreground">{moment(s.starts_at).format("MMMM D, YYYY")}</p>
                    </div>
                    {mySessionIds.has(s.id) ? (
                      <Badge className="bg-green-100 text-green-700 border-0 text-xs">Attended</Badge>
                    ) : (
                      <Badge variant="secondary" className="text-xs">Missed</Badge>
                    )}
                  </div>
                  {s.agenda && (
                    <div className="mb-3">
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Agenda</p>
                      <p className="text-sm text-foreground whitespace-pre-wrap">{s.agenda}</p>
                    </div>
                  )}
                  {s.meeting_notes && (
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Notes</p>
                      <p className="text-sm text-foreground whitespace-pre-wrap">{s.meeting_notes}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="points">
          <div className="space-y-6">
            <div className="bg-primary text-primary-foreground rounded-xl p-5 flex items-center gap-4">
              <Star className="h-8 w-8 text-yellow-300" />
              <div>
                <p className="text-white/70 text-sm">Your Approved Points</p>
                <p className="text-3xl font-bold">{approvedPoints} pts</p>
              </div>
            </div>

            {/* Submit Points */}
            <div className="bg-card border border-border rounded-xl p-5">
              <h3 className="font-heading font-semibold mb-4">Submit an Activity</h3>
              <div className="space-y-3">
                <select
                  className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  value={pointsForm.activity_type}
                  onChange={(e) => {
                    const found = POINTS_ACTIVITIES.find(a => a.label === e.target.value);
                    setPointsForm({ ...pointsForm, activity_type: e.target.value, points_value: found?.pts || 0 });
                  }}
                >
                  <option value="">Select an activity...</option>
                  {POINTS_ACTIVITIES.map((a) => (
                    <option key={a.label} value={a.label}>{a.label} ({a.pts > 0 ? `${a.pts} pts` : "varies"})</option>
                  ))}
                </select>
                <Input
                  placeholder="Proof / description (e.g. screenshot, confirmation email, etc.)"
                  value={pointsForm.proof_description}
                  onChange={(e) => setPointsForm({ ...pointsForm, proof_description: e.target.value })}
                />
                {pointsForm.activity_type === "Participate in a community giving event" && (
                  <Input
                    type="number"
                    placeholder="Points value (ask your advisor)"
                    value={pointsForm.points_value || ""}
                    onChange={(e) => setPointsForm({ ...pointsForm, points_value: Number(e.target.value) })}
                  />
                )}
                <Button
                  onClick={() => submitPoints.mutate(pointsForm)}
                  disabled={!pointsForm.activity_type || !pointsForm.proof_description || submitPoints.isPending}
                >
                  {submitPoints.isPending ? "Submitting..." : "Submit for Approval"}
                </Button>
              </div>
            </div>

            {/* Submission History */}
            {myPoints.length > 0 && (
              <div className="bg-card border border-border rounded-xl p-5">
                <h3 className="font-heading font-semibold mb-3">Submission History</h3>
                <div className="space-y-2">
                  {myPoints.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div>
                        <p className="text-sm font-medium">{p.activity_type}</p>
                        <p className="text-xs text-muted-foreground">{moment(p.created_date).format("MMM D")}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{p.points_value} pts</span>
                        <Badge className={
                          p.status === "approved" ? "bg-green-100 text-green-700 border-0 text-xs" :
                          p.status === "rejected" ? "bg-red-100 text-red-700 border-0 text-xs" :
                          "bg-yellow-100 text-yellow-700 border-0 text-xs"
                        }>{p.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
