import { RegisterForm } from "@/components/auth/RegisterForm";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register | Todo App",
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-700 to-white px-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-md border">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
          <p className="text-sm text-gray-500 mt-1">
            Join and manage your tasks easily
          </p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
