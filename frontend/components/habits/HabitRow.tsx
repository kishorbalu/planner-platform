import { Flame, Check } from "lucide-react";

interface Habit {
  id: string;
  name: string;
  frequency: string;
  streak: number;
  entries: { date: string; completed: boolean }[];
}

interface Props {
  habit: Habit;
  onCheck: (id: string, completed: boolean) => void;
}

export default function HabitRow({ habit, onCheck }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const todayEntry = habit.entries.find((e) => e.date === today);
  const isDone = todayEntry?.completed ?? false;

  return (
    <div className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg">
      <button
        onClick={() => onCheck(habit.id, !isDone)}
        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${
          isDone
            ? "bg-green-500 border-green-500 text-white"
            : "border-gray-300 text-transparent hover:border-green-400"
        }`}
      >
        <Check className="w-4 h-4" />
      </button>
      <div className="flex-1">
        <p className="font-medium text-gray-800">{habit.name}</p>
        <p className="text-xs text-gray-400 capitalize">{habit.frequency}</p>
      </div>
      <div className="flex items-center gap-1 text-orange-500">
        <Flame className="w-4 h-4" />
        <span className="text-sm font-semibold">{habit.streak}</span>
      </div>
    </div>
  );
}
