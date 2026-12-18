import { Suspense, useEffect, useRef, useState } from "react";
import { useAtomValue, Provider as JotaiProvider, atom, useAtom } from "jotai";
import { useSiteTheme } from "@/lib/useSiteTheme";
import {
  Chart,
  DimensionSelect,
  Map,
  ScopeDataProvider,
  ThemeProvider,
  TimeSelect,
  modeAtom,
  catalogQueriesAtom,
  dataPermalinkAtom,
  selectedGeographiesAtom,
  store,
} from "@cpra/mp-ui";

import "maplibre-gl/dist/maplibre-gl.css";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CircleHelp,
  Layers,
  Menu,
  SquareArrowOutUpRight,
  X,
} from "lucide-react";

const dataPortalReadmeUrl =
  "https://docs.google.com/document/d/e/2PACX-1vTPehoHl1uOFs-dX0B6EGAb1sdyBKlqWPftjjr3cjgIdtrSDFDkQegPNtJEQALy_0deKwgaN3YhubKN/pub";

const defaultProjectModelGroups = [
  [1000, "Existing Conditions"],
  [1001, "Initial Conditions"],
  [1002, "Projects in Engineering and Design"],
  [800, "All Candidate Projects"],
];

const hasChoices = (name, dataProps, analysis) => {
  const values = dataProps[name];
  if (values === undefined) return true;
  if (!Array.isArray(values)) return false;
  if (analysis.dimension === name && analysis.operation === "diff")
    return false;
  return true;
};

const showInstructionsAtom = atom(true);

function MiniPortalInstructions() {
  const [show, setShow] = useAtom(showInstructionsAtom);
  const selectedGeographies = useAtomValue(selectedGeographiesAtom);
  const mapCatalogQuery = useAtomValue(catalogQueriesAtom).getMapCatalogQuery();
  const gridLabel = mapCatalogQuery.dataset.grid.label.toLowerCase();

  useEffect(() => {
    if (selectedGeographies.length) setShow(false);
  }, [selectedGeographies]);

  return show ? (
    <div className="absolute top-3 left-[25%] right-[25%] py-2 px-4 text-sm bg-sidebar/90 rounded flex gap-3 items-center">
      <span>
        Click the map to select a {gridLabel} and view a time series chart.
      </span>
      <Button
        variant="ghost"
        aria-description="Close"
        onClick={() => setShow(false)}
      >
        <X />
      </Button>
    </div>
  ) : null;
}

function MapOptionsPopover({
  projectModelGroups,
  checked,
  onToggle,
  showLabel = false,
}) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size={showLabel ? "default" : "icon"}
          title="Map options"
        >
          <Layers />
          {showLabel && "Layers"}
        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <span className="font-medium">Projects</span>
        {projectModelGroups.map(([value, label]) => (
          <label key={value} className="flex items-center gap-2">
            <Checkbox
              checked={checked.has(value)}
              onCheckedChange={() => onToggle(value)}
            />
            {label}
          </label>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function HelpDialog({ showLabel = false }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size={showLabel ? "default" : "icon"}
          title="Help"
        >
          <CircleHelp />
          {showLabel ? "Help" : <span className="sr-only">Help</span>}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Using this viewer</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-3 leading-relaxed">
          <p className="m-0">
            This embedded viewer is designed to let you explore FWOA projections
            for a specific variable or metric. Click/drag to pan and scroll to
            zoom. You can toggle between Future Scenarios A and B and modeled
            years in the bar at the top of the viewer. The “stacked papers”
            button at the top right lets you display/hide project layers. Time
            series data for the pins marked in the map appears in the graph
            below. You can remove a pin by clicking on it and add more by
            clicking on the map where you want to see data. Note that the Dig
            Deeper technical discussion below the viewer is only associated with
            the default pins that show up when you first arrive at the page, not
            any new pins you might add.
          </p>
          <p className="m-0">
            The top right button in the embedded viewer and the links in the Dig
            Deeper section below the viewer will take you to the Master Plan
            Data Portal. The links to the Master Plan Data Portal are provided
            for practitioners and researchers who want more technically detailed
            model results than the more accessible content on the MP29 Future
            Without Action website provides. Its contents are{" "}
            <strong>
              not packaged for easy understanding by the general public.
            </strong>{" "}
            Those who do explore the Master Plan Data Portal should note that
            there is a{" "}
            <a
              href={dataPortalReadmeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-(--sl-color-text-accent) underline"
            >
              readme with helpful guidance
            </a>
            .
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function MiniPortalToolbar({
  title,
  projectModelGroups,
  checkedModelGroups,
  onToggleModelGroup,
  timeRange,
  ...dataProps
}) {
  const [open, setOpen] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const timeSelectRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = timeSelectRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      setNarrow(entry.contentRect.width < 270);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!narrow) setOpen(false);
  }, [narrow]);

  const analysis = useAtomValue(modeAtom);
  const dataPermalink = useAtomValue(dataPermalinkAtom);
  const catalogQueries = useAtomValue(catalogQueriesAtom);
  // A derived analysis (e.g. lnd_conf) can fold a dimension away entirely, in
  // which case there is nothing for the reader to choose.
  const subsumed = catalogQueries.structure.subsumedFor(
    catalogQueries.derivedAnalysis,
  );

  const activeDimensionConfigs = catalogQueries.activeDimensions
    .filter(
      (dim) =>
        dim.filterType === "select" &&
        !subsumed.includes(dim.name) &&
        hasChoices(dim.name, dataProps, analysis),
    )
    .map((dimension) => {
      let choices = undefined;
      const values = dataProps[dimension.name];
      if (Array.isArray(values))
        choices = values
          .map((item) => (Array.isArray(item) ? item : [item, item.toString()]))
          .map(([value, label]) => ({ value, label }));
      return { name: dimension.name, choices };
    });

  const dimensionSelects = activeDimensionConfigs.map(({ name, choices }) => (
    <DimensionSelect
      choices={choices}
      key={name}
      className="w-auto min-w-35 mb-0"
      name={name}
      showSelectionMode={false}
    />
  ));

  const dimensionSelectsMobile = activeDimensionConfigs.map(
    ({ name, choices }) => (
      <DimensionSelect
        choices={choices}
        key={name}
        className="w-full mb-0"
        name={name}
        showSelectionMode={false}
      />
    ),
  );

  const mapOptions = (
    <MapOptionsPopover
      projectModelGroups={projectModelGroups}
      checked={checkedModelGroups}
      onToggle={onToggleModelGroup}
    />
  );
  const mapOptionsMobile = (
    <MapOptionsPopover
      projectModelGroups={projectModelGroups}
      checked={checkedModelGroups}
      onToggle={onToggleModelGroup}
      showLabel
    />
  );

  const portalLink = (
    <Button
      asChild
      size="icon"
      title={`Open ${title} in the Master Plan Data Portal`}
      variant="outline"
    >
      <a href={dataPermalink} target="_blank">
        <SquareArrowOutUpRight />
      </a>
    </Button>
  );

  return (
    <>
      {/* Always rendered so the TimeSelect can be measured via ResizeObserver;
          invisible + non-interactive when narrow so the overlay covers it */}
      <div
        className={`p-3 flex gap-2 items-center${narrow ? " invisible pointer-events-none" : ""}`}
      >
        {title && <h2 className="text-lg m-0 p-0 shrink-0 me-3">{title}</h2>}
        {dimensionSelects}
        <div ref={timeSelectRef} className="flex-1 min-w-0 flex items-center">
          <TimeSelect showSelectionMode={false} range={timeRange} />
        </div>
        <div className="flex shrink-0 gap-1">
          {mapOptions}
          <HelpDialog />
          {portalLink}
        </div>
      </div>
      {/* Narrow bar — overlays the wide toolbar when narrow */}
      {narrow && (
        <div className="absolute inset-x-0 top-0 p-3 flex items-center justify-between bg-popover z-10">
          {title && <h2 className="text-lg m-0 p-0 shrink-0">{title}</h2>}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setOpen((v) => !v)}
          >
            <Menu />
            <span className="sr-only">Open controls</span>
          </Button>
        </div>
      )}
      {/* Controls panel — absolutely positioned within the mini portal container */}
      {narrow && open && (
        <div className="absolute top-0 right-0 bottom-0 w-3/4 max-w-xs bg-popover border-l z-50 flex flex-col gap-5 p-4 shadow-lg">
          <div className="flex items-center justify-between">
            {title && <span className="text-base font-medium">{title}</span>}
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setOpen(false)}
            >
              <X />
              <span className="sr-only">Close</span>
            </Button>
          </div>
          {dimensionSelectsMobile}
          <TimeSelect showSelectionMode={false} range={timeRange} />
          {mapOptionsMobile}
          <HelpDialog showLabel />
          <Button
            asChild
            className="no-underline"
            title={`Open ${title} in the Master Plan Data Portal`}
            variant="outline"
          >
            <a href={dataPermalink} target="_blank">
              <SquareArrowOutUpRight />
              View in Data Portal
            </a>
          </Button>
        </div>
      )}
    </>
  );
}

function MiniPortalContent({
  title,
  projectModelGroups,
  timeRange,
  ...dataProps
}) {
  const colorMode = useSiteTheme();
  const selectedGeographies = useAtomValue(selectedGeographiesAtom);
  const [checkedModelGroups, setCheckedModelGroups] = useState(
    () => new Set(projectModelGroups.map(([value]) => value)),
  );

  const toggleModelGroup = (value) =>
    setCheckedModelGroups((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });

  // With nothing checked the server would fall back to the data's own model
  // group, so turn projects off instead. This overrides mp-ui's
  // `show_projects=true` because style params come after map options.
  const styleParams = checkedModelGroups.size
    ? Array.from(checkedModelGroups).map((value) => [
        "projects_model_group_id",
        value,
      ])
    : [["show_projects", false]];

  return (
    // mp-ui's ThemeProvider follows the site's color mode toggle through its
    // `theme` prop. The map (its controls and hover popup) and the chart both
    // read it.
    <ThemeProvider theme={colorMode}>
      <div className="relative border bg-popover mb-6">
        <Suspense>
          <MiniPortalToolbar
            title={title}
            projectModelGroups={projectModelGroups}
            checkedModelGroups={checkedModelGroups}
            onToggleModelGroup={toggleModelGroup}
            timeRange={timeRange}
            {...dataProps}
          />
          <div className="h-125 max-h-[40vh] relative">
            <Map className="h-125 max-h-[40vh]" styleParams={styleParams} />
            <MiniPortalInstructions />
          </div>
        </Suspense>
        <Suspense>
          {selectedGeographies.length > 0 && (
            <div className="h-125 max-h-[40vh] p-3">
              <Chart />
            </div>
          )}
        </Suspense>
      </div>
    </ThemeProvider>
  );
}

export default function MiniPortal({
  title,
  projectModelGroups = defaultProjectModelGroups,
  // Years the time slider offers (inclusive): MP29's run, unless overridden
  // (e.g. MP23 placeholders). Kept out of dataProps, which become API params.
  timeRange = [2029, 2079],
  ...dataProps
}) {
  const analysis = useAtomValue(modeAtom);
  const filteredDataProps = Object.fromEntries(
    Object.entries(dataProps).filter(
      ([name]) => !hasChoices(name, dataProps, analysis),
    ),
  );

  return (
    <JotaiProvider store={store}>
      <ScopeDataProvider {...filteredDataProps}>
        <MiniPortalContent
          title={title}
          projectModelGroups={projectModelGroups}
          timeRange={timeRange}
          {...dataProps}
        />
      </ScopeDataProvider>
    </JotaiProvider>
  );
}
