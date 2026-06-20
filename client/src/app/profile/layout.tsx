import { Suspense } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import EditorzzzLoader from "@/components/EditorzzzLoader";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <Suspense fallback={<EditorzzzLoader />}>
        {children}
      </Suspense>
    </ProtectedRoute>
  );
}