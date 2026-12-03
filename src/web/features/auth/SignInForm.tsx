"use client";

import { useActionState, useId } from "react";
import { Button, Checkbox, InlineAlert, TextField } from "../../design-system";
import {
  signInGenericError,
  signInLockoutBody,
  signInRateLimitTitle,
  signInSessionExpiredBody,
  signInSessionExpiredTitle,
} from "@kui/core/people";
import type { Instant } from "@kui/core/shared";
import { signIn, type SignInResult } from "./actions";
import styles from "./SignIn.module.css";

interface SignInFormProps {
  readonly savedUsername: string;
  readonly expired: boolean;
  readonly lockoutUntil: Instant | null;
  readonly next: string | undefined;
}

const initial: SignInResult | null = null;

export function SignInForm({ savedUsername, expired, lockoutUntil, next }: SignInFormProps) {
  const formId = useId();
  const [state, action, pending] = useActionState(signIn, initial);
  const locked = (state !== null && !state.ok && state.kind === "locked") || lockoutUntil !== null;
  const credentials = state !== null && !state.ok && state.kind === "credentials";
  const alertTitle =
    state !== null && !state.ok && state.title !== undefined
      ? state.title
      : lockoutUntil !== null
        ? signInRateLimitTitle
        : credentials
          ? signInGenericError
          : undefined;
  const alertBody =
    state !== null && !state.ok
      ? state.body
      : lockoutUntil !== null
        ? signInLockoutBody(lockoutUntil)
        : undefined;
  const fieldError = credentials || locked;
  return (
    <form action={action} className={styles["form"]} aria-labelledby={`${formId}-title`}>
      <h1 id={`${formId}-title`} className={styles["title"]}>
        Sign in
      </h1>
      {expired && (
        <InlineAlert tone="info" title={signInSessionExpiredTitle} body={signInSessionExpiredBody} />
      )}
      {alertTitle !== undefined && <InlineAlert tone="danger" title={alertTitle} body={alertBody} />}
      <input type="hidden" name="next" value={next ?? ""} />
      <TextField
        name="username"
        label="Username"
        autoComplete="username"
        defaultValue={savedUsername}
        invalid={fieldError}
        readOnly={pending}
      />
      <TextField
        name="password"
        label="Password"
        type="password"
        autoComplete={savedUsername === "" ? "current-password" : "current-password"}
        invalid={fieldError}
        readOnly={pending}
        autoFocus={savedUsername !== ""}
      />
      <Checkbox name="rememberMe" label="Keep me signed in" value="true" disabled={pending || locked} />
      <Button type="submit" fullWidth disabled={pending || locked}>
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
