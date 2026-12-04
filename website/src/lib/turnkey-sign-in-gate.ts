/**
 * What the People Wallet (Turnkey) card does when it tries to open or create a wallet.
 *
 * `auto` runs on mount (`autoConnect` on /login and in the connect modal), when a visitor may not
 * have signed in yet. A guest must never see "Could not create a People Wallet": with no Auth.js
 * session there is nothing to create, so the automatic attempt stays silent and waits for sign-in.
 */
export type TurnkeyStartTrigger = "auto" | "manual";

export type TurnkeyStartMessage = "none" | "sign_in_required" | "create_failed" | "upgrade_failed";

export function turnkeyStartWithoutSession(trigger: TurnkeyStartTrigger): TurnkeyStartMessage {
  return trigger === "auto" ? "none" : "sign_in_required";
}

/** Maps an open/create failure (`turnkeyOpenErrorCode`) to the copy the card shows. */
export function turnkeyStartFailureMessage(code: string, trigger: TurnkeyStartTrigger): TurnkeyStartMessage {
  if (code === "unauthorized") return turnkeyStartWithoutSession(trigger);
  return code === "create_failed" ? "create_failed" : "upgrade_failed";
}
