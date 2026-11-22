import { deleteAccount } from "@/lib/account";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await currentUser();
  if (!user) return Response.json({ error: "not_signed_in" }, { status: 401 });
  await deleteAccount(user.id);
  return Response.json({ deleted: true });
}
