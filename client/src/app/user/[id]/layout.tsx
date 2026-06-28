import { Suspense } from "react";
import EditorzzzLoader from "@/components/EditorzzzLoader";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <Suspense fallback={<EditorzzzLoader />}>
        {children}
      </Suspense>
  );
}