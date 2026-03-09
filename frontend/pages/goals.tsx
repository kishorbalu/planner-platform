import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Badge from "@/components/ui/Badge";
import { goalsApi } from "@/services/api";
import { Plus, X, CheckCircle } from "lucide-react";
import { format } from "date-fns";

export default function GoalsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", target_date: "" });

  const { data: goals = [] } = useQuery({
    queryKey: ["goals"],
    queryFn: () => goalsApi.list().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: unknown) => goalsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["goals"] });
      setShowForm(false);
      setForm({ title: "", description: "", target_date: "" });
    },
  });

  const completeMutation = useMutation({
    mutationFn: (id: string) => goalsApi.update(id, { status: "completed" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["goals"] }),
  });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Goals</h1>
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Goal"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6 space-y-3">
          <Input
            label="Goal title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="What do you want to achieve?"
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Optional details"
          />
          <Input
            label="Target date"
            type="date"
            value={form.target_date}
            onChange={(e) => setForm({ ...form, target_date: e.target.value })}
          />
          <Button
            onClick={() => createMutation.mutate(form)}
            disabled={!form.title || createMutation.isPending}
          >
            Create Goal
          </Button>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {goals.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center col-span-2">No goals yet. Dream big!</p>
        ) : (
          goals.map((goal: Record<string, unknown>) => (
            <Card key={goal.id as string}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{goal.title as string}</h3>
                <Badge label={goal.status as string} />
              </div>
              {goal.description && (
                <p className="text-sm text-gray-500 mb-3">{goal.description as string}</p>
              )}
              {goal.target_date && (
                <p className="text-xs text-gray-400 mb-3">
                  Target: {format(new Date(goal.target_date as string), "MMM d, yyyy")}
                </p>
              )}
              {goal.status === "active" && (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => completeMutation.mutate(goal.id as string)}
                >
                  <CheckCircle className="w-4 h-4" />
                  Mark complete
                </Button>
              )}
            </Card>
          ))
        )}
      </div>
    </Layout>
  );
}
