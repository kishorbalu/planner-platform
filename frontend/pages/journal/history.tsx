import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import { journalApi } from "@/services/api";
import { format } from "date-fns";

export default function JournalHistoryPage() {
  const { data: entries = [] } = useQuery({
    queryKey: ["journal"],
    queryFn: () => journalApi.list().then((r) => r.data),
  });

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Journal History</h1>
      {entries.length === 0 ? (
        <p className="text-gray-400 text-sm py-8 text-center">No journal entries yet.</p>
      ) : (
        <div className="space-y-4">
          {entries.map((entry: Record<string, unknown>) => (
            <Card key={entry.id as string}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-sm text-gray-400">
                  {format(new Date(entry.date as string), "MMMM d, yyyy")}
                </span>
                {entry.mood && <Badge label={entry.mood as string} />}
              </div>
              <p className="text-gray-700 whitespace-pre-wrap">{entry.content as string}</p>
            </Card>
          ))}
        </div>
      )}
    </Layout>
  );
}
