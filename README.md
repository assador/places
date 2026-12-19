# The Places (GeoOrganizer)
**v6.8.10:0** | [Русская версия](README.ru.md) | [Service](https://places.scrofa-tridens.ru/) | Habr (in Russian: [1](https://habr.com/ru/articles/1009226/), [2](https://habr.com/ru/articles/1115666/)) | [User Manual](MANUAL.md) | [Contact](mailto:places@scrofa-tridens.ru) | [Boosty](https://boosty.to/assador/donate) | [Open Collective](https://opencollective.com/places)

**The Places is a personal system for managing geographic data.** It lets you collect, organize, and link information about places, routes, and other geographic objects, gradually building your own structured base of spatial knowledge.

It is not a navigator, and not yet another app for pinning notes on a map. The Places is built for a different task: not merely to show where things are, but to help you preserve and organize everything you know about the world around you.

## The Core Idea

Everything is built on **atomic “Points”**.  
Points are reused and can serve as the basis for more complex entities such as:

- Places
- Routes
- other spatial structures

This forms a **normalized spatial model** instead of scattered, duplicated data.

## Why Is This Needed?

Imagine you’ve found a cozy bar on a riverbank. You create a separate Place for it: you save its coordinates, a description, and photos. Later you add a few more interesting objects to your collection — an old gazebo in a park, a viewpoint, a small museum.

When building Routes, you can include existing Places in the sequence of their Points, combining them in any order. For example, you can add the bar you already have into the middle of a walking route you planned long ago — between two other stops. The Place is neither copied nor turned into a part of the route: the route merely refers to it.

That is why you never have to make the same change more than once. If the bar moved to another neighborhood, it is enough to change its coordinates in one place — and the new location will be taken into account in every route where it is used. But you can also change those coordinates for the current entity only — in that case the Point/Place is cloned. Independent entities stay independent, yet the data connected to them works consistently in every context.

Gradually you build up your own collection of geographic data: favorite places, interesting objects, notes, photos, tags, links, routes, and the connections between them. All data is available for cross-entity search across the fields of different entities and can be organized into arbitrary tree structures of folders. And the larger the collection grows, the more important it becomes to manage it as a single system rather than a set of scattered markers.

That is exactly what The Places was made for.

## How Is The Places Different from Other Mapping Apps?

Organic Maps, OsmAnd, and Locus primarily help you find your way around, use maps, and plan travel. Google My Maps lets you create your own maps with markers and layers.

The Places has a different emphasis: **organization and long-term management of personal geographic data**.

What matters here is not only an object’s location but also its position within the overall structure: its links to other objects, its use in different routes and contexts, and the ability to reuse it and to develop your own base step by step.

That is why The Places does not necessarily replace the mapping apps you are used to. It addresses a task that usually lies outside their main purpose.

![UI: Distance measurement mode](public/raw/places-screenshot-1.png)

## Synchronization Model

The Places uses a **deterministic batch synchronization system**:

- entities are tracked as `added / updated / deleted`  
- changes are transmitted as structured batches
- the server processes them predictably

This approach:

- simplifies state management
- rules out hidden changes
- ensures full offline functionality

![UI: Routes mode](public/raw/places-screenshot-2.png)

## Stack

- Frontend: Vue 3, Pinia
- Backend: PHP 8+, MySQL 5.6.40+ / MariaDB
- Maps: OpenStreetMap, Yandex.Maps

## Roadmap

- PostgreSQL + PostGIS (advanced spatial queries)
- Advanced data import and export (KML/KMZ, GeoJSON)
- Batch photo import that creates Places from EXIF coordinates
- Advanced full-text replace across all entity fields, in addition to search

## Philosophy

The Places is being built as an open alternative to closed systems for managing personal geographic data, with priority given to privacy and to the user’s control over their own information.

Your data belongs to you.  
You control your infrastructure.

## Status

The Places is a functional, publicly available GIS that is actively developed and maintained.  
**Official public instance**: <https://places.scrofa-tridens.ru/>

## Installation and Deployment (see the [stack above](#stack))

1.  **Cloning:** `git clone https://github.com/assador/places.git`
2.  **Database:** Create a database and import the dump from `/mezzanine/db_places.sql`.
3.  **Configuration:** Edit the parameters in `/src/shared/constants.js`. Copy `/backend/config.sample.php` to `/backend/config.php` and edit the parameters there.
4.  **Permissions:** Make sure the directories in `/dist/uploads/images/` are writable.
5.  **Cron:** Schedule `/backend/dist/cron.php` to run periodically to clean up temporary data.
6.  **Build:**
    ```bash
    npm install
    npm run build
    ```
7.  **Server:** Configure your web server so that `/dist` is the document root.
