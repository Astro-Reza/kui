import type { ReactNode } from "react";
import { Button, Panel, SectionHeader, type IconName, type SkeletonLayout } from "../../design-system";
import type { PanelLoad } from "./model";
import styles from "./AdminHome.module.css";

interface EmptyCopy {
  readonly title: string;
  readonly body: string;
  readonly icon: IconName;
  readonly action?: ReactNode;
}

interface HomeSectionProps<T> {
  readonly title: string;
  readonly titleIcon?: IconName;
  readonly state: PanelLoad<T>;
  readonly isEmpty: (data: T) => boolean;
  readonly empty: EmptyCopy;
  readonly errorTitle: string;
  readonly loading: SkeletonLayout;
  readonly onTryAgain: () => void;
  readonly className?: string | undefined;
  readonly children: (data: T) => ReactNode;
}

export function HomeSection<T>({
  title,
  titleIcon,
  state,
  isEmpty,
  empty,
  errorTitle,
  loading,
  onTryAgain,
  className,
  children,
}: HomeSectionProps<T>) {
  const header = <SectionHeader title={title} icon={titleIcon} />;
  if (state.status === "ready" && !isEmpty(state.data)) {
    return (
      <section aria-label={title} data-state="content" className={className ?? styles["section"]}>
        {header}
        {children(state.data)}
      </section>
    );
  }
  return (
    <div className={styles["state"]}>
      <Panel
        label={title}
        header={header}
        state={
          state.status === "loading"
            ? { kind: "loading", layout: loading }
            : state.status === "error"
              ? {
                  kind: "error",
                  title: errorTitle,
                  body: "Something went wrong while loading. Your data is safe. Try again.",
                  action: (
                    <Button size="compact" variant="secondary" onClick={onTryAgain}>
                      Try again
                    </Button>
                  ),
                }
              : { kind: "empty", ...empty }
        }
      />
    </div>
  );
}
