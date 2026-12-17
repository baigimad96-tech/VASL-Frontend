import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../lib/api.js";
import { BRANCH_DAYS, formatBranchHours } from "../lib/branchHours.js";

const iconPaths = {
  shirt: '<path d="M8 3 3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 0 1-8 0Z"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  store: '<path d="M4 9 5.5 4h13L20 9M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9M5 11.5V20h14v-8.5M10 20v-5h4v5"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z"/>',
};

function Icon({ name }) {
  return (
    <svg
      aria-hidden="true"
      className="dashboard-icon"
      dangerouslySetInnerHTML={{ __html: iconPaths[name] }}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
    />
  );
}

const resources = [
  {
    key: "products",
    icon: "shirt",
    label: "Products",
    itemLabel: "product",
    endpoint: "/products",
    fields: [
      { name: "id", label: "Product ID", required: true },
      { name: "name", label: "Name", required: true },
      { name: "category", label: "Category", required: true },
      { name: "description", label: "Description", type: "textarea" },
      { name: "image", label: "Product image", type: "file", required: true },
    ],
  },
  {
    key: "categories",
    icon: "folder",
    label: "Categories",
    itemLabel: "category",
    endpoint: "/categories",
    fields: [
      { name: "id", label: "Category ID", required: true },
      { name: "name", label: "Name", required: true },
      { name: "blurb", label: "Description", type: "textarea" },
      { name: "image", label: "Category image", type: "file", required: true },
    ],
  },
  {
    key: "slides",
    icon: "image",
    label: "Slides",
    itemLabel: "slide",
    endpoint: "/slides",
    fields: [
      { name: "id", label: "Slide ID", required: true },
      { name: "alt", label: "Image description" },
      { name: "eyebrow", label: "Eyebrow" },
      { name: "titleLine1", label: "Title line 1" },
      { name: "titleLine2", label: "Title line 2" },
      { name: "copy", label: "Copy", type: "textarea" },
      { name: "ctaLabel", label: "Button label" },
      { name: "ctaTo", label: "Button destination" },
      { name: "image", label: "Slide image", type: "file", required: true },
    ],
  },
  {
    key: "branches",
    icon: "pin",
    label: "Branches",
    itemLabel: "branch",
    endpoint: "/branches",
    fields: [
      { name: "id", label: "Branch ID", required: true },
      { name: "name", label: "Name", required: true },
      { name: "address", label: "Address", required: true },
      { name: "mapsUrl", label: "Maps URL", type: "url" },
      { name: "openingTime", label: "Opening time", type: "time" },
      { name: "closingTime", label: "Closing time", type: "time" },
      { name: "closedDays", label: "Closed days", type: "days" },
    ],
  },
  {
    key: "business",
    icon: "store",
    label: "Business details",
    itemLabel: "business details",
    endpoint: "/business",
    singleton: true,
    fields: [
      { name: "name", label: "Business name", required: true },
      { name: "tagline", label: "Tagline" },
      { name: "type", label: "Business type" },
      { name: "phone", label: "Phone" },
      { name: "whatsapp", label: "WhatsApp" },
      { name: "email", label: "Email", type: "email" },
      { name: "address", label: "Address" },
      { name: "altAddress", label: "Alternate address" },
      { name: "landmark", label: "Landmark" },
      { name: "openingHours", label: "Opening hours" },
      { name: "latitude", label: "Latitude", type: "number" },
      { name: "longitude", label: "Longitude", type: "number" },
      { name: "mapsUrl", label: "Maps URL", type: "url" },
      { name: "rating", label: "Rating", type: "number" },
      { name: "reviewCount", label: "Review count", type: "number" },
      { name: "instagram", label: "Instagram URL", type: "url" },
      { name: "facebook", label: "Facebook URL", type: "url" },
    ],
  },
  {
    key: "reviews",
    icon: "star",
    label: "Reviews",
    itemLabel: "review",
    endpoint: "/reviews",
    disableCreate: true,
    fields: [],
  },
];

function recordTitle(record) {
  return record.name || record.titleLine1 || record.email || record.id || "Business details";
}

function recordSummary(record, resource) {
  if (resource.key === "reviews") {
    const statusLabels = {
      pending: "Pending approval",
      approved: "Published",
      rejected: "Rejected",
    };
    return `${record.rating}/5 · ${record.title || "Review"} · ${record.comment} · ${statusLabels[record.status] || record.status}`;
  }
  if (resource.key === "branches") {
    return `${record.address} · ${formatBranchHours(record)}`;
  }
  return record.category || record.address || record.email || record.createdAt ||
    record.blurb || record.message || record.id;
}

function AdminResource({ resource }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [values, setValues] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [moderatingId, setModeratingId] = useState(null);
  const [query, setQuery] = useState("");

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(resource.endpoint);
      const nextRecords = resource.singleton ? [data] : [...data];
      if (resource.key === "reviews") {
        const statusOrder = { pending: 0, approved: 1, rejected: 2 };
        nextRecords.sort(
          (left, right) =>
            statusOrder[left.status] - statusOrder[right.status],
        );
      }
      setRecords(nextRecords);
    } catch (requestError) {
      if (resource.singleton && requestError.status === 404) {
        setRecords([]);
      } else {
        setError(requestError.message);
      }
    } finally {
      setLoading(false);
    }
  }, [resource]);

  useEffect(() => {
    loadRecords();
  }, [loadRecords]);

  function openForm(record = null) {
    setEditing(record);
    setValues(
      Object.fromEntries(
        resource.fields
          .filter((field) => field.type !== "file")
          .map((field) => {
            const rawValue = record?.[field.name];
            if (field.type === "days") {
              return [field.name, Array.isArray(rawValue) ? rawValue : []];
            }
            if (field.type === "time") {
              return [field.name, rawValue ? String(rawValue).slice(0, 5) : ""];
            }
            return [field.name, rawValue ?? ""];
          }),
      ),
    );
    setImageFile(null);
    setFormOpen(true);
    setError("");
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setValues({});
    setImageFile(null);
  }

  function updateField(event, field) {
    if (field.type === "file") {
      setImageFile(event.target.files?.[0] || null);
      return;
    }
    const value = field.type === "checkbox" ? event.target.checked : event.target.value;
    setValues((current) => ({ ...current, [field.name]: value }));
  }

  function toggleDay(fieldName, dayKey) {
    setValues((current) => {
      const selected = new Set(Array.isArray(current[fieldName]) ? current[fieldName] : []);
      if (selected.has(dayKey)) {
        selected.delete(dayKey);
      } else {
        selected.add(dayKey);
      }
      return {
        ...current,
        [fieldName]: BRANCH_DAYS.map((day) => day.key).filter((key) => selected.has(key)),
      };
    });
  }

  async function saveRecord(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const usesMultipart = resource.fields.some((field) => field.type === "file");
    let body;
    let headers;

    if (usesMultipart) {
      const formData = new FormData();
      resource.fields.forEach((field) => {
        if (field.type === "file") {
          if (imageFile) formData.append(field.name, imageFile);
          return;
        }
        const value = values[field.name] ?? "";
        if (field.type === "number" && value === "") return;
        formData.append(field.name, String(value));
      });
      body = formData;
    } else {
      const payload = {};
      resource.fields.forEach((field) => {
        if (field.type === "days") {
          payload[field.name] = Array.isArray(values[field.name]) ? values[field.name] : [];
          return;
        }
        const value = values[field.name] ?? "";
        if (field.type === "time") {
          payload[field.name] = value || null;
          return;
        }
        if (field.type === "number" && value === "") return;
        payload[field.name] = value;
      });
      headers = { "Content-Type": "application/json" };
      body = JSON.stringify(payload);
    }

    const url = editing && !resource.singleton
      ? `${resource.endpoint}/${encodeURIComponent(editing.id)}`
      : resource.endpoint;
    try {
      await apiRequest(url, {
        method: editing ? "PATCH" : "POST",
        headers,
        body,
      });
      closeForm();
      await loadRecords();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(record) {
    const warning = resource.key === "business"
      ? "Deleting business details also deletes its branches. Continue?"
      : `Delete "${recordTitle(record)}"?`;
    if (!window.confirm(warning)) return;
    setError("");
    const url = resource.singleton
      ? resource.endpoint
      : `${resource.endpoint}/${encodeURIComponent(record.id)}`;
    try {
      await apiRequest(url, { method: "DELETE" });
      if (editing?.id === record.id || resource.singleton) closeForm();
      await loadRecords();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function moderateReview(record, status) {
    setError("");
    setModeratingId(record.id);
    try {
      const updated = await apiRequest(`${resource.endpoint}/${record.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setRecords((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setModeratingId(null);
    }
  }

  const needle = query.trim().toLowerCase();
  const visibleRecords = needle
    ? records.filter((record) =>
        `${recordTitle(record)} ${recordSummary(record, resource)}`.toLowerCase().includes(needle),
      )
    : records;

  return (
    <section className="dashboard-resource">
      <div className="dashboard-resource-heading">
        <div>
          <span className="eyebrow">CONTENT MANAGEMENT</span>
          <h2><Icon name={resource.icon} /> {resource.label} <small className="dashboard-count">{records.length}</small></h2>
        </div>
        {records.length > 4 && (
          <input
            aria-label={`Search ${resource.label}`}
            className="dashboard-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search…"
            type="search"
            value={query}
          />
        )}
        {!resource.disableCreate && !(resource.singleton && records.length > 0) && (
          <button className="button button-dark" onClick={() => openForm()} type="button">
            Add {resource.itemLabel}
          </button>
        )}
      </div>

      {error && <p className="error-message" role="alert">{error}</p>}
      {formOpen && (
        <form className="dashboard-form" onSubmit={saveRecord}>
          <div className="dashboard-form-heading">
            <h3>{editing ? `Edit ${resource.itemLabel}` : `Add ${resource.itemLabel}`}</h3>
            <button className="text-button" onClick={closeForm} type="button">Cancel</button>
          </div>
          <div className="dashboard-fields">
            {resource.fields.map((field) => {
              if (field.type === "days") {
                return (
                  <div className="dashboard-field dashboard-field-wide" key={field.name}>
                    <span>{field.label}</span>
                    <div className="dashboard-days" role="group" aria-label={field.label}>
                      {BRANCH_DAYS.map((day) => {
                        const checked = Array.isArray(values[field.name]) && values[field.name].includes(day.key);
                        return (
                          <label className="dashboard-day-option" key={day.key}>
                            <input
                              checked={checked}
                              onChange={() => toggleDay(field.name, day.key)}
                              type="checkbox"
                            />
                            <span>{day.short}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              }
              return (
              <label
                className={
                  field.type === "textarea"
                    ? "dashboard-field dashboard-field-wide"
                    : "dashboard-field"
                }
                key={field.name}
              >
                {field.label}
                {field.type === "file" ? (
                  <>
                    <input
                      accept="image/*"
                      onChange={(event) => updateField(event, field)}
                      required={field.required && !editing}
                      type="file"
                    />
                    {editing?.image && !imageFile && (
                      <a href={editing.image} rel="noreferrer" target="_blank">View current image</a>
                    )}
                  </>
                ) : field.type === "textarea" ? (
                  <textarea
                    onChange={(event) => updateField(event, field)}
                    required={field.required}
                    rows={4}
                    value={values[field.name] ?? ""}
                  />
                ) : field.type === "checkbox" ? (
                  <input
                    checked={Boolean(values[field.name])}
                    onChange={(event) => updateField(event, field)}
                    type="checkbox"
                  />
                ) : field.type === "select" ? (
                  <select
                    onChange={(event) => updateField(event, field)}
                    required={field.required}
                    value={values[field.name] ?? ""}
                  >
                    {field.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    disabled={field.name === "id" && Boolean(editing)}
                    onChange={(event) => updateField(event, field)}
                    required={field.required}
                    step={field.type === "number" ? "any" : undefined}
                    type={field.type || "text"}
                    value={values[field.name] ?? ""}
                  />
                )}
              </label>
              );
            })}
          </div>
          <button className="button button-dark" disabled={saving} type="submit">
            {saving ? "Saving…" : editing ? "Save changes" : "Create"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="status-message">Loading {resource.label.toLowerCase()}…</p>
      ) : records.length === 0 ? (
        <p className="empty-state">No {resource.label.toLowerCase()} found.</p>
      ) : (
        <div className="dashboard-record-list">
          {visibleRecords.length === 0 && <p className="empty-state">No matches.</p>}
          {visibleRecords.map((record) => (
            <article className="dashboard-record" key={record.id || resource.key}>
              {record.image && (
                <img alt="" className="dashboard-record-image" src={record.image} />
              )}
              <div className="dashboard-record-copy">
                <strong>
                  {recordTitle(record)}
                  {resource.key === "reviews" && (
                    <em className={`dashboard-badge badge-${record.status}`}>{record.status}</em>
                  )}
                </strong>
                <span>
                  {recordSummary(record, resource)}
                </span>
              </div>
              <div className={`dashboard-record-actions${resource.key === "reviews" ? " review-moderation-actions" : ""}`}>
                {resource.key === "reviews" ? (
                  <>
                    <button
                      className="button button-dark"
                      disabled={moderatingId === record.id || record.status === "approved"}
                      onClick={() => moderateReview(record, "approved")}
                      type="button"
                    >
                      Approve
                    </button>
                    <button
                      className="button button-outline"
                      disabled={moderatingId === record.id || record.status === "rejected"}
                      onClick={() => moderateReview(record, "rejected")}
                      type="button"
                    >
                      Reject
                    </button>
                  </>
                ) : (
                  <>
                    <button className="text-button" onClick={() => openForm(record)} type="button">Edit</button>
                    <button className="text-button dashboard-delete" onClick={() => deleteRecord(record)} type="button">Delete</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default function AdminDashboard() {
  const [activeKey, setActiveKey] = useState("products");
  const activeResource = resources.find((resource) => resource.key === activeKey);
  const [counts, setCounts] = useState({});

  useEffect(() => {
    resources
      .filter((resource) => !resource.singleton)
      .forEach((resource) => {
        apiRequest(resource.endpoint)
          .then((data) => setCounts((current) => ({ ...current, [resource.key]: data.length })))
          .catch(() => {});
      });
  }, [activeKey]);

  return (
    <section className="dashboard-page">
      <div className="dashboard-heading">
        <div>
          <span className="eyebrow">VASL DESIGNER LOUNGE</span>
          <h1>Admin dashboard</h1>
          <p>Manage website content, approve or reject reviews, and upload images.</p>
        </div>
        <Link className="button button-cream" to="/enquiries">Open enquiry inbox →</Link>
      </div>
      <div className="dashboard-stats">
        {resources.filter((resource) => !resource.singleton).map((resource) => (
          <button
            className={`dashboard-stat${activeKey === resource.key ? " is-active" : ""}`}
            key={resource.key}
            onClick={() => setActiveKey(resource.key)}
            type="button"
          >
            <span className="dashboard-stat-icon"><Icon name={resource.icon} /></span>
            <strong>{counts[resource.key] ?? "–"}</strong>
            <span>{resource.label}</span>
          </button>
        ))}
      </div>
      <div aria-label="Dashboard sections" className="dashboard-tabs" role="tablist">
        {resources.map((resource) => (
          <button
            aria-selected={activeKey === resource.key}
            className={activeKey === resource.key ? "is-active" : ""}
            key={resource.key}
            onClick={() => setActiveKey(resource.key)}
            role="tab"
            type="button"
          >
            <Icon name={resource.icon} /> {resource.label}
          </button>
        ))}
      </div>
      <AdminResource key={activeResource.key} resource={activeResource} />
    </section>
  );
}
