import clsx from "clsx";

const colorMap: Record<string, string> = {
  low: "bg-green-100 text-green-700",
  medium: "bg-yellow-100 text-yellow-700",
  high: "bg-red-100 text-red-700",
  pending: "bg-gray-100 text-gray-600",
  completed: "bg-green-100 text-green-700",
  active: "bg-blue-100 text-blue-700",
  happy: "bg-yellow-100 text-yellow-700",
  neutral: "bg-gray-100 text-gray-600",
  sad: "bg-blue-100 text-blue-700",
  stressed: "bg-red-100 text-red-700",
};

export default function Badge({ label }: { label: string }) {
  return (
    <span
      className={clsx(
        "inline-block px-2 py-0.5 rounded-full text-xs font-medium",
        colorMap[label] ?? "bg-gray-100 text-gray-600"
      )}
    >
      {label}
    </span>
  );
}
