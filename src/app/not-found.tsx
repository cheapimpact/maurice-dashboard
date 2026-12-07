import { PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui";

export default function NotFound() {
  return (
    <PageHeader
      title="Page not found"
      description="This page doesn't exist. Check the address or head back Home."
      actions={
        <Button href="/" icon="home">
          Go Home
        </Button>
      }
    />
  );
}
