---
title: "Future Scenarios"
description: MP29 future scenarios, environmental input assumptions, and sea level rise
sidebar:
  order: 4
  label: Future Scenarios
---

We use future scenarios to understand how external drivers of coastal conditions could change the coast over 50 years, which helps us select projects that will have lasting benefits. Because even with the best modeling tools, we cannot predict or forecast exactly what will happen, understanding the effects of known uncertainties is an important aspect of planning for the future. MP29 uses multiple future scenarios to represent future conditions across several environmental variables and account for uncertainty around sea level rise. Candidate Project Evaluation using a range of plausible outcomes allows for selection of projects that have benefits across a range of future conditions.

## MP29 Future Scenarios {#mp29-future-scenarios}

Predictive Modeling for MP29 uses [future scenarios](https://coastal.la.gov/wp-content/uploads/2026/12/MP29-Scenarios-for-Project-Selection_20260825_clean.pdf) to explore a range of plausible future conditions. To constrain and better understand outputs, all scenarios currently modeled for FWOA apply projections for changing environmental conditions derived from, or aligned with, the same set of assumptions related to future climate and emissions, specifically the Coupled Model Intercomparison Project Phase 6 (CMIP6) Shared Socioeconomic Pathway 2-4.5 (SSP2-4.5). This pathway generally assumes an extension of current emissions trends and policies, providing a clear connection between current and future conditions, but it only represents one plausible future in terms of climate policy and emissions. Other, also plausible, climate assumptions lead to different projections for environmental conditions that would result in different impacts to coastal Louisiana compared to projections derived from SSP2-4.5.

:::note

Projections based on different climate assumptions beyond those for SSP2-4.5 were not incorporated into the future scenarios modeled for FWOA so far but may be explored later in the modeling process for MP29.

:::

Although the values that serve as model inputs may vary spatially and/or over time during 50 year simulations, most environmental and built environment conditions are consistently applied across future scenarios for MP29 (Table 2). **Sea level rise** is the one environmental input that varies across scenarios.

_Table 2. Input Assumptions for the MP29 Future Scenarios applied for FWOA._

<table>
<thead>
<tr><th>Environmental Input</th><th>Modeled Values or Rates</th><th>How it is represented</th><th>Role in MP29 modeling</th><th>Source</th></tr>
</thead>
<tbody>
<tr><td>Sea Level Rise</td><td>Increase of 0.16 to 0.81 m (2020–2079)</td><td>Rate changes over time, not spatially; varies by future scenario</td><td>Directly impacts water level</td><td>SSP2-4.5 5th to 95th percentile projections (downscaled)</td></tr>
<tr><td>Subsidence*</td><td>Range: &lt;2 to &gt;18 mm/year</td><td rowspan="2">Spatially variable rates held constant over time; applied consistently across future scenarios.</td><td rowspan="2">Directly impacts elevation</td><td>Derived from Benchmark-based observations, interpolated spatially</td></tr>
<tr><td>Shallow Soil Factor*</td><td>Range: -6 to &gt;2 mm/year</td><td>Derived from CRMS observations of surface elevation change, by ICM eco-region; not included in subsidence</td></tr>
<tr><td>Precipitation</td><td rowspan="4">Variable over 50 years</td><td rowspan="5">Atmospheric and other boundary conditions are spatially varied and vary over time due to seasonal trends and other atmospheric forcings. Long term changes to these trends (e.g., warmer temperatures) are derived from SSP2-4.5 50th percentile climate projections and are applied consistently across all future scenarios.</td><td rowspan="5">Provide boundary forcings that influence hydrology, vegetation, and habitat suitability</td><td rowspan="2">Future changes from SSP2-4.5 50th percentile climate projections that are then applied to spatial and seasonal trends determined from historic data</td></tr>
<tr><td>Temperature</td></tr>
<tr><td>Evapotranspiration</td><td>Changes from historic temperature are used to estimate ET using the Hargreaves-Samani formulation</td></tr>
<tr><td>Tributary Flows</td><td>Changes from historic precipitation and seasonal wetness used to develop representative riverine flow boundaries</td></tr>
<tr><td>River Flow (Mississippi and Atchafalaya)</td><td>Slight increase over 50 years</td><td>US Army Corps of Engineers (ERDC) projections of continental-scale river flows (GFDL-ESM2G, CMIP5 RCP 4.5)</td></tr>
<tr><td>Storm Intensity</td><td>5% increase over 50 years</td><td>Linear change over time to central pressure deficit probability, applied consistently across future scenarios.</td><td>Influences storm surge</td><td>Assumptions based on assessment from Knutson et al., <a href="#ref-knutson-2020">2020</a> and <a href="#ref-knutson-2021">2021</a></td></tr>
<tr><td>Population (and structure inventory)</td><td>No change over 50 years</td><td>Spatially variable; applied consistently across future scenarios</td><td>Contributes to storm surge-based flood risk damages</td><td>Defined with data from existing conditions (e.g., U.S. Census Bureau, NSI 26 structure data)</td></tr>
</tbody>
</table>

\* **[Subsidence](https://cims.coastal.la.gov/RecordDetail.aspx?Root=0&sid=26794)**, **[Shallow Soil Factor (SSF)](https://cims.coastal.la.gov/RecordDetail.aspx?Root=0&sid=27746)**, and accretion contribute to vertical land motion, but accretion is driven by the accumulation of organic and mineral material, which is dynamically calculated by the ICM.

For FWOA simulations, five sea level rise rates were modeled, all derived from downscaled SSP2-4.5 projections averaged across six Gulf gauges with vertical land motion excluded (because vertical land motion is addressed in other parts of the modeling process). Modeled sea level rise rates represent the 5th, 17th, 50th, 83rd, and 95th percentile projections from SSP2-4.5 ensemble runs. Plotting these SLR projections with observed data and extrapolated trends from that data demonstrates that SLR projected for SSP2-4.5 50th represents a good approximation of what to expect if current trends continue (Figure 4).

<figure>

![Regionally adjusted Gulf sea level relative to 2020, from 1925 to 2079, showing CMIP6 SSP2-4.5 projections at the 5th, 17th, 50th, 83rd, and 95th percentiles, observed Pensacola annual mean sea level and NOAA altimeter data, and trends extrapolated from 2025 with and without acceleration.](./mp29-sea-level-projections.png)

<figcaption>Figure 4. Regional CMIP6 Sea Level Projections with rates applied for MP29 Future Scenarios used for project selection (50th and 95th) and confidence weighting (5th, 17th, 50th, 83rd, and 95th) and observed data with extrapolated trends. The observed relative sea level rise data from Pensacola was adjusted to remove an estimated 1.45 mm/yr of subsidence at the NOAA gauge. This subsidence rate was estimated by comparing 1992–2025 sea level trends between the Pensacola gauge and the NOAA satellite altimetry data.</figcaption>
</figure>

### Project Selection Scenarios

Two future scenarios will support Candidate Project Evaluation and selection for MP29: [MP29 Future Scenario A and MP29 Future Scenario B](https://coastal.la.gov/wp-content/uploads/2026/12/MP29-Scenarios-for-Project-Selection_20260825_clean.pdf) (Table 3). MP29 Future Scenario A applies a relatively lower sea level rise condition of 0.39 m from 2020 through 2079 that comes from the CMIP6 SSP2-4.5 50th-percentile projections and can be interpreted as a continuation of current emissions and policy trends. MP29 Future Scenario B applies a relatively higher condition of 0.81 m from 2020 through 2079 that comes from the CMIP6 SSP2-4.5 95th-percentile projections and can be interpreted as a “what if” scenario representing worse, but not worst, case conditions (Figure 4). Candidate Project benefits will be evaluated using both project selection scenarios to check for robustness across two plausible future conditions.

Projected sea level differs by a relatively small amount between MP29 Future Scenarios A and B in the near-term because their rise is constrained by observed trends and processes already under way (Figure 4). The projections spread apart over time as uncertainty related to other processes, like ocean warming and icesheet and glacier loss, accumulates. In general, because MP29 Future Scenario B models a relatively higher rate of sea level rise, it is expected to produce greater land loss and deeper storm surge flooding than Scenario A. Because differences in projected sea level rise increase over time between the two project selection scenarios, greater differences in modeled outputs and metrics between the two scenarios are also expected further into the future.

_Table 3. Sea level rise assumptions for MP29 Future Scenario A and Scenario B._

| Scenario | SLR Rate Modeled | Role in MP29 Candidate Project Evaluation | Source |
| --- | --- | --- | --- |
| MP29 Future Scenario A | **1.27 ft** (0.39 m), sea level rise 2020–2079 | Relatively lower MP29 project-selection sea-level-rise scenario | CMIP6 SSP2-4.5 50th-percentile sea-level-rise projections (6 gages, vertical land motion excluded) |
| MP29 Future Scenario B | **2.64 ft** (0.81 m), sea level rise 2020–2079 | Relatively higher MP29 project-selection sea-level-rise scenario | CMIP6 SSP2-4.5 95th-percentile sea-level-rise projections (6 gages, vertical land motion excluded) |

### Interpreting Results Across Scenarios

Comparing [model outputs](../results/index.md#scenario-specific-fwoa-results) across future scenarios shows the effects of variable assumptions for sea level rise. Similar patterns indicate less sensitivity to the selected sea level rise assumption, while different patterns among scenarios improve understanding of modeled dynamics. [Confidence products](https://coastal.la.gov/wp-content/uploads/2026/12/Confidence-weighted-LandWater-CLEAN.pdf) new for MP29 (i.e., [confidence-weighted land/water](../results/confidence-weighting.md#confidence-weighted-land-water) and [confidence-weighted land change](../results/confidence-weighting.md#confidence-weighted-land-change)) can provide additional context related to the impact of scenario assumptions that may improve understanding of possible future conditions and help inform decisions. As for any modeled results, these outputs should be considered along with relevant technical documentation.

:::note

Technical documentation for master plan modeling tools is available from the [2023 Coastal Master Plan](https://coastal.la.gov/our-plan/2023-coastal-master-plan/2023-plan-appendices/#C). Updated documentation for MP29 will be shared when available.

:::

## References

- <span id="ref-knutson-2020"></span>Knutson, T., Camargo, S. J., Chan, J. C., Emanuel, K., Ho, C. H., Kossin, J., ... & Wu, L. (2020). Tropical Cyclones and Climate Change Assessment: Part II: Projected Response to Anthropogenic Warming. _Bulletin of the American Meteorological Society, 101_(3), E303–E322. <https://doi.org/10.1175/BAMS-D-18-0194.1>
- <span id="ref-knutson-2021"></span>Knutson, T. R., Chung, M. V., Vecchi, G., Sun, J., Hsieh, T.-L., & Smith, A. J. P. (2021). ScienceBrief Review: Climate change is probably increasing the intensity of tropical cyclones. In C. Le Quéré, P. Liss, & P. Forster (Eds.), _Critical Issues in Climate Change Science_. <https://doi.org/10.5281/zenodo.4570334>
