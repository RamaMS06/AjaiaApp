import { Brand } from "@/components/Brand";
import { Spinner } from "@/components/ui/spinner";

type PageLoadingProps = {
  label: string;
};

export function PageLoading({ label }: PageLoadingProps) {
  return (
    <div role="status" className="flex flex-1 flex-col items-center justify-center gap-4 p-10">
      <Brand size="lg" showName={false} />
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Spinner /> {label}
      </p>
    </div>
  );
}
