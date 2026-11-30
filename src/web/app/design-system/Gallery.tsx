"use client";

import { useState, type ReactNode } from "react";
import {
  Avatar,
  Button,
  Checkbox,
  DataTable,
  Dialog,
  divisionLabel,
  DivisionHighlightCard,
  DivisionTag,
  EmptyState,
  ErrorState,
  Icon,
  IconButton,
  InlineAlert,
  LeaderboardRow,
  LegendRow,
  Menu,
  MenuItem,
  Meter,
  MetricCard,
  Pagination,
  Panel,
  PanelHeader,
  ProgressBar,
  ProjectCard,
  ProjectProgressItem,
  RankedRow,
  ScrollFade,
  SearchField,
  SectionHeader,
  SegmentedControl,
  Select,
  SelectionBar,
  Skeleton,
  SkeletonGroup,
  StatCard,
  TabBar,
  TableFooter,
  TaskCard,
  Text,
  TextField,
  type ButtonVariant,
  type ColumnWidth,
  type DataColumn,
  type DataRow,
  type Division,
  type IconName,
  type IconSize,
  type IconTone,
  type LegendSwatch,
  type PanelState,
  type Segment,
  type SelectOption,
  type SkeletonLayout,
  type SkeletonWidth,
  type TabItem,
  type TableSelection,
  type TextStyle,
  type TextTone,
} from "../../design-system";
import {
  AppHeader,
  AppShell,
  OpenTabsDock,
  Sidebar,
  type Account,
  type NavEntry,
  type OpenTabEntry,
} from "../../shell";
import styles from "./Gallery.module.css";

const icons: readonly IconName[] = [
  "home",
  "projects",
  "task",
  "volunteers",
  "analytics",
  "reports",
  "search",
  "notification",
  "account",
  "sort",
  "view",
  "plus",
  "close",
  "trophy",
  "line-search",
  "line-filter",
  "line-chevron-down",
  "line-chevron-left",
  "line-chevron-right",
  "line-pencil",
  "line-trash",
  "line-download",
  "line-more",
  "line-check",
  "line-minus",
  "line-plus",
  "line-arrow-up-down",
  "line-user-plus",
  "line-calendar",
  "line-x",
];

const iconSizes: readonly IconSize[] = ["md", "line", "sort", "check", "account", "notification"];
const iconTones: readonly IconTone[] = [
  "strong",
  "default",
  "line",
  "muted",
  "subtle",
  "accent",
  "highlight",
  "danger",
  "success",
];
const variants: readonly ButtonVariant[] = ["primary", "secondary", "danger"];
const divisions: readonly Division[] = ["head", "hospitality", "media", "admin"];
const swatches: readonly LegendSwatch[] = [
  "accent",
  "neutral",
  "muted",
  "head",
  "hospitality",
  "media",
  "admin",
];
const layouts: readonly SkeletonLayout[] = ["list", "table", "cards", "kanban", "chart"];
const widths: readonly SkeletonWidth[] = ["full", "xl", "lg", "md", "sm", "xs"];
const textStyles: readonly TextStyle[] = [
  "display-stat",
  "heading-h2",
  "heading-h3",
  "body-large",
  "body-medium",
  "label-section",
  "body-small",
  "caption-bold",
  "caption-regular",
  "micro-bold",
  "micro-regular",
  "ui-display",
  "ui-metric",
  "ui-title",
  "ui-heading",
  "ui-body",
  "ui-body-medium",
  "ui-caption",
  "ui-caption-medium",
];
const textTones: readonly TextTone[] = [
  "primary",
  "secondary",
  "subtle",
  "muted",
  "accent",
  "success",
  "danger",
];

const account: Account = { name: "John Mctavis", role: "Admin", username: "john.mctavis", division: "media" };

const nav: readonly NavEntry[] = [
  { label: "Homepage", href: "/", icon: "home" },
  { label: "Design system", href: "/design-system", icon: "view" },
];

const initialTabs: readonly OpenTabEntry[] = [
  { id: "event-preparation", label: "Event Preparation", href: "/design-system" },
  { id: "batavia-camp", label: "Batavia Camp", href: "/design-system" },
];

const tabs: readonly TabItem[] = [
  { id: "kanban", label: "Kanban Board" },
  { id: "general", label: "General Task" },
  { id: "media", label: "Media and Design" },
  { id: "administration", label: "Administration" },
];

const segments: readonly Segment[] = [
  { value: "all", label: "All", count: 48 },
  { value: "hospitality", label: "Hospitality", count: 20 },
  { value: "media", label: "Media & Design", count: 14 },
  { value: "administration", label: "Administration", count: 14 },
];

const positions: readonly SelectOption[] = [
  { value: "all", label: "All" },
  { value: "head", label: "Division head" },
  { value: "member", label: "Member" },
];

const columnWidths: readonly ColumnWidth[] = [
  "volunteer",
  "division",
  "role",
  "points",
  "count",
  "date",
  "actions",
];

const panelStates: readonly PanelState[] = [
  { kind: "content" },
  {
    kind: "empty",
    title: "No ongoing projects",
    body: "Projects in progress show here.",
    action: (
      <Button size="compact" variant="secondary" icon="line-plus">
        Create project
      </Button>
    ),
  },
  {
    kind: "no-results",
    title: "No matching projects",
    body: "Nothing matches this search.",
    action: (
      <Button size="compact" variant="secondary">
        Clear search
      </Button>
    ),
  },
  ...layouts.map((layout): PanelState => ({ kind: "loading", layout })),
  {
    kind: "error",
    title: "Couldn't load ongoing projects",
    action: (
      <Button size="compact" variant="secondary">
        Try again
      </Button>
    ),
  },
];

interface Volunteer {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly division: Division;
  readonly role: string;
  readonly points: number;
}

const volunteers: readonly Volunteer[] = [
  {
    id: "nadia",
    name: "Nadia Kusuma Wardhani",
    email: "nadia.kusuma@mhs.unj.ac.id",
    division: "hospitality",
    role: "Division head",
    points: 188,
  },
  {
    id: "winona",
    name: "Winona Rasha Janeesa",
    email: "winona.rasha@mhs.unj.ac.id",
    division: "media",
    role: "Member",
    points: 194,
  },
  {
    id: "bima",
    name: "Bima Prasetyo",
    email: "bima.prasetyo@mhs.unj.ac.id",
    division: "admin",
    role: "Member",
    points: 120,
  },
];

function Section({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <section className={styles["section"]} aria-label={title}>
      <SectionHeader title={title} />
      <div className={styles["row"]}>{children}</div>
    </section>
  );
}

export function Gallery() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["winona"]));
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState("kanban");
  const [division, setDivision] = useState("all");
  const [dockTabs, setDockTabs] = useState(initialTabs);

  const columns: readonly DataColumn[] = [
    { key: "volunteer", header: "Volunteer", width: "volunteer" },
    { key: "division", header: "Division", width: "division" },
    { key: "role", header: "Role", width: "role" },
    { key: "points", header: "Points", width: "points", sort: "descending", onSort: () => undefined },
    { key: "actions", header: "Actions", width: "actions", align: "end" },
  ];

  const rows: readonly DataRow[] = volunteers.map((volunteer) => ({
    id: volunteer.id,
    label: volunteer.name,
    cells: {
      volunteer: (
        <span className={styles["identity"]}>
          <Avatar name={volunteer.name} division={volunteer.division} />
          <span>
            <Text variant="ui-body-medium" tone="primary">
              {volunteer.name}
            </Text>
            <Text variant="ui-caption" tone="muted">
              {volunteer.email}
            </Text>
          </span>
        </span>
      ),
      division: <DivisionTag division={volunteer.division} />,
      role: (
        <Text as="span" variant="ui-body" tone="subtle">
          {volunteer.role}
        </Text>
      ),
      points: (
        <span className={styles["points"]}>
          <Text as="span" variant="ui-body-medium" tone="primary">
            {volunteer.points}
          </Text>
          <Meter label={`${volunteer.name} points`} value={volunteer.points / 200} />
        </span>
      ),
      actions: (
        <span className={styles["actions"]}>
          <IconButton icon="line-pencil" label={`Edit ${volunteer.name}`} />
          <IconButton icon="line-trash" label={`Remove ${volunteer.name}`} tone="danger" />
        </span>
      ),
    },
  }));

  const selection: TableSelection = {
    selected,
    onToggle: (id) => {
      setSelected((current) => {
        const next = new Set(current);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        return next;
      });
    },
    onToggleAll: () => {
      setSelected((current) =>
        current.size === rows.length ? new Set() : new Set(rows.map((row) => row.id)),
      );
    },
  };

  return (
    <AppShell
      header={
        <AppHeader
          title="International Office Volunteer Team KPI Dashboard"
          date="Wednesday, 8 December 2027"
          account={account}
          accountMenu={<MenuItem>Sign out</MenuItem>}
        />
      }
      sidebar={
        <Sidebar
          entries={nav}
          search={<SearchField variant="sidebar" label="Search" />}
          user={{ name: account.name, role: account.role }}
        />
      }
      dock={
        <OpenTabsDock
          tabs={dockTabs}
          onClose={(id) => {
            setDockTabs((current) => current.filter((item) => item.id !== id));
          }}
        />
      }
    >
      <Text as="h1" variant="heading-h2" tone="primary">
        Design system
      </Text>

      <Section title="Typography">
        <div className={styles["stack"]}>
          {textStyles.map((style) => (
            <Text key={style} variant={style} tone="primary">
              {style}
            </Text>
          ))}
          <div className={styles["row"]}>
            {textTones.map((tone) => (
              <Text key={tone} as="span" variant="ui-body-medium" tone={tone}>
                {tone}
              </Text>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Icons">
        {icons.map((name) => (
          <Icon key={name} name={name} tone="default" label={name} />
        ))}
        {iconSizes.map((size) => (
          <Icon key={size} name="account" size={size} tone="strong" label={`account ${size}`} />
        ))}
        {iconTones.map((tone) => (
          <Icon key={tone} name="trophy" tone={tone} label={`trophy ${tone}`} />
        ))}
      </Section>

      <Section title="Buttons">
        {variants.map((variant) => (
          <Button
            key={variant}
            variant={variant}
            icon="plus"
            iconPosition={variant === "primary" ? "end" : "start"}
          >
            Create
          </Button>
        ))}
        {variants.map((variant) => (
          <Button key={`compact-${variant}`} variant={variant} size="compact" icon="line-plus">
            Button
          </Button>
        ))}
        <Button disabled>Signing in…</Button>
        <Button size="compact" variant="secondary" disabled>
          Disabled
        </Button>
        <IconButton icon="line-pencil" label="Edit" />
        <IconButton icon="line-trash" label="Delete" tone="danger" />
        <IconButton icon="line-more" label="More" disabled />
      </Section>

      <Section title="Fields">
        <div className={styles["field"]}>
          <SearchField variant="toolbar" label="Search projects" />
        </div>
        <SearchField label="Search volunteers" />
        <div className={styles["field"]}>
          <TextField label="Username" placeholder="Enter your username" autoComplete="username" />
        </div>
        <div className={styles["field"]}>
          <TextField label="Points" defaultValue="-5" error="Enter a whole number, 0 or more." />
        </div>
        <Select label="Role" options={positions} defaultValue="all" />
        <div className={styles["field"]}>
          <Select label="Position" layout="stacked" fullWidth options={positions} defaultValue="member" />
        </div>
        <Checkbox label="Unchecked" />
        <Checkbox label="Checked" defaultChecked />
        <Checkbox label="Indeterminate" indeterminate />
        <SegmentedControl
          label="Division"
          name="division"
          segments={segments}
          value={division}
          onChange={setDivision}
        />
      </Section>

      <Section title="Navigation">
        <TabBar label="Task views" items={tabs} active={tab} onSelect={setTab} />
        <Pagination page={page} pageCount={5} onPageChange={setPage} />
        <button type="button" popoverTarget="export-menu" className={styles["trigger"]}>
          <Text as="span" variant="ui-body-medium" tone="primary">
            Export
          </Text>
        </button>
        <Menu id="export-menu" label="Export">
          <MenuItem icon="line-download">CSV</MenuItem>
          <MenuItem icon="line-download">XLSX</MenuItem>
          <MenuItem icon="line-download" selected>
            PDF
          </MenuItem>
        </Menu>
      </Section>

      <Section title="Panels and states">
        <div className={styles["panel"]}>
          <SectionHeader title="Top performing volunteer" as="h3" icon="trophy" />
        </div>
        {panelStates.map((state, index) => (
          <div key={index} className={styles["panel"]}>
            <Panel
              label={`Ongoing projects ${state.kind} ${String(index)}`}
              header={
                <PanelHeader
                  title="Ongoing projects"
                  subtitle={state.kind}
                  action={<IconButton icon="line-more" label="Panel options" />}
                />
              }
              state={state}
            >
              <ProjectProgressItem name="SUT Camp" progress={0.68} start="3/7/2026" end="10/7/2026" />
            </Panel>
          </div>
        ))}
        <EmptyState title="Nothing here yet" body="Items appear here once they exist." />
        <ErrorState title="Couldn't load this" />
        {widths.map((width) => (
          <Skeleton key={width} width={width} />
        ))}
        <SkeletonGroup layout="list" count={1} />
      </Section>

      <Section title="Alerts and dialogs">
        <div className={styles["field"]}>
          <InlineAlert
            tone="danger"
            title="Wrong username or password"
            body="Check both fields and try again."
          />
        </div>
        <div className={styles["field"]}>
          <InlineAlert tone="info" title="Your session ended" body="Sign in again to continue." />
        </div>
        <Button
          size="compact"
          variant="secondary"
          icon="line-user-plus"
          onClick={() => {
            setOpen(true);
          }}
        >
          Add volunteer
        </Button>
        <Dialog
          open={open}
          title="Add volunteer"
          onClose={() => {
            setOpen(false);
          }}
          footer={
            <>
              <Button
                size="compact"
                variant="secondary"
                onClick={() => {
                  setOpen(false);
                }}
              >
                Cancel
              </Button>
              <Button size="compact">Add volunteer</Button>
            </>
          }
        >
          <TextField label="Full name" placeholder="e.g. Nadia Kusuma Wardhani" />
          <Select label="Position" layout="stacked" fullWidth options={positions} />
        </Dialog>
      </Section>

      <Section title="Cards">
        <div className={styles["card"]}>
          <StatCard label="Projects" value="74" />
        </div>
        <div className={styles["card"]}>
          <MetricCard label="Active volunteers" value="48" delta="+4" trend="up" comparison="vs last month" />
        </div>
        <div className={styles["card"]}>
          <MetricCard label="Tasks done" value="31" delta="-2" trend="down" comparison="vs last month" />
        </div>
        <div className={styles["card"]}>
          <MetricCard label="Completed on time" value="—" delta="0" trend="flat" comparison="vs last month" />
        </div>
        <div className={styles["wide"]}>
          <DivisionHighlightCard
            division="hospitality"
            eyebrow="Top performer"
            name="Nadia Kusuma Wardhani"
            subline="188 points · Division head"
            stats={[
              { label: "Tasks done", value: "31" },
              { label: "Active", value: "4" },
              { label: "Avg / week", value: "14.5" },
            ]}
          />
        </div>
        <div className={styles["full"]}>
          <ProjectCard
            title="Batavia Camp 2026"
            href="/design-system"
            edited="Edited 15h ago"
            dates="Monday, 6 July 2026 - Friday, 10 July 2026"
            type="Camp"
            contributors="45 Contributors"
          />
        </div>
        <div className={styles["wide"]}>
          <TaskCard
            title="Prepare Tax Document"
            href="/design-system"
            date="21 November 2026"
            meta="Hospitality"
          />
        </div>
        <div className={styles["card"]}>
          <TaskCard
            variant="kanban"
            title="Prepare Tax Document"
            href="/design-system"
            date="21 November 2026"
            meta="Hospitality"
          />
        </div>
      </Section>

      <Section title="Rows and data">
        <div className={styles["wide"]}>
          <ProgressBar label="SUT Camp progress" value={0.68} />
          <Meter label="Neutral meter" value={0.7} />
          <Meter label="Accent meter" value={0.4} tone="accent" />
          <LeaderboardRow name="Winona Rasha Janeesa Foo" points="45" />
          <LeaderboardRow category="Administration" name="Winona Rasha Janeesa Foo" points="45" />
          <RankedRow rank={1} name="Winona Rasha Janeesa" division="media" points={194} share={0.7} />
          {swatches.map((swatch) => (
            <LegendRow key={swatch} swatch={swatch} label={swatch} value="12" share="25%" />
          ))}
        </div>
        <div className={styles["row"]}>
          {divisions.map((item) => (
            <span key={item} className={styles["identity"]}>
              <Avatar name={divisionLabel[item]} division={item} size="sm" />
              <Avatar name={divisionLabel[item]} division={item} size="md" />
              <Avatar name={divisionLabel[item]} division={item} size="lg" />
              <DivisionTag division={item} />
            </span>
          ))}
        </div>
        <div className={styles["full"]}>
          <ScrollFade label="Volunteers table">
            <DataTable
              caption="Volunteers"
              columns={columns}
              rows={rows}
              selection={selection}
              footer={
                <TableFooter summary="Showing 1–3 of 48">
                  <Pagination page={page} pageCount={5} onPageChange={setPage} />
                </TableFooter>
              }
            />
          </ScrollFade>
        </div>
        <SelectionBar summary={`${String(selected.size)} selected`}>
          <Button
            size="compact"
            variant="secondary"
            onClick={() => {
              setSelected(new Set());
            }}
          >
            Clear
          </Button>
          <Button size="compact" variant="danger" icon="line-trash">
            {`Delete ${String(selected.size)} volunteers`}
          </Button>
        </SelectionBar>
        <Text as="p" variant="ui-caption" tone="muted">
          {columnWidths.join(", ")}
        </Text>
      </Section>
    </AppShell>
  );
}
