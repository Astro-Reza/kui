import { loadSignInPage } from "./queries";
import { SignInForm } from "./SignInForm";
import styles from "./SignIn.module.css";

interface SignInPageProps {
  readonly searchParams: Promise<{ readonly reason?: string; readonly next?: string }>;
}

export async function SignInPage({ searchParams }: SignInPageProps) {
  const params = await searchParams;
  const { savedUsername, expired, lockoutUntil } = await loadSignInPage(params.reason);
  return (
    <main className={styles["page"]}>
      <SignInForm
        savedUsername={savedUsername}
        expired={expired}
        lockoutUntil={lockoutUntil}
        next={params.next}
      />
    </main>
  );
}
