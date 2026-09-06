"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setCurrentSiteAction } from "@/lib/actions/site";
import { Select } from "@/components/ui/select";

type SiteOption = { id: string; name: string };

export function SiteSwitcher({ sites, currentId }: { sites: SiteOption[]; currentId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <Select
      value={currentId}
      disabled={pending}
      onChange={(e) => {
        const siteId = e.target.value;
        start(async () => {
          await setCurrentSiteAction(siteId);
          router.refresh();
        });
      }}
    >
      {sites.map((s) => (
        <option key={s.id} value={s.id}>
          {s.name}
        </option>
      ))}
    </Select>
  );
}
