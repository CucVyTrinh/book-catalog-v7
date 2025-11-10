// src/components/Book.jsx
import React, { useEffect, useMemo, useState } from "react";

export default function Book({ book, isLoaned, onSelect }) {
  const [showDetails, setShowDetails] = useState(false);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const searchQuery = useMemo(() => {
    // Prefer author, then title, then publisher
    if (book?.author && String(book.author).trim().length > 0) {
      return encodeURIComponent(String(book.author).trim());
    }
    if (book?.title && String(book.title).trim().length > 0) {
      return encodeURIComponent(String(book.title).trim());
    }
    if (book?.publisher && String(book.publisher).trim().length > 0) {
      return encodeURIComponent(String(book.publisher).trim());
    }
    return "";
  }, [book]);

  useEffect(() => {
    if (!showDetails) return;
    if (!searchQuery) {
      setSimilarBooks([]);
      return;
    }

    let isActive = true;
    setIsLoading(true);
    setError("");

    fetch(`https://api.itbook.store/1.0/search/${searchQuery}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        const data = await res.json();
        // API returns { error, total, page, books: [] }
        if (!isActive) return;
        const items = Array.isArray(data?.books) ? data.books : [];
        setSimilarBooks(items);
      })
      .catch((e) => {
        if (!isActive) return;
        setError("Failed to load similar books.");
        setSimilarBooks([]);
      })
      .finally(() => {
        if (!isActive) return;
        setIsLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [showDetails, searchQuery]);

  return (
    <>
      <div
        className={`book-card ${book.selected ? "selected" : ""} ${isLoaned ? "loaned" : ""}`}
        onClick={() => onSelect(book)}
      >
      {isLoaned && (
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            background: "#6b4a2b",
            color: "#fffaf2",
            padding: "8px 14px",
            borderRadius: "999px",
            fontSize: "14px",
            fontWeight: 800,
            boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
            border: "1px solid rgba(0,0,0,0.08)",
            zIndex: 20,
            pointerEvents: "none",
          }}
        >
          On loan
        </div>
      )}
        <img src={book.coverUrl} alt={book.title} />
        <h3>{book.title}</h3>
        <p><strong>Author:</strong> {book.author}</p>
        {book.publisher && <p><strong>Publisher:</strong> {book.publisher}</p>}
        {book.year && <p><strong>Year:</strong> {book.year}</p>}
        {book.language && <p><strong>Language:</strong> {book.language}</p>}
        {book.pages && (
          <p style={{ color: "#4a2c16", fontWeight: "bold" }}>
            <strong>Pages:</strong> {book.pages}
          </p>
        )}

        <div style={{ marginTop: "10px" }}>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setShowDetails(true);
            }}
            style={{
              padding: "8px 14px",
              fontSize: "14px",
              fontWeight: 700,
              borderRadius: "8px",
              border: "1px solid #BB6D40",
              background: "#BB6D40",
              color: "#ffffff",
              cursor: "pointer",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "#9e5b36";
              e.currentTarget.style.borderColor = "#9e5b36";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "#BB6D40";
              e.currentTarget.style.borderColor = "#BB6D40";
            }}
          >
            View details
          </button>
        </div>
      </div>

      {showDetails && (
        <div
          onClick={() => setShowDetails(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            padding: "20px",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(900px, 95vw)",
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#fffaf2",
              borderRadius: "14px",
              boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
              border: "1px solid rgba(0,0,0,0.08)",
              padding: "20px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h3 style={{ margin: 0 }}>Book details</h3>
              <button
                onClick={() => setShowDetails(false)}
                style={{
                  padding: "6px 12px",
                  fontSize: "14px",
                  fontWeight: 700,
                  borderRadius: "8px",
                  border: "1px solid #6b4a2b",
                  background: "#fff",
                  color: "#6b4a2b",
                  cursor: "pointer",
                }}
              >
                Dismiss
              </button>
            </div>

            <div style={{ display: "flex", gap: "16px", alignItems: "flex-start", flexWrap: "wrap" }}>
              <img
                src={book.coverUrl}
                alt={book.title}
                style={{ width: "160px", height: "auto", borderRadius: "6px", objectFit: "cover", flex: "0 0 auto" }}
              />
              <div style={{ flex: "1 1 300px" }}>
                <h2 style={{ margin: "0 0 8px" }}>{book.title}</h2>
                <p style={{ margin: "6px 0" }}><strong>Author:</strong> {book.author || "Unknown"}</p>
                {book.publisher && <p style={{ margin: "6px 0" }}><strong>Publisher:</strong> {book.publisher}</p>}
                {book.year && <p style={{ margin: "6px 0" }}><strong>Publication year:</strong> {book.year}</p>}
                {book.pages && <p style={{ margin: "6px 0" }}><strong>Page count:</strong> {book.pages}</p>}
                {book.language && <p style={{ margin: "6px 0" }}><strong>Language:</strong> {book.language}</p>}
              </div>
            </div>

            <div style={{ marginTop: "16px" }}>
              <h4 style={{ margin: "8px 0" }}>Similar books</h4>
              {isLoading && <p>Loading similar books…</p>}
              {error && <p style={{ color: "#a33" }}>{error}</p>}
              {!isLoading && !error && similarBooks.length === 0 && (
                <p>No similar books found.</p>
              )}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: "12px" }}>
                {similarBooks.map((b) => (
                  <a
                    key={`${b.isbn13}-${b.title}`}
                    href={b.url || "#"}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "block",
                      textDecoration: "none",
                      color: "inherit",
                      border: "1px solid rgba(0,0,0,0.08)",
                      borderRadius: "8px",
                      padding: "8px",
                      background: "#ffffff",
                    }}
                  >
                    <img
                      src={b.image}
                      alt={b.title}
                      style={{ width: "100%", height: "160px", objectFit: "cover", borderRadius: "6px" }}
                    />
                    <div style={{ marginTop: "6px" }}>
                      <div style={{ fontWeight: 700, fontSize: "12px", lineHeight: 1.25 }}>
                        {b.title}
                      </div>
                      {b.subtitle && (
                        <div style={{ fontSize: "11px", color: "#6b4a2b" }}>
                          {b.subtitle}
                        </div>
                      )}
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
