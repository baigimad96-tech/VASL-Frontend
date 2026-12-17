import React, { useCallback, useEffect, useState } from "react";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { apiRequest } from "../lib/api.js";
import { useAuth } from "../auth/AuthContext.jsx";

function formatDate(value) {
  return new Date(value).toLocaleString();
}

function getWhatsAppUrl(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10) return `https://wa.me/91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) {
    return `https://wa.me/91${digits.slice(1)}`;
  }
  return `https://wa.me/${digits}`;
}

export default function EnquiriesPage() {
  const {
    user,
    refreshNotifications,
    pushStatus,
    pushError,
    enablePushNotifications,
    disablePushNotifications,
  } = useAuth();
  const [enquiries, setEnquiries] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const [threadLoading, setThreadLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");
  const whatsappUrl = user.is_staff && thread
    ? getWhatsAppUrl(thread.enquiry.phone)
    : "";

  const loadEnquiries = useCallback(async () => {
    try {
      const data = await apiRequest("/enquiries");
      setEnquiries(data);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  async function openEnquiry(enquiry) {
    setSelectedId(enquiry.id);
    setThread(null);
    setThreadLoading(true);
    setError("");
    try {
      await apiRequest(`/enquiries/${enquiry.id}/mark-read`, { method: "POST" });
      const data = await apiRequest(`/enquiries/${enquiry.id}/messages`);
      setThread(data);
      await Promise.all([loadEnquiries(), refreshNotifications()]);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setThreadLoading(false);
    }
  }

  async function sendReply(event) {
    event.preventDefault();
    if (!thread || !reply.trim()) return;
    setSending(true);
    setError("");
    try {
      await apiRequest(`/enquiries/${thread.enquiry.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply }),
      });
      setReply("");
      await openEnquiry(thread.enquiry);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="inbox-page">
      <header className="inbox-heading">
        <span className="eyebrow">{user.is_staff ? "CUSTOMER SUPPORT" : "YOUR ACCOUNT"}</span>
        <h1>{user.is_staff ? "Enquiry inbox." : "My enquiries."}</h1>
        <p>
          {user.is_staff
            ? "Read each enquiry and reply in its conversation. Original enquiry details cannot be edited."
            : "Your enquiries and the VASL team’s replies are kept together here."}
        </p>
        <div className="push-settings">
          <div>
            <strong>Browser notifications</strong>
            <p>
              {pushError ||
                (pushStatus === "enabled"
                  ? "Notifications are enabled on this browser."
                  : "Get an alert when there is a new enquiry or reply.")}
            </p>
          </div>
          {pushStatus === "enabled" ? (
            <button
              className="button button-outline"
              onClick={disablePushNotifications}
              type="button"
            >
              Turn off
            </button>
          ) : (
            <button
              className="button button-dark"
              disabled={pushStatus === "loading"}
              onClick={enablePushNotifications}
              type="button"
            >
              {pushStatus === "loading" ? "Enabling…" : "Enable notifications"}
            </button>
          )}
        </div>
      </header>

      {error && <p className="error-message" role="alert">{error}</p>}
      <div className="inbox-layout">
        <aside aria-label="Enquiry list" className="inbox-list">
          {loading ? (
            <p className="status-message">Loading enquiries…</p>
          ) : enquiries.length === 0 ? (
            <p className="empty-state">
              {user.is_staff ? "There are no enquiries yet." : "You have not sent an enquiry yet."}
            </p>
          ) : (
            enquiries.map((enquiry) => (
              <button
                aria-current={selectedId === enquiry.id ? "true" : undefined}
                className={`inbox-item${selectedId === enquiry.id ? " is-active" : ""}`}
                key={enquiry.id}
                onClick={() => openEnquiry(enquiry)}
                type="button"
              >
                <span className="inbox-item-heading">
                  <strong>{enquiry.name}</strong>
                  {enquiry.hasUnread && <span aria-label="Unread" className="inbox-unread-dot" />}
                </span>
                <span>{enquiry.email}</span>
                <span>{enquiry.phone || "No phone number"}</span>
                <span className="inbox-item-message">{enquiry.message}</span>
                <time dateTime={enquiry.createdAt}>{formatDate(enquiry.createdAt)}</time>
              </button>
            ))
          )}
        </aside>

        <section aria-label="Selected enquiry conversation" className="inbox-thread">
          {!selectedId ? (
            <p className="empty-state">Choose an enquiry to read the full conversation.</p>
          ) : threadLoading ? (
            <p className="status-message">Loading conversation…</p>
          ) : thread ? (
            <>
              <header className="thread-heading">
                <div>
                  <h2>{thread.enquiry.name}</h2>
                  <p>{thread.enquiry.email}</p>
                  <p>{thread.enquiry.phone || "No phone number provided"}</p>
                  <time dateTime={thread.enquiry.createdAt}>
                    Received {formatDate(thread.enquiry.createdAt)}
                  </time>
                </div>
                {whatsappUrl && (
                  <a
                    aria-label={`Contact ${thread.enquiry.name} on WhatsApp`}
                    className="thread-whatsapp"
                    href={whatsappUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <MessageCircle aria-hidden="true" size={18} />
                    <span>Contact on WhatsApp</span>
                    <ArrowUpRight aria-hidden="true" size={15} />
                  </a>
                )}
              </header>
              <div aria-live="polite" className="thread-messages">
                {thread.messages.map((message) => (
                  <article
                    className={`thread-message${message.senderIsStaff ? " is-staff" : ""}`}
                    key={message.id}
                  >
                    <div className="thread-message-meta">
                      <strong>{message.senderIsStaff ? "VASL team" : message.senderName}</strong>
                      <time dateTime={message.createdAt}>{formatDate(message.createdAt)}</time>
                    </div>
                    <p>{message.message}</p>
                  </article>
                ))}
              </div>
              <form className="thread-reply-form" onSubmit={sendReply}>
                <label htmlFor="enquiry-reply">
                  {user.is_staff ? "Reply to this enquiry" : "Send a follow-up"}
                </label>
                <textarea
                  id="enquiry-reply"
                  maxLength={2000}
                  onChange={(event) => setReply(event.target.value)}
                  required
                  rows={4}
                  value={reply}
                />
                <button className="button button-dark" disabled={sending} type="submit">
                  {sending ? "Sending…" : user.is_staff ? "Send reply" : "Send follow-up"}
                </button>
              </form>
            </>
          ) : (
            <p className="empty-state">The conversation could not be loaded.</p>
          )}
        </section>
      </div>
    </section>
  );
}
