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
| Phone screenshots (2–8) | `images/phone-1-plan.png` … `images/phone-8-colours.png`, in number order (1.6.0 design: plan builder, warm-up, HIIT timer, achievements, colour themes; centred captions; remove the old ones first in Play Console → Main store listing) |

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

**Right after the upload:** Test and release → App integrity → App signing → copy the SHA-1 and SHA-256 of the *App signing key certificate* → Firebase → Project settings → Your apps → Recomp Log → Add fingerprint (both). Google sign-in from the Play Store needs these.

## Updating the images

The screenshots use a made-up profile ("Alex") so no real data appears on the store. To change a caption or picture, ask Claude to regenerate them.
