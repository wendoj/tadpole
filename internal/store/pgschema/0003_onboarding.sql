CREATE TABLE "apply_clicks" (
	"user_id" text NOT NULL,
	"job_id" text NOT NULL,
	"clicked_at" timestamp with time zone DEFAULT now() NOT NULL,
	"prompt_state" text DEFAULT 'pending' NOT NULL,
	CONSTRAINT "apply_clicks_user_id_job_id_pk" PRIMARY KEY("user_id","job_id"),
	CONSTRAINT "apply_clicks_state_ck" CHECK ("apply_clicks"."prompt_state" IN ('pending', 'yes', 'not_yet', 'dismissed'))
);
--> statement-breakpoint
CREATE TABLE "stripe_events" (
	"id" text PRIMARY KEY NOT NULL,
	"type" text NOT NULL,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"user_id" text PRIMARY KEY NOT NULL,
	"stripe_customer_id" text NOT NULL,
	"stripe_subscription_id" text,
	"status" text NOT NULL,
	"trial_end" timestamp with time zone,
	"current_period_end" timestamp with time zone,
	"cancel_at_period_end" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "subscriptions_stripe_customer_id_unique" UNIQUE("stripe_customer_id"),
	CONSTRAINT "subscriptions_stripe_subscription_id_unique" UNIQUE("stripe_subscription_id"),
	CONSTRAINT "subscriptions_status_ck" CHECK ("subscriptions"."status" IN ('trialing', 'active', 'past_due', 'canceled', 'incomplete', 'unpaid'))
);
--> statement-breakpoint
CREATE TABLE "upload_limits" (
	"day" date NOT NULL,
	"ip_hash" text NOT NULL,
	"count" smallint DEFAULT 0 NOT NULL,
	CONSTRAINT "upload_limits_day_ip_hash_pk" PRIMARY KEY("day","ip_hash"),
	CONSTRAINT "upload_limits_count_ck" CHECK ("upload_limits"."count" >= 0)
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "is_anonymous" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "age_confirmed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "last_active_at" timestamp with time zone DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "apply_clicks" ADD CONSTRAINT "apply_clicks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apply_clicks" ADD CONSTRAINT "apply_clicks_job_id_jobs_id_fk" FOREIGN KEY ("job_id") REFERENCES "public"."jobs"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "user_anon_created_idx" ON "user" USING btree ("created_at") WHERE "user"."is_anonymous";