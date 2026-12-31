# DeepWatch – Machine Learning Findings (2024)

## 1. Project Objective and Dataset

DeepWatch analyzes apparent fishing activity near submarine cable routes to identify behavioural profiles and geographical concentrations that may deserve further investigation.

The study uses unsupervised machine learning because verified submarine cable damage labels are unavailable.

### Data sources

- **Fishing activity:** Global Fishing Watch Apparent Fishing Effort v3 AIS dataset (2024).
- **Cable routes:** Submarine cable route GeoJSON dataset.
- **Study region:** Latitude -40° to 30° and longitude 20° to 120°.

The study region covers parts of the Indian Ocean, Arabian Sea, Bay of Bengal, Persian Gulf, Southeast Asia, East Asia, and the western Pacific. It is a broad regional study window, not a worldwide analysis.

### Definition of a location

A location represents a 0.1° × 0.1° geographical grid cell created by aggregating fishing activity. The underlying fishing dataset has a finer 0.01° grid resolution.

The hotspot analysis considers fishing records within 5 km of their nearest submarine cable route.

A total of 28,094 geographical grid cells were used for the behavioural clustering analysis.

## 2. K-Means Behavioural Clustering

**Algorithm:** K-Means  
**Selected clusters:** 3  
**Silhouette score:** 0.5065 (sample-based evaluation)

### Features and preprocessing

Six features were selected:

1. `log_fishing_hours` – Log-transformed total fishing hours.
2. `active_day_ratio` – Proportion of days with recorded fishing activity.
3. `trawler_share` – Proportion of fishing hours associated with trawlers.
4. `dredge_share` – Proportion of fishing hours associated with dredging.
5. `longline_share` – Proportion of fishing hours associated with drifting longlines.
6. `avg_nearest_cable_km` – Average distance to the nearest submarine cable.

All six features were standardized using `StandardScaler` before applying K-Means.

Cable distance is included as a clustering feature. Therefore, the resulting behavioural profiles reflect both fishing characteristics and proximity to submarine cable routes.

### Why K=3 was selected

K=2 achieved a slightly higher silhouette score (0.5228), compared with 0.5065 for K=3.

However, K=2 primarily separated lower-activity, longline-associated locations from higher-activity, trawler-dominated locations. It did not isolate the distinctive dredge-heavy profile.

K=3 was selected because it additionally isolates this dredge-heavy profile with only a small drop in silhouette score.

### Cluster results

| Cluster | Locations | Characteristics |
|---|---:|---|
| 0 | 23,972 | Low fishing activity, relatively high longline share |
| 1 | 4,092 | Higher fishing activity, predominantly trawler-associated |
| 2 | 30 | Distinctive dredge-heavy activity |

The third cluster is very small, representing approximately 0.11% of all locations. Its findings should therefore be interpreted cautiously.

## 3. DBSCAN Geographical Clustering

**Algorithm:** DBSCAN  
**Epsilon:** 20 km  
**Minimum samples:** 5  
**Distance metric:** Haversine

DBSCAN was applied to geographical coordinates to identify dense concentrations of fishing activity.

### Results

- Geographical clusters identified: 425
- Noise locations: 2,442
- Noise percentage: 8.69%

DBSCAN identified geographical concentrations independently of the behavioural profiles identified by K-Means.

The clusters represent spatial density, not actual cable damage or failure probability.

## 4. Combined K-Means and DBSCAN Analysis

The two clustering results were combined to investigate which fishing behaviour profiles occurred within particular geographical concentrations.

One notable finding was:

**DBSCAN spatial cluster S2** contained 744 locations, of which 693 (93.15%) belonged to **K-Means behaviour cluster 1**.

This indicates that the spatial cluster was predominantly associated with the higher-activity, trawler-dominated fishing profile.

This analysis connects geographical concentrations with fishing behaviour, helping identify areas that may deserve closer investigation.

## 5. Dredge Activity Investigation

The K-Means dredge-heavy behaviour cluster contained 30 locations.

### Key findings

- Total dredge-associated fishing hours: 21,108.38 hours.
- Dredge hours in the top nine locations: 19,666.29 hours.
- Contribution from the top nine locations: 93.17%.
- Mean distance to the nearest cable across all 30 locations: approximately 1.98 km.

The nine leading locations were concentrated in the Persian Gulf region.

Dredging can involve seabed interaction, making these locations worthy of further investigation. However, proximity does not establish that fishing equipment contacted or damaged a submarine cable.

The concentration also warrants checking the underlying AIS-derived gear classifications before drawing conclusions about actual dredging activity.

## 6. Limitations and Considerations

1. **AIS data limitations:** Apparent fishing activity is inferred from vessel AIS signals and machine-learning classifications. It may not represent every fishing operation accurately.

2. **Gear classification uncertainty:** Fishing gear categories inferred from AIS data can be incorrect or incomplete. The nine Persian Gulf locations account for 93.17% of the dredge-associated hours and should be independently investigated.

3. **No verified damage labels:** The dataset does not contain confirmed cable damage or failure events. Consequently, the models cannot establish actual damage probabilities.

4. **Cable route accuracy:** The available cable geometries may not perfectly represent the actual seabed positions of submarine cables.

5. **Proximity does not prove damage:** Fishing activity near a cable does not establish physical contact. Different gear types also have different levels of seabed interaction.

6. **Silhouette score interpretation:** The silhouette score measures how well-separated clusters are in feature space. It does not establish whether the clusters are correct or meaningful in the real world.

7. **DBSCAN parameter sensitivity:** Results depend on the selected epsilon distance of 20 km and minimum sample count of 5. Different settings may produce different cluster structures and noise percentages.

8. **Regional coverage:** The analysis covers the defined regional study window, not all global submarine cable routes and fishing activity.

## 7. Conclusion

The experiments demonstrate that unsupervised machine learning can identify different fishing-activity profiles and geographical concentrations near submarine cable routes.

The K-Means analysis identified a distinctive dredge-heavy profile, while DBSCAN revealed dense geographical concentrations of fishing activity.

The Persian Gulf dredge-associated concentration and trawler-dominated geographical clusters are useful findings for further maritime exposure investigation.

DeepWatch currently provides fishing-exposure intelligence and analytical support. It does not yet provide confirmed cable damage prediction, failure prediction, or predictive maintenance.