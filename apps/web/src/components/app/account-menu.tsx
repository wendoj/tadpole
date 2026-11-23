"use client";
import { useRouter } from "next/navigation";
import { Menu, Meta } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
export type MenuAccount = { email: string; name: string; image: string | null; isAnonymous: boolean };
function Avatar({ account, name }: { account: MenuAccount; name: string }) {
  if (account.image) {
    return (
      // biome-ignore lint/performance/noImgElement: a 32px external avatar gains nothing from next/image
      <img
        src={account.image}
        alt=""
        width={32}
        height={32}
        // Google serves profile pictures only without a referrer.
        referrerPolicy="no-referrer"
        className="size-8 shrink-0 rounded-full object-cover"
      />
    );
  }
  return (
    <span
      aria-hidden
      className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-tint text-label font-medium text-fg-link"
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
function Who({ account, name }: { account: MenuAccount; name: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="truncate text-label font-medium text-fg">{name}</span>
      <Meta as="span" tone="subtle" weight="regular" className="truncate">
        {account.isAnonymous ? "No account yet" : account.email}
      </Meta>
    </span>
  );
}
/** The avatar from sign-in, opening settings and log out. `full` also shows the name and email. */
export function AccountMenu({
  account,
  look = "compact",
}: {
  account: MenuAccount;
  look?: "full" | "compact";
}) {
  const router = useRouter();
  const name = account.isAnonymous ? "Guest" : account.name || account.email;
  return (
    <Menu
      label={look === "compact" ? `Account: ${name}` : undefined}
      look={look === "full" ? "row" : "avatar"}
      trigger={
        <>
          <Avatar account={account} name={name} />
          {look === "full" && <Who account={account} name={name} />}
        </>
      }
      header={look === "compact" ? <Who account={account} name={name} /> : undefined}
      items={[
        { label: "Settings", icon: "settings", href: "/settings" },
        account.isAnonymous
          ? { label: "Sign in", icon: "arrow-right", href: "/login?next=/matches" }
          : {
              label: "Log out",
              icon: "arrow-right",
              onSelect: async () => {
                await authClient.signOut();
                router.push("/");
                router.refresh();
              },
            },
      ]}
    />
  );
}
