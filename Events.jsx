import { db } from "@/api/base44Client";

import { useQuery } from "@tanstack/react-query";

import { Calendar, MapPin, Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import moment from "moment";

const typeColors = {
  meeting: "bg-primary/10 text-primary",
  competition: "bg-accent/10 text-accent",
  social: "bg-chart-4/20 text-chart-4",
  fundraiser: "bg-chart-5/20 text-chart-5",
  other: "bg-muted text-muted-foreground",
};

export default function Events() {
  const { data: events = [], isLoading } = useQuery({
    queryKey: ["events"],
    queryFn: () => db.entities.Event.list("-date"),
  });

  const upcoming = events.filter(e => moment(e.date).isSameOrAfter(moment(), "day"));
  const past = events.filter(e => moment(e.date).isBefore(moment(), "day"));

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-12">
        <h1 className="font-display text-4xl font-bold text-foreground">Events</h1>
        <div className="w-16 h-1 bg-accent mt-4 rounded-full" />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
        </div>
      ) : events.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border rounded-2xl">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="font-heading text-lg font-semibold text-foreground">No events yet</h3>
          <p className="text-muted-foreground mt-1">Check back soon for upcoming meetings and competitions!</p>
        </div>
      ) : (
        <div className="space-y-10">
          {upcoming.length > 0 && (
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4">Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h2 className="font-heading text-xl font-bold text-foreground mb-4 text-muted-foreground">Past Events</h2>
              <div className="space-y-3 opacity-70">
                {past.map((e) => (
                  <EventCard key={e.id} event={e} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EventCard({ event }) {
  return (
    <div className="flex gap-4 p-5 bg-card border border-border rounded-xl hover:border-primary/20 transition-colors">
      <div className="text-center shrink-0 w-14">
        <div className="text-xs font-semibold text-primary uppercase">
          {moment(event.date).format("MMM")}
        </div>
        <div className="text-2xl font-bold text-foreground">
          {moment(event.date).format("D")}
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-heading font-semibold text-foreground">{event.title}</h3>
          <Badge variant="secondary" className={`shrink-0 text-xs ${typeColors[event.type] || typeColors.other}`}>
            {event.type}
          </Badge>
        </div>
        {event.description && (
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{event.description}</p>
        )}
        <div className="flex flex-wrap gap-3 mt-2 text-xs text-muted-foreground">
          {event.time && (
            <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {event.time}</span>
          )}
          {event.location && (
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.location}</span>
          )}
        </div>
      </div>
    </div>
  );
}
