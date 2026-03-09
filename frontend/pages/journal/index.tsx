import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { journalApi } from "@/services/api";
import { BookOpen, Plus, X } from "lucide-react";
import Link from "next/link";

const MOODS = ["happy", "neutral", "sad", "stressed"] as const;

export default function JournalPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<string>("");
  const [promptId, setPromptId] = useState<string | null>(null);

  const { data: prompt } = useQuery({
    queryKey: ["daily-prompt"],
    queryFn: () => journalApi.dailyPrompt().then((r) => r.data),
  });

  const createMutation = useMutation({
    mutationFn: (data: unknown) => journalApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["journal"] });
      setShowForm(false);
      setContent("");
      setMood("");
    },
  });

  const handleSubmit = () => {
    createMutation.mutate({
      content,
      mood: mood || undefined,
      prompt_id: promptId || undefined,
    });
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Journal</h1>
        <div className="flex gap-2">
          <Link href="/journal/history">
            <Button variant="secondary" size="sm">
              <BookOpen className="w-4 h-4" />
              History
            </Button>
          </Link>
          <Button onClick={() => setShowForm((v) => !v)} size="sm">
            {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showForm ? "Cancel" : "Write Entry"}
          </Button>
        </div>
      </div>

      {/* Daily Prompt */}
      {prompt && (
        <Card className="mb-6 bg-primary-50 border-primary-100">
          <p className="text-xs font-medium text-primary-600 uppercase tracking-wide mb-1">
            Today&apos;s Prompt — {prompt.category}
          </p>
          <p className="text-gray-700">{prompt.prompt_text}</p>
          {showForm && (
            <button
              onClick={() => setPromptId(prompt.id)}
              className={`mt-2 text-xs font-medium px-2 py-1 rounded-full transition-colors ${
                promptId === prompt.id
                  ? "bg-primary-600 text-white"
                  : "bg-white text-primary-600 border border-primary-300"
              }`}
            >
              {promptId === prompt.id ? "✓ Using this prompt" : "Use this prompt"}
            </button>
          )}
        </Card>
      )}

      {/* New Entry Form */}
      {showForm && (
        <Card className="mb-6">
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-700 mb-2 block">How are you feeling?</label>
            <div className="flex gap-2">
              {MOODS.map((m) => (
                <button
                  key={m}
                  onClick={() => setMood(mood === m ? "" : m)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors capitalize ${
                    mood === m ? "bg-primary-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
            rows={8}
            placeholder="Write your thoughts..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="mt-3 flex justify-end">
            <Button onClick={handleSubmit} disabled={!content || createMutation.isPending}>
              {createMutation.isPending ? "Saving..." : "Save Entry"}
            </Button>
          </div>
        </Card>
      )}

      {!showForm && (
        <Card className="text-center py-12">
          <BookOpen className="w-12 h-12 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400">Click &quot;Write Entry&quot; to start journaling</p>
        </Card>
      )}
    </Layout>
  );
}
