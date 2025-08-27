import Sidebar from "@/components/layout/SideBar";
import OrderTable from "@/components/orders/OrderTable";

export default function OrderPage() {
  return (
    <Sidebar>
      <main className="p-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border max-w-7xl mx-auto">
          <OrderTable />
        </div>
      </main>
    </Sidebar>
  );
}
