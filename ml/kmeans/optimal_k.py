import pandas as pd
import matplotlib.pyplot as plt
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score

# Load scaled dataset
df = pd.read_csv("../scaled_features_2024.csv")

X = df.drop(columns=["grid_lat", "grid_lon"])

inertia = []
silhouette = []
k_values = range(2, 11)

# Test different cluster numbers
for k in k_values:

    model = KMeans(n_clusters=k, random_state=42, n_init=10)
    labels = model.fit_predict(X)

    inertia.append(model.inertia_)

    score = silhouette_score(X, labels, sample_size=3000, random_state=42)

    silhouette.append(score)

    print("K:", k, "Silhouette Score:", round(score, 4))


# Elbow plot
plt.plot(k_values, inertia, marker="o")
plt.xlabel("Number of Clusters (K)")
plt.ylabel("Inertia")
plt.title("Elbow Method")
plt.grid()
plt.show()

# Silhouette plot
plt.plot(k_values, silhouette, marker="o")
plt.xlabel("Number of Clusters (K)")
plt.ylabel("Silhouette Score")
plt.title("Silhouette Method")
plt.grid()
plt.show()
