// src/App.jsx
import React, { useMemo, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";
import "./index.css";

function emptyOffer() {
  return {
    id: crypto.randomUUID(),
    title: "",
    client: "",
    description: "",
    qty: 1,
    unitPrice: 0,
    imageUrl: "", // tu później wkleisz link z Google Drive albo gdziekolwiek
    createdAt: Date.now(),
  };
}

function currency(n) {
  const v = Number(n || 0);
  return v.toLocaleString("pl-PL", { style: "currency", currency: "PLN" });
}

export default function App() {
  const [offers, setOffers] = useLocalStorage("offers_v1", []);
  const [form, setForm] = useState(emptyOffer());
  const [editingId, setEditingId] = useState(null);

  const total = useMemo(() => (Number(form.qty) || 0) * (Number(form.unitPrice) || 0), [form.qty, form.unitPrice]);

  function updateField(name, value) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  function saveOffer(e) {
    e.preventDefault();
    if (!form.title.trim()) return alert("Dodaj tytuł oferty 🙂");

    if (editingId) {
      setOffers((arr) => arr.map((o) => (o.id === editingId ? { ...form } : o)));
      setEditingId(null);
    } else {
      setOffers((arr) => [{ ...form }, ...arr]);
    }
    setForm(emptyOffer());
  }

  function editOffer(of) {
    setForm(of);
    setEditingId(of.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteOffer(id) {
    if (confirm("Usunąć ofertę?")) {
      setOffers((arr) => arr.filter((o) => o.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setForm(emptyOffer());
      }
    }
  }

  function resetAll() {
    if (confirm("Wyczyścić wszystkie oferty (tylko z tej przeglądarki)?")) {
      setOffers([]);
      setForm(emptyOffer());
      setEditingId(null);
    }
  }

  return (
    <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px" }}>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Intirol — Generator Ofert (MVP)</h1>
      <p style={{ color: "#555", marginBottom: 24 }}>
        Wersja lokalna — oferty trzymane w Twojej przeglądarce. Później podłączymy Firebase.
      </p>

      <form onSubmit={saveOffer} style={card}>
        <h2 style={h2}>{editingId ? "Edytuj ofertę" : "Nowa oferta"}</h2>

        <div style={grid}>
          <label style={label}>
            Tytuł oferty*
            <input
              style={input}
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              placeholder="Markiza tarasowa 4x3m"
              required
            />
          </label>

          <label style={label}>
            Klient
            <input
              style={input}
              value={form.client}
              onChange={(e) => updateField("client", e.target.value)}
              placeholder="Firma/Klient prywatny"
            />
          </label>

          <label style={labelFull}>
            Opis
            <textarea
              style={{ ...input, minHeight: 90 }}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              placeholder="Kolor, materiał, montaż, dodatkowe info…"
            />
          </label>

          <label style={label}>
            Ilość
            <input
              style={input}
              type="number"
              min="1"
              value={form.qty}
              onChange={(e) => updateField("qty", e.target.value)}
            />
          </label>

          <label style={label}>
            Cena jednostkowa (PLN)
            <input
              style={input}
              type="number"
              min="0"
              step="0.01"
              value={form.unitPrice}
              onChange={(e) => updateField("unitPrice", e.target.value)}
            />
          </label>

          <div style={{ alignSelf: "end", fontWeight: 700 }}>
            Razem: {currency(total)}
          </div>

          <label style={labelFull}>
            Zdjęcie (URL)
            <input
              style={input}
              value={form.imageUrl}
              onChange={(e) => updateField("imageUrl", e.target.value)}
              placeholder="https://… (opcjonalnie — może być z Google Drive)"
            />
          </label>
        </div>

        <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
          <button style={btnPrimary} type="submit">
            {editingId ? "Zapisz zmiany" : "Dodaj ofertę"}
          </button>
          <button style={btnGhost} type="button" onClick={() => setForm(emptyOffer())}>
            Wyczyść formularz
          </button>
          <div style={{ flex: 1 }} />
          <button style={btnDanger} type="button" onClick={resetAll}>
            Wyczyść wszystkie oferty
          </button>
        </div>
      </form>

      <h2 style={{ ...h2, marginTop: 24 }}>Twoje oferty ({offers.length})</h2>
      {offers.length === 0 ? (
        <div style={{ color: "#666" }}>Na razie pusto. Dodaj pierwszą ofertę powyżej.</div>
      ) : (
        <div style={{ display: "grid", gap: 12 }}>
          {offers.map((o) => (
            <div key={o.id} style={card}>
              <div style={{ display: "flex", gap: 16 }}>
                {o.imageUrl ? (
                  <img
                    src={o.imageUrl}
                    alt=""
                    style={{ width: 140, height: 100, objectFit: "cover", borderRadius: 8 }}
                    onError={(e) => (e.currentTarget.style.display = "none")}
                  />
                ) : null}
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{o.title}</div>
                  <div style={{ color: "#666", margin: "2px 0 6px" }}>
                    {o.client || "—"} · {new Date(o.createdAt).toLocaleString("pl-PL")}
                  </div>
                  {o.description && <div style={{ whiteSpace: "pre-wrap" }}>{o.description}</div>}
                  <div style={{ marginTop: 8, fontWeight: 600 }}>
                    {o.qty} × {currency(o.unitPrice)} = {currency(o.qty * o.unitPrice)}
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <button style={btnGhost} onClick={() => editOffer(o)} type="button">Edytuj</button>
                <button style={btnDanger} onClick={() => deleteOffer(o.id)} type="button">Usuń</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ———— mały, prosty “design” bez dodatkowych bibliotek ———— */
const card = {
  background: "#fff",
  border: "1px solid #eee",
  borderRadius: 12,
  padding: 16,
  boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "1fr 1fr",
  gap: 12,
};

const h2 = { fontSize: 18, fontWeight: 800, marginBottom: 12 };

const label = { display: "flex", flexDirection: "column", gap: 6, fontSize: 14 };
const labelFull = { ...label, gridColumn: "1 / -1" };

const input = {
  padding: "10px 12px",
  borderRadius: 8,
  border: "1px solid #ddd",
  fontSize: 14,
  outline: "none",
};

const btnPrimary = {
  background: "#111827",
  color: "white",
  border: "none",
  padding: "10px 14px",
  borderRadius: 8,
  cursor: "pointer",
};

const btnGhost = {
  background: "transparent",
  color: "#111827",
  border: "1px solid #ddd",
  padding: "10px 14px",
  borderRadius: 8,
  cursor: "pointer",
};

const btnDanger = {
  background: "#fee2e2",
  color: "#991b1b",
  border: "1px solid #fecaca",
  padding: "10px 14px",
  borderRadius: 8,
  cursor: "pointer",
};
