# UNS (أُنس) — A Little World of Care | عالمٌ صغير من الرعاية

A bilingual (Arabic/English) **prototype** of a child-centered digital companion for children aged 7–12 living with chronic or serious illnesses, with a nursing dashboard and a caregiver area protected by nurse-issued family codes.
نموذج أولي ثنائي اللغة (عربي/إنجليزي) لرفيق رقمي للأطفال (7–12 سنة) مع لوحة تمريض ومنطقة أهل تُفتح بكود يعطيه الممرض.

## ⚠️ Important / تنبيه مهم
- Educational and supportive **prototype only**. Not a diagnostic tool, treatment system or emergency service; it does not replace healthcare professionals.
- **Not clinically approved and not legally reviewed.** All data is **fictional demonstration data**. Do not enter real patient information.
- The demo uses fictional profiles and browser storage. Linked access on the published site uses Supabase. Demonstration codes and sessions are separate from deployed caregiver access.
- نموذج تعليمي وداعم فقط، غير معتمد سريريًا ولا قانونيًا، وكل البيانات وهمية.

## Delivery / التسليم

- This release includes six updated American-English narrations and caption tracks in Arabic and English, age-based explanations for ages 7–8, 9–10 and 11–12, and synonyms for the parent handbook search.
- Four English recordings are pending: How does my brain communicate?, What helps me at bedtime?, Water and my drinking plan, and When should I wash my hands?
- The published app uses Supabase for configured sign-in, caregiver code access and shared reports. The private review serves fictional demo scenarios. A review run with dedicated test accounts is required to verify two independent caregiver sessions, revocation, report review and password recovery against the deployed service.
- المعاينة خاصة وبملفات خيالية. النسخة المنشورة تربط تسجيل الدخول، وأكواد الأهل، والبلاغات المشتركة بسوبابيز. يُعاد فحص هذه المسارات بحسابات اختبار قبل الاستخدام الفعلي.
- Record the exact GitHub release commit in the handoff. Publish only approved changes and keep the schema and deployment history alongside the source.

## Try the demo flow
1. From **Parents area**, select **Try the dashboard** to open a fictional child profile.
2. Open **Learn and play** for the library, or **How can I support my child?** for the parent handbook.
3. Use the fictional demo when showing the site to the committee.

## Real accounts (connected to Supabase)
`app.html` provides staff account access and child-file management. An authorized staff member issues a separate one-time code per caregiver and can revoke that caregiver’s access from the child file. Caregivers can redeem their code in the Parents area without creating a separate account. `config.js` holds the public URL and publishable key only (never the secret/service_role key). `supabase.js` is a pinned local copy of supabase-js.

## Folders
`fonts/` self-hosted fonts · `theme.css`/`theme.js` shared themes · `tests/` (run `npm install` then `npm test`; `npm run test:db` needs PostgreSQL) · `BODYMAP.md` (body figure for My Health: design, data, limits) · `bodymap.js` · `PERSONALIZATION.md` (age-based personalization design, rules and limits) · `personalize.js`/`personalize.css` (engine and age presentation) · `catalog.js` (the five-dimension framework: dimensions, objectives, every activity's classification) · `FRAMEWORK.md` (generated; includes the coverage map and known gaps) · `tools/` · `REMEDIATION.md` audit fixes · `backend/README.md` database deployment order.

## Contents
- `index.html` — the whole prototype (single file, no build step).
- `backend/` — PostgreSQL/Supabase schema, row-level security, nurse codes and family codes, fictional seed data, technical documentation.

## Security rule
Never commit passwords, API secrets or the Supabase `service_role` key to this repository.

## Daily tasks and Star Sky (index.html)
- Home shows 5 daily tasks drawn from My Skills (one per growth area, age-appropriate), progress out of 100%, and a brain button that shows/hides a 24h countdown.
- The dashboard adapts daily suggestions to the child’s available energy and recent check-ins. For linked files, the shared task state uses the connected service. Device-local demo state and Star Sky progress need separate verification before making cross-device claims.
- Finishing all 5 unlocks "Star Sky" in My Happy Space (locked tile, `go('star')` and `#star` are refused while locked). It locks again when tasks renew.
- Star Sky is calm by design: no losing, no timer, no score; 6 sky friends appear as stars are collected.
- Nurse dashboard: "Home" no longer locks it; new explicit lock button. Caregiver "leave" ends the session (family codes are single-use) and now says so. Home has big adult-area buttons.

## My Wishes and My People (index.html)
- **My Wishes:** the child can type a wish in their own words (up to 200 characters, HTML-escaped) in addition to the five ready wishes. Typed wishes reach the nurse dashboard tagged "written by the child" and the child sees whether the care team has seen them. A note under the box says not to write full name/address/phone and that wishes are not for emergencies.
- **My People:** a calm circle of person cards (name and/or who they are to the child, up to 12), a card per person with "what we like to do together", a "time together" idea generator, confirmed removal, messages and the memory album. `D.fam` is now a list of `{id,name,rel,loves}` objects. Kept in browser memory only (lost on reload); the nurse dashboard shows names and relation, and the child is told so.
- **Nurse reply:** under each wish the nurse can pick one of five preset replies; it marks the wish as seen and appears under the child's wish in My Wishes ("Reply from the care team"). Replies are fixed, non-promising texts and need clinical/educational review before real use.
- Daily tasks never include My Health, My Feelings or My Wishes (`DT_SKIP`): they send reports to the care team, and a percentage or a game reward must not push a child to report symptoms or feelings.
