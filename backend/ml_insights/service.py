from database.collections import kmeans_results, dbscan_results, dredge_results


async def cluster_summary():
    kmeans_count = await kmeans_results.count_documents({})
    dbscan_count = await dbscan_results.count_documents({})
    dredge_count = await dredge_results.count_documents({})

    sizes_cursor = await kmeans_results.aggregate([
        {"$group": {"_id": "$cluster", "locations": {"$sum": 1}}},
        {"$sort": {"_id": 1}}
    ])
    sizes = await sizes_cursor.to_list(length=20)

    spatial_cursor = await dbscan_results.aggregate([
        {"$group": {"_id": "$spatial_cluster", "locations": {"$sum": 1}}},
        {"$sort": {"locations": -1}}
    ])
    spatial_sizes = await spatial_cursor.to_list(length=500)

    return {
        "kmeans_locations": kmeans_count,
        "dbscan_locations": dbscan_count,
        "dredge_locations": dredge_count,
        "kmeans_cluster_sizes": sizes,
        "dbscan_cluster_count": len([x for x in spatial_sizes if x["_id"] != -1]),
        "dbscan_noise_locations": next(
            (x["locations"] for x in spatial_sizes if x["_id"] == -1), 0
        )
    }


async def get_kmeans():
    return await kmeans_results.find({}, {"_id": 0}).limit(5000).to_list(length=5000)


async def get_dbscan():
    return await dbscan_results.find({}, {"_id": 0}).limit(5000).to_list(length=5000)


async def get_dredge():
    return await dredge_results.find({}, {"_id": 0}).limit(100).to_list(length=100)
