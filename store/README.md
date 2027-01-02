# Google Play store kit

Everything to upload in Play Console once the developer account is verified.
Images: `store/images/`. Text: `store/listing/` (open a file, select all, copy, paste).

## 1. Create the app

**Home → Create app**

| Field | Enter |
|---|---|
| App name | Recomp Log |
| Default language | English (United States) – en-US |
| App or game | App |
| Free or paid | Free |
| Declarations | Tick both |

## 2. Main store listing

**Grow users → Store presence → Main store listing**

| Play Console field | File |
|---|---|
| App name (30 max) | `listing/title.txt` |
| Short description (80 max) | `listing/short-description.txt` |
| Full description (4000 max) | `listing/full-description.txt` |
| App icon (512 × 512) | `images/icon-512.png` |
| Feature graphic (1024 × 500) | `images/feature-graphic-1024x500.png` |
| Phone screenshots (2–8) | `images/phone-1-howto.png` … `images/phone-8-import.png`, in number order (1.7.0: How to figure, grip, plan builder, Today, workout, warm-up, progress, import; remove the old ones first in Play Console → Main store listing). To remake them: `node scripts/build.mjs --preview && node scripts/store-shots.mjs` |

Tablet screenshots are optional; leave them empty.

**Store settings** (same menu): Category **Health & Fitness**, Tags: Fitness, Workout tracker, Weight training. Contact email `ugx.designs@gmail.com`. Website: leave empty.

## 3. App content

**Policy and programs → App content**

| Form | Answer |
|---|---|
| Privacy policy | https://ugxdesigns.github.io/recomp-log/privacy.html |
| Ads | No |
| App access | All functionality is available without special access (sign-in is optional) |
| Content rating | Email `ugx.designs@gmail.com`, category **All other app types**, answer **No** to every question. Expected: Everyone / PEGI 3 |
| Target audience | 18 and over |
| Data safety: overview | Collects data **Yes**, shares **No**, encrypted in transit **Yes**, account creation **OAuth (Sign in with Google)**, users can request deletion **Yes** |
| Delete account URL | https://ugxdesigns.github.io/recomp-log/delete-account.html |
| Data safety: types | Personal info → **Name, Email address, User IDs** (Account management). Health and fitness → **Health info, Fitness info** (App functionality). Each: collected, not shared, not ephemeral, **optional** |
| Data safety: 1.3.0 additions | App info and performance → **Crash logs, Diagnostics**: collected, not shared, **optional** (users can turn it off), purpose **App functionality**. Health and fitness → **Health info** already listed; add that it can come from Health Connect (same answers) |
| Health Connect (1.5.0) | Add **Read heart rate** to the Health Connect declaration (text in the 1.5.0 notes in CHANGELOG / chat). Data safety: heart rate falls under **Fitness info**, already listed. Age (optional, for zones) → **Personal info → Other info**: collected, not shared, optional, App functionality |
| Health Connect (1.3.0) | **App content → Health Connect permissions**: declare **Read weight** and **Read body fat**; purpose "Show the user's weigh-ins and trend in their training log"; link the privacy policy. Complete this **before** uploading 1.3.0 or the upload is blocked |
| Advertising ID | No |
| Government app | No |
| Financial features | None |
| Health apps | **Activity and fitness** |

## 4. First release (closed test)

**Test and release → Testing → Closed testing**

1. Testers: create an email list with your testers' Gmail addresses; add your country under Countries.
2. Create new release → accept **Play App Signing** → upload the `.aab` for the version you're releasing (see `releases/README.md` for which build to use).
3. Release name = the version (for example `1.1.0`); release notes: `listing/release-notes-<version>.txt`.
4. Save → Review release → Start rollout.
5. Record it in `releases/README.md` (Play Store column, build marked on Play).

**Right after the upload, and again after any change on the App signing page:**
1. Test and release → App integrity → App signing → **Copy all certificate fingerprints**. This copies every key Play signs with: the current key (Classical and Post-quantum), **every previous app signing key**, and the upload key. Copying only the top key is how Play testers got locked out in Jan 2027: a previous key's SHA-1 was missing.
2. Firebase → Project settings → Your apps → Recomp Log → Add fingerprint: every SHA-1 and every SHA-256 from that list. Keep the old ones.
3. Check the pairs: Firebase should show as many SHA-1s as SHA-256s. A SHA-256 with no SHA-1 partner means a key is half-registered, and Google sign-in checks the SHA-1.
4. Google Cloud → Google Auth Platform → Clients: there should be one Android client per SHA-1. If one is missing after a few minutes, create it (Android, `com.recomplog.app`, that SHA-1).
5. Before inviting testers, install from the Play Store on your own phone and sign in. The builds from GitHub are signed with the upload key, so they can sign in even when Play's copy can't.
6. Download the new `google-services.json` and give it to Claude to put in the project.

## Updating the images

The screenshots use a made-up profile ("Alex") so no real data appears on the store. To change a caption or picture, ask Claude to regenerate them.


## Health apps declaration (1.8.0)

Play Console → App content → Health apps. Tick these and use one line each:

| Data type | Access | What to write |
|---|---|---|
| Weight, Body fat | Read | Adds measurements from the user's scale to their weigh-ins and body-fat trend. |
| Heart rate | Read | Shows time in each heart-rate zone for cardio and interval exercises the user logs. |
| Steps | Read | Shows daily steps against the user's step goal and a weekly trend. |
| Sleep | Read | Part of a daily recovery check that suggests a lighter workout after poor sleep. |
| Resting heart rate | Read | Part of the daily recovery check (compared with the user's 30-day normal). |
| Heart rate variability | Read | Part of the daily recovery check (compared with the user's 30-day normal). |
| Exercise | Read | Counts workouts logged in other apps (e.g. runs) in the user's weekly summary. |
| Exercise | Write | Saves workouts finished in Recomp Log so the user's other health apps can see them. |

Data safety: add Health info → steps, sleep, heart rate (incl. resting and HRV), exercise. Collected: yes (on the device; in the user's account only if they sign in). Shared: no. Optional: yes.


## Going live with 2.0 (Pro) on Google Play

**Now, before day 14 of the closed test**
1. **Payments profile:** Play Console → Settings → Payments profile. You can't create paid products without it. It needs your legal name, address and tax details.
2. **Health apps declaration and Data safety** for the 1.8.0 Health Connect types (table above). Also add *Financial info → Purchase history* to Data safety for Pro.
3. **Upload 1.9.0 to closed testing.** It includes Google Play Billing, and Play only lets you create products once a build with billing is uploaded.
4. **Create the products** (Monetize → Products):
   - Subscription `recomplog_pro`, with base plans `monthly` ($2.99) and `yearly` ($19.99). Add offer `trial-7d` (7 days free) on yearly only.
   - One-time product `recomplog_pro_lifetime` ($49.99). Add a discount offer at $29.99 that ends 90 days after launch: the founder price.
5. **RevenueCat** (revenuecat.com, free until about $2.5k a month in revenue):
   - Create a project and add the Android app `com.recomplog.app`.
   - Connect Google Play with a service-account JSON. RevenueCat's guide walks through Google Cloud and Play Console → Users and permissions.
   - Create the entitlement `pro` and attach all three products. Create offering `default` with the monthly, annual and lifetime packages.
   - Copy the **public Android SDK key** (starts with `goog_`) and give it to Claude. It goes in `app.config.json` → `revenuecatKey`.
6. **License testing:** Play Console → Settings → License testing. Add your Gmail, so test purchases aren't charged.
7. **Lifetime Pro for the 12 testers and you:** each person signs in once in the Pro build. Then, in RevenueCat → Customers, find them and use Grant entitlement → `pro` → Lifetime.

**Day 14 (about 15 January)**
8. **Apply for production:** Dashboard → Apply for production, and answer the questions about the closed test. Review usually takes a few days, sometimes up to 7.

**Launch day (once production is approved)**
9. **Release 2.0.0:** Claude builds it. Upload it to Production with a staged rollout: 20%, then 100% after a day or two with no crash spikes.
10. **Turn Pro on:** Claude sets `"enabled": true` and `"founderUntil"` (launch + 90 days) in `src/pro.json`. The website updates in about a minute, and the app picks it up the next time it opens.
11. **Store listing:** Play adds "In-app purchases" by itself. Mention Pro at the end of the description.
