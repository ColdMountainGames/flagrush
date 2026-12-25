// Runs in the browser when a notification arrives, also when Flagrush is closed. It keeps nothing and doesn't change how the page loads.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("push", e => {
  let m = {};
  try { m = e.data.json(); } catch (x) { }
  const n = m.notification || {}, d = m.data || {};
  // Phones expect every message to show something.
  e.waitUntil(self.registration.showNotification(n.title || "Flagrush duel", {
    body: n.body || "",
    icon: "icon.png",
    tag: "duel-" + (d.sender || ""),
    data: d.duel ? [d.duel, d.mode || "", d.sender || ""].join("|") : ""
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const duel = e.notification.data || "";
  e.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: "window", includeUncontrolled: true })).filter(c => c.url.startsWith(self.registration.scope));
    if (open.length === 0) return self.clients.openWindow(self.registration.scope + (duel ? "#duel=" + encodeURIComponent(duel) : ""));
    if (duel) open[0].postMessage({ duel });
    return open[0].focus();
  })());
});
