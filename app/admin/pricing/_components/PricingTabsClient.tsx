"use client";

import React, { useState } from "react";
import { Sliders, LayoutGrid } from "lucide-react";
import BhkRoomDefaultsEditor, {
  type BhkOptionData,
  type BhkRoomDefaultData,
} from "./BhkRoomDefaultsEditor";
import {
  ComponentPricingMatrixEditor,
  type ComponentPricingRecord,
} from "./ComponentPricingMatrixEditor";

interface PricingTabsClientProps {
  bhkOptions: BhkOptionData[];
  initialDefaults: BhkRoomDefaultData[];
  componentPricing: ComponentPricingRecord[];
}

export function PricingTabsClient({
  bhkOptions,
  initialDefaults,
  componentPricing,
}: PricingTabsClientProps) {
  const [activeTab, setActiveTab] = useState<"turnkey" | "consultancy" | "defaults">("turnkey");

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#E8E2DA] pb-1">
        <button
          onClick={() => setActiveTab("turnkey")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === "turnkey"
              ? "border-[#C8A96A] text-[#1C1C1C]"
              : "border-transparent text-[#6D6A66] hover:text-[#1C1C1C]"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Turnkey Solutions Pricing
        </button>
        <button
          onClick={() => setActiveTab("consultancy")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === "consultancy"
              ? "border-[#C8A96A] text-[#1C1C1C]"
              : "border-transparent text-[#6D6A66] hover:text-[#1C1C1C]"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          Consultancy Solutions Pricing
        </button>
        <button
          onClick={() => setActiveTab("defaults")}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
            activeTab === "defaults"
              ? "border-[#C8A96A] text-[#1C1C1C]"
              : "border-transparent text-[#6D6A66] hover:text-[#1C1C1C]"
          }`}
        >
          <Sliders className="w-4 h-4" />
          BHK Room Defaults
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "turnkey" && (
        <ComponentPricingMatrixEditor serviceType="TURNKEY" initialPricing={componentPricing} />
      )}

      {activeTab === "consultancy" && (
        <ComponentPricingMatrixEditor serviceType="CONSULTANCY" initialPricing={componentPricing} />
      )}

      {activeTab === "defaults" && (
        <BhkRoomDefaultsEditor
          bhkOptions={bhkOptions}
          initialDefaults={initialDefaults}
        />
      )}
    </div>
  );
}


