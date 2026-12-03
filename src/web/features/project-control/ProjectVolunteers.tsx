"use client";

import { useState } from "react";
import {
  Avatar,
  Button,
  DataTable,
  DivisionTag,
  Meter,
  Panel,
  SearchField,
  SegmentedControl,
  Text,
  type DataColumn,
  type DataRow,
  type Division as Tone,
  type PanelState,
} from "../../design-system";
import styles from "./ProjectControl.module.css";
import {
  divisionCounts,
  divisionFilters,
  divisionName,
  filterRoster,
  goalLabel,
  isFiltered,
  noFilters,
  targetShare,
  type DivisionFilter,
  type ProjectControlView,
  type ProjectVolunteer,
  type RosterFilters,
} from "./model";

const tone: Readonly<Record<ProjectVolunteer["division"], Tone>> = {
  media_design: "media",
  administration: "admin",
};

const isDivisionFilter = (value: string): value is DivisionFilter =>
  divisionFilters.some((filter) => filter === value);

const columns: readonly DataColumn[] = [
  { key: "volunteer", header: "Volunteer", width: "fill" },
  { key: "division", header: "Division", width: "division" },
  { key: "points", header: "Confirmed points", width: "points" },
  { key: "tasks", header: "Tasks here", width: "count", align: "end" },
  { key: "goal", header: "Goal", width: "role" },
];

const toRow = (volunteer: ProjectVolunteer, target: number): DataRow => ({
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
    points: (
      <span className={styles["points"]}>
        <Text as="span" variant="ui-body-medium" tone="primary">
          {`${String(volunteer.confirmed)} / ${String(target)}`}
        </Text>
        <Meter
          label={`${volunteer.name} confirmed points against the target`}
          value={targetShare(volunteer.confirmed, target)}
          tone={volunteer.goal === "achieved" ? "accent" : "neutral"}
        />
      </span>
    ),
    tasks: (
      <Text as="span" variant="ui-body" tone="secondary">
        {volunteer.tasks}
      </Text>
    ),
    goal: (
      <Text as="span" variant="ui-body" tone="subtle">
        {volunteer.goal === null ? "—" : goalLabel[volunteer.goal]}
      </Text>
    ),
  },
});

const panelState = (total: number, visible: number, filters: RosterFilters, onClear: () => void) => {
  if (total === 0)
    return {
      kind: "empty",
      title: "No volunteers on this project yet",
      body: "Volunteers appear here once they enroll in one of its tasks.",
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

interface ProjectVolunteersProps {
  readonly view: ProjectControlView;
}

export function ProjectVolunteers({ view }: ProjectVolunteersProps) {
  const [filters, setFilters] = useState<RosterFilters>(noFilters);
  const visible = filterRoster(view.volunteers, filters);
  const counts = divisionCounts(view.volunteers);
  const state = panelState(view.volunteers.length, visible.length, filters, () => {
    setFilters(noFilters);
  });

  return (
    <section className={styles["roster"]} aria-label="Project volunteers">
      <Text as="h3" variant="heading-h3" tone="primary">
        Project Volunteers
      </Text>
      <div className={styles["roster-controls"]}>
        <div className={styles["search"]}>
          <SearchField
            label="Search project volunteers by name or email"
            placeholder="Search by name or email"
            value={filters.search}
            onChange={(event) => {
              setFilters({ ...filters, search: event.currentTarget.value });
            }}
          />
        </div>
        <SegmentedControl
          label="Division"
          name={`project-${view.id}-division`}
          value={filters.division}
          segments={divisionFilters.map((division) => ({
            value: division,
            label: division === "all" ? "All" : divisionName[division],
            count: counts[division],
          }))}
          onChange={(value) => {
            if (isDivisionFilter(value)) setFilters({ ...filters, division: value });
          }}
        />
      </div>
      <Panel label="Project volunteers list" state={state}>
        {state.kind === "content" && (
          <DataTable
            caption="Project volunteers"
            columns={columns}
            rows={visible.map((volunteer) => toRow(volunteer, view.pointsTarget))}
          />
        )}
      </Panel>
    </section>
  );
}
