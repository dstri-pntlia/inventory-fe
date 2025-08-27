import { LoginForm } from "@/components/auth/LoginForm";
import Link from "next/link";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-700 to-white">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-10 space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-800">Sign In</h1>
            <p className="text-gray-500 text-sm">
              Please login to your account
            </p>
          </div>

          <LoginForm />

          <div className="text-center">
            <Link
              href="/register"
              className="text-sm text-indigo-600 font-medium hover:underline"
            >
              Don&apos;t have an account? Register
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
