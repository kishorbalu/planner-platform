import { useForm } from "react-hook-form";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

interface TaskFormData {
  title: string;
  description?: string;
  due_date?: string;
  priority: "low" | "medium" | "high";
}

interface Props {
  onSubmit: (data: TaskFormData) => void;
  loading?: boolean;
}

export default function TaskForm({ onSubmit, loading }: Props) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<TaskFormData>({
    defaultValues: { priority: "medium" },
  });

  const submit = (data: TaskFormData) => {
    onSubmit(data);
    reset();
  };

  return (
    <form onSubmit={handleSubmit(submit)} className="space-y-3">
      <Input
        label="Title"
        placeholder="Task title"
        error={errors.title?.message}
        {...register("title", { required: "Title is required" })}
      />
      <Input label="Description" placeholder="Optional description" {...register("description")} />
      <div className="flex gap-3">
        <Input label="Due date" type="datetime-local" {...register("due_date")} />
        <div className="flex flex-col gap-1">
          <label className="text-sm font-medium text-gray-700">Priority</label>
          <select
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            {...register("priority")}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Adding..." : "Add Task"}
      </Button>
    </form>
  );
}
