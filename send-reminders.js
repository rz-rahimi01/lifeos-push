const admin = require("firebase-admin");
admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
const db = admin.firestore();
function advance(dtStr, repeat) {
  const d = new Date(dtStr + ":00Z");
  if (repeat === "daily") d.setUTCDate(d.getUTCDate() + 1);
  else if (repeat === "weekly") d.setUTCDate(d.getUTCDate() + 7);
  else if (repeat === "monthly") d.setUTCMonth(d.getUTCMonth() + 1);
  return d.toISOString().slice(0, 16);
}
(async () => {
  const users = await db.collection("artifacts/unitrack/users").get();
  const now = Date.now();
  for (const userDoc of users.docs) {
    const sid = userDoc.id;
    const diaryRef = db.doc(`artifacts/unitrack/users/${sid}/settings/diary_v2`);
    const [diarySnap, tokenSnap] = await Promise.all([
      diaryRef.get(), db.doc(`artifacts/unitrack/users/${sid}/settings/push_tokens`).get()]);
    if (!diarySnap.exists() || !tokenSnap.exists()) continue;
    const tokens = tokenSnap.data().tokens || [];
    if (!tokens.length) continue;
    const data = diarySnap.data(); let changed = false;
    for (const r of data.reminders || []) {
      if (r.done || !r.datetime || r.pushedFor === r.datetime) continue;
      const offset = typeof r.tzOffset === "number" ? r.tzOffset : -300;
      const dueUtc = new Date(r.datetime + ":00Z").getTime() + offset * 60000;
      if (dueUtc > now || dueUtc < now - 24 * 3600 * 1000) continue;
      const res = await admin.messaging().sendEachForMulticast({
        tokens, notification: { title: "⏰ LifeOS Reminder", body: r.title },
        data: { reminderId: String(r.id || "") }, webpush: { fcmOptions: { link: "/" } } });
      const bad = []; res.responses.forEach((resp, i) => { if (!resp.success) bad.push(tokens[i]); });
      if (bad.length) await db.doc(`artifacts/unitrack/users/${sid}/settings/push_tokens`)
        .set({ tokens: tokens.filter(t => !bad.includes(t)) }, { merge: true });
      r.pushedFor = r.datetime;
      if (r.repeat && r.repeat !== "none") { r.datetime = advance(r.datetime, r.repeat); r.fired = false; }
      else { r.done = true; r.fired = true; }
      changed = true; console.log("Sent one reminder");
    }
    if (changed) await diaryRef.set({ ...data, updatedAt: new Date().toISOString() });
  }
  console.log("Done");
})();
