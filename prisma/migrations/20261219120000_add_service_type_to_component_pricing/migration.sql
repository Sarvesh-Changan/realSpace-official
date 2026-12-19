ALTER TABLE "ComponentPricing"
ADD COLUMN "serviceType" TEXT NOT NULL DEFAULT 'TURNKEY';

DROP INDEX "ComponentPricing_componentKey_tier_key";

CREATE UNIQUE INDEX "ComponentPricing_serviceType_componentKey_tier_key"
ON "ComponentPricing"("serviceType", "componentKey", "tier");

DELETE FROM "ComponentPricing"
WHERE "tier" = 'BUDGET';

INSERT INTO "ComponentPricing" (
  "id", "serviceType", "componentKey", "tier", "pricePerUnit", "isActive", "createdAt", "updatedAt"
)
SELECT
  'consultancy_' || "id", 'CONSULTANCY', "componentKey", "tier", "pricePerUnit", "isActive", CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
FROM "ComponentPricing"
WHERE "serviceType" = 'TURNKEY' AND "tier" <> 'BUDGET'
ON CONFLICT ("serviceType", "componentKey", "tier") DO NOTHING;
