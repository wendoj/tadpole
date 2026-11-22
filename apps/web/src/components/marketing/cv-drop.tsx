import Link from "next/link";
import { buttonClasses, Heading, Icon, Text } from "@/components/ui";

/** The landing page's entry into onboarding. The upload itself happens on /start, after the 18+ check. */
export function CvDrop() {
  return (
    <Link
      href="/start"
      className="group flex flex-col gap-5 rounded-card bg-surface-page p-6 text-fg no-underline sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <div>
        <Heading as="p" size="statement">
          Drop your CV here
        </Heading>
        <Text tone="subtle" className="mt-1">
          PDF, up to 5 MB. No account needed.
        </Text>
      </div>
      <span
        className={buttonClasses({
          variant: "go",
          size: "lg",
          icon: true,
          className: "self-start group-hover:bg-action-go-hover sm:self-auto",
        })}
      >
        <Icon name="upload" stroke={2} />
        Find my matches
      </span>
    </Link>
  );
}
