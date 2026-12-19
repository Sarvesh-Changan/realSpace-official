export interface RoomConstraint {
  defaultQty: number;
  minQty: number;
  maxQty: number | null;
  isFixedFloor: boolean;
}

export interface ActiveRoomType {
  key: string;
  groupKeys: string[];
  label: string;
}

export interface QuoteState {
  serviceType: 'TURNKEY' | 'CONSULTANCY' | '';
  isCommercialFlow?: boolean;
  businessType?: string;
  approxAreaSqft?: number;
  description?: string;
  budgetRangeLabel?: string;
  bhkType: string;
  rooms: Record<string, number>;
  roomConstraints?: Record<string, RoomConstraint>;
  spaceDescription?: string;
  requirements: {
    interior: boolean;
    exterior: boolean;
  };
  packageTier: string;
  contact: {
    name: string;
    phone: string;
    email: string;
    region: string;
    city: string;
    locality: string;
    requirements: string;
    verifiedToken?: string;
    websiteUrl?: string; // Honeypot field
  };
}

export interface QuoteBreakdownItem {
  label: string;
  amount: number;
}

export interface QuoteCalculationResult {
  estimatedBudget?: number | null;
  estimatedBudgetLow: number | null;
  estimatedBudgetHigh: number | null;
  breakdown: QuoteBreakdownItem[];
  leadId?: string;
}

