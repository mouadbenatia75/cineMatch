from pathlib import Path
import sys
import json
import pandas as pd
from sklearn.metrics.pairwise import cosine_similarity

BASE_DIR = Path(__file__).resolve().parent
CACHE_FILE = BASE_DIR / "movie_similarity_cache.pkl"


def load_similarity_matrix() -> pd.DataFrame:
    if CACHE_FILE.exists():
        return pd.read_pickle(CACHE_FILE)

    movies = pd.read_csv(BASE_DIR / "movies.csv")
    ratings = pd.read_csv(BASE_DIR / "ratings.csv")
    movie_data = pd.merge(movies, ratings, on="movieId")

    user_movie_matrix = (
        movie_data.pivot_table(index="userId", columns="title", values="rating")
        .fillna(0)
        .astype("float32")
    )

    movie_similarity = cosine_similarity(user_movie_matrix.T)
    movie_similarity_df = pd.DataFrame(
        movie_similarity,
        index=user_movie_matrix.columns,
        columns=user_movie_matrix.columns,
    )

    movie_similarity_df.to_pickle(CACHE_FILE)
    return movie_similarity_df


movie_similarity_df = load_similarity_matrix()


def recommend_movies(movie_title, num_recommendations=5):
    if movie_title not in movie_similarity_df.columns:
        return {"error": "Movie not found in the dataset."}

    similarities = movie_similarity_df[movie_title].sort_values(ascending=False)[
        1 : num_recommendations + 1
    ]
    return {"recommendations": similarities.index.tolist()}

def get_top_rated_movies(num_movies=5, min_ratings=50):
    movies_df = pd.read_csv(BASE_DIR / "movies.csv")
    ratings_df = pd.read_csv(BASE_DIR / "ratings.csv")

    movies_df.columns = movies_df.columns.str.strip()
    ratings_df.columns = ratings_df.columns.str.strip()

    stats = (
        ratings_df.groupby("movieId", as_index=False)["rating"]
        .agg(avg_rating="mean", rating_count="count")
    )

    qualified = stats[stats["rating_count"] >= min_ratings]
    merged = pd.merge(
        qualified,
        movies_df[["movieId", "title"]],
        on="movieId",
        how="inner",
    )

    top_movies = merged.sort_values(
        by=["avg_rating", "rating_count"], ascending=[False, False]
    ).head(num_movies)

    return {
        "top_five": [
            {
                "title": str(row["title"]),
                "avg_rating": round(float(row["avg_rating"]), 2),
                "rating_count": int(row["rating_count"]),
            }
            for _, row in top_movies.iterrows()
        ]
    }
STATS_CACHE_FILE = BASE_DIR / "dataset_stats_cache.json"
def get_dataset_stats():
    if STATS_CACHE_FILE.exists():
        with open(STATS_CACHE_FILE, "r") as f:
            return json.load(f)

    movies_df = pd.read_csv(BASE_DIR / "movies.csv")
    ratings_df = pd.read_csv(BASE_DIR / "ratings.csv")

    movies_df.columns = movies_df.columns.str.strip()
    ratings_df.columns = ratings_df.columns.str.strip()

    ratings_clean = ratings_df.dropna(subset=["rating"]).copy()
    ratings_clean["rating"] = pd.to_numeric(ratings_clean["rating"], errors="coerce")
    ratings_clean = ratings_clean.dropna(subset=["rating"])

    total_movies = int(len(movies_df))
    total_ratings = int(len(ratings_clean))
    total_users = int(ratings_clean["userId"].nunique()) if "userId" in ratings_clean.columns else 0
    global_avg_rating = (
        round(float(ratings_clean["rating"].mean()), 2) if total_ratings > 0 else 0.0
    )
    r = ratings_clean["rating"]
    rating_buckets = {
        "0.5–1.5": int(((r >= 0.5) & (r <= 1.5)).sum().item() if hasattr(((r >= 0.5) & (r <= 1.5)).sum(), "item") else int(((r >= 0.5) & (r <= 1.5)).sum())),
        "2.0–2.5": int(((r >= 2.0) & (r <= 2.5)).sum()),
        "3.0–3.5": int(((r >= 3.0) & (r <= 3.5)).sum()),
        "4.0–4.0": int((r == 4.0).sum()),
        "4.5–5.0": int((r >= 4.5).sum()),
    }
    top_genres = []
    if "genres" in movies_df.columns:
        genre_series = (
            movies_df["genres"]
            .dropna()
            .astype(str)
            .str.split("|")
            .explode()
            .str.strip()
        )
        genre_series = genre_series[
            (genre_series != "") & (genre_series != "(no genres listed)")
        ]
        genre_counts = genre_series.value_counts().head(6)
        top_genres = [
            {"genre": str(genre), "count": int(count)}
            for genre, count in genre_counts.items()
        ]
    stats_payload = {
        "totalMovies": total_movies,
        "totalRatings": total_ratings,
        "totalUsers": total_users,
        "globalAvgRating": global_avg_rating,
        "topGenres": top_genres,
        "ratingBuckets": rating_buckets,
    }
    

    with open(STATS_CACHE_FILE, "w") as f:
        json.dump(stats_payload, f)

    return stats_payload


if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--top-five":
        print(json.dumps(get_top_rated_movies()))
    elif len(sys.argv) > 1 and sys.argv[1] == "--stats":
        print(json.dumps(get_dataset_stats()))
    elif len(sys.argv) > 1:
        movie_input = sys.argv[1]
        result = recommend_movies(movie_input)
        print(json.dumps(result))