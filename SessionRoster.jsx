const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import { useQuery } from "@tanstack/react-query";

import { CheckCircle2, Download, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import moment from "moment";

export default function SessionRoster({ session }) {
  const { data: records = [] } = useQuery({
    queryKey: ["attendance-records", session.id],
    queryFn: () => db.entities.AttendanceRecord.filter({ session_id: session.id }),
    refetchInterval: 5000,
  });

  const exportCSV = () => {
    const headers = "Name,Email,Checked In At\n";
    const rows = records
      .map((r) => `"${r.user_name}","${r.user_email}","${moment(r.checked_in_at).format("YYYY-MM-DD HH:mm:ss")}"`)
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.title.replace(/\s+/g, "_")}_attendance.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <h3 className="font-heading font-semibold">Roster</h3>
          <span className="text-sm text-muted-foreground">({records.length} checked in)</span>
        </div>
        {records.length > 0 && (
          <Button variant="outline" size="sm" onClick={exportCSV}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
        )}
      </div>

      {records.length === 0 ? (
        <p className="text-sm text-muted-foreground py-4 text-center">
          No one has checked in yet. Share the code to get started!
        </p>
      ) : (
        <div className="space-y-1 max-h-80 overflow-y-auto">
          {records.map((r) => (
            <div key={r.id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-muted/50">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-foreground">{r.user_name}</p>
                  <p className="text-xs text-muted-foreground">{r.user_email}</p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">
                {moment(r.checked_in_at).format("h:mm A")}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}