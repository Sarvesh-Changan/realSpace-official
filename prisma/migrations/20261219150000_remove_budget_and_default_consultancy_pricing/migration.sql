DELETE FROM "ComponentPricing"
WHERE "tier" = 'BUDGET';

INSERT INTO "ComponentPricing" (
  "id", "serviceType", "componentKey", "tier", "pricePerUnit", "isActive", "createdAt", "updatedAt"
)
VALUES
  ('consultancy_default_kitchen_standard', 'CONSULTANCY', 'kitchen', 'STANDARD', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_kitchen_premium', 'CONSULTANCY', 'kitchen', 'PREMIUM', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_kitchen_luxury', 'CONSULTANCY', 'kitchen', 'LUXURY', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_living_room_standard', 'CONSULTANCY', 'living_room', 'STANDARD', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_living_room_premium', 'CONSULTANCY', 'living_room', 'PREMIUM', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_living_room_luxury', 'CONSULTANCY', 'living_room', 'LUXURY', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bedroom_standard', 'CONSULTANCY', 'bedroom', 'STANDARD', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bedroom_premium', 'CONSULTANCY', 'bedroom', 'PREMIUM', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bedroom_luxury', 'CONSULTANCY', 'bedroom', 'LUXURY', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bathroom_standard', 'CONSULTANCY', 'bathroom', 'STANDARD', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bathroom_premium', 'CONSULTANCY', 'bathroom', 'PREMIUM', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
  ('consultancy_default_bathroom_luxury', 'CONSULTANCY', 'bathroom', 'LUXURY', 0, TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT ("serviceType", "componentKey", "tier") DO UPDATE
SET "pricePerUnit" = 0,
    "updatedAt" = CURRENT_TIMESTAMP;

CREATE TYPE "PricingTier_new" AS ENUM ('STANDARD', 'PREMIUM', 'LUXURY');

ALTER TABLE "ComponentPricing"
ALTER COLUMN "tier" TYPE "PricingTier_new"
USING ("tier"::text::"PricingTier_new");

DROP TYPE "PricingTier";

ALTER TYPE "PricingTier_new" RENAME TO "PricingTier";
