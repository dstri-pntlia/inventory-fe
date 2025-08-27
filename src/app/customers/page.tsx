import Sidebar from "@/components/layout/SideBar";
import CustomerTable from "@/components/customers/CustomerTable";

export default function CustomerPage() {
  return (
    <Sidebar>
      <main className="p-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border max-w-7xl mx-auto">
          <CustomerTable />
        </div>
      </main>
    </Sidebar>
  );
}
