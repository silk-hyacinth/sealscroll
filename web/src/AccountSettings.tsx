// The account section of settings.
import { useState } from "react";
import { deleteAccount, deleteAccountHistory, deleteLocalHistory, savePublic, type Account } from "./account.ts";
import { ConfirmButton } from "./ConfirmButton.tsx";

type Props = { account: Account | null; setAccount: (account: Account) => void };

export function AccountSettings({ account, setAccount }: Props) {
  return (
    <>
      {account ? (
        <>
          <dl>
            <dt>username</dt>
            <dd>{account.username}</dd>
            <dt>email</dt>
            <dd>{hideEmail(account.email)}</dd>
          </dl>
          <PublicPage account={account} setAccount={setAccount} />
        </>
      ) : (
        <p>log in to see your account</p>
      )}

      <div className="deletes">
        <ConfirmButton
          label="delete local history"
          about="everything the extension saved on this computer"
          onConfirm={deleteLocalHistory}
        />
        {account && (
          <>
            <ConfirmButton
              label="delete account history"
              about="everything uploaded to your account"
              onConfirm={deleteAccountHistory}
            />
            <ConfirmButton
              label="delete account"
              about="your account and everything in it"
              onConfirm={deleteAccount}
            />
          </>
        )}
      </div>
    </>
  );
}

// The checkbox for who can see sealscroll.com/username.
function PublicPage({ account, setAccount }: { account: Account; setAccount: (account: Account) => void }) {
  const [failed, setFailed] = useState(false);

  async function change(isPublic: boolean) {
    const saved = await savePublic(isPublic);
    setFailed(!saved);
    if (saved) setAccount({ ...account, public: isPublic });
  }

  return (
    <div className="sees public">
      <label>
        <input type="checkbox" checked={account.public} onChange={(e) => change(e.target.checked)} />
        make my page public
      </label>
      <small>
        lets anyone open <a href={`/${account.username}`}>{location.host}/{account.username}</a>, not just your friends.
        either way, people only see social media and games by name, and one total each for productivity and other.
      </small>
      {failed && <p role="alert">that didn't work, try again in a bit</p>}
    </div>
  );
}

// "benji@gmail.com" -> "b*******@g*****.com"
function hideEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name[0]}*******@${domain[0]}*****${domain.slice(domain.lastIndexOf("."))}`;
}
