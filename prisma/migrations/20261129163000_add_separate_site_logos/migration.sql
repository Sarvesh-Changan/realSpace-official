ALTER TABLE "SiteSettings"
ADD COLUMN "navbarLogoUrl" TEXT,
ADD COLUMN "navbarLogoPublicId" TEXT,
ADD COLUMN "footerLogoUrl" TEXT,
ADD COLUMN "footerLogoPublicId" TEXT;

UPDATE "SiteSettings"
SET "navbarLogoUrl" = "logoUrl",
    "navbarLogoPublicId" = "logoPublicId",
    "footerLogoUrl" = "logoUrl",
    "footerLogoPublicId" = "logoPublicId"
WHERE "logoUrl" IS NOT NULL OR "logoPublicId" IS NOT NULL;

UPDATE "SiteSettings"
SET "logoUrl" = NULL,
    "logoPublicId" = NULL
WHERE "logoUrl" IS NOT NULL OR "logoPublicId" IS NOT NULL;

ALTER TABLE "ReraSettings"
ADD COLUMN "navbarLogoUrl" TEXT,
ADD COLUMN "navbarLogoPublicId" TEXT,
ADD COLUMN "footerLogoUrl" TEXT,
ADD COLUMN "footerLogoPublicId" TEXT;
