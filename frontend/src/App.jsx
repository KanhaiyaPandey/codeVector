import { useState, useEffect } from "react";

const API = import.meta.env.VITE_BACKEND_API || "http://localhost:3000";
const CATEGORIES = ["All", "Electronics", "Clothing", "Books", "Food", "Sports"];

const limitFromUrl = Number(new URLSearchParams(globalThis.location.search).get("limit")) || 20;

export default function App() {
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);

  const [limit, setLimit] = useState(limitFromUrl);
  const [limitInput, setLimitInput] = useState(limitFromUrl);

  const [cursor, setCursor] = useState(null);
  const [nextCursor, setNextCursor] = useState(null);
  const [stack, setStack] = useState([]);
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const params = new URLSearchParams({ limit });
      if (category) params.set("category", category);
      if (cursor) params.set("cursor", cursor);

      const res = await fetch(`${API}/products?${params}`);
      const json = await res.json();
      setProducts(json.data);
      setNextCursor(json.nextCursor);
      setLoading(false);
    }
    load();
  }, [cursor, category, limit]);

  function goNext() {
    setStack((prev) => [...prev, cursor]);
    setCursor(nextCursor);
    setPage((p) => p + 1);
  }

  function goPrev() {
    const prev = [...stack];
    const prevCursor = prev.pop();
    setStack(prev);
    setCursor(prevCursor ?? null);
    setPage((p) => p - 1);
  }

  function changeCategory(cat) {
    setCategory(cat === "All" ? "" : cat);
    setCursor(null);
    setStack([]);
    setNextCursor(null);
    setPage(1);
  }

  function applyLimit(e) {
    e.preventDefault();
    const val = Math.min(Math.max(Number(limitInput), 1), 100);
    setLimitInput(val);
    setLimit(val);
    setCursor(null);
    setStack([]);
    setNextCursor(null);
    setPage(1);
  }

  return (
    <div style={{ maxWidth: 900, margin: "0 auto", padding: 24, fontFamily: "sans-serif" }}>
      <h1>Products</h1>

      {/* Category filter */}
      <div style={{ marginBottom: 16 }}>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => changeCategory(cat)}
            style={{
              marginRight: 8,
              padding: "6px 14px",
              borderRadius: 4,
              border: "1px solid #ccc",
              cursor: "pointer",
              background: (category === cat || (cat === "All" && !category)) ? "#000" : "#fff",
              color: (category === cat || (cat === "All" && !category)) ? "#fff" : "#000",
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Products table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr style={{ borderBottom: "2px solid #000", textAlign: "left" }}>
            <th style={{ padding: "8px 12px" }}>ID</th>
            <th style={{ padding: "8px 12px" }}>Name</th>
            <th style={{ padding: "8px 12px" }}>Category</th>
            <th style={{ padding: "8px 12px" }}>Price</th>
            <th style={{ padding: "8px 12px" }}>Created</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={5} style={{ padding: 16, textAlign: "center" }}>Loading...</td></tr>
          ) : (
            products.map((p) => (
              <tr key={p.id} style={{ borderBottom: "1px solid #eee" }}>
                <td style={{ padding: "8px 12px", color: "#999" }}>{p.id}</td>
                <td style={{ padding: "8px 12px" }}>{p.name}</td>
                <td style={{ padding: "8px 12px" }}>{p.category}</td>
                <td style={{ padding: "8px 12px" }}>${p.price}</td>
                <td style={{ padding: "8px 12px", color: "#999" }}>
                  {new Date(p.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Pagination controls */}
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <button
          onClick={goPrev}
          disabled={page === 1}
          style={{ padding: "8px 20px", borderRadius: 4, cursor: page === 1 ? "not-allowed" : "pointer", opacity: page === 1 ? 0.4 : 1 }}
        >
          Previous
        </button>

        <span>Page {page}</span>

        <button
          onClick={goNext}
          disabled={!nextCursor}
          style={{ padding: "8px 20px", borderRadius: 4, cursor: nextCursor ? "pointer" : "not-allowed", opacity: nextCursor ? 1 : 0.4 }}
        >
          Next
        </button>

        {/* Limit input */}
        <form onSubmit={applyLimit} style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 6 }}>
          <label htmlFor="limit">Per page:</label>
          <input
            id="limit"
            type="number"
            min={1}
            max={100}
            value={limitInput}
            onChange={(e) => setLimitInput(e.target.value)}
            style={{ width: 60, padding: "6px 8px", borderRadius: 4, border: "1px solid #ccc" }}
          />
          <button type="submit" style={{ padding: "6px 14px", borderRadius: 4, cursor: "pointer" }}>
            Apply
          </button>
        </form>
      </div>
    </div>
  );
}
