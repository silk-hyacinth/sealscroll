// The account section of settings.
import { useState } from "react";
import { deleteAccount, deleteAccountHistory, deleteLocalHistory, savePublic, saveSharing, type Account } from "./account.ts";
import { ConfirmButton } from "./ConfirmButton.tsx";
import { Sharing } from "./Sharing.tsx";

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
          <ProfileSettings account={account} setAccount={setAccount} />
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

// Who can see sealscroll.com/username, and what's on it.
function ProfileSettings({ account, setAccount }: { account: Account; setAccount: (account: Account) => void }) {
  const [failed, setFailed] = useState(false);

  // Shows the change right away, and puts it back if it couldn't be saved.
  async function change(part: Partial<Account>, saving: Promise<boolean>) {
    setAccount({ ...account, ...part });
    const saved = await saving;
    setFailed(!saved);
    if (!saved) setAccount(account);
  }

  return (
    <>
      <Sharing account={account} onChange={(sharing) => change({ sharing }, saveSharing(sharing))} />
      <div className="sees">
        <label>
          <input
            type="checkbox"
            checked={account.public}
            onChange={(e) => change({ public: e.target.checked }, savePublic(e.target.checked))}
          />
          make my page public
        </label>
        <small>lets anyone see what your friends see, even without an account</small>
        {failed && <p role="alert">that didn't work, try again in a bit</p>}
      </div>
    </>
  );
}

// "benji@gmail.com" -> "b*******@g*****.com"
function hideEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name[0]}*******@${domain[0]}*****${domain.slice(domain.lastIndexOf("."))}`;
}
