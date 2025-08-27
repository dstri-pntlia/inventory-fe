import Sidebar from "@/components/layout/SideBar";
import ProductTable from "@/components/products/ProductTable";

export default function ProductPage() {
  return (
    <Sidebar>
      <main className="p-6">
        <div className="bg-white p-6 rounded-2xl shadow-lg border max-w-7xl mx-auto">
          <ProductTable />
        </div>
      </main>
    </Sidebar>
  );
}
