import { format } from "date-fns";
import { CheckCircle, Circle, Trash2, Clock } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { useTimer } from "@/hooks/useTimer";

interface Task {
  id: string;
  title: string;
  description?: string;
  due_date?: string;
  priority: string;
  status: string;
}

interface Props {
  task: Task;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TaskCard({ task, onComplete, onDelete }: Props) {
  const timer = useTimer(task.id);

  return (
    <div className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
      <button
        onClick={() => onComplete(task.id)}
        className="mt-0.5 text-gray-400 hover:text-green-500 transition-colors"
        aria-label="Toggle complete"
      >
        {task.status === "completed" ? (
          <CheckCircle className="w-5 h-5 text-green-500" />
        ) : (
          <Circle className="w-5 h-5" />
        )}
      </button>

      <div className="flex-1 min-w-0">
        <p className={`font-medium text-gray-800 ${task.status === "completed" ? "line-through text-gray-400" : ""}`}>
          {task.title}
        </p>
        {task.description && (
          <p className="text-sm text-gray-500 mt-0.5 truncate">{task.description}</p>
        )}
        <div className="flex items-center gap-2 mt-2">
          <Badge label={task.priority} />
          <Badge label={task.status} />
          {task.due_date && (
            <span className="text-xs text-gray-400">
              {format(new Date(task.due_date), "MMM d, yyyy")}
            </span>
          )}
        </div>
      </div>

      {/* Timer */}
      <div className="flex items-center gap-1.5">
        <span className="text-xs font-mono text-gray-500">{timer.formatted}</span>
        {timer.running ? (
          <button
            onClick={timer.stop}
            className="text-red-400 hover:text-red-600 transition-colors"
            title="Stop timer"
          >
            <Clock className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={timer.start}
            className="text-gray-400 hover:text-primary-600 transition-colors"
            title="Start timer"
          >
            <Clock className="w-4 h-4" />
          </button>
        )}
      </div>

      <button
        onClick={() => onDelete(task.id)}
        className="text-gray-300 hover:text-red-500 transition-colors"
        aria-label="Delete task"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  );
}
