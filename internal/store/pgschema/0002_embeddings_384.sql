-- Embeddings are derived data: clear them so the dimension can change, then re-embed.
DELETE FROM "job_embeddings";--> statement-breakpoint
UPDATE "profiles" SET "embedding" = NULL, "embedding_model" = NULL;--> statement-breakpoint
UPDATE "jobs" SET "embedded_hash" = NULL;--> statement-breakpoint
ALTER TABLE "job_embeddings" ALTER COLUMN "embedding" SET DATA TYPE vector(384);--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "embedding" SET DATA TYPE vector(384);