import Sidebar from "@/components/layout/SideBar";
import Dashboard from "@/components/dashboard/dashboard"

export default function DashboardPage() {
    return (
        <Sidebar>
          <main className="p-6">
                <div className="bg-white p-6 rounded-2xl shadow-lg border max-w-7xl mx-auto">
                  <Dashboard />
                </div>
            </main>
        </Sidebar>
    )
}