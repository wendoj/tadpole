import { redirect } from "next/navigation";
import { AppHeader } from "@/components/app/app-header";
import { ConfirmForm } from "@/components/app/confirm-form";
import { Heading, Text } from "@/components/ui";
import { currentUser } from "@/lib/auth";
import { getProfile } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function ConfirmPage() {
  const user = await currentUser();
  if (!user) redirect("/start");
  const state = await getProfile(user.id);
  if (!state) redirect("/start");
  const { profile } = state;
  const degree = profile.education.find((e) => !/a[- ]?level|gcse|baccalaureate/i.test(e.qualification));
  const gbStatus = profile.preferences.workAuth.find((w) => w.country === "GB")?.status;

  return (
    <>
      <AppHeader />
      <main className="mx-auto max-w-2xl px-4 py-12 md:py-16">
        <Heading as="h1" size="title">
          Check four things
        </Heading>
        <Text tone="subtle" className="mt-2" measure>
          These decide which roles you can apply for. You can edit the rest of your profile later.
        </Text>
        <ConfirmForm
          defaults={{
            yearOfStudy: profile.yearOfStudy ?? undefined,
            gradYear: profile.gradYear ?? undefined,
            gbStatus,
            places: state.placeIds,
            remoteOk: state.remoteOk,
          }}
          fromCv={
            degree
              ? [
                  `${degree.qualification} ${degree.course}`.trim(),
                  degree.institution,
                  degree.startYear && `from ${degree.startYear}`,
                  degree.hasPlacementYear && "with a placement year",
                ]
                  .filter(Boolean)
                  .join(", ")
              : undefined
          }
        />
      </main>
    </>
  );
}
