import { db } from "@/api/base44Client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Play, Square, Plus, Users, Calendar, History, Shield, FileText, Star, BarChart2, CheckCircle2, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import AttendanceCodeDisplay from "@/components/AttendanceCodeDisplay";
import SessionRoster from "@/components/SessionRoster";
import moment from "moment";
import { toast } from "sonner";
import { hasAdminAccess, grantAdminAccess } from "@/lib/adminAccess";

export default function AdvisorDashboard() {
  const queryClient = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [isAdmin, setIsAdmin] = useState(() => hasAdminAccess());

  const { data: sessions = [] } = useQuery({
    queryKey: ["all-sessions"],
    queryFn: () => db.entities.AttendanceSession.list("-created_date", 100),
    enabled: isAdmin,
  });

  const openSession = sessions.find((s) => s.status === "open");
  const closedSessions = sessions.filter((s) => s.status === "closed");

  const createSession = useMutation({
    mutationFn: (title) =>
      db.entities.AttendanceSession.create({ title, status: "open", starts_at: new Date().toISOString(), check_in_count: 0 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-sessions"] });
      setShowNew(false);
      setNewTitle("");
      toast.success("Meeting session started!");
    },
  });

  const endSession = useMutation({
    mutationFn: (id) =>
      db.entities.AttendanceSession.update(id, { status: "closed", ends_at: new Date().toISOString() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-sessions"] });
      toast.success("Meeting ended.");
    },
  });

  const handleCodeSubmit = () => {
    if (grantAdminAccess(codeInput)) {
      setIsAdmin(true);
      setCodeError("");
    } else {
      setCodeError("Incorrect code. Please try again.");
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <div className="bg-card border border-border rounded-2xl p-8 w-full max-w-sm text-center shadow-lg">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-foreground">Admin Access</h1>
          <p className="text-muted-foreground text-sm mt-2 mb-6">Enter the advisor code to access the management dashboard.</p>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Enter access code"
              value={codeInput}
              onChange={(e) => { setCodeInput(e.target.value); setCodeError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleCodeSubmit()}
              className="text-center tracking-widest text-lg"
            />
            {codeError && <p className="text-destructive text-sm">{codeError}</p>}
            <Button className="w-full" onClick={handleCodeSubmit} disabled={!codeInput}>
              Unlock Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Advisor Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage meetings, attendance, events, and members</p>
        </div>
        <Link to="/advisor/users">
          <Button variant="outline"><Users className="h-4 w-4 mr-2" /> Members</Button>
        </Link>
      </div>

      <Tabs defaultValue={openSession ? "active" : "history"}>
        <TabsList className="mb-6 flex-wrap h-auto">
          <TabsTrigger value="active" className="flex items-center gap-1.5"><Play className="h-3.5 w-3.5" /> Active</TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-1.5"><History className="h-3.5 w-3.5" /> History</TabsTrigger>
          <TabsTrigger value="stats" className="flex items-center gap-1.5"><BarChart2 className="h-3.5 w-3.5" /> Stats</TabsTrigger>
          <TabsTrigger value="events" className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Events</TabsTrigger>
          <TabsTrigger value="points" className="flex items-center gap-1.5"><Star className="h-3.5 w-3.5" /> Points</TabsTrigger>
        </TabsList>

        <TabsContent value="active">
          {openSession ? (
            <div className="space-y-6">
              <div className="bg-card border border-border rounded-2xl p-6 sm:p-8">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <Badge className="bg-green-100 text-green-700 border-0 mb-2">Live</Badge>
                    <h2 className="font-heading text-2xl font-bold">{openSession.title}</h2>
                    <p className="text-sm text-muted-foreground mt-1">Started {moment(openSession.starts_at).format("h:mm A")}</p>
                  </div>
                  <Button variant="destructive" onClick={() => endSession.mutate(openSession.id)} disabled={endSession.isPending}>
                    <Square className="h-4 w-4 mr-2" /> End Meeting
                  </Button>
                </div>
                <AttendanceCodeDisplay sessionId={openSession.id} />
              </div>
              <SessionRoster session={openSession} />
            </div>
          ) : (
            <div className="text-center py-16 bg-card border border-border rounded-2xl">
              <Play className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-heading text-lg font-semibold">No Active Meeting</h3>
              <p className="text-muted-foreground mt-1 mb-6">Start a session to begin taking attendance.</p>
              <Button onClick={() => setShowNew(true)}><Plus className="h-4 w-4 mr-2" /> Start Meeting</Button>
            </div>
          )}
        </TabsContent>

        <TabsContent value="history">
          <HistoryTab sessions={closedSessions} />
        </TabsContent>

        <TabsContent value="stats">
          <StatsTab sessions={closedSessions} />
        </TabsContent>

        <TabsContent value="events">
          <EventsManager />
        </TabsContent>

        <TabsContent value="points">
          <PointsManager />
        </TabsContent>
      </Tabs>

      <Dialog open={showNew} onOpenChange={setShowNew}>
        <DialogContent>
          <DialogHeader><DialogTitle>Start New Meeting</DialogTitle></DialogHeader>
          <Input
            placeholder="e.g. Chapter Meeting – June 10"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && newTitle.trim() && createSession.mutate(newTitle)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowNew(false)}>Cancel</Button>
            <Button onClick={() => createSession.mutate(newTitle)} disabled={!newTitle.trim() || createSession.isPending}>
              Start Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HistoryTab({ sessions }) {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [notesForm, setNotesForm] = useState({ meeting_notes: "", agenda: "" });
  const [editingNotes, setEditingNotes] = useState(false);

  useEffect(() => {
    if (selected) {
      setNotesForm({ meeting_notes: selected.meeting_notes || "", agenda: selected.agenda || "" });
    }
  }, [selected]);

  const saveNotes = useMutation({
    mutationFn: () => db.entities.AttendanceSession.update(selected.id, notesForm),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["all-sessions"] });
      setSelected(updated);
      setEditingNotes(false);
      toast.success("Notes saved!");
    },
  });

  if (sessions.length === 0) {
    return (
      <div className="text-center py-16 bg-card border border-border rounded-2xl">
        <History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="font-heading text-lg font-semibold">No Past Sessions</h3>
        <p className="text-muted-foreground mt-1">Sessions will appear here after they end.</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-1 space-y-2 max-h-[600px] overflow-y-auto">
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => { setSelected(s); setEditingNotes(false); }}
            className={`w-full text-left p-4 rounded-xl border transition-colors ${
              selected?.id === s.id ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/20"
            }`}
          >
            <p className="font-medium text-foreground text-sm">{s.title}</p>
            <p className="text-xs text-muted-foreground mt-1">{moment(s.starts_at).format("MMM D, YYYY • h:mm A")}</p>
            {s.meeting_notes && <span className="text-xs text-primary mt-1 block">📝 Notes added</span>}
          </button>
        ))}
      </div>
      <div className="lg:col-span-2 space-y-4">
        {selected ? (
          <>
            <SessionRoster session={selected} />
            <div className="bg-card border border-border rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-heading font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4 text-primary" /> Meeting Notes
                </h3>
                {!editingNotes && (
                  <Button size="sm" variant="outline" onClick={() => setEditingNotes(true)}>
                    {selected.meeting_notes ? "Edit Notes" : "Add Notes"}
                  </Button>
                )}
              </div>
              {editingNotes ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Agenda / What We Covered</label>
                    <textarea
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm min-h-[80px] resize-none"
                      placeholder="Topics covered, announcements, action items..."
                      value={notesForm.agenda}
                      onChange={(e) => setNotesForm({ ...notesForm, agenda: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-muted-foreground mb-1 block">Additional Notes for Members</label>
                    <textarea
                      className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm min-h-[100px] resize-none"
                      placeholder="Key takeaways, reminders, resources shared..."
                      value={notesForm.meeting_notes}
                      onChange={(e) => setNotesForm({ ...notesForm, meeting_notes: e.target.value })}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => saveNotes.mutate()} disabled={saveNotes.isPending}>
                      {saveNotes.isPending ? "Saving..." : "Save Notes"}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => setEditingNotes(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                selected.meeting_notes || selected.agenda ? (
                  <div className="space-y-3">
                    {selected.agenda && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Agenda</p>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{selected.agenda}</p>
                      </div>
                    )}
                    {selected.meeting_notes && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">Notes</p>
                        <p className="text-sm text-foreground whitespace-pre-wrap">{selected.meeting_notes}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No notes added yet. Click "Add Notes" to share what happened at this meeting.</p>
                )
              )}
            </div>
          </>
        ) : (
          <div className="bg-card border border-border rounded-xl p-8 text-center text-muted-foreground">
            Select a session to view roster and notes
          </div>
        )}
      </div>
    </div>
  );
}

function StatsTab({ sessions }) {
  const { data: allRecords = [] } = useQuery({
    queryKey: ["all-records-stats"],
    queryFn: () => db.entities.AttendanceRecord.list("-checked_in_at", 1000),
  });

  const attendanceBySession = sessions.map((s) => ({
    ...s,
    count: allRecords.filter((r) => r.session_id === s.id).length,
  }));

  const studentTotals = {};
  allRecords.forEach((r) => {
    if (!studentTotals[r.user_email]) {
      studentTotals[r.user_email] = { name: r.user_name, email: r.user_email, count: 0 };
    }
    studentTotals[r.user_email].count++;
  });

  const topStudents = Object.values(studentTotals).sort((a, b) => b.count - a.count).slice(0, 10);

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{sessions.length}</p>
          <p className="text-sm text-muted-foreground mt-1">Total Meetings</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{allRecords.length}</p>
          <p className="text-sm text-muted-foreground mt-1">Total Check-ins</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-5 text-center">
          <p className="text-3xl font-bold text-primary">{Object.keys(studentTotals).length}</p>
          <p className="text-sm text-muted-foreground mt-1">Unique Students</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3">Attendance Per Meeting</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {attendanceBySession.map((s) => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{s.title}</p>
                  <p className="text-xs text-muted-foreground">{moment(s.starts_at).format("MMM D, YYYY")}</p>
                </div>
                <Badge variant="secondary">{s.count} students</Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3">Most Active Members</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {topStudents.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : topStudents.map((s, i) => (
              <div key={s.email} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.email}</p>
                  </div>
                </div>
                <Badge variant="secondary">{s.count} meetings</Badge>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function PointsManager() {
  const queryClient = useQueryClient();
  const { data: submissions = [] } = useQuery({
    queryKey: ["all-points"],
    queryFn: () => db.entities.PointSubmission.list("-created_date", 200),
  });

  const updateSubmission = useMutation({
    mutationFn: ({ id, data }) => db.entities.PointSubmission.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-points"] });
      toast.success("Updated!");
    },
  });

  const pending = submissions.filter((s) => s.status === "pending");
  const approved = submissions.filter((s) => s.status === "approved");
  const rejected = submissions.filter((s) => s.status === "rejected");

  const studentTotals = {};
  approved.forEach((s) => {
    if (!studentTotals[s.student_email]) {
      studentTotals[s.student_email] = { name: s.student_name, email: s.student_email, total: 0 };
    }
    studentTotals[s.student_email].total += s.points_value || 0;
  });

  const leaderboard = Object.values(studentTotals).sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      {leaderboard.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3 flex items-center gap-2">
            <Star className="h-4 w-4 text-accent" /> Points Leaderboard
          </h3>
          <div className="space-y-2">
            {leaderboard.slice(0, 5).map((s, i) => (
              <div key={s.email} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground w-5">#{i + 1}</span>
                  <p className="text-sm font-medium">{s.name}</p>
                </div>
                <Badge className="bg-accent/10 text-accent border-0">{s.total} pts</Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl p-5">
        <h3 className="font-heading font-semibold mb-3">
          Pending Submissions
          {pending.length > 0 && (
            <span className="ml-2 bg-yellow-500 text-white text-xs rounded-full px-2 py-0.5">{pending.length}</span>
          )}
        </h3>
        {pending.length === 0 ? (
          <p className="text-sm text-muted-foreground">No pending submissions.</p>
        ) : (
          <div className="space-y-3">
            {pending.map((sub) => (
              <div key={sub.id} className="flex items-start justify-between p-3 bg-muted/30 rounded-lg gap-3">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{sub.student_name}</p>
                  <p className="text-xs text-muted-foreground">{sub.activity_type}</p>
                  {sub.proof_description && (
                    <p className="text-xs text-foreground mt-1 italic">"{sub.proof_description}"</p>
                  )}
                  <p className="text-xs font-semibold text-accent mt-1">{sub.points_value} pts</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button size="sm" className="h-8 text-xs"
                    onClick={() => updateSubmission.mutate({ id: sub.id, data: { status: "approved" } })}>
                    <CheckCircle2 className="h-3 w-3 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 text-xs text-destructive"
                    onClick={() => updateSubmission.mutate({ id: sub.id, data: { status: "rejected" } })}>
                    <XCircle className="h-3 w-3 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {approved.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-5">
          <h3 className="font-heading font-semibold mb-3 text-green-700">Approved ({approved.length})</h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {approved.map((sub) => (
              <div key={sub.id} className="flex justify-between text-sm py-1.5 border-b border-border last:border-0">
                <span>{sub.student_name} — <span className="text-muted-foreground">{sub.activity_type}</span></span>
                <span className="font-medium text-accent">{sub.points_value} pts</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function EventsManager() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [form, setForm] = useState({ title: "", description: "", date: "", time: "", location: "", type: "meeting" });

  const { data: events = [] } = useQuery({
    queryKey: ["events"],
    queryFn: () => db.entities.Event.list("-date"),
  });

  const saveMutation = useMutation({
    mutationFn: (data) => editEvent ? db.entities.Event.update(editEvent.id, data) : db.entities.Event.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      resetForm();
      toast.success(editEvent ? "Event updated!" : "Event created!");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => db.entities.Event.delete(id),
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["events"] }); toast.success("Event deleted."); },
  });

  const resetForm = () => { setShowForm(false); setEditEvent(null); setForm({ title: "", description: "", date: "", time: "", location: "", type: "meeting" }); };

  const openEdit = (e) => {
    setEditEvent(e);
    setForm({ title: e.title, description: e.description || "", date: e.date || "", time: e.time || "", location: e.location || "", type: e.type || "meeting" });
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-heading font-semibold">Events</h3>
        <Button size="sm" onClick={() => { resetForm(); setShowForm(true); }}>
          <Plus className="h-4 w-4 mr-1" /> Add Event
        </Button>
      </div>
      {events.length === 0 ? (
        <div className="text-center py-12 bg-card border border-border rounded-xl">
          <p className="text-muted-foreground">No events created yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {events.map((e) => (
            <div key={e.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl">
              <div>
                <p className="font-medium text-sm">{e.title}</p>
                <p className="text-xs text-muted-foreground">{moment(e.date).format("MMM D, YYYY")} {e.time && `• ${e.time}`}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => openEdit(e)}>Edit</Button>
                <Button variant="ghost" size="sm" className="text-destructive" onClick={() => { if (confirm("Delete this event?")) deleteMutation.mutate(e.id); }}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Dialog open={showForm} onOpenChange={(open) => { if (!open) resetForm(); }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editEvent ? "Edit Event" : "New Event"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Input placeholder="Event title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              <Input placeholder="Time (e.g. 3:30 PM)" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} />
            </div>
            <Input placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
            <select className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="meeting">Meeting</option>
              <option value="competition">Competition</option>
              <option value="social">Social</option>
              <option value="fundraiser">Fundraiser</option>
              <option value="other">Other</option>
            </select>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={resetForm}>Cancel</Button>
            <Button onClick={() => saveMutation.mutate(form)} disabled={!form.title || !form.date || saveMutation.isPending}>
              {editEvent ? "Save Changes" : "Create Event"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
