import { db } from "@/api/base44Client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle2, XCircle, ArrowLeft, Clock, Users, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { hasAdminAccess, grantAdminAccess } from "@/lib/adminAccess";
import { toast } from "sonner";

export default function UserManagement() {
  const queryClient = useQueryClient();
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const [isAdmin, setIsAdmin] = useState(() => hasAdminAccess());

  const { data: users = [] } = useQuery({
    queryKey: ["all-users"],
    queryFn: () => db.entities.User.list(),
    enabled: isAdmin,
  });

  const updateUser = useMutation({
    mutationFn: ({ id, data }) => db.entities.User.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-users"] });
      toast.success("Member updated.");
    },
  });

  const handleCode = () => {
    if (grantAdminAccess(codeInput)) {
      setIsAdmin(true);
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
          <p className="text-muted-foreground text-sm mt-2 mb-6">Enter the advisor code to manage members.</p>
          <div className="space-y-3">
            <Input
              type="password"
              placeholder="Enter access code"
              value={codeInput}
              onChange={(e) => { setCodeInput(e.target.value); setCodeError(""); }}
              onKeyDown={(e) => e.key === "Enter" && handleCode()}
              className="text-center tracking-widest text-lg"
            />
            {codeError && <p className="text-destructive text-sm">{codeError}</p>}
            <Button className="w-full" onClick={handleCode} disabled={!codeInput}>Unlock</Button>
          </div>
        </div>
      </div>
    );
  }

  const pending = users.filter((u) => u.status === "pending");
  const active = users.filter((u) => u.status === "active");

  const roleBadge = (role) => {
    const styles = { advisor: "bg-purple-100 text-purple-700", officer: "bg-blue-100 text-blue-700", student: "bg-muted text-muted-foreground" };
    return <Badge className={`${styles[role] || ""} border-0 text-xs`}>{role}</Badge>;
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link to="/advisor" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
      </Link>

      <h1 className="font-display text-3xl font-bold text-foreground mb-2">Member Management</h1>
      <p className="text-muted-foreground mb-8">Approve accounts, assign roles, and manage members.</p>

      <Tabs defaultValue={pending.length > 0 ? "pending" : "active"}>
        <TabsList className="mb-6">
          <TabsTrigger value="pending" className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> Pending
            {pending.length > 0 && (
              <span className="ml-1 bg-yellow-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {pending.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="active" className="flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5" /> Active ({active.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending">
          {pending.length === 0 ? (
            <div className="text-center py-12 bg-card border border-border rounded-xl">
              <CheckCircle2 className="h-10 w-10 text-green-500 mx-auto mb-3" />
              <p className="font-medium">All caught up!</p>
              <p className="text-sm text-muted-foreground mt-1">No accounts waiting for approval.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {pending.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl">
                  <div>
                    <p className="font-medium text-sm">{u.full_name || "Unknown"}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => updateUser.mutate({ id: u.id, data: { status: "active" } })} disabled={updateUser.isPending}>
                      <CheckCircle2 className="h-4 w-4 mr-1" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="text-destructive"
                      onClick={() => updateUser.mutate({ id: u.id, data: { status: "rejected" } })} disabled={updateUser.isPending}>
                      <XCircle className="h-4 w-4 mr-1" /> Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="active">
          {active.length === 0 ? (
            <div className="text-center py-12 bg-card border border-border rounded-xl">
              <p className="text-muted-foreground">No active members yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {active.map((u) => (
                <div key={u.id} className="flex items-center justify-between p-4 bg-card border border-border rounded-xl">
                  <div className="flex items-center gap-3">
                    <div>
                      <p className="font-medium text-sm">{u.full_name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                    {roleBadge(u.role)}
                  </div>
                  <Select defaultValue={u.role} onValueChange={(val) => updateUser.mutate({ id: u.id, data: { role: val } })}>
                    <SelectTrigger className="w-28 h-8 text-xs"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="student">Student</SelectItem>
                      <SelectItem value="officer">Officer</SelectItem>
                      <SelectItem value="advisor">Advisor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
