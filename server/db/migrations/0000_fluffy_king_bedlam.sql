CREATE TABLE "inquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference_id" text NOT NULL,
	"submission_id" uuid NOT NULL,
	"answers" jsonb NOT NULL,
	"brief_title" text NOT NULL,
	"brief_summary" text NOT NULL,
	"brief_notes" text,
	"primary_service" text,
	"secondary_service" text,
	"rules_version" text NOT NULL,
	"contact_name" text NOT NULL,
	"contact_email" text NOT NULL,
	"company" text,
	"consented_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inquiries_reference_id_unique" UNIQUE("reference_id"),
	CONSTRAINT "inquiries_submission_id_unique" UNIQUE("submission_id")
);
