import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import TaskCard from "@/components/tasks/TaskCard";
import TaskForm from "@/components/tasks/TaskForm";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { tasksApi } from "@/services/api";
import { Plus, X } from "lucide-react";

export default function TasksPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState<string | undefined>(undefined);

  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks", filter],
    queryFn: () => tasksApi.list(filter).then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: unknown) => tasksApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tasks"] });
      setShowForm(false);
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => tasksApi.update(id, { status: "completed" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Task"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <TaskForm
            onSubmit={(data) => createMutation.mutate(data)}
            loading={createMutation.isPending}
          />
        </Card>
      )}

      {/* Filters */}
      <div className="flex gap-2 mb-4">
        {[undefined, "pending", "completed"].map((s) => (
          <button
            key={String(s)}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === s
                ? "bg-primary-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {s === undefined ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {tasks.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">No tasks found.</p>
        ) : (
          tasks.map((task: Record<string, unknown>) => (
            <TaskCard
              key={task.id as string}
              task={task as Parameters<typeof TaskCard>[0]["task"]}
              onComplete={(id) => completeMutation.mutate(id)}
              onDelete={(id) => deleteMutation.mutate(id)}
            />
          ))
        )}
      </div>
    </Layout>
  );
}
