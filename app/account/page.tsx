import { Corner, Shell } from "@/components/Shell";
import { AccountPage } from "@/components/AccountPage";
import { meta } from "@/lib/meta";

export const metadata = meta("account/", "Account | OpenSmash Ultimate", "Sign in with your OpenSmash account, shared with SSBU Arena.", true);

export default function Page() {
  return <Shell page="account"><div className="split c-pink"><Corner mark="person" title="Account" /><AccountPage /></div></Shell>;
}
