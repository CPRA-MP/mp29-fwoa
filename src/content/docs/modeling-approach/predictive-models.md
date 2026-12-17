---
title: "Predictive Models"
description: The ICM and storm surge-based flood risk models used for the 2029 Coastal Master Plan
sidebar:
  order: 2
---

<figure>

![MP29 Predictive Models: the Integrated Compartment Model (ICM) is the landscape model. Its outputs feed the Storm Surge and Wave Models (ADCIRC + SWAN) and the Coastal Louisiana Risk Assessment Model (CLARA), which together make up the Storm Surge-Based Flood Risk Models. ADCIRC + SWAN outputs feed CLARA.](./mp29-predictive-models.svg)

<figcaption>Figure 2. MP29 Predictive Models</figcaption>
</figure>

Analysis for Coastal Master Plan development primarily uses a suite of four models (Figure 2). The Integrated Compartment Model (ICM) applies environmental inputs and scenario assumptions to simulate annual changes in hydrology, salinity, elevation, land and water distribution, vegetation, habitat, and related ecological conditions to predict landscape changes. Landscape outputs from the ICM serve as inputs to the Storm Surge-Based Flood Risk Models, including Advanced Circulation (ADCIRC) and Simulating Waves Nearshore (SWAN), which together predict storm surge and waves, and Coastal Louisiana Risk Assessment (CLARA), which uses those predictions along with information on coastal communities to predict damages from storms and assess flood risk.

Modeling outputs are used to inform Metrics, which are used to: assess future conditions, evaluate candidate project effects, and support decision-making and coastal planning efforts. For MP29, metrics are categorized as being either a primary or secondary metric. The primary metrics relate to the highest-level goals of the coastal master plan—reduction in land loss for restoration projects and reduction in damages from storm surge-based flooding for risk-reduction projects.

The secondary metrics provide additional information and context related to project effects and tradeoffs. Examples of secondary metrics to be considered for MP29 include outputs related to [land and water](../results/land-water.md), including new outputs incorporating [confidence-weighting](../results/confidence-weighting.md) across future scenarios; [hydrology](../results/hydrology.md); [vegetation](../results/vegetation.md); and [habitat quality](../results/habitat-quality.md).

:::note

Links to additional storm surge-based flood risk outputs, including Expected Annual Damages, Expected Annual Structure Damages, and Exposure to Flooding will be added in the future.

:::

Exploration of model outputs can help us understand possible changes in land, habitat, and storm flooding, which can inform the development of candidate projects intended to change potential future outcomes. While maps demonstrate spatial patterns and extent of change at specific points in time, comparisons across years show patterns and trends over time. Comparison of results across scenarios also helps indicate how strongly changes depend on variable assumptions.

## Integrated Compartment Model (ICM) {#integrated-compartment-model-icm}

### ICM Subroutines

The ICM produces MP29 FWOA landscape results. The ICM subroutines represent hydrology and salinity, wetland morphology and land change, vegetation, and habitat or ecological metrics. The first three subroutines are linked and exchange information during annual simulations. For example, water levels and salinity can affect vegetation, which can affect organic matter accumulation. Changes in elevation and inundation can then affect the distribution of land and water.

_Table 1. Overview of ICM subroutines with their primary functions and representative outputs._

| ICM Subroutine | Primary Function | Representative Outputs |
| --- | --- | --- |
| ICM-Hydro | Simulates water movement, water level, salinity; produces hydrologic conditions that serve as inputs to other model subroutines. | Water level, salinity |
| ICM-Morph | Simulates land-water transitions and elevation change via application of processes including sediment deposition, accretion, and subsidence. | Elevation, [land gain/loss](../results/land-water.md#land-change), [land type](../results/land-water.md#land-type-water-depth), land/water |
| ICM-LAVegMod | Simulates mortality, establishment, dispersal, and changes in cover of vegetation in response to environmental conditions. | Species distributions, [Vegetation Community Type](../results/vegetation.md#vegetation-community-type-vct), [FFIBS](../results/vegetation.md#ffibs) |
| Habitat Calculations | Translates landscape and vegetation outputs into habitat evaluation products. | [Habitat suitability results by species](../results/habitat-quality.md#icm-habitat-suitability-indices-icm-hsis), [wetland value assessments](../results/habitat-quality.md#icm-wetland-value-assessments-icm-wvas), and [habitat diversity indices](../results/habitat-quality.md#icm-habitat-diversity-index-icm-hdi). |

## Storm Surge-Based Flood Risk Models

MP29 Storm Surge-Based Flood Risk Models, ADCIRC + SWAN and CLARA, rely on ICM landscape outputs and assumptions about sea level rise and other existing and future conditions to estimate storm surge and waves based on storms of various intensities and tracks, and describe physical flood hazard. CLARA uses modeled flooding and information about exposed structures to estimate storm surge-based flood risk.

:::note

More information and detail on storm surge-based flood risk models will be added when outputs from those runs are available to share. In the meantime, see [MP23 risk modeling documentation](https://coastal.la.gov/wp-content/uploads/2023/08/C11_2023RiskModel_Jan2023_v3.pdf).

:::
