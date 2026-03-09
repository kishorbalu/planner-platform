import { useAuth } from "@/hooks/useAuth";
import Layout from "@/components/layout/Layout";
import Card from "@/components/ui/Card";

export default function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Settings</h1>
      <Card>
        <h2 className="font-semibold text-gray-800 mb-4">Account</h2>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="font-medium">Name</span>
            <span>{user?.name}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="font-medium">Email</span>
            <span>{user?.email}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="font-medium">Timezone</span>
            <span>{user?.timezone}</span>
          </div>
        </div>
        <button
          onClick={logout}
          className="mt-6 text-sm text-red-500 hover:text-red-700 font-medium transition-colors"
        >
          Sign out
        </button>
      </Card>
    </Layout>
  );
}
