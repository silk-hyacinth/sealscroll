// The account section of settings.
import { deleteAccount, deleteAccountHistory, deleteLocalHistory, type Account } from "./account.ts";
import { ConfirmButton } from "./ConfirmButton.tsx";

export function AccountSettings({ account }: { account: Account | null }) {
  return (
    <>
      {account ? (
        <dl>
          <dt>username</dt>
          <dd>{account.username}</dd>
          <dt>email</dt>
          <dd>{hideEmail(account.email)}</dd>
        </dl>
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
              about="everything uploaded, from all your computers"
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

// "benji@gmail.com" -> "b*******@g*****.com"
function hideEmail(email: string) {
  const [name, domain] = email.split("@");
  return `${name[0]}*******@${domain[0]}*****${domain.slice(domain.lastIndexOf("."))}`;
}
