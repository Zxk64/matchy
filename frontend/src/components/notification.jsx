import React from "react";

const Notification = ({ notifications, onSelectionner, onDelete }) => (
  <aside className="pp-panel-notifs">
    <div className="pp-notif-panel-title">
      🛎️ Notifications
      {notifications.length > 0 && (
        <span className="pp-notif-count">{notifications.length}</span>
      )}
    </div>

    <div className="pp-notif-list">
      {notifications.length === 0 ? (
        <div className="pp-notif-empty">Aucune notification</div>
      ) : (
        notifications.map((n) => {
          
          const idNotif = n._id?.toString() ?? n.id;

          
          const idPersonne =
            n.metadata?.from ??
            n.metadata?.targetUserId ??
            n.idPersonne ??
            null;

          return (
            <div
              key={idNotif}
              className={`pp-notif-item ${n.type}`}
              onClick={() =>
                idPersonne && onSelectionner && onSelectionner(idPersonne)
              }
            >
              <span className="pp-notif-icon">
                {n.type === "like" ? "💗" : n.type === "match" ? "💬" : n.type === "fav" ? "⭐" : "🔔"}
              </span>

              <div className="pp-notif-text">
                <div className="pp-notif-msg">{n.message}</div>

                <div className="pp-notif-time">
                  {n.createdAt ? new Date(n.createdAt).toLocaleTimeString("fr-CA", {hour: "2-digit", minute: "2-digit",}): n.heure}
                </div>
              </div>

              {onDelete && (
                <button
                  className="pp-notif-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(idNotif);
                  }}
                  >
                  ✕
                </button>
              )}
            </div>
          );
        })
      )}
    </div>
  </aside>
);

export default Notification;

