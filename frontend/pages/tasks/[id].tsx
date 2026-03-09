import { useRouter } from "next/router";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { tasksApi } from "@/services/api";
import { format } from "date-fns";
import { useTimer } from "@/hooks/useTimer";
import Button from "@/components/ui/Button";

export default function TaskDetailPage() {
  const router = useRouter();
  const id = router.query.id as string;

  const { data: task } = useQuery({
    queryKey: ["task", id],
    queryFn: () => tasksApi.list().then((r) => r.data.find((t: { id: string }) => t.id === id)),
    enabled: !!id,
  });

  const timer = useTimer(id || "");

  if (!task) return <Layout><div className="text-gray-400">Loading...</div></Layout>;

  return (
    <Layout>
      <button onClick={() => router.back()} className="text-sm text-gray-500 hover:text-gray-800 mb-4">
        ← Back to tasks
      </button>
      <Card>
        <div className="flex items-start justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">{task.title}</h1>
          <div className="flex gap-2">
            <Badge label={task.priority} />
            <Badge label={task.status} />
          </div>
        </div>

        {task.description && <p className="text-gray-600 mb-4">{task.description}</p>}
        {task.due_date && (
          <p className="text-sm text-gray-400 mb-6">
            Due: {format(new Date(task.due_date), "MMMM d, yyyy h:mm a")}
          </p>
        )}

        {/* Timer section */}
        <div className="border-t border-gray-100 pt-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-3">Time Tracker</h2>
          <div className="flex items-center gap-4">
            <span className="text-3xl font-mono text-gray-800">{timer.formatted}</span>
            <div className="flex gap-2">
              {!timer.running ? (
                <Button onClick={timer.start} size="sm">Start</Button>
              ) : (
                <Button onClick={timer.stop} size="sm" variant="danger">Stop</Button>
              )}
              <Button onClick={timer.reset} size="sm" variant="secondary">Reset</Button>
            </div>
          </div>
        </div>
      </Card>
    </Layout>
  );
}
