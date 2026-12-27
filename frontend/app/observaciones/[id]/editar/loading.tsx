import { FormPageSkeleton } from "@/components/FormPageSkeleton";

export default function Loading() {
  return (
    <FormPageSkeleton
      title="Editar observación"
      backHref="/perfil"
      backLabel="Volver a mi perfil"
    />
  );
}