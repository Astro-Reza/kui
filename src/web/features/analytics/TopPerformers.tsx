import { DivisionHighlightCard, Panel, SectionHeader } from "../../design-system";
import styles from "./analytics.module.css";
import { designDivision, divisionOrder } from "./division";
import { decimal } from "./format";
import type { DivisionTopPerformer, PanelLoad, Period } from "./model";
import { panelState } from "./panelState";

interface TopPerformersProps {
  readonly period: Period;
  readonly load: PanelLoad<readonly DivisionTopPerformer[]>;
}

const title = "Top performer by division";

const ordered = (performers: readonly DivisionTopPerformer[]): readonly DivisionTopPerformer[] =>
  divisionOrder.flatMap((division) => performers.filter((performer) => performer.division === division));

export function TopPerformers({ period, load }: TopPerformersProps) {
  const header = <SectionHeader title={title} />;
  if (load.status !== "ready" || load.data.length === 0) {
    return (
      <Panel
        label={title}
        header={header}
        state={panelState({
          period,
          load,
          layout: "cards",
          count: divisionOrder.length,
          errorTitle: "Couldn't load top performers",
          empty: () => ({
            title: "No top performers yet",
            body: "Each division's top performer shows here once an admin confirms points.",
          }),
        })}
      />
    );
  }
  return (
    <section aria-label={title} className={styles["performers"]}>
      {header}
      <div className={styles["performer-cards"]}>
        {ordered(load.data).map((performer) => (
          <DivisionHighlightCard
            key={performer.division}
            division={designDivision[performer.division]}
            eyebrow="Top performer"
            name={performer.name}
            subline={`${String(performer.points)} points · ${performer.position}`}
            stats={[
              { label: "Tasks done", value: String(performer.tasksDone) },
              { label: "Active", value: String(performer.activeTasks) },
              { label: "Avg / week", value: decimal(performer.averageWeeklyPoints) },
            ]}
          />
        ))}
      </div>
    </section>
  );
}
