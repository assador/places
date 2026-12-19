# The Places

[Service](https://places.scrofa-tridens.ru/) | Habr (in Russian: [1](https://habr.com/ru/articles/1009226/), [2](https://habr.com/ru/articles/1115666/)) | [Contact](mailto:places@scrofa-tridens.ru) | [Boosty](https://boosty.to/assador/donate)

1. [What It Is](#1-what-it-is)
2. [System Concept](#2-system-concept)
	- [Point](#point)
	- [Place](#place)
	- [Route](#route)
	- [Folder](#folder)
	- [Images](#images)
	- [Temporary Points](#temporary-points)
	- [Active Points](#active-points)
3. [Operating Modes](#3-operating-modes)
	- [Normal Mode](#normal-mode)
	- [Routes Mode](#routes-mode)
	- [Ruler Mode](#ruler-mode)
4. [Interface](#4-interface)
	- [Top Panel (Header)](#top-panel-header)
		- [Upper Left Area — Toggle Buttons](#upper-left-area--toggle-buttons)
		- [Upper Right Area — Global Action Buttons](#upper-right-area--global-action-buttons)
		- [Upper Middle Area](#upper-middle-area)
	- [Main Area](#main-area)
		- [Left Panel — Structure](#left-panel--structure)
		- [Right Panel — View/Edit](#right-panel--viewedit)
		- [Center Area — Map](#center-area--map)
	- [Bottom Panel (Footer)](#bottom-panel-footer)
		- [Lower Left Area — Toggle Buttons](#lower-left-area--toggle-buttons)
		- [Main Lower Area](#main-lower-area)
	- [Current Location](#current-location)
	- [Hotkeys](#hotkeys)
5. [Settings](#5-settings)
6. [Storage and Ordering Principles](#6-storage-and-ordering-principles)
	- [Separation of Data and Order](#separation-of-data-and-order)
	- [Explicit Saving of Changes](#explicit-saving-of-changes)
7. [Basic Workflow](#7-basic-workflow)
	- [Creating a Place](#creating-a-place)
	- [Creating a Route](#creating-a-route)
	- [Working with Images](#working-with-images)
8. [Offline Mode](#8-offline-mode)
	- [Offline OpenStreetMap Maps](#offline-openstreetmap-maps)
9. [Architectural Features](#9-architectural-features)
	- [Deletion and Data Safety](#deletion-and-data-safety)
	- [Saving Principle](#saving-principle)

## 1. What It Is

**The Places** is a GeoOrganizer. It’s a personal GIS — a tool for organizing your personal geographic data.

It’s a tool for the meaningful storage and organization of spatial information. You’re not just managing markers on a map. You manage and structure your own collections of geographic points, the places tied to them, routes, and related materials in a single logical model.

**Example**:  
A bar on the riverbank where you regularly meet your friends.
You can save the point itself on the map, add a description and photos, and then include it in an evening walk route.

**The Places** is a free, open-source project (AGPL-3.0). It’s completely free of charge, and you can use it freely — as they say, no sign-up and no strings attached :o) Well, to be precise, if you want an account to store your data — places, routes, and all those photos — then creating the account itself is of course required. So welcome: use it, fork it, scold it, praise it. I’m open to suggestions, collaborations, feedback, bug reports, pull requests, GitHub stars, and, of course, donations :o)

## 2. System Concept

The Places is built on the separation of entities. There are only four of them:

- **Point**
- **Place**
- **Route**
- **Folder**

If you understand the difference between them, you understand the system.

### Point

A geographic coordinate (latitude, longitude, altitude).  
Pure spatial data with no description.

A Point is a specific set of geographic coordinates: latitude, longitude, altitude. Plus its own unique identifier — an ID.

And nothing more. It doesn’t “belong” to a Place or a Route. It doesn’t even know about them.  
It exists on its own.

Every Place is tied to one Point.  
Routes consist of a sequence of Points.

The main principle:

**One point — one geography. It can be used many times.**

### Place

**A meaningful description of a Point**.

It contains:

- a name,
- a text description,
- images,
- a link to one specific Point.

And plenty of other optional information you may want to add.

When a Place is created, the system automatically creates a new Point and “ties” the Place to it. This technical detail is hidden from the user to keep the interface simple.

The **Place itself doesn’t store geographic coordinates**. It is meaning, a meta-description of exactly that place in your life. Which, naturally, has its own geography (a Point).

**Example**:
“The gazebo where Masha and I first kissed.”
You can save this place (already with a Point on the map), add a description and photos, and then include it in an evening nostalgic walk route.

Technically, though, when a Place is included in a route, it isn’t the Place itself that goes into the route, but the Point linked to it. So the same Point is now referenced by two entities: a Place and a Route. And here we move on to describing Routes:

### Route

**An ordered sequence of Points**.

Features:

- the same Point can appear in a Route multiple times;
- a Route doesn’t copy coordinates but stores references to existing Points;
- the order of Points matters.

This makes it possible to build both linear routes and repeating movement scenarios.

**Example**:
“A Friday evening walk.”
You start from home (a Point to which, say, the Place “My Home” with photos of cats and torn wallpaper is also tied), stop by a shop to buy some water (a Point), drop into the library (a Point), wander around the park (a Point, a Point, a Point…), on the way back you drop into that same library again (**the very same library Point**, just a reference to it) and return home (again the very same first Point, to which the Place “My Home” is also tied). Well, that’s how you spent your Friday evening.

### Folder

**A hierarchical structure for organizing Places and Routes**.

Each Folder can contain:

- several Places or Routes (depending on which tree the Folder belongs to),
- nested Folders of the same kind.

A tree model is supported, with the order of elements preserved. Places has several different trees made of Folders — in particular, there is a tree for Places and a tree for Routes.

In fact, technically, a **Folder doesn’t contain other Folders, Places, or Routes**. The whole hierarchy of the different trees is, again, built on the “reference to the parent” principle. Every Folder holds information about which other Folder it belongs to (simply the unique identifier, the ID, of that other Folder). A Place or a Route has the same information about which Folder it belongs to. But an ordinary user doesn’t need to think about these technical nuances.

### Images

**A photo album of a Place or a Route**.

An ordered list of pictures — photos, for example — that you’ve uploaded to a particular Place or Route. For the same Place “My Home” — torn wallpaper, cats, the “order” in the kitchen sink.

Drag & Drop is supported for changing the order.

The order of images is stored as a sequence index of each image, but the user simply sees a ready, sorted list of thumbnails of these images in the album of the Place or Route.

Clicking a thumbnail opens the image across the whole browser window. When you hover the mouse over the left or right part of the image, arrows appear — you can flip to the previous or next photo.

### Temporary Points

Think of temporary sticky notes pinned to a map on the wall. It’s simply a way to quickly mark something on the map without creating a separate Place with a name, a position in the tree, and so on.

They:
- aren’t saved to the database;
- exist only within the current session;
- can be used to build routes;
- can be converted into permanent entities.

### Active Points

The system has active (current) entities:

- the current Place
- the current Route
- the current Point

Active markers are shown in green.
For Places and for Routes, activity is independent.

## 3. Operating Modes

The system has three modes:

- Normal
- Routes
- Ruler

The mode determines the behavior of the map and of the right mouse button.

### Normal Mode

**Working with Places and temporary Points**.

- RMB (Right Mouse Button) on an empty spot on the map — a new Place is created.
- RMB on an existing Place or Point on the map — a pop-up with its coordinates, with the option to copy them to the clipboard.
- RMB on an empty spot on the map with the `Shift` key held down — a temporary Point is created.

### Routes Mode

**Working with the current Route**.

- RMB on an empty spot on the map or on any existing Point (of a Place, a Route, or a temporary one) with the `Shift` key held down — creates a new Point and adds it to the current route.
- RMB on any existing Point (of a Place, a Route, or a temporary one) — a pop-up with its coordinates, with the option to copy them to the clipboard.
- Double-clicking a segment of the route line — adds a new Point there.

A Point is added to the end of the list.

### Ruler Mode

The Ruler is a service route for measuring distances.

Like temporary Points (which it, by the way, uses), it:

- isn’t saved to the database,
- lives only within the session.

The mouse works the same way as in Routes mode, but the data isn’t saved.

You need this mode if you simply want to find out the distance from, say, one spot on the map (be it an arbitrary spot, or an existing Place or Route Point) to another. And from there, for example, all the way to Saint Petersburg.

In short, to just see the length of some path without having to create a dedicated Route.

## 4. Interface

The screen is divided into three columns and three rows:

### Top Panel (Header)

It contains:

#### Upper Left Area — Toggle Buttons

- **Places**, **Routes**, **Points** — clicking these buttons shows or hides on the map all the markers of Places, Routes, or standalone temporary Points, respectively;
- **Radius** — clicking this button shows or hides the corresponding “utility” panel in the left column of the main area below; there you can enter a number of kilometers around the active selected point (be it a Place Point, a Route Point, or a temporary Point), and the map shows only the markers located within that radius;
- **Folders** — toggles the display mode of Folders in the Places and Routes trees; when the “Folders” button is pressed, instead of plain Folder names you see input fields for those names, as well as fields for their descriptions;
- **Normal**, **Routes**, **Ruler** — buttons for switching between the three main operating modes of the service, described above.

#### Upper Right Area — Global Action Buttons

- **Undo**, **Redo** — GeoOrganizer supports an “undo/redo” system for reverting and restoring changes;
- **Save** — the button for saving your changes to the database. Changes are saved **only manually** and **only with this button**. If there are unsaved changes, the “Save” button becomes active. If you try to leave without saving, a pop-up window will ask for confirmation;
- **App** — clicking this button lets you install The Places GeoOrganizer app on your mobile device or PC/laptop;
- **Export**, **Import** — the system supports importing and exporting points in GPX and JSON formats; you can, for example, import points from your navigator, or export places from GeoOrganizer to a file in one of these formats to send to a friend by email;
- **Help** — this manual;
- **Exit** — end the working session, i.e. log out; all your personal information is removed from the browser’s memory (localStorage); only from the browser’s memory, don’t worry, not from the database.

#### Upper Middle Area

It contains:

- A link with your name (or your login, if you didn’t give a name when registering). Clicking it opens a context menu with the items **Profile** and **Exit**. The “Profile” link takes you to your account page, where you can change your information: change your password, add an email or phone number, and so on. And also delete your account from the system :(.
- A drop-down list of the current interface language. 7 languages are currently supported — English, Russian, Chinese, Spanish, French, German, and Hindi.
- A drop-down list of interface color themes.

### Main Area

#### Left Panel — Structure

It displays:

- An instant-search field for the name (or part of the name) of a Place or a Route. As you type, only the Places or Routes whose names match are left showing in the corresponding trees.
- An input field for the number of kilometers within which markers around the current active Point are shown on the map (with the corresponding toggle button, described above, pressed).
- A panel with a list of the Ruler’s Point buttons (if you’re in that mode) and, in fact, the distance between them. The buttons in the list can be rearranged by dragging (Drag & Drop). The distance value of this “path” and its display on the map change immediately.
- The list of temporary Points.
- The Places and Routes trees, in the form of Folders nested inside one another.

In the Places and Routes trees:

When you hover over a Folder, icon buttons appear:

- show/hide markers,
- add a place/route,
- add a subfolder,
- delete the Folder.

When deleting a Folder, you can (you’ll be asked in a pop-up window):

- delete all of its contents
- or move it to the root folder.

When you hover over a Place or a Route, icon buttons appear:

- show/hide the marker(s),
- add an item after the current one,
- delete.

#### Right Panel — View/Edit

Detailed information about the currently selected Place and the currently selected Route is located here. For the most part it’s presented right in the corresponding input fields, so you can not only see it but also edit it on the spot.

Main fields:

- Name
- Description
- Coordinates — remember that Places and Routes themselves don’t store coordinates; what’s shown are the coordinates of the Point linked to the Place, or of the Route’s currently active, selected Point from its list
- Link — well, you never know, maybe a Wikipedia article about this “library”
- Sorting — a number by which Places and Routes are ordered in their trees in the left column
- Visibility of the Place or Route to others — GeoOrganizer supports “making public” Places or Routes. If you tick this box, other users will be able to see this Place or Route on the map and view (but not change, naturally!) the information about it
- Photos — thumbnails of the photo album of the Place or Route
- Home place — this checkbox decides which place will be selected and active when you log into GeoOrganizer; usually it’s some main place of yours, your home, for instance; just for convenience

Changes are applied immediately in the interface but are saved to the database only after you press the “Save” button.

#### Center Area — Map

OpenStreetMap and Yandex.Maps are supported.

### Bottom Panel (Footer)

It contains:

#### Lower Left Area — Toggle Buttons

- **Show / hide all your markers** — all the markers of Places, temporary Points, and Route Points on the map; sometimes you just want to look at the bare map
- **Show / hide all others’ places** — all the markers on the map of other users’ Places that they’ve made “public”, as well as their list in the left column
- **Show / hide all others’ markers** — all the markers on the map of other users’ Places that they’ve made “public”, while keeping their list in the left column
- **Show / hide all others’ routes** — all the markers on the map of other users’ Routes that they’ve made “public”
- **Show / hide the map center mark** — the crosshair in the center of the map; it can also be dragged with the mouse, and if you “drag” the map itself, it follows the map’s current center and “jumps” to it; you can also type the center’s coordinates by hand as numbers in this same footer, further to the right.

#### Main Lower Area

Here you’ll find the drop-down list for choosing the map — OpenStreetMap or Yandex.Maps — and the coordinates of the map center.

### Current Location

In the lower left corner of the map there are buttons:

- **Determine current location**. Centers the map on the device’s current location (using the GPS module).
- **Determine current location. Add a place/point.** Likewise centers the map on the device’s current location and, depending on the current [operating mode](#3-operating-modes):
	- *Normal* — adds a new Place there.
	- *Routes* — adds a new Route Point there (only if a Route exists and is active).
	- *Ruler* — adds a new Ruler Point there.

### Hotkeys

Hotkey control is implemented in Vim style — you press one “leader key” (the activator), the app switches to hotkey-waiting mode, and the next key you press triggers the action. By default the “leader key” is the backtick (the one to the left of `1`, under `Esc`).

For example: you press the “leader key” → a blinking indicator lights up in the upper left corner of the window (we’re in hotkey-waiting mode) → the next press of `A` adds a new place and exits hotkey-waiting mode.

If the user changes their mind, pressing the “leader key” again or `Esc` turns hotkey-waiting mode off.

#### Hotkey list

- `1` — normal mode
- `2` — routes mode
- `3` — ruler mode
- `p` — show / hide places
- `r` — show / hide routes
- `t` — show / hide temporary points
- `a` — add a new place after the current one
- `f` — add a new folder inside the current one
- `i` — import from a file
- `e` — export to a file
- `s` — save changes
- `h` — show this user manual
- `q` — exit (log out)
- `m` — show / hide markers on the map
- `c` — show / hide the map center crosshair
- `z` — undo the last action
- `y` — redo the undone action

## 5. Settings

The Places has a centralized settings system that lets you change the app’s behavior and appearance, while the administrator manages the catalog of settings and their default values.

Settings are grouped by purpose. Depending on their type, you can pick values from the offered options, turn individual features on and off, or set your own parameters.

If a user hasn’t changed a setting, its default value is used. If needed, you can reset your own value — then the default one is applied again.

There are two sections for settings, available in the menu that opens when you click the user’s name in the header:

- **Settings**. The settings of the current account proper. They’re grouped as a tree with group folders.

	Each setting can be one of three types:
	1. *Boolean* — a Yes/No toggle
	2. *Number*
	3. *String*

	For numeric and string settings, a list of allowed values may be provided. If there’s no such list, you can set the value yourself.

- **Admin**. This section is available to administrators only. There you can add, change, and delete settings, set default values and other properties for them, and create and edit lists of allowed values. Settings can be sorted, distributed across group folders, and much more.

## 6. Storage and Ordering Principles

### Separation of Data and Order

Elements are stored as objects accessed by ID.  
The display order is determined not by the storage order but by a separate `srt` field.  
In the UI the order is changed by dragging everywhere; the number in the card is only needed for manual fine-tuning.

This ensures:

- predictability,
- resilience during synchronization,
- correct behavior after a reload,
- independence from the quirks of JavaScript objects.

### Explicit Saving of Changes

The system uses a “deferred saving” model.

Changes are marked as modified (dirty) but aren’t sent to the server automatically.  
The user confirms saving manually with **the one and only “Save” button** in the upper right corner of the window. And only that way!

This gives you:

- control over the transaction,
- the possibility of batch changes,
- predictable interface behavior.

## 7. Basic Workflow

### Creating a Place

1.  Create a Place. If you click “Add” on a Folder, the Place is created at the end of that Folder’s list. If you click “Add” on a specific Place, the new one is created right after it. The Point is created automatically at the current center of the map.
2.  Enter the name, description, and other information in the right column.
3.  Add photos.
4.  Click “Save” to save your changes.

### Creating a Route

1.  Create a Route by clicking the plus icon button in the header of the Routes tree in the left column.
2.  Enter the name, description, and other information in the right column, and add photos.
3.  Add Points (with the button in the Route’s Point list in the right column, or by RMB-clicking an empty spot on the map).
4.  If necessary, adjust the positions of the Points by dragging the markers on the map.
5.  If necessary, change the order of the Points by dragging the Point buttons in their list in the right column.
6.  Save your changes.

A Point can be added again — the system doesn’t create a duplicate of it.

### Working with Images

- Upload new images with the “Add photos” button.
- Drag & Drop is supported for changing the order in which thumbnails are displayed.
- The display order is also saved in the database.

## 8. Offline Mode

You can work with The Places completely autonomously, with no access to the network. For this there’s a dedicated “**Offline mode**”, which you switch to yourself, explicitly. Something like “Airplane mode” on mobile devices.

Also, technically independent of Offline mode itself, you have a current **network status** — Online / Offline.

**Offline mode** is turned on with a dedicated button in the header. Press it — it lights up — and you’re fully autonomous. Press it again — the highlight goes away — and you’re either Online or Offline, depending on whether the network itself is available.

On this button there’s a colored dot in the corner that shows the **network status**:  
**Gray** — **Offline mode** is on (so the **network status**, obviously, is Offline).  
**Red** — **Offline mode** is off, but the network itself is unavailable; the **network status** is Offline.  
**Green** — **Offline mode** is off, the network is available; the **network status** is Online. This is the normal default mode of operation.

If your manual Offline mode is **off**, the app periodically pings its server on the network, where the backend and the database run. If a ping fails, the network status changes to **Offline** and the dot turns red (a pop-up message also appears, and so on). The pings continue until they get through. As soon as they start succeeding, the network status switches back to **Online** and the dot turns green.

If you **turn on** Offline mode, the network status changes to **Offline**, nobody pings anybody, and any requests to the network — and hence to the backend and the database on the server — stop. You’re fully autonomous, and the dot is gray. When you **turn** Offline mode back **off**, a corresponding message appears, the pings begin, and as soon as they start succeeding, your network status becomes **Online** and the dot turns green.

Now, about the mechanics. As written earlier in this manual, The Places follows the principle of explicit saving of changes, “batch saving” — any requests to change anything in the database on the server through the backend happen only when you explicitly press the “Save” button.

If the **network status** is Online, all the changes you’ve made are sent to the server when you press “Save” and are written there to the database.

If the **network status** is Offline, everything is written only to your device’s disk and nowhere else. As soon as the **network status** becomes Online, you can press the “Save” button once more — and only then will all the changes accumulated on your device’s disk fly off to the server’s database.

### Offline OpenStreetMap Maps

Specially for **Offline mode** (or simply when the network is unavailable and the **network status** is Offline), The Places lets you import OpenStreetMap map tiles from a ZIP archive that you’ve obtained somewhere in advance. The button for this is located right next to the map selection drop-down list — OpenStreetMap / Yandex.Maps. But only when OpenStreetMap is selected.

This way, after importing maps onto your device from a ZIP archive and switching to **Offline mode**, you can work completely autonomously, without access to the network.

## 9. Architectural Features

- Frontend: Vue 3, Pinia, Axios.
- State is centralized.
- The frontend data model mirrors the database structure.
- Batch synchronization of changes is used.

The system is designed with scalability and data consistency in mind.

### Deletion and Data Safety

If you delete a Place or a Point from a Route:

- If the corresponding Point isn’t used anywhere else, it is deleted.
- If it is used, it stays.

### Saving Principle

All changes:

- additions
- modifications
- deletions

are first accumulated in memory.

Only when you press the “Save” button in the upper right area are they written to the database.

This allows you to:

- work fast,
- undo actions,
- control the moment when data is committed.
