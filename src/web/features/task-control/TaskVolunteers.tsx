"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  Avatar,
  Button,
  DataTable,
  DivisionTag,
  IconButton,
  InlineAlert,
  Meter,
  Panel,
  SearchField,
  SegmentedControl,
  Select,
  SelectionBar,
  Text,
  type DataColumn,
  type DataRow,
  type Division as Tone,
  type PanelState,
} from "../../design-system";
import { reviewEnrollment } from "../../server/actions/tasks";
import styles from "./TaskControl.module.css";
import {
  actionMessage,
  divisionCounts,
  divisionName,
  enrollmentLabel,
  filterRoster,
  isFiltered,
  lastActiveLabel,
  noFilters,
  pointsShare,
  reviewable,
  roleName,
  roleOf,
  roles,
  rosterOf,
  type DivisionFilter,
  type RoleFilter,
  type RosterFilters,
  type TaskControlView,
  type TaskVolunteer,
} from "./model";

type Decision = "confirm" | "reject";

const tone: Readonly<Record<TaskVolunteer["division"], Tone>> = {
  media_design: "media",
  administration: "admin",
};

const divisionFilters: readonly DivisionFilter[] = ["all", "media_design", "administration"];

const isDivisionFilter = (value: string): value is DivisionFilter =>
  divisionFilters.some((filter) => filter === value);

const isRoleFilter = (value: string): value is RoleFilter =>
  value === "all" || roles.some((role) => role === value);

const columns: readonly DataColumn[] = [
  { key: "volunteer", header: "Volunteer", width: "fill" },
  { key: "division", header: "Division", width: "division" },
  { key: "role", header: "Role", width: "role" },
  { key: "points", header: "Points", width: "points" },
  { key: "active", header: "Active tasks", width: "count", align: "end" },
  { key: "lastActive", header: "Last active", width: "date" },
  { key: "review", header: "Review", width: "actions", align: "end" },
];

interface RowContext {
  readonly top: number;
  readonly now: string;
  readonly pending: boolean;
  readonly onReview: (ids: readonly string[], decision: Decision) => void;
}

const reviewCell = (volunteer: TaskVolunteer, context: RowContext) =>
  volunteer.state === "in_review" ? (
    <span className={styles["row-actions"]}>
      <IconButton
        icon="line-check"
        label={`Confirm points for ${volunteer.name}`}
        disabled={context.pending}
        onClick={() => {
          context.onReview([volunteer.id], "confirm");
        }}
      />
      <IconButton
        icon="line-x"
        tone="danger"
        label={`Reject points for ${volunteer.name}`}
        disabled={context.pending}
        onClick={() => {
          context.onReview([volunteer.id], "reject");
        }}
      />
    </span>
  ) : (
    <Text as="span" variant="ui-caption-medium" tone="subtle">
      {enrollmentLabel[volunteer.state]}
    </Text>
  );

const toRow = (volunteer: TaskVolunteer, context: RowContext): DataRow => ({
  id: volunteer.id,
  label: volunteer.name,
  cells: {
    volunteer: (
      <span className={styles["identity"]}>
        <Avatar name={volunteer.name} division={tone[volunteer.division]} />
        <span className={styles["identity-text"]}>
          <Text variant="ui-body-medium" tone="primary">
            {volunteer.name}
          </Text>
          <Text variant="ui-caption" tone="muted">
            {volunteer.email}
          </Text>
        </span>
      </span>
    ),
    division: <DivisionTag division={tone[volunteer.division]} />,
    role: (
      <Text as="span" variant="ui-body" tone="subtle">
        {roleName[roleOf(volunteer.position)]}
      </Text>
    ),
    points: (
      <span className={styles["points"]}>
        <Text as="span" variant="ui-body-medium" tone="primary">
          {volunteer.points}
        </Text>
        <Meter
          label={`${volunteer.name} points against the top scorer`}
          value={pointsShare(volunteer.points, context.top)}
          tone={context.top > 0 && volunteer.points === context.top ? "accent" : "neutral"}
        />
      </span>
    ),
    active: (
      <Text as="span" variant="ui-body" tone="secondary">
        {volunteer.activeTasks}
      </Text>
    ),
    lastActive: (
      <Text as="span" variant="ui-body" tone="subtle">
        {lastActiveLabel(volunteer.lastActiveAt, context.now)}
      </Text>
    ),
    review: reviewCell(volunteer, context),
  },
});

const panelState = (total: number, visible: number, filters: RosterFilters, onClear: () => void) => {
  if (total === 0)
    return {
      kind: "empty",
      title: "No volunteers on this task yet",
      body: "Volunteers appear here once they enroll in the task.",
      icon: "volunteers",
    } satisfies PanelState;
  if (visible === 0 && isFiltered(filters))
    return {
      kind: "no-results",
      title: "No volunteers match these filters",
      body: "Change or clear the filters.",
      action: (
        <Button size="compact" variant="secondary" onClick={onClear}>
          Clear filters
        </Button>
      ),
    } satisfies PanelState;
  return { kind: "content" } satisfies PanelState;
};

interface TaskVolunteersProps {
  readonly view: TaskControlView;
}

export function TaskVolunteers({ view }: TaskVolunteersProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<RosterFilters>(noFilters);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const roster = rosterOf(view.volunteers);
  const visible = filterRoster(roster, filters);
  const counts = divisionCounts(roster);
  const chosen = roster.filter((volunteer) => selected.has(volunteer.id));
  const inReview = reviewable(roster, selected);

  const changeFilters = (next: RosterFilters) => {
    setFilters(next);
    setSelected(new Set());
  };

  const toggle = (id: string) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  };

  const toggleAll = () => {
    const ids = visible.map((volunteer) => volunteer.id);
    const every = ids.every((id) => selected.has(id));
    const next = new Set(selected);
    for (const id of ids) {
      if (every) next.delete(id);
      else next.add(id);
    }
    setSelected(next);
  };

  const review = (ids: readonly string[], decision: Decision) => {
    startTransition(async () => {
      setError(null);
      for (const id of ids) {
        const result = await reviewEnrollment({ id, decision });
        if (!result.ok) {
          setError(actionMessage(result.error));
          break;
        }
      }
      setSelected(new Set());
      router.refresh();
    });
  };

  const state = panelState(roster.length, visible.length, filters, () => {
    changeFilters(noFilters);
  });

  return (
    <section className={styles["roster"]} aria-label="Task volunteers" aria-busy={pending}>
      <div className={styles["roster-header"]}>
        <Text as="h3" variant="heading-h3" tone="primary">
          Task Volunteers
        </Text>
        <div className={styles["roster-actions"]}>
          <Button size="compact" variant="secondary" icon="line-download" disabled>
            Export
          </Button>
          <Button size="compact" icon="line-user-plus" disabled>
            Add volunteer
          </Button>
        </div>
      </div>
      <div className={styles["roster-controls"]}>
        <div className={styles["search"]}>
          <SearchField
            label="Search task volunteers by name or email"
            placeholder="Search by name or email"
            value={filters.search}
            onChange={(event) => {
              changeFilters({ ...filters, search: event.currentTarget.value });
            }}
          />
        </div>
        <SegmentedControl
          label="Division"
          name={`task-${view.id}-division`}
          value={filters.division}
          segments={divisionFilters.map((division) => ({
            value: division,
            label: division === "all" ? "All" : divisionName[division],
            count: counts[division],
          }))}
          onChange={(value) => {
            if (isDivisionFilter(value)) changeFilters({ ...filters, division: value });
          }}
        />
        <Select
          label="Role"
          value={filters.role}
          options={[
            { value: "all", label: "All" },
            ...roles.map((role) => ({ value: role, label: roleName[role] })),
          ]}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (isRoleFilter(value)) changeFilters({ ...filters, role: value });
          }}
        />
      </div>
      {chosen.length > 0 && (
        <SelectionBar summary={`${String(chosen.length)} selected`}>
          <Button
            size="compact"
            variant="secondary"
            onClick={() => {
              setSelected(new Set());
            }}
          >
            Clear
          </Button>
          <Button
            size="compact"
            variant="danger"
            disabled={pending || inReview.length === 0}
            onClick={() => {
              review(
                inReview.map((volunteer) => volunteer.id),
                "reject",
              );
            }}
          >
            {`Reject ${String(inReview.length)}`}
          </Button>
          <Button
            size="compact"
            disabled={pending || inReview.length === 0}
            onClick={() => {
              review(
                inReview.map((volunteer) => volunteer.id),
                "confirm",
              );
            }}
          >
            {`Confirm ${String(inReview.length)}`}
          </Button>
        </SelectionBar>
      )}
      {error !== null && <InlineAlert tone="danger" title={error} />}
      <Panel label="Task volunteers list" state={state}>
        {state.kind === "content" && (
          <DataTable
            caption="Task volunteers"
            columns={columns}
            rows={visible.map((volunteer) =>
              toRow(volunteer, { top: view.topPoints, now: view.now, pending, onReview: review }),
            )}
            selection={{ selected, onToggle: toggle, onToggleAll: toggleAll }}
          />
        )}
      </Panel>
    </section>
  );
}
