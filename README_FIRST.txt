LifeOS closed-app reminders - GitHub push server

Your Vercel deployment and Firebase authorized domain are already done.
This folder is only the free alarm clock that sends reminders when LifeOS is closed.

1. In Firebase Console: Project settings > Service accounts > Generate new private key.
   A JSON file downloads. Keep it private. Never upload that JSON file to GitHub or Vercel.
2. On GitHub, create a new PRIVATE repository named: lifeos-push
3. Upload the CONTENTS of this folder to the repository root:
   - send-reminders.js
   - package.json
   - .github/workflows/reminders.yml
   Important: .github is hidden on Mac. If you cannot see it, upload this whole ZIP's extracted folder by dragging the folder into GitHub's upload page, or press Cmd+Shift+. in Finder to show hidden files. In the repo, .github must be at the top level, not inside another folder.
4. In the repo: Settings > Secrets and variables > Actions > New repository secret
   Name: FIREBASE_SERVICE_ACCOUNT
   Value: paste the whole downloaded JSON content
5. Repo > Actions tab > enable workflows > LifeOS Reminder Push > Run workflow once.
   A green tick means the server works.
6. On each device, open your Vercel LifeOS address, connect your Sync ID, allow notifications, and confirm: Push alerts enabled on this device.
7. Test: set a reminder 6 minutes ahead, close the app and browser completely. GitHub checks every 5 minutes, so the push can arrive up to about 5 minutes after the reminder time.

No credit card anywhere. Do not share the service-account JSON with anyone.
