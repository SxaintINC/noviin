import type { ReactNode } from "react";

import { PageHeader, type Crumb } from "@/components/ui/PageHeader";

// Screen header used by every console page. Delegates to the shared
// PageHeader (breadcrumb · serif title · subtitle · primary action).
export function PageHead({
  title,
  description,
  actions,
  trail,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  trail?: Crumb[];
}) {
  return <PageHeader trail={trail} title={title} description={description} actions={actions} />;
}
