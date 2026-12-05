# HYDIBS — Learn. Speak. Connect.

HYDIBS is a multilingual, offline-first language-learning platform designed for learners of different ages.

## Product direction
- Web experience with an installable PWA; Android and iOS packaging planned with Capacitor.
- Separate Kids and Adult learning experiences.
- Multiple languages, learning paths, vocabulary, daily sentences, grammar, quizzes, listening and speaking practice.
- Personal learning goals (20, 50, or 100 words per day).
- Built-in curated content, learner-created vocabulary and sentences, and optional AI-assisted personalization.
- Offline access to the app shell and locally saved learning preferences; downloaded lessons and audio are part of the next learning-engine phase.
- Guest demo, account-based cloud sync, progress tracking, reminders, and an administration workspace.
- Freemium foundation with optional Premium plan; payment integration will be added only after product and provider decisions.

## Current foundation
The first web foundation includes a responsive learner dashboard, theme studio with nine visual systems, a Kids/Adult experience switch, local daily-goal and vocabulary progress, browser text-to-speech examples, PWA manifest, and an app-shell service worker.

### Theme Studio
Modern Premium, Retro / Vintage, Editorial, Monochromatic, Color Blocking, Bento / Card-Based, Playful / Kids, Minimalist, and Dark Mode. Theme preference is stored locally and can be changed at any time.

## Planned architecture
- Frontend: React + TypeScript + Vite (migration after the UI/UX foundation is approved).
- Backend and authentication: Supabase + PostgreSQL with Row Level Security.
- Local data: IndexedDB + Dexie.
- PWA: Service Worker / Workbox.
- Mobile packaging: Capacitor.
- Audio: recorded learning assets plus device/browser speech capabilities where supported.
- AI: optional provider through a secure server-side function; never expose provider keys in client code.

## Delivery roadmap
1. Product foundation and UI/UX system.
2. Authentication, learner profiles, language catalogue, and content administration.
3. Learning engine: lessons, vocabulary, sentences, grammar, goals, and spaced repetition.
4. Quizzes, listening, speaking, pronunciation, and audio downloads.
5. Offline lesson storage and reliable online synchronization.
6. Complete Kids and Adult experiences, accessibility, and localization.
7. AI tutor, reminders, and progress insights.
8. Admin panel, subscriptions, payment integration, testing, and mobile packaging.

## Important implementation notes
This repository currently contains the UI foundation, not a complete production learning service. Cloud sync, real course content, AI tutoring, payments, push notifications, and native mobile builds require their dedicated backend, content, credentials, testing, and release work. Browser speech synthesis and offline behavior vary by device and browser.

## Development
This first iteration is a static PWA and can be previewed through GitHub Pages. The interface is intentionally being established before the full backend and learning engine are connected.


## Learning Content System — current foundation
- Structured CEFR catalogue from A1 to C2, with honest availability labels: the current prototype contains sample A1 entries; higher levels are catalogue placeholders, not published courses.
- Topic filtering for sample vocabulary and daily phrases across the five included language dictionaries.
- Introductory grammar examples and a sentence-ordering exercise for the included sample languages.
- Local spaced-repetition queue: newly learned vocabulary is scheduled for review and can be rated Sulit / Baik / Mudah. Review scheduling is device-local and is not synchronized across devices.
- Content and progress remain sample/local-first. A reviewed editorial curriculum, broader question bank, age-banded Kids content, cloud sync, downloadable audio, and full A1–C2 coverage remain future delivery work.


## Assessment & Personal Learning Engine — current foundation
- Local placement diagnostic draws up to eight questions from the selected language's currently available sample vocabulary and phrases.
- Results are stored locally with date, score, language, profile mode, and answer details. Incorrect terms are added to the local spaced-repetition queue.
- Reports show learning totals, recent diagnostic results, and assessment history.
- Kids mode supports selectable age bands (6–8, 9–12, 13–17) to guide age-appropriate content planning.
- Diagnostic results are explicitly provisional practice estimates, not official CEFR placement or certification. Current sample banks are small and do not yet assess all CEFR levels.
- Full validated question banks, adaptive sequencing at scale, parent accounts/permissions, and cloud-synced reports remain future work.
