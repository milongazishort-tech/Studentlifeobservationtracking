# StudentLife Tracker — সম্পূর্ণ প্রজেক্ট ডকুমেন্টেশন (বাংলা)

**প্রজেক্টের নাম:** Student Life Progress & Self-Improvement Tracker (`StudentLife`)  
**ডেভেলপার:** Md. Mahfuzur Rahman Milon & Sumaia Abrar  
**আর্কিটেকচার:** Full-Stack Monorepo (Backend API + Web Portal + Android Mobile App)

---

## ১. প্রজেক্টের মূল উদ্দেশ্য (Overview)

**StudentLife Tracker** হলো বিশ্ববিদ্যালয় শিক্ষার্থীদের দৈনন্দিন অভ্যাস, পড়াশোনা, শারীরিক সুস্থতা, ঘুমের রুটিন এবং সামাজিক যোগাযোগ—এই **১২টি ডাইমেনশন** ৩০ দিনের সাইকেল (30-Day Cycle) আকারে পর্যবেক্ষণ ও মূল্যায়ন করার একটি পূর্ণাঙ্গ সফটওয়্যার সিস্টেম।

- প্রতিদিন শিক্ষার্থীরা ১২টি আইটেমের চেকলিস্ট পূরণ করে (মোট **১০০ পয়েন্ট**; বিশ্ববিদ্যালয় ছুটির দিন বা Off-Day হলে **৮২ পয়েন্ট** স্কেল)।
- প্রতিটি কাজের জন্য ম্যানুয়ালি **অ্যালার্ম/টাইমার** ও **নিজের মিউজিক প্লেয়ার থেকে রিংটোন** সেট করা যায়।
- প্রতি সপ্তাহ শেষে **সাপ্তাহিক বিশ্লেষণ (Weekly Summary)** এবং ৩০ দিন শেষে **Life Stage Classification** ও রাডার চার্ট (Radar Chart) রিপোর্ট তৈরি হয়।

---

## ২. সিস্টেম আর্কিটেকচার (System Architecture)

```mermaid
flowchart LR
    Web["Web Frontend (Next.js 16 / React 19)"] -->|HTTPS / REST API| API["Backend Server (Node.js / Express 4)"]
    Mobile["Android App (Expo 58 / React Native)"] -->|HTTPS / REST API| API
    API -->|Mongoose ODM| DB[("MongoDB Atlas\n(studentlife_tracker)")]
    API -->|node-cron| Cron["Background Jobs\n(Missed Day & Reminders)"]
    API -->|Nodemailer / Web Push| Notif["Email & Push Notifications"]
```

প্রজেক্টটি ৩টি প্রধান অংশে বিভক্ত:
1. `backend/` — Node.js + Express.js REST API এবং Background Cron Jobs
2. `frontend/` — Next.js (App Router) ওয়েব অ্যাপ্লিকেশন
3. `android-app/` — Expo / React Native মোবাইল অ্যাপ (Android APK)

---

## ৩. ব্যবহৃত ভাষা ও প্রযুক্তি (Languages & Tech Stack)

| অংশ | প্রোগ্রামিং ভাষা | ফ্রেমওয়ার্ক ও প্রধান লাইব্রেরি |
| :--- | :--- | :--- |
| **Backend** | JavaScript (Node.js) | Express `4.21.2`, Mongoose `8.9.5`, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `node-cron`, `nodemailer`, `web-push`, `helmet`, `cors` |
| **Web Frontend** | JavaScript (JSX) | Next.js `16.4.6` (App Router), React `19.3.0`, Tailwind CSS `4.3.3`, Axios `1.21.1`, Recharts `3.11.0`, Lucide Icons |
| **Mobile App** | TypeScript (TSX) | React Native `0.88.1`, Expo `58.0.26`, Expo Router `58.0.32`, Expo Notifications, Expo Secure Store, Axios |
| **Database** | NoSQL (JSON / BSON) | MongoDB Atlas (`studentlife_tracker` database) |
| **DevOps / Testing** | YAML / JS | Docker & `docker-compose.yml`, Jest `29.7.0` + Supertest `7.0.0` |

---

## ৪. ডাটাবেস ডিজাইন (MongoDB Database)

ডাটাবেস হিসেবে **MongoDB Atlas** ব্যবহৃত হয়েছে এবং Mongoose ODM দিয়ে ৭টি কালেকশন (Collections) পরিচালনা করা হয়:

| কালেকশন | মডেল ফাইল | কাজ |
| :--- | :--- | :--- |
| `users` | `User.model.js` | শিক্ষার্থীর নাম, ইমেইল, পাসওয়ার্ড হ্যাশ, বিশ্ববিদ্যালয়, ডিপার্টমেন্ট, **Designation** (যেমন `Software Engineer`), **Profile Picture** (Base64), টার্গেট ঘুম/জাগার সময় ও **Task Schedules** সংরক্ষণ করে। |
| `cycles` | `Cycle.model.js` | প্রতিটি ৩০-দিনের সাইকেলের শুরু/শেষ তারিখ, স্ট্যাটাস এবং কনসিকিউটিভ স্ট্রিক (Streak) সংরক্ষণ করে। |
| `dailyActivities` | `DailyActivity.model.js` | প্রতিদিনের ১২টি চেকলিস্ট আইটেমের ইনপুট ডেটা সংরক্ষণ করে। |
| `dailyScores` | `DailyScore.model.js` | প্রতিদিন ১২টি আইটেমের প্রাপ্ত পয়েন্ট এবং মোট শতাংশ (`totalScore`) সংরক্ষণ করে। |
| `weeklySummaries` | `WeeklySummary.model.js` | ৭ দিনের গড় স্কোর, উন্নতি/অবনতি (Delta) ও ইনসাইট সংরক্ষণ করে। |
| `monthlyResults` | `MonthlyResult.model.js` | ৩০ দিন শেষে চূড়ান্ত Life Stage ও সামগ্রিক ফলাফল সংরক্ষণ করে। |
| `pushSubscriptions` | `PushSubscription.model.js` | ওয়েব পুশ নোটিফিকেশনের সাবস্ক্রিপশন কী (VAPID) সংরক্ষণ করে। |

---

## ৫. ব্যাকএন্ড কীভাবে কাজ করে (`backend/`)

- **এন্ট্রি পয়েন্ট (`server.js`):** Express অ্যাপ চালু করে `helmet`, `cors`, `express.json({ limit: '5mb' })` ও রেট-লিমিটার (`apiLimiter`) যুক্ত করে। তারপর MongoDB-তে কানেক্ট হয়ে `/api/v1/...` রাউটগুলো এবং Cron Job চালু করে।
- **API রাউটসমূহ (`/api/v1/`):**
  - `/auth` — রেজিস্ট্রেশন, লগইন (৭ দিনের JWT টোকেন), ইমেইল ভেরিফিকেশন, পাসওয়ার্ড রিসেট।
  - `/users/me` — প্রোফাইল দেখা (`GET`), আপডেট করা (`PUT` — নাম, Designation, ছবি, টার্গেট টাইম ও টাস্ক শিডিউল) এবং অ্যাকাউন্ট ডিলিট (`DELETE` — ৭টি কালেকশন থেকে ACID ট্রানজেকশনে ডেটা মুছে ফেলে)।
  - `/cycles` — ৩০-দিনের নতুন সাইকেল শুরু ও অ্যাক্টিভ সাইকেল ট্র্যাকিং।
  - `/checklist` — আজকের ও গতকালের ১২টি আইটেমের চেকলিস্ট সাবমিট ও আপডেট।
  - `/scores`, `/weekly`, `/monthly` — দৈনিক স্কোর, সাপ্তাহিক রিপোর্ট ও ৩০-দিনের Life Stage ক্লাসিফিকেশন।
  - `/notifications` — পুশ নোটিফিকেশন সাবস্ক্রিপশন।
- **Background Cron Jobs:**
  - `missedDayBackfill.job.js` — কোনো দিন চেকলিস্ট মিস করলে অটোমেটিক ব্যাকফিল/হিসাব আপডেট করে।
  - `reminderDispatcher.job.js` — নির্ধারিত সময়ে ডেইলি রিমাইন্ডার পাঠায়।

---

## ৬. ওয়েব ফ্রন্টএন্ড কীভাবে কাজ করে (`frontend/`)

- **অথেনটিকেশন ও স্টেট (`AuthContext.jsx`):** লগইন করার পর JWT টোকেন ও ইউজার ডেটা `localStorage`-এ থাকে এবং `Axios` ইন্টারসেপ্টর প্রতি রিকোয়েস্টে `Authorization: Bearer <token>` পাঠায়।
- **প্রোফাইল পেজ (`/profile`):**
  - ছবির ওপর ক্লিক করেই প্রোফাইল ছবি আপলোড করা যায় (HTML5 Canvas-এ অটোমেটিক সর্বোচ্চ `400x400` JPEG-তে রিসাইজ হয়ে MongoDB-তে সেভ হয়)।
  - **Edit** বাটন ও **Designation** ফিল্ড থেকে পেশা/লক্ষ্য (যেমন `Software Engineer`) সেট করা যায়, যা নেভবার ও প্রোফাইল হেডারে দেখায়।
- **চেকলিস্ট ও অ্যালার্ম সিস্টেম (`/checklist`):**
  - ১২টি আইটেম পূরণের সাথে সাথে `scoringCalculator.js` লাইভ স্কোর হিসাব করে দেখায়।
  - প্রতিটি টাস্ক কার্ডের উপরে ডান পাশে **Alarm / Alarm ON** বাটন ও **Time Picker** আছে।
  - **মিউজিক রিংটোন (`ringtoneStorage.js`):** ইউজার নিজের পিসি/ফোনের মিউজিক ফাইল (`.mp3`, `.wav`, `.m4a` ইত্যাদি) সিলেক্ট করলে সেটি ব্রাউজারের **IndexedDB**-তে সেভ থাকে।
  - **ব্যাকগ্রাউন্ড অ্যালার্ম (`TaskReminderMonitor.jsx`):** অ্যাপের যেকোনো পেজে থাকা অবস্থায় প্রতি ১০ সেকেন্ডে সময় চেক করে নির্ধারিত সময়ে কাস্টম রিংটোন বাজায় ও **Stop Ringtone** পপ-আপ দেখায়।
- **রিপোর্ট ও চার্ট (`/dashboard`, `/weekly/[week]`, `/monthly`):** Recharts ব্যবহার করে বার চার্ট, প্রগ্রেস ট্রেন্ড এবং ১২-অ্যাক্সিস রাডার চার্ট দেখানো হয়।

---

## ৭. মোবাইল অ্যাপ কীভাবে কাজ করে (`android-app/`)

- **Expo Router** দিয়ে ট্যাব-ভিত্তিক নেভিগেশন (`Dashboard`, `Checklist`, `Weekly`, `Monthly`, `Profile`) তৈরি করা হয়েছে।
- টোকেন নিরাপত্তার জন্য **Expo Secure Store** এবং লোকাল নোটিফিকেশনের জন্য **Expo Notifications** ব্যবহৃত হয়।
- `Config.ts` স্বয়ংক্রিয়ভাবে `EXPO_PUBLIC_API_URL` (অথবা ডেভেলপমেন্ট পিসির IP) ব্যবহার করে ব্যাকএন্ড API-এর সাথে যোগাযোগ করে।
- প্রজেক্টটি Gradle-এর মাধ্যমে `arm64-v8a` ও `armeabi-v7a` সাপোর্টসহ স্ট্যান্ড্যালোন **Universal Release APK** (`StudentLifeTracker.apk`) হিসেবে বিল্ড করা হয়েছে।

---

## ৮. প্রজেক্ট চালানোর কমান্ডসমূহ (Quick Start)

1. **Backend (`backend/`):**
   - `backend/.env` ফাইলে `MONGO_URI` ও `JWT_SECRET` সেট থাকতে হবে।
   - চালানোর কমান্ড: `npm start` (অথবা `npm run dev`)
2. **Web Frontend (`frontend/`):**
   - চালানোর কমান্ড: `npm run dev` → ব্রাউজারে `http://localhost:3000`
3. **Mobile App (`android-app/`):**
   - Expo Go-তে চালাতে: `npx expo start --lan -c`
   - অথবা সরাসরি ফোনে `StudentLifeTracker.apk` ইনস্টল করে ব্যবহার করা যাবে।
