# The Places

[Service](https://places.scrofa-tridens.ru/) | Habr ([1](https://habr.com/ru/articles/1009226/), [2](https://habr.com/ru/articles/1115666/)) | [Mail](mailto:places@scrofa-tridens.ru) | [Donate](https://boosty.to/assador/donate)

1. [Purpose](#1-purpose)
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
		- [Left-Top Area — Toggle Buttons](#left-top-area--toggle-buttons)
		- [Right-Top Area — System Buttons](#right-top-area--system-buttons)
		- [Center Area](#center-area)
	- [Main Area](#main-area)
		- [Left Panel — Hierarchy and Structure](#left-panel--hierarchy-and-structure)
		- [Right Panel — Content and Editing](#right-panel--content-and-editing)
		- [Center — The Map](#center--the-map)
	- [Bottom Panel (Footer)](#bottom-panel-footer)
		- [Left side](#left-side)
		- [Right side](#right-side)
	- [Current Location](#current-location)
	- [Hotkeys](#hotkeys)
5. [Settings](#5-settings)
6. [Storage and Ordering Principles](#6-storage-and-ordering-principles)
7. [Basic Workflow](#7-basic-workflow)
	- [Creating a Place](#creating-a-place)
	- [Creating a Route](#creating-a-route)
	- [Working with Images](#working-with-images)
8. [Offline Mode](#8-offline-mode)
	- [Offline OpenStreetMap Maps](#offline-openstreetmap-maps)
9. [Architectural Features](#9-architectural-features)
	- [Deletion and Data Safety](#deletion-and-data-safety)
	- [Saving Principle](#saving-principle)

## 1\. Purpose

**The Places** is a Geo-Organizer. It is a personal GIS — a tool for systematizing personal geographic data.

It is not a social network.  
It is not a "map with pins."  
It is not a movement tracker.  

It is a tool for meaningful storage and organization of spatial information. You are not just managing markers on a map. You are managing and structuring your own collections of geographic points, associated places, routes, and related materials into a unified logical model.

**Example**:  
A riverside bar where you occasionally meet friends.
You can save the point itself on the map, add a description and photos, and then include it in a route for an evening stroll.

**The Places** is a free and open-source project (AGPL-3.0). It costs absolutely nothing, and you can freely use it with no strings attached :o) Well, to be precise, if you want to create an account to store your personal data — places, routes, and all your photos — you will obviously need to sign up. So welcome aboard — feel free to use it, fork it, roast it, or toast it. I’m always open to suggestions, collaborations, feedback, bug reports, pull requests, GitHub stars, and, needless to say, donations :o)

## 2\. System Concept

The core of “The Places” lies in the separation of entities. There are only four:

- **Point**
- **Place**
- **Route**
- **Folder**

If you understand the difference between them, you understand the system.

### Point

Geographic coordinates (latitude, longitude, altitude).
These are pure spatial data without description.

A Point consists of specific geographic coordinates: latitude, longitude, and altitude. Plus its own unique identifier — an ID.

Nothing more. It doesn't "belong" to a place or a route. It isn't even aware of them.
It exists on its own.

Each Place is linked to one Point.
Routes consist of a sequence of Points.

The main principle:
**One Point — one geography. It can be reused multiple times.**

### Place

**Semantic description of a Point.** It contains: a name, text description, images, and a link to one specific Point. Plus a lot of other additional optional information you might want to add.

When a Place is created, the system automatically creates a new Point and "links" this Place to it. This technical detail is hidden from the user to simplify the interface. The **Place itself does not store geographic coordinates**. It is the meaning, the meta-description of a specific location in your life, which naturally has its own geography (the Point).

**Example**:
"The gazebo where we first kissed Masha."
You can save this place (already with a Point on the map), add a description and photos, and then include it in a "nostalgic evening stroll" route. Technically, when you include a Place in a route, it is the associated Point that is added, not the Place itself.

### Route

**An ordered sequence of Points.**
Features:

- The same Point can be included in a Route multiple times.
- A Route doesn't copy coordinates; it stores links to existing Points.
- The order of Points matters.

This allows for building both linear routes and repetitive movement scenarios.

**Example**:
"Friday evening stroll."
You start from home (the Point linked to the "My Home" Place), go to a shop (Point), then a library (Point), wander through the park, and on the way back stop by the same library again (the same Point) before returning home.

### Folder

**A hierarchical structure for organizing Places and Routes.**
Each folder can contain:

- Multiple Places or Routes.
- Other nested folders.

A tree model is supported, maintaining the order of elements.

Technically, **a Folder does not "contain" other Folders**. The entire hierarchy is built on the "parent link" principle. Each folder has a Parent ID. The same applies to Places and Routes. A regular user doesn't need to worry about this.

### Images

**Photo album for a Place or a Route.**
An ordered list of images you have uploaded.

- Drag & Drop is supported to change the display order of previews.
- The display order is updated and stored in the database based on a sorting index.
- Clicking a preview opens the image in full-screen mode with the ability to scroll through the album.

### Temporary Points

These are like temporary stickers attached to a map on the wall. They’re simply a way to quickly mark something on the map without creating a separate Place with a name, position in the tree, etc.

- Not saved in the database; exist only in the current session.
- Can be converted into permanent entities.

### Active Points

There are "current" (active) entities in the system: Place, Route, Point.
Active markers are displayed in green. Activity for Places and Routes is independent.

## 3\. Operating Modes

The system has three modes: **Normal**, **Routes**, and **Ruler**.
The mode determines the map behavior and Right-Click (RMB) actions.

### Normal Mode

Working with Places and temporary Points.

- RMB (Right Mouse Button) on empty space on the map: Creates a new Place.
- RMB on an existing Place or Point: Shows coordinate information.
- RMB on empty space on the map with `Shift` pressed: Creates a new temporary Point.

### Routes Mode

Working with the current Route.

- RMB on empty space on the map or an existing Place or Point with `Shift` pressed: Adds Point to the end of the route.
- RMB on an existing Place or Point: Shows coordinate information.
- Double-click on a route line segment: Add a new Point there.

### Ruler Mode

A service route for measuring distances.

- Not saved in the database.
- Allows you to quickly find the distance of a path without creating a permanent Route.

## 4\. Interface

The application interface is divided into functional zones.

### Top Panel (Header)

The header contains the main controls and settings.

#### Left-Top Area — Toggle Buttons

- **Places**: Toggle the visibility of the Places layer on the map.
- **Routes**: Toggle the visibility of the Routes layer on the map.
- **Points**: Toggle the visibility of the Points layer on the map.
- **Radius**: Utility for circular area selection.
- **Folder Names**: Toggle the display of folder names directly on the map.
- **Mode Switcher**: Selection between **Normal**, **Route**, and **Ruler** (measuring) modes.

#### Right-Top Area — System Buttons

- **Undo / Redo**: Buttons to revert or repeat the last actions performed in the current session.
- **Save**: The most important button. It initiates the batch synchronization of all changes made in the current session with the database.
- **PWA / Install**: Button to install “The Places” as a standalone application on your device.
- **Export / Import**: Tools for working with external data formats (**GPX**, **JSON**).
- **Help**: Opens this manual.
- **Logout**: End the current session.

#### Center Area

- **Profile**: Link to account settings (password change, e-mail management, account deletion).
- **Language**: A drop-down menu for the current interface language. Seven languages are currently supported: English, Russian, Chinese, Spanish, French, German, and Hindi.
- **Theme**: Switch between **Dark** and **Light** interface themes.

### Main Area

#### Left Panel — Hierarchy and Structure

- **Search**: Quick search for entities by name.
- **Radius Control**: Settings for the radius utility.
- **Ruler Points**: List of points for the current measurement in Ruler mode.
- **Folders Tree**: The main navigation tool through the hierarchy. Each folder has:
- **Visibility Eye**: Toggle visibility for the folder's content on the map.
- **Plus (+)**: Add a Place, Route, or Subfolder inside this folder.
- **Delete (X)**: Remove the folder. When deleting, you can choose to transfer its content to the parent folder.

#### Right Panel — Content and Editing

- Appears only when a specific entity (Place or Route) is selected.
- **Input Fields**: Name, description, external links.
- **Coordinates**: Display and manual editing of the Point's location.
- **System Fields**: Sorting index (`srt`) and the "Public" flag (visible to everyone or private).
- **Photo Album**: Section for uploading and managing images.

#### Center — The Map

Interactive area powered by **OpenStreetMap** or **Yandex Maps**. Displays all active and visible entities.

### Bottom Panel (Footer)

#### Left side

**Show Own / Show All**: Independent toggle buttons to show only your markers/routes or all public data available in the system.

#### Right side

- Dropdown to select the map engine (**OSM**, **Yandex**).
- Real-time display of the coordinates of the map center.

### Current Location

There are buttons located in the bottom-left corner of the map:

- **Get current location**. Centers the map on the device’s current location (using the GPS module).
- **Get current location. Add a place/point.** Centers the map on the device’s current location and, depending on the current [operating mode](#3-operating-modes), performs one of the following actions:
	- *Normal* — adds a new Place.
	- *Routes* — adds a new Point (only if a Route exists and is active).
	- *Ruler* — adds a new measurement point.

### Hotkeys

Hotkey management is implemented in a Vim-like style: you press a “leader key” (activator) to put the application into a shortcut-waiting mode, and the next key pressed triggers the action. By default, the “leader key” is the backtick (the key to the left of the number 1, right below `Esc`).

For example: you press the “leader key” → a blinking indicator lights up in the top left corner of the window (indicating you are in shortcut mode) → pressing `A` next adds a new place and exits shortcut mode.

If you change your mind, pressing the “leader key” again or hitting `Esc` deactivates the shortcut mode.

#### List of Hotkeys

- `1` — normal mode
- `2` — routes mode
- `3` — measure mode
- `p` — show / hide places
- `r` — show / hide routes
- `t` — show / hide temporary points
- `a` — add a new place following the current one
- `f` — add a new folder inside the current one
- `i` — import from file
- `e` — export to file
- `s` — save changes
- `h` — show this manual
- `q` — quit (log out)
- `m` — show / hide markers on the map
- `c` — show / hide map center crosshair
- `z` — undo the last action
- `y` — redo the undone action

## 5\. Settings

“The Places” has a centralized settings system that allows users to customize the application’s behavior and appearance. The administrator manages the settings catalog and their default values.

Settings are grouped by purpose. Depending on their type, users can choose from predefined options, enable or disable individual features, or specify their own values.

If a user has not changed a setting, its default value is used. A custom value can be reset at any time, in which case the default value is applied again.

There are two settings sections, both accessible from the menu that opens when clicking the username in the header:

- **Settings**. This section contains the settings for the current account. They are organized as a tree with folder-like groups.

	Each setting can have one of three types:
	1. *Boolean* — a Yes/No toggle
	2. *Number*
	3. *String*

	Numeric and string settings may have a list of allowed values. If no such list is provided, the value can be entered manually.

- **Admin**. This section is available to administrators only. It allows them to add, edit, and delete settings, specify default values and other properties, and create or edit lists of allowed values. Settings can be sorted, organized into folder-like groups, and much more.

## 6\. Storage and Ordering Principles

**Data vs. Order**: Elements are stored by ID. Display order is determined by the `srt` field. This ensures stability during synchronization and independence from JS object ordering.

**Explicit Saving**: An "offline-first" / "deferred saving" model. Changes are marked as "dirty" and sent to the server only when the "Save" button is clicked. This provides control over transactions and allows for batch updates.

## 7\. Basic Workflow

### Creating a Place

1. Add a Place (into a folder or after another item).
2. Fill in the data in the right panel.
3. Add photos.
4. Save.

### Creating a Route

1. Create a Route in the left column.
2. Fill it with points via RMB on the map or buttons in the list.
3. Adjust the order in the right panel if necessary by dragging Point buttons in their list.
4. Save.

A Point can be added multiple times — the system does not create duplicates.

### Working with Images

- Upload new images via the "Add Photos" button.
- Use Drag & Drop to change the preview order.
- The order is also synchronized with the database.

## 8\. Offline Mode

You can work with “The Places” completely offline, without internet access. For this, a special **Offline Mode** is provided, which you toggle manually and explicitly. Think of it like “Airplane Mode” for mobile devices.

Also, technically independent of the Offline Mode itself, you have a current **network status** — Online / Offline.

**Offline Mode** is toggled via a dedicated button in the header. Click it — it highlights — and you are fully offline. Click it again — the highlight disappears — and depending on actual network availability, you are either Online or Offline.

On the button itself, there is a colored indicator dot in the corner showing the **network status**:  
**Gray** — **Offline Mode** is ON (the **network status** is obviously Offline).  
**Red** — **Offline Mode** is OFF, but the network itself is unavailable; the **network status** is Offline.  
**Green** — **Offline Mode** is OFF, the network is available; the **network status** is Online. This is the default operational state.

If manual Offline Mode is **OFF**, the app periodically pings its server on the network, which hosts the backend and database. If a ping fails, the network status changes to **Offline**, and the indicator turns red (a notification popup also appears, etc.). Pings continue until connection is restored. As soon as pings succeed, the network status switches back to **Online**, and the indicator turns green.

If you **turn ON** Offline Mode, the network status changes to **Offline**, all pings stop, and any network requests to the backend and database are completely halted. You are entirely autonomous, and the indicator dot turns gray. When you **turn OFF** Offline Mode, a corresponding notification appears, pings resume, and as soon as they succeed, your network status becomes **Online**, turning the indicator green.

Now regarding the mechanics. As mentioned earlier in this manual, “The Places” operates on the explicit change-saving principle (“batch saving”) — any requests to modify data in the server database via backend occur only when you explicitly click the “Save” button.

If the **network status** is Online — all your changes are sent to the server and saved to the database upon clicking “Save”.

If the **network status** is Offline — everything is written locally to your device’s disk and nowhere else. Once the **network status** becomes Online, you can click “Save” again, and only then will all your accumulated changes on the local disk be pushed to the server database.

### Offline OpenStreetMap Maps

Specifically for **Offline Mode** (or simply when the network is unavailable and the **network status** is Offline), “The Places” provides the ability to import OpenStreetMap tiles from a pre-downloaded ZIP archive. The import button is located right next to the map selection dropdown (OpenStreetMap / Yandex.Maps), but only when OpenStreetMap is selected.

Thus, by importing maps from a ZIP archive onto your device and switching to **Offline Mode**, you can work completely autonomously, without any network connection.

## 9\. Architectural Features

- **Frontend**: Vue 3, Pinia, Axios.
- Centralized state.
- Frontend data model mirrors the database structure.
- Batch synchronization of changes.

The system is designed with scalability and data consistency in mind.

### Deletion and Data Safety

If you delete a Place or a Point from a Route:

- If the corresponding Point is no longer used anywhere else, it is deleted.
- If it is still in use, it remains in the database.

### Saving Principle

All changes (addition, modification, deletion) are first accumulated in memory.
Only clicking the "Save" button in the top right writes them to the database.

This allows you to:

- Work fast.
- Undo actions.
- Control the moment of data commitment.
