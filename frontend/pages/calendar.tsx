import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { calendarApi } from "@/services/api";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, isToday } from "date-fns";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import clsx from "clsx";

export default function CalendarPage() {
  const qc = useQueryClient();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", start_time: "", end_time: "" });

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);

  const { data: events = [] } = useQuery({
    queryKey: ["calendar", currentMonth],
    queryFn: () =>
      calendarApi.events(monthStart.toISOString(), monthEnd.toISOString()).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: unknown) => calendarApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["calendar"] });
      setShowForm(false);
      setForm({ title: "", start_time: "", end_time: "" });
    },
  });

  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = monthStart.getDay();

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>
            <ChevronLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">
            {format(currentMonth, "MMMM yyyy")}
          </h1>
          <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>
            <ChevronRight className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "Add Event"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 space-y-3">
          <Input
            label="Event title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <div className="flex gap-3">
            <Input
              label="Start time"
              type="datetime-local"
              value={form.start_time}
              onChange={(e) => setForm({ ...form, start_time: e.target.value })}
            />
            <Input
              label="End time"
              type="datetime-local"
              value={form.end_time}
              onChange={(e) => setForm({ ...form, end_time: e.target.value })}
            />
          </div>
          <Button
            onClick={() => createMutation.mutate(form)}
            disabled={!form.title || !form.start_time || createMutation.isPending}
          >
            Create Event
          </Button>
        </Card>
      )}

      <Card>
        {/* Day headers */}
        <div className="grid grid-cols-7 mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="text-xs font-medium text-gray-400 text-center py-2">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: startPad }).map((_, i) => <div key={`pad-${i}`} />)}
          {days.map((day) => {
            const dayEvents = events.filter((e: { start_time: string }) =>
              isSameDay(new Date(e.start_time), day)
            );
            return (
              <div
                key={day.toISOString()}
                className={clsx(
                  "min-h-[60px] p-1 rounded-lg border",
                  isToday(day) ? "border-primary-400 bg-primary-50" : "border-transparent hover:bg-gray-50"
                )}
              >
                <p className={clsx("text-xs font-medium mb-1 text-center", isToday(day) ? "text-primary-700" : "text-gray-600")}>
                  {format(day, "d")}
                </p>
                {dayEvents.slice(0, 2).map((ev: { title: string }, i: number) => (
                  <div key={i} className="text-xs bg-primary-100 text-primary-700 rounded px-1 py-0.5 truncate mb-0.5">
                    {ev.title}
                  </div>
                ))}
                {dayEvents.length > 2 && (
                  <p className="text-xs text-gray-400">+{dayEvents.length - 2} more</p>
                )}
              </div>
            );
          })}
        </div>
      </Card>
    </Layout>
  );
}
