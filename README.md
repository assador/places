# The Places (Geo Organizer)
**v6.8.9:0** | [Русская версия](README.ru.md) | [Live service](https://places.scrofa-tridens.ru/) | [Habr](https://habr.com/ru/articles/1009226/) | [User manual](MANUAL.md) | [Contact](mailto:places@scrofa-tridens.ru) | [Boosty](https://boosty.to/assador/donate) | [Open Collective](https://opencollective.com/places)

This is more than just another app for taking notes on a map.  
**The Places** is a personal GIS built around a structured approach to the long-term, systematic management of geographic data.

## Core concept

Everything is built on **atomic Points**.  
Points can be reused and serve as the foundation for more complex entities, such as:

- Places
- Routes
- other spatial structures

This creates a **normalized spatial model**, rather than a collection of disconnected, duplicated data.

## Why it matters

Most applications follow a  simple pattern: `marker → text`.

The Places treats data as a system of interconnected components:

- reusable coordinates
- linked structures
- consistent spatial references

This makes data scalable, composable, and resilient to future changes.

![UI: Distance measurement mode](public/raw/places-screenshot-1.png)

## Synchronization model

The Places uses a **deterministic batch synchronization system**:

- entities are tracked as `added / updated / deleted`
- changes are transmitted in structured batches
- the server processes them in a predictable manner

This approach:

- simplifies state management
- prevents hidden changes
- lays the groundwork for **offline-first scenarios**

![UI: Routes mode](public/raw/places-screenshot-2.png)

## Technology stack

- Frontend: Vue.js + Pinia
- Backend: PHP + MariaDB / MySQL
- Maps: OpenStreetMap, Yandex.Maps

## Roadmap

- PostgreSQL + PostGIS (advanced spatial queries)
- More comprehensive data import and export
- Full-text search and replacement across all entity fields

## Philosophy

The Places is being developed as a **privacy-focused alternative to proprietary mapping platforms**.

Your data belongs to you.  
You control your infrastructure.

## Status

The Places is a fully functional, publicly available GIS, actively developed and maintained.  
**Official public instance:** <https://places.scrofa-tridens.ru/>

## Installation and deployment

1. **Clone the repository:** `git clone https://github.com/assador/places.git`
2. **Database:** Create a database and import the dump from `/mezzanine/db_places.sql`.
3. **Configuration:** Edit the settings in `/src/shared/constants.js`. Copy `/backend/config.sample.php` to `/backend/config.php`, then edit the settings there as well.
4. **File permissions:** Make sure the directories under `/dist/uploads/images/` are writable.
5. **Cron:** Schedule `/backend/dist/cron.php` to run periodically to clean up temporary data.
6. **Build:**
   ```bash
   npm install
   npm run build
   ```
7. **Web server:** Configure your web server to use `/dist` as its document root.
