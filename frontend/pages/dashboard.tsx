import { useQuery } from "@tanstack/react-query";
import { CheckSquare, Clock, TrendingUp, Target } from "lucide-react";
import Layout from "@/components/layout/Layout";
import StatCard from "@/components/dashboard/StatCard";
import TaskCard from "@/components/tasks/TaskCard";
import Card from "@/components/ui/Card";
import { dashboardApi, tasksApi } from "@/services/api";

function formatSeconds(s: number) {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${h}h ${m}m`;
}

export default function DashboardPage() {
  const { data, refetch } = useQuery({
    queryKey: ["dashboard"],
    queryFn: () => dashboardApi.get().then((r) => r.data),
  });

  const handleComplete = async (id: string) => {
    await tasksApi.update(id, { status: "completed" });
    refetch();
  };

  const handleDelete = async (id: string) => {
    await tasksApi.delete(id);
    refetch();
  };

  if (!data) return <Layout><div className="text-gray-400">Loading...</div></Layout>;

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          title="Today's Tasks"
          value={data.todays_tasks.length}
          icon={<CheckSquare className="w-5 h-5" />}
        />
        <StatCard
          title="Overdue"
          value={data.overdue_tasks.length}
          subtitle="Need attention"
          icon={<Target className="w-5 h-5" />}
        />
        <StatCard
          title="Time Tracked"
          value={formatSeconds(data.time_tracked_today_seconds)}
          subtitle="Today"
          icon={<Clock className="w-5 h-5" />}
        />
        <StatCard
          title="Weekly Progress"
          value={`${data.weekly_tasks_completed}/${data.weekly_tasks_total}`}
          subtitle="Tasks completed"
          icon={<TrendingUp className="w-5 h-5" />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Tasks */}
        <Card>
          <h2 className="font-semibold text-gray-800 mb-4">Today&apos;s Tasks</h2>
          {data.todays_tasks.length === 0 ? (
            <p className="text-gray-400 text-sm">No tasks due today.</p>
          ) : (
            <div className="space-y-2">
              {data.todays_tasks.map((task: Record<string, unknown>) => (
                <TaskCard
                  key={task.id as string}
                  task={task as Parameters<typeof TaskCard>[0]["task"]}
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </Card>

        {/* Habit Streaks */}
        <Card>
          <h2 className="font-semibold text-gray-800 mb-4">Habit Streaks</h2>
          {data.habit_streaks.length === 0 ? (
            <p className="text-gray-400 text-sm">No habits yet. Add some habits!</p>
          ) : (
            <div className="space-y-2">
              {data.habit_streaks.map((h: { id: string; name: string; streak: number }) => (
                <div key={h.id} className="flex items-center justify-between py-2">
                  <span className="text-sm text-gray-700">{h.name}</span>
                  <span className="text-sm font-semibold text-orange-500">🔥 {h.streak} days</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Daily Prompt */}
        {data.daily_prompt && (
          <Card className="lg:col-span-2">
            <p className="text-xs font-medium text-primary-600 uppercase tracking-wide mb-2">
              Daily Journal Prompt — {data.daily_prompt.category}
            </p>
            <p className="text-gray-700 text-lg">{data.daily_prompt.prompt_text}</p>
          </Card>
        )}

        {/* Overdue Tasks */}
        {data.overdue_tasks.length > 0 && (
          <Card className="lg:col-span-2">
            <h2 className="font-semibold text-red-600 mb-4">Overdue Tasks</h2>
            <div className="space-y-2">
              {data.overdue_tasks.map((task: Record<string, unknown>) => (
                <TaskCard
                  key={task.id as string}
                  task={task as Parameters<typeof TaskCard>[0]["task"]}
                  onComplete={handleComplete}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </Card>
        )}
      </div>
    </Layout>
  );
}
