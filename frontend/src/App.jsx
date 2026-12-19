import React, { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

function Logo({ small = false }) {
  return (
    <div className={`brand${small ? " brand-small" : ""}`}>
      <img src="/eventify-logo.svg" alt="" />
      <span>eventify</span>
    </div>
  );
}

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to log in.");
      onLogin(email);
    } catch (requestError) {
      setError(requestError.message || "Could not connect to Eventify.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <Logo />
        <p className="eyebrow">YOUR EVENTS, IN ONE PLACE</p>
        <h1>Welcome back</h1>
        <p className="muted">Sign in to plan what brings people together.</p>
        <form onSubmit={submit}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label htmlFor="password">Password</label>
          <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary full-width" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>
        <p className="login-hint">Use the login details configured in the backend environment.</p>
      </section>
    </main>
  );
}

function AppShell({ email, page, setPage, onLogout, children }) {
  const pageNames = {
    dashboard: "Dashboard",
    create: "Create event",
    manage: "Manage events",
    details: "Event details",
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo />
        <p className="nav-label">WORKSPACE</p>
        <button className={`nav-link${page === "dashboard" ? " active" : ""}`} onClick={() => setPage("dashboard")}>
          <span className="nav-icon">▦</span> Dashboard
        </button>
        <button className={`nav-link${page === "create" ? " active" : ""}`} onClick={() => setPage("create")}>
          <span className="nav-icon">＋</span> Create event
        </button>
        <button className={`nav-link${page === "manage" || page === "details" ? " active" : ""}`} onClick={() => setPage("manage")}>
          <span className="nav-icon">⚙</span> Manage events
        </button>
        <div className="sidebar-bottom">
          <div className="user-avatar">{email.charAt(0).toUpperCase()}</div>
          <div className="user-info"><strong>{email}</strong><span>Event planner</span></div>
          <button className="logout-button" onClick={onLogout} aria-label="Sign out">↗</button>
        </div>
      </aside>
      <main className="main-content">
        <header className="topbar"><span>Workspace <span className="breadcrumb">/ {pageNames[page]}</span></span><span className="topbar-dot">●</span></header>
        {children}
      </main>
    </div>
  );
}

function Dashboard({ onCreate, onManage, onDetails, refreshKey }) {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/events`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load events.");
        if (active) setEvents(result);
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not connect to Eventify.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvents();
    return () => { active = false; };
  }, [refreshKey]);

  return (
    <section className="page-content">
      <div className="page-heading">
        <div><p className="eyebrow">OVERVIEW</p><h1>Your dashboard</h1><p className="muted">A little organization goes a long way.</p></div>
        <button className="button button-primary" onClick={onCreate}>＋ Create event</button>
      </div>
      <div className="stats-grid">
        <article className="stat-card"><span className="stat-icon purple">▦</span><span className="stat-label">Total events</span><strong>{loading ? "—" : events.length}</strong><span className="stat-caption">Events in your workspace</span></article>
        <article className="stat-card"><span className="stat-icon yellow">✳</span><span className="stat-label">Ready to plan</span><strong>Anytime</strong><span className="stat-caption">Your next idea starts here</span></article>
      </div>
      <div className="section-heading"><div><h2>All events</h2><p className="muted">Your upcoming plans at a glance.</p></div><span className="event-count">{events.length} {events.length === 1 ? "event" : "events"}</span></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <div className="empty-state">Loading your events...</div> : events.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">✳</div><h3>No events yet</h3><p className="muted">Create your first event and it’ll show up here.</p><button className="button button-outline" onClick={onCreate}>Create your first event</button></div>
      ) : (
        <div className="events-list">{events.map((event) => (
          <article className="event-row event-row-clickable" key={event._id} onClick={() => onDetails(event)}>
            <div className="event-date"><span>{new Date(event.date).toLocaleDateString("en", { month: "short" }).toUpperCase()}</span><strong>{new Date(event.date).getDate()}</strong></div>
            <div className="event-details"><h3>{event.title}</h3><p className="muted">{event.location || "Location to be decided"}{event.description ? ` · ${event.description}` : ""}</p></div>
            <span className="event-status">Upcoming</span>
            <button className="row-action" type="button" onClick={(click) => { click.stopPropagation(); onDetails(event); }}>View</button>
          </article>
        ))}</div>
      )}
    </section>
  );
}

function ManageEvents({ refreshKey, onDetails, onChanged }) {
  const [events, setEvents] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/events`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load events.");
        if (active) setEvents(result);
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not connect to Eventify.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvents();
    return () => { active = false; };
  }, [refreshKey]);

  async function deleteEvent(event) {
    if (!window.confirm(`Delete "${event.title}"?`)) return;
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/events/${event._id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to delete event.");
      setEvents((current) => current.filter((item) => item._id !== event._id));
      onChanged();
    } catch (requestError) {
      setError(requestError.message || "Could not delete the event.");
    }
  }

  async function saveEvent(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/events/${editing._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to update event.");
      setEvents((current) => current.map((item) => item._id === result._id ? result : item));
      setEditing(null);
      onChanged();
    } catch (requestError) {
      setError(requestError.message || "Could not update the event.");
    } finally {
      setSaving(false);
    }
  }

  const filtered = events.filter((event) =>
    `${event.title} ${event.location || ""}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <section className="page-content">
      <div className="page-heading">
        <div><p className="eyebrow">EVENT WORKSPACE</p><h1>Manage events</h1><p className="muted">Review, edit, or remove events in one place.</p></div>
      </div>
      <div className="manage-toolbar">
        <input className="search-input" type="search" aria-label="Search events" placeholder="Search events or locations" value={search} onChange={(event) => setSearch(event.target.value)} />
        <span className="event-count">{filtered.length} {filtered.length === 1 ? "event" : "events"}</span>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      {loading ? <div className="empty-state">Loading your events...</div> : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon">⚙</div><h3>No matching events</h3><p className="muted">Try another search or create a new event.</p></div>
      ) : (
        <div className="manage-table">
          <div className="manage-table-head"><span>Event</span><span>Date</span><span>Location</span><span>Actions</span></div>
          {filtered.map((event) => (
            <div className="manage-row" key={event._id}>
              <button className="manage-event-name" type="button" onClick={() => onDetails(event)}>{event.title}</button>
              <span>{new Date(event.date).toLocaleDateString("en", { year: "numeric", month: "short", day: "numeric" })}</span>
              <span>{event.location || "Not set"}</span>
              <div className="manage-actions">
                <button className="icon-button" type="button" onClick={() => setEditing({
                  ...event,
                  date: new Date(event.date).toISOString().slice(0, 10),
                })} aria-label={`Edit ${event.title}`}>Edit</button>
                <button className="icon-button danger" type="button" onClick={() => deleteEvent(event)} aria-label={`Delete ${event.title}`}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
      {editing && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setEditing(null); }}>
          <form className="edit-modal" onSubmit={saveEvent}>
            <div className="modal-heading"><div><p className="eyebrow">EDIT EVENT</p><h2>Update details</h2></div><button className="modal-close" type="button" onClick={() => setEditing(null)} aria-label="Close">×</button></div>
            <label htmlFor="edit-title">Event name <span className="required">*</span></label>
            <input id="edit-title" required maxLength="100" value={editing.title} onChange={(event) => setEditing({ ...editing, title: event.target.value })} />
            <div className="form-two-columns">
              <div><label htmlFor="edit-date">Date <span className="required">*</span></label><input id="edit-date" type="date" required value={editing.date} onChange={(event) => setEditing({ ...editing, date: event.target.value })} /></div>
              <div><label htmlFor="edit-location">Location</label><input id="edit-location" maxLength="120" value={editing.location || ""} onChange={(event) => setEditing({ ...editing, location: event.target.value })} /></div>
            </div>
            <label htmlFor="edit-description">Description</label>
            <textarea id="edit-description" rows="4" maxLength="500" value={editing.description || ""} onChange={(event) => setEditing({ ...editing, description: event.target.value })} />
            <div className="form-actions"><button className="button button-text" type="button" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save changes"}</button></div>
          </form>
        </div>
      )}
    </section>
  );
}

function EventDetails({ eventId, fallbackEvent, onBack, onEdit }) {
  const [event, setEvent] = useState(fallbackEvent || null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(!fallbackEvent);

  useEffect(() => {
    let active = true;
    async function loadEvent() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${API_URL}/api/events/${eventId}`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load event.");
        if (active) setEvent(result);
      } catch (requestError) {
        if (active) setError(requestError.message || "Could not connect to Eventify.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadEvent();
    return () => { active = false; };
  }, [eventId]);

  if (loading && !event) return <section className="page-content"><div className="empty-state">Loading event details...</div></section>;
  if (!event) return <section className="page-content"><p className="form-error" role="alert">{error || "Event not found."}</p><button className="button button-outline" onClick={onBack}>Back to dashboard</button></section>;

  const date = new Date(event.date);
  return (
    <section className="page-content details-page">
      <button className="back-button" type="button" onClick={onBack}>← Back</button>
      <div className="details-hero">
        <div className="details-date"><span>{date.toLocaleDateString("en", { month: "short" }).toUpperCase()}</span><strong>{date.getDate()}</strong></div>
        <div><p className="eyebrow">EVENT DETAILS</p><h1>{event.title}</h1><p className="details-status">Upcoming</p></div>
        <button className="button button-primary" type="button" onClick={() => onEdit(event)}>Edit event</button>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="details-grid">
        <article className="details-card"><span className="details-card-icon">◷</span><div><p>DATE</p><strong>{date.toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</strong></div></article>
        <article className="details-card"><span className="details-card-icon">⌖</span><div><p>LOCATION</p><strong>{event.location || "Location to be decided"}</strong></div></article>
        <article className="details-card description-card"><span className="details-card-icon">≡</span><div><p>DESCRIPTION</p><strong>{event.description || "No description has been added for this event."}</strong></div></article>
      </div>
    </section>
  );
}

function CreateEvent({ onCancel, onCreated }) {
  const [form, setForm] = useState({ title: "", date: "", location: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function update(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Unable to create event.");
      onCreated();
    } catch (requestError) {
      setError(requestError.message || "Could not connect to Eventify.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="page-content form-page">
      <div className="page-heading"><div><p className="eyebrow">MAKE IT HAPPEN</p><h1>Create an event</h1><p className="muted">Start with the details. You can figure out the rest together.</p></div></div>
      <form className="event-form" onSubmit={submit}>
        <div className="form-section-title"><span className="form-section-icon">✳</span><div><h2>Event details</h2><p className="muted">The essentials for your event.</p></div></div>
        <label htmlFor="title">Event name <span className="required">*</span></label>
        <input id="title" name="title" placeholder="e.g. Summer team picnic" required maxLength="100" value={form.title} onChange={update} />
        <div className="form-two-columns">
          <div><label htmlFor="date">Date <span className="required">*</span></label><input id="date" name="date" type="date" required value={form.date} onChange={update} /></div>
          <div><label htmlFor="location">Location</label><input id="location" name="location" placeholder="Add a place" maxLength="120" value={form.location} onChange={update} /></div>
        </div>
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" placeholder="What should guests know?" rows="4" maxLength="500" value={form.description} onChange={update} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions"><button className="button button-text" type="button" onClick={onCancel}>Cancel</button><button className="button button-primary" type="submit" disabled={loading}>{loading ? "Creating..." : "Create event"}</button></div>
      </form>
    </section>
  );
}

export default function App() {
  const [email, setEmail] = useState("");
  const [page, setPage] = useState("dashboard");
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedEvent, setSelectedEvent] = useState(null);

  if (!email) return <Login onLogin={setEmail} />;

  function created() {
    setRefreshKey((key) => key + 1);
    setPage("dashboard");
  }

  function openDetails(event) {
    setSelectedEvent(event);
    setPage("details");
  }

  function changed() {
    setRefreshKey((key) => key + 1);
  }

  return (
    <AppShell email={email} page={page} setPage={setPage} onLogout={() => setEmail("")}>
      {page === "dashboard" && <Dashboard onCreate={() => setPage("create")} onDetails={openDetails} refreshKey={refreshKey} />}
      {page === "create" && <CreateEvent onCancel={() => setPage("dashboard")} onCreated={created} />}
      {page === "manage" && <ManageEvents refreshKey={refreshKey} onDetails={openDetails} onChanged={changed} />}
      {page === "details" && <EventDetails eventId={selectedEvent?._id} fallbackEvent={selectedEvent} onBack={() => setPage("dashboard")} onEdit={() => setPage("manage")} />}
    </AppShell>
  );
}
