// The account section of settings.
import type { Account } from "./account.ts";

export function AccountSettings({ account }: { account: Account | null }) {
  if (!account) return <p>log in to see your account</p>;

  return (
    <dl>
      <dt>username</dt>
      <dd>{account.username}</dd>
      <dt>email</dt>
      <dd>{hideEmail(account.email)}</dd>
    </dl>
  );
}

// "benji@gmail.com" -> "b*******@g*****.com"
function hideEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name[0]}*******@${domain[0]}*****${domain.slice(domain.lastIndexOf("."))}`;
}
