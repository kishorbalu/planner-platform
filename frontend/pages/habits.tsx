import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import HabitRow from "@/components/habits/HabitRow";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { habitsApi } from "@/services/api";
import { Plus, X } from "lucide-react";

export default function HabitsPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [frequency, setFrequency] = useState("daily");

  const { data: habits = [] } = useQuery({
    queryKey: ["habits"],
    queryFn: () => habitsApi.list().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: unknown) => habitsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["habits"] });
      setShowForm(false);
      setName("");
    },
  });

  const checkMutation = useMutation({
    mutationFn: ({ id, completed }: { id: string; completed: boolean }) =>
      habitsApi.check(id, { completed }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["habits"] }),
  });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Habits</h1>
        <Button onClick={() => setShowForm((v) => !v)} size="sm">
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {showForm ? "Cancel" : "New Habit"}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-6">
          <div className="flex gap-3 items-end">
            <Input
              label="Habit name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Morning run"
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">Frequency</label>
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
              >
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </div>
            <Button
              onClick={() => createMutation.mutate({ name, frequency })}
              disabled={!name || createMutation.isPending}
            >
              Add
            </Button>
          </div>
        </Card>
      )}

      <div className="space-y-2">
        {habits.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">No habits yet. Build your first habit!</p>
        ) : (
          habits.map((habit: Record<string, unknown>) => (
            <HabitRow
              key={habit.id as string}
              habit={habit as Parameters<typeof HabitRow>[0]["habit"]}
              onCheck={(id, completed) => checkMutation.mutate({ id, completed })}
            />
          ))
        )}
      </div>
    </Layout>
  );
}
