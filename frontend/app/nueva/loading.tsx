import { FormPageSkeleton } from "@/components/FormPageSkeleton";

export default function Loading() {
  return (
    <FormPageSkeleton
      title="Nueva observación"
      backHref="/"
      backLabel="Volver al inicio"
    />
  );
}