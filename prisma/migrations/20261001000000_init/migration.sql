-- CreateEnum
CREATE TYPE "DocumentStatus" AS ENUM ('draft', 'approved');

CREATE TABLE "customers" (
    "id" SERIAL NOT NULL,
    "name_raw" TEXT NOT NULL,
    "name_normalized" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "documents" (
    "id" SERIAL NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "source_filename" TEXT NOT NULL,
    "upload_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "DocumentStatus" NOT NULL DEFAULT 'draft',
    "total_profit_calculated" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total_profit_final" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "total_override" BOOLEAN NOT NULL DEFAULT false,
    "approved_locked_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "documents_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "document_line_items" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "product_raw" TEXT NOT NULL,
    "product_normalized" TEXT NOT NULL,
    "quantity" DECIMAL(12,3) NOT NULL,
    "profit_per_unit" DECIMAL(12,2),
    "line_profit" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "notes" TEXT,
    "was_prefilled" BOOLEAN NOT NULL DEFAULT false,
    "was_suggested" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "document_line_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "customer_product_profit_memory" (
    "id" SERIAL NOT NULL,
    "customer_id" INTEGER NOT NULL,
    "product_normalized" TEXT NOT NULL,
    "product_display_name" TEXT NOT NULL,
    "profit_per_unit_default" DECIMAL(12,2) NOT NULL,
    "last_used_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "customer_product_profit_memory_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "parse_audit" (
    "id" SERIAL NOT NULL,
    "document_id" INTEGER NOT NULL,
    "issues_json" JSONB NOT NULL,
    "confidence_json" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "parse_audit_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "customers_name_normalized_key" ON "customers"("name_normalized");
CREATE INDEX "document_line_items_product_normalized_idx" ON "document_line_items"("product_normalized");
CREATE UNIQUE INDEX "customer_product_profit_memory_customer_id_product_normalized_key" ON "customer_product_profit_memory"("customer_id", "product_normalized");
CREATE INDEX "customer_product_profit_memory_product_normalized_idx" ON "customer_product_profit_memory"("product_normalized");
CREATE UNIQUE INDEX "parse_audit_document_id_key" ON "parse_audit"("document_id");

ALTER TABLE "documents" ADD CONSTRAINT "documents_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "document_line_items" ADD CONSTRAINT "document_line_items_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "customer_product_profit_memory" ADD CONSTRAINT "customer_product_profit_memory_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "parse_audit" ADD CONSTRAINT "parse_audit_document_id_fkey" FOREIGN KEY ("document_id") REFERENCES "documents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
