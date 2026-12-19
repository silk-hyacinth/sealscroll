// A button for things that can't be undone. The first click only asks if you're sure.
import { useState } from "react";

// onConfirm returns whether it worked.
type Props = { label: string; about: string; onConfirm: () => Promise<boolean> };

export function ConfirmButton({ label, about, onConfirm }: Props) {
  const [step, setStep] = useState<"start" | "sure" | "working" | "done" | "failed">("start");

  async function confirm() {
    setStep("working");
    setStep((await onConfirm()) ? "done" : "failed");
  }

  return (
    <div className="confirm">
      {step === "sure" ? (
        <span>
          are you sure? <button className="button" onClick={confirm}>yes, delete it</button>{" "}
          <button className="link" onClick={() => setStep("start")}>cancel</button>
        </span>
      ) : (
        <button className="button" disabled={step === "working"} onClick={() => setStep("sure")}>{label}</button>
      )}
      <small role="status">
        {step === "done" ? "deleted" : step === "failed" ? "that didn't work, try again in a bit" : about}
      </small>
    </div>
  );
}
