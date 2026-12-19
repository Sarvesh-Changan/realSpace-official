import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { PricingTabsClient } from "./_components/PricingTabsClient";

const componentKeys = ["kitchen", "living_room", "bedroom", "bathroom"] as const;
type ComponentKey = (typeof componentKeys)[number];
const tierKeys = ["STANDARD", "PREMIUM", "LUXURY"] as const;
type TierKey = (typeof tierKeys)[number];

function isComponentKey(value: string): value is ComponentKey {
  return componentKeys.some((key) => key === value);
}

function isTierKey(value: string): value is TierKey {
  return tierKeys.some((key) => key === value);
}

export default async function AdminPricingPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  const [rawBhkOptions, rawDefaults, rawComponentPricing] = await Promise.all([
    prisma.pricingOption.findMany({
      where: { groupKey: "bhk_type" },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.bhkRoomDefault.findMany(),
    prisma.componentPricing ? prisma.componentPricing.findMany() : Promise.resolve([]),
  ]);

  const bhkOptions = rawBhkOptions
    .filter((bhk) => bhk.label !== "Commercial & Others")
    .map((bhk) => ({
      id: bhk.id,
      label: bhk.label,
    }));

  const initialDefaults = rawDefaults.map((d) => ({
    id: d.id,
    bhkOptionId: d.bhkOptionId,
    roomGroupKey: d.roomGroupKey,
    defaultQty: d.defaultQty,
    minQty: d.minQty,
    maxQty: d.maxQty,
    isFixedFloor: d.isFixedFloor,
  }));

  const componentPricing = rawComponentPricing
    .filter((cp) => isComponentKey(cp.componentKey) && isTierKey(cp.tier))
    .map((cp) => ({
      id: cp.id,
      serviceType: cp.serviceType === "CONSULTANCY" ? "CONSULTANCY" as const : "TURNKEY" as const,
      componentKey: cp.componentKey as ComponentKey,
      tier: cp.tier as TierKey,
      pricePerUnit: Number(cp.pricePerUnit),
      isActive: cp.isActive,
    }));

  return (
    <div className="space-y-6">
      <PricingTabsClient
        bhkOptions={bhkOptions}
        initialDefaults={initialDefaults}
        componentPricing={componentPricing}
      />
    </div>
  );
}

