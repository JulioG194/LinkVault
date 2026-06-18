ALTER TABLE "links" ADD COLUMN "search_vector" "tsvector";--> statement-breakpoint
CREATE INDEX "links_user_id_created_at_idx" ON "links" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "links_search_vector_gin_idx" ON "links" USING gin ("search_vector");