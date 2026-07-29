import streamlit as st
import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.ticker as mticker
import numpy as np

# ─────────────────────────────────────────────
# PAGE CONFIG
# ─────────────────────────────────────────────
st.set_page_config(
    page_title="Netflix Analytics",
    page_icon="🎬",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ─────────────────────────────────────────────
# CUSTOM CSS
# ─────────────────────────────────────────────
st.markdown(
    """
    <style>
    /* Sidebar */
    [data-testid="stSidebar"] {
        border-right: 2px solid #E50914;
    }
    [data-testid="stSidebar"] h1 {
        color: #E50914 !important;
    }

    /* Headings */
    h1 { color: #E50914 !important; }
    h2 { color: #ffffff !important; }
    h3 { color: #cccccc !important; }

    /* Buttons */
    .stButton > button {
        background-color: #E50914 !important;
        color: white !important;
        border: none !important;
        border-radius: 4px !important;
        font-weight: 600 !important;
        width: 100% !important;
        padding: 0.5rem 1rem !important;
    }
    .stButton > button:hover {
        background-color: #b20710 !important;
        color: white !important;
    }

    /* Metric cards */
    [data-testid="metric-container"] {
        background-color: #1a1a1a;
        border: 1px solid #333;
        border-radius: 10px;
        padding: 16px;
    }
    [data-testid="stMetricValue"] { color: #E50914 !important; }

    /* Form inputs */
    .stSelectbox, .stTextInput, .stNumberInput, .stTextArea {
        background-color: #1a1a1a !important;
    }

    /* Divider */
    hr { border-color: #333 !important; }

    /* Radio buttons in sidebar */
    .stRadio label { color: white !important; }
    </style>
    """,
    unsafe_allow_html=True,
)

# ─────────────────────────────────────────────
# MATPLOTLIB DARK STYLE HELPER
# ─────────────────────────────────────────────
DARK_BG = "#141414"
CARD_BG = "#1a1a1a"
RED = "#E50914"
GREEN = "#46d369"
GRID_COLOR = "#333"
TEXT_COLOR = "white"

def style_ax(ax, title="", xlabel="", ylabel=""):
    ax.set_facecolor(CARD_BG)
    ax.tick_params(colors=TEXT_COLOR)
    ax.set_xlabel(xlabel, color=TEXT_COLOR, fontsize=11)
    ax.set_ylabel(ylabel, color=TEXT_COLOR, fontsize=11)
    ax.set_title(title, color=TEXT_COLOR, fontsize=13, pad=12)
    ax.grid(True, color=GRID_COLOR, linestyle="--", alpha=0.5)
    for spine in ax.spines.values():
        spine.set_color("#444")

def make_fig(w=12, h=5):
    fig, ax = plt.subplots(figsize=(w, h), facecolor=DARK_BG)
    return fig, ax

# ─────────────────────────────────────────────
# DATA LOADING (cached)
# ─────────────────────────────────────────────
@st.cache_data
def load_csv(file_obj):
    return pd.read_csv(file_obj)

@st.cache_data
def load_path(path):
    return pd.read_csv(path)

# ─────────────────────────────────────────────
# SIDEBAR
# ─────────────────────────────────────────────
with st.sidebar:
    st.markdown("# 🎬 Netflix")
    st.markdown("### Analytics Dashboard")
    st.markdown("---")

    uploaded = st.file_uploader("Upload netflix_titles.csv", type=["csv"])

    st.markdown("---")
    st.markdown("**Navigation**")
    page = st.radio(
        "", 
        ["🏠 Overview", 
         "📊 Content Trends", 
         "🌍 Country Analysis",
         "📅 Release Year",
         "🎭 Genre Trends",
         "➕ Add Entry"],
        label_visibility="collapsed"
    )
    st.markdown("---")
    st.caption("Made by Arnav Chotuuu :)" )

# ─────────────────────────────────────────────
# LOAD DATA
# ─────────────────────────────────────────────
df = None
if uploaded is not None:
    try:
        df = load_csv(uploaded)
    except Exception:
        st.error("The uploaded file could not be read. Please upload a valid CSV file.")
        st.stop()
else:
    st.title("🎬 Netflix Analytics Dashboard")
    st.warning("Please upload **netflix_titles.csv** using the sidebar to get started.")
    st.info("💡 Sidebar mein file uploader hai — CSV upload karo aur dashboard unlock ho jaayega!")
    st.stop()

# ═══════════════════════════════════════════════════════════════
# PAGE: OVERVIEW
# ═══════════════════════════════════════════════════════════════
if page == "🏠 Overview":
    st.title("🎬 Netflix Analytics Dashboard")
    st.caption(f"Dataset loaded: **{len(df):,}** titles")
    st.markdown("---")

    # KPI Row
    movies = int((df["type"] == "Movie").sum())
    shows  = int((df["type"] == "TV Show").sum())
    countries = df["country"].dropna().str.split(", ").explode().nunique()
    directors = df["director"].dropna().nunique()

    c1, c2, c3, c4 = st.columns(4)
    c1.metric("📽 Total Titles", f"{len(df):,}")
    c2.metric("🎬 Movies", f"{movies:,}")
    c3.metric("📺 TV Shows", f"{shows:,}")
    c4.metric("🌍 Countries", f"{countries:,}")

    st.markdown("---")

    # Two charts side by side
    col1, col2 = st.columns(2)

    with col1:
        st.subheader("Content Split")
        fig, ax = plt.subplots(figsize=(5, 4), facecolor=DARK_BG)
        ax.set_facecolor(CARD_BG)
        vals = [movies, shows]
        labels = ["Movies", "TV Shows"]
        colors = [RED, GREEN]
        wedges, texts, autos = ax.pie(
            vals, labels=labels, autopct="%1.1f%%",
            colors=colors, startangle=90,
            textprops={"color": TEXT_COLOR, "fontsize": 12}
        )
        for a in autos:
            a.set_color(TEXT_COLOR)
        ax.set_title("Movies vs TV Shows", color=TEXT_COLOR, fontsize=13)
        st.pyplot(fig)
        plt.close()

    with col2:
        st.subheader("Top 10 Countries")
        top_countries = (
            df["country"].dropna()
            .str.split(", ").explode()
            .value_counts().head(10)
        )
        fig, ax = make_fig(6, 4)
        ax.barh(top_countries.index[::-1], top_countries.values[::-1], color=RED)
        style_ax(ax, "Top Countries by Titles", "Count", "")
        ax.tick_params(axis="y", colors=TEXT_COLOR)
        plt.tight_layout()
        st.pyplot(fig)
        plt.close()

    st.markdown("---")
    st.subheader("📋 Dataset Preview")
    st.dataframe(df.head(10), use_container_width=True)

# ═══════════════════════════════════════════════════════════════
# PAGE: CONTENT TRENDS
# ═══════════════════════════════════════════════════════════════
elif page == "📊 Content Trends":
    st.title("📊 Content Trends")
    st.caption("Movies aur TV Shows ki rating-wise analysis")
    st.markdown("---")

    movies_df = (
        df[df["type"] == "Movie"][["title", "rating"]]
        .reset_index(drop=True)
        .rename(columns={"title": "Movie Title", "rating": "Movie Rating"})
    )
    tv_df = (
        df[df["type"] == "TV Show"][["title", "rating"]]
        .reset_index(drop=True)
        .rename(columns={"title": "TV Show Title", "rating": "TV Show Rating"})
    )

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("🎬 Movies & Ratings")
        st.dataframe(movies_df.head(20), use_container_width=True, height=280)
    with col2:
        st.subheader("📺 TV Shows & Ratings")
        st.dataframe(tv_df.head(20), use_container_width=True, height=280)

    st.markdown("---")
    st.subheader("Rating Distribution Chart")

    movie_counts  = df[df["type"] == "Movie"].groupby("rating").size()
    tvshow_counts = df[df["type"] == "TV Show"].groupby("rating").size()

    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 5), facecolor=DARK_BG)

    ax1.plot(movie_counts.index, movie_counts.values, marker="o",
             color=RED, linewidth=2, markersize=7)
    style_ax(ax1, "Rating Distribution — Movies", "Rating", "Number of Movies")
    ax1.tick_params(axis="x", rotation=45, colors=TEXT_COLOR)
    ax1.tick_params(axis="y", colors=TEXT_COLOR)

    ax2.plot(tvshow_counts.index, tvshow_counts.values, marker="s",
             color=GREEN, linewidth=2, markersize=7)
    style_ax(ax2, "Rating Distribution — TV Shows", "Rating", "Number of TV Shows")
    ax2.tick_params(axis="x", rotation=45, colors=TEXT_COLOR)
    ax2.tick_params(axis="y", colors=TEXT_COLOR)

    plt.tight_layout()
    st.pyplot(fig)
    plt.close()

# ═══════════════════════════════════════════════════════════════
# PAGE: COUNTRY ANALYSIS
# ═══════════════════════════════════════════════════════════════
elif page == "🌍 Country Analysis":
    st.title("🌍 Country Analysis")
    st.caption("Netflix content ka country-wise breakdown")
    st.markdown("---")

    df_c = df.dropna(subset=["country"]).copy()
    df_c["country"] = df_c["country"].str.split(", ")
    df_c = df_c.explode("country")

    comp = df_c.groupby(["country", "type"]).size().unstack(fill_value=0)
    if "Movie"    not in comp.columns: comp["Movie"]    = 0
    if "TV Show"  not in comp.columns: comp["TV Show"]  = 0
    comp["Movie/TV Ratio"] = comp["Movie"] / comp["TV Show"].replace(0, 1)
    comp = comp.sort_values("Movie", ascending=False)

    top_c = comp.index[0]
    c1, c2, c3 = st.columns(3)
    c1.metric("🏆 Top Country", top_c)
    c2.metric("🌍 Total Countries", len(comp))
    c3.metric("🎬 Movies in Top Country", f"{int(comp.iloc[0]['Movie']):,}")

    st.markdown("---")
    st.subheader("Country Comparison Table")
    st.dataframe(comp.head(20), use_container_width=True)

    st.markdown("---")
    top_n = st.slider("Top N countries:", 5, 40, 15)
    sub = comp.head(top_n)

    fig, ax = make_fig(14, 6)
    ax.plot(sub.index, sub["Movie"],   marker="o", label="Movies",   color=RED,   linewidth=2)
    ax.plot(sub.index, sub["TV Show"], marker="s", label="TV Shows", color=GREEN, linewidth=2)
    style_ax(ax, f"Netflix Content — Top {top_n} Countries", "Country", "Number of Titles")
    ax.tick_params(axis="x", rotation=90, colors=TEXT_COLOR)
    ax.tick_params(axis="y", colors=TEXT_COLOR)
    ax.legend(facecolor=CARD_BG, labelcolor=TEXT_COLOR)
    plt.tight_layout()
    st.pyplot(fig)
    plt.close()

# ═══════════════════════════════════════════════════════════════
# PAGE: RELEASE YEAR
# ═══════════════════════════════════════════════════════════════
elif page == "📅 Release Year":
    st.title("📅 Release Year Analysis")
    st.caption("Movies aur TV Shows ka release year breakdown")
    st.markdown("---")

    movies_yr = (
        df[df["type"] == "Movie"][["title", "release_year"]]
        .reset_index(drop=True)
        .rename(columns={"title": "Movie Title", "release_year": "Movie Release Year"})
    )
    tv_yr = (
        df[df["type"] == "TV Show"][["title", "release_year"]]
        .reset_index(drop=True)
        .rename(columns={"title": "TV Show Title", "release_year": "TV Show Release Year"})
    )
    combined = pd.concat([movies_yr, tv_yr], axis=1)

    col1, col2 = st.columns(2)
    with col1:
        st.subheader("🎬 Movies by Year")
        st.dataframe(movies_yr.head(20), use_container_width=True, height=280)
    with col2:
        st.subheader("📺 TV Shows by Year")
        st.dataframe(tv_yr.head(20), use_container_width=True, height=280)

    st.markdown("---")

    yr_min = int(df["release_year"].min())
    yr_max = int(df["release_year"].max())
    yr_range = st.slider("Year range select karo:", yr_min, yr_max, (2000, yr_max))

    filt = df[(df["release_year"] >= yr_range[0]) & (df["release_year"] <= yr_range[1])]
    m_yr = filt[filt["type"] == "Movie"].groupby("release_year").size()
    t_yr = filt[filt["type"] == "TV Show"].groupby("release_year").size()

    fig, ax = make_fig(14, 5)
    ax.plot(m_yr.index, m_yr.values, color=RED,   linewidth=2, marker="o", markersize=4, label="Movies")
    ax.plot(t_yr.index, t_yr.values, color=GREEN, linewidth=2, marker="s", markersize=4, label="TV Shows")
    style_ax(ax, f"Content Released ({yr_range[0]}–{yr_range[1]})", "Release Year", "Number of Titles")
    ax.tick_params(colors=TEXT_COLOR)
    ax.legend(facecolor=CARD_BG, labelcolor=TEXT_COLOR)
    plt.tight_layout()
    st.pyplot(fig)
    plt.close()

    csv_data = combined.to_csv(index=False)
    st.download_button("📥 CSV Download karo", csv_data,
                       "release_year_analysis.csv", "text/csv")

# ═══════════════════════════════════════════════════════════════
# PAGE: GENRE TRENDS
# ═══════════════════════════════════════════════════════════════
elif page == "🎭 Genre Trends":
    st.title("🎭 Genre Trends")
    st.caption("Netflix pe top genres ka analysis")
    st.markdown("---")

    all_genres = df["listed_in"].dropna().str.split(", ").explode()
    top_n = st.slider("Top N genres:", 5, 25, 10)

    genre_counts = (
        all_genres.value_counts().head(top_n)
        .reset_index()
    )
    genre_counts.columns = ["Genre", "Count"]

    col1, col2 = st.columns([1, 2])
    with col1:
        st.subheader(f"Top {top_n} Genres")
        st.dataframe(genre_counts, use_container_width=True, height=380)

    with col2:
        palette = [RED if i == 0 else "#B81D24" for i in range(top_n)]
        fig, ax = make_fig(9, 5)
        bars = ax.bar(genre_counts["Genre"], genre_counts["Count"],
                      color=palette, edgecolor="#111", linewidth=0.5)
        for bar in bars:
            h = bar.get_height()
            ax.text(bar.get_x() + bar.get_width() / 2, h + 8,
                    f"{int(h):,}", ha="center", va="bottom",
                    color=TEXT_COLOR, fontsize=8)
        style_ax(ax, f"Top {top_n} Netflix Genres", "Genre", "Number of Titles")
        ax.tick_params(axis="x", rotation=55, colors=TEXT_COLOR)
        ax.tick_params(axis="y", colors=TEXT_COLOR)
        plt.tight_layout()
        st.pyplot(fig)
        plt.close()

# ═══════════════════════════════════════════════════════════════
# PAGE: ADD ENTRY
# ═══════════════════════════════════════════════════════════════
elif page == "➕ Add Entry":
    st.title("➕ Add New Entry")
    st.caption("Dataset mein naya title add karo")
    st.markdown("---")

    with st.form("add_form", clear_on_submit=True):
        col1, col2 = st.columns(2)

        with col1:
            show_id       = st.text_input("Show ID",      placeholder="s8808")
            title_val     = st.text_input("Title",         placeholder="Movie/Show Name")
            type_val      = st.selectbox("Type",           ["Movie", "TV Show"])
            director_val  = st.text_input("Director",      placeholder="Director Name")
            cast_val      = st.text_input("Cast",          placeholder="Actor 1, Actor 2")
            country_val   = st.text_input("Country",       placeholder="India, United States")

        with col2:
            date_added    = st.text_input("Date Added",    placeholder="September 25, 2021")
            release_year  = st.number_input("Release Year", min_value=1900, max_value=2030, value=2024)
            rating_val    = st.selectbox("Rating", ["TV-MA","TV-14","TV-PG","TV-G",
                                                    "TV-Y7","TV-Y","R","PG-13","PG","G","NR","UR"])
            duration_val  = st.text_input("Duration",      placeholder="90 min / 1 Season")
            listed_in_val = st.text_input("Genres",        placeholder="Dramas, Comedies")
            desc_val      = st.text_area("Description",    placeholder="Plot description...", height=100)

        submitted = st.form_submit_button("✅ Add Entry")

    if submitted:
        if not all([show_id, title_val]):
            st.error("❌ Show ID aur Title required hain!")
        else:
            new_row = pd.DataFrame([{
                "show_id": show_id, "type": type_val, "title": title_val,
                "director": director_val, "cast": cast_val, "country": country_val,
                "date_added": date_added, "release_year": int(release_year),
                "rating": rating_val, "duration": duration_val,
                "listed_in": listed_in_val, "description": desc_val
            }])

            updated_df = pd.concat([df, new_row], ignore_index=True)
            csv_out = updated_df.to_csv(index=False)

            st.success(f"✅ **'{title_val}'** successfully add ho gaya!")
            st.subheader("Naya Entry Preview:")
            st.dataframe(new_row, use_container_width=True)

            st.download_button(
                "📥 Updated Dataset Download karo",
                csv_out,
                "netflix_titles_updated.csv",
                "text/csv"
            )