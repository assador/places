<template>
	<div class="popup-text about readable" @click.stop>
		<h1 id="manual-top">The Places</h1>
		<p>{{ constants.version }}</p>
		<ul class="about__header-links">
			<li><a :href="constants.links.repository" target="_blank">GitHub</a></li>
			<li><a :href="constants.links.publications.habr[0]" target="_blank">Habr, 1</a></li>
			<li><a :href="constants.links.publications.habr[1]" target="_blank">Habr, 2</a></li>
			<li><a :href="constants.links.contacts.email" target="_blank">Mail</a></li>
			<li><a :href="constants.links.donate.boosty" target="_blank">Donate</a></li>
		</ul>
<ol>
<li><a href="#1-purpose">Purpose</a></li>
<li><a href="#2-system-concept">System Concept</a><ul>
<li><a href="#point">Point</a></li>
<li><a href="#place">Place</a></li>
<li><a href="#route">Route</a></li>
<li><a href="#folder">Folder</a></li>
<li><a href="#images">Images</a></li>
<li><a href="#temporary-points">Temporary Points</a></li>
<li><a href="#active-points">Active Points</a></li>
</ul>
</li>
<li><a href="#3-operating-modes">Operating Modes</a><ul>
<li><a href="#normal-mode">Normal Mode</a></li>
<li><a href="#routes-mode">Routes Mode</a></li>
<li><a href="#ruler-mode">Ruler Mode</a></li>
</ul>
</li>
<li><a href="#4-interface">Interface</a><ul>
<li><a href="#top-panel-header">Top Panel (Header)</a><ul>
<li><a href="#left-top-area--toggle-buttons">Left-Top Area — Toggle Buttons</a></li>
<li><a href="#right-top-area--system-buttons">Right-Top Area — System Buttons</a></li>
<li><a href="#center-area">Center Area</a></li>
</ul>
</li>
<li><a href="#main-area">Main Area</a><ul>
<li><a href="#left-panel--hierarchy-and-structure">Left Panel — Hierarchy and Structure</a></li>
<li><a href="#right-panel--content-and-editing">Right Panel — Content and Editing</a></li>
<li><a href="#center--the-map">Center — The Map</a></li>
</ul>
</li>
<li><a href="#bottom-panel-footer">Bottom Panel (Footer)</a><ul>
<li><a href="#left-side">Left side</a></li>
<li><a href="#right-side">Right side</a></li>
</ul>
</li>
<li><a href="#current-location">Current Location</a></li>
<li><a href="#hotkeys">Hotkeys</a></li>
</ul>
</li>
<li><a href="#5-settings">Settings</a></li>
<li><a href="#6-storage-and-ordering-principles">Storage and Ordering Principles</a></li>
<li><a href="#7-basic-workflow">Basic Workflow</a><ul>
<li><a href="#creating-a-place">Creating a Place</a></li>
<li><a href="#creating-a-route">Creating a Route</a></li>
<li><a href="#working-with-images">Working with Images</a></li>
</ul>
</li>
<li><a href="#8-offline-mode">Offline Mode</a><ul>
<li><a href="#offline-openstreetmap-maps">Offline OpenStreetMap Maps</a></li>
</ul>
</li>
<li><a href="#9-architectural-features">Architectural Features</a><ul>
<li><a href="#deletion-and-data-safety">Deletion and Data Safety</a></li>
<li><a href="#saving-principle">Saving Principle</a></li>
</ul>
</li>
</ol>
<h2 id="1-purpose">1. Purpose</h2>
<p><strong>The Places</strong> is a Geo-Organizer. It is a personal GIS — a tool for systematizing personal geographic data.</p>
<p>It is not a social network.<br />
It is not a “map with pins.”<br />
It is not a movement tracker.</p>
<p>It is a tool for meaningful storage and organization of spatial information. You are not just managing markers on a map. You are managing and structuring your own collections of geographic points, associated places, routes, and related materials into a unified logical model.</p>
<p><strong>Example</strong>:<br />
A riverside bar where you occasionally meet friends.
You can save the point itself on the map, add a description and photos, and then include it in a route for an evening stroll.</p>
<p><strong>The Places</strong> is a free and open-source project (AGPL-3.0). It costs absolutely nothing, and you can freely use it with no strings attached :o) Well, to be precise, if you want to create an account to store your personal data — places, routes, and all your photos — you will obviously need to sign up. So welcome aboard — feel free to use it, fork it, roast it, or toast it. I’m always open to suggestions, collaborations, feedback, bug reports, pull requests, GitHub stars, and, needless to say, donations :o)</p>
<h2 id="2-system-concept">2. System Concept</h2>
<p>The core of “The Places” lies in the separation of entities. There are only four:</p>
<ul>
<li><strong>Point</strong></li>
<li><strong>Place</strong></li>
<li><strong>Route</strong></li>
<li><strong>Folder</strong></li>
</ul>
<p>If you understand the difference between them, you understand the system.</p>
<h3 id="point">Point</h3>
<p>Geographic coordinates (latitude, longitude, altitude).
These are pure spatial data without description.</p>
<p>A Point consists of specific geographic coordinates: latitude, longitude, and altitude. Plus its own unique identifier — an ID.</p>
<p>Nothing more. It doesn't “belong” to a place or a route. It isn't even aware of them.
It exists on its own.</p>
<p>Each Place is linked to one Point.
Routes consist of a sequence of Points.</p>
<p>The main principle:
<strong>One Point — one geography. It can be reused multiple times.</strong></p>
<h3 id="place">Place</h3>
<p><strong>Semantic description of a Point.</strong> It contains: a name, text description, images, and a link to one specific Point. Plus a lot of other additional optional information you might want to add.</p>
<p>When a Place is created, the system automatically creates a new Point and “links” this Place to it. This technical detail is hidden from the user to simplify the interface. The <strong>Place itself does not store geographic coordinates</strong>. It is the meaning, the meta-description of a specific location in your life, which naturally has its own geography (the Point).</p>
<p><strong>Example</strong>:
“The gazebo where we first kissed Masha.”
You can save this place (already with a Point on the map), add a description and photos, and then include it in a “nostalgic evening stroll” route. Technically, when you include a Place in a route, it is the associated Point that is added, not the Place itself.</p>
<h3 id="route">Route</h3>
<p><strong>An ordered sequence of Points.</strong>
Features:</p>
<ul>
<li>The same Point can be included in a Route multiple times.</li>
<li>A Route doesn't copy coordinates; it stores links to existing Points.</li>
<li>The order of Points matters.</li>
</ul>
<p>This allows for building both linear routes and repetitive movement scenarios.</p>
<p><strong>Example</strong>:
“Friday evening stroll.”
You start from home (the Point linked to the “My Home” Place), go to a shop (Point), then a library (Point), wander through the park, and on the way back stop by the same library again (the same Point) before returning home.</p>
<h3 id="folder">Folder</h3>
<p><strong>A hierarchical structure for organizing Places and Routes.</strong>
Each folder can contain:</p>
<ul>
<li>Multiple Places or Routes.</li>
<li>Other nested folders.</li>
</ul>
<p>A tree model is supported, maintaining the order of elements.</p>
<p>Technically, <strong>a Folder does not “contain” other Folders</strong>. The entire hierarchy is built on the “parent link” principle. Each folder has a Parent ID. The same applies to Places and Routes. A regular user doesn't need to worry about this.</p>
<h3 id="images">Images</h3>
<p><strong>Photo album for a Place or a Route.</strong>
An ordered list of images you have uploaded.</p>
<ul>
<li>Drag &amp; Drop is supported to change the display order of previews.</li>
<li>The display order is updated and stored in the database based on a sorting index.</li>
<li>Clicking a preview opens the image in full-screen mode with the ability to scroll through the album.</li>
</ul>
<h3 id="temporary-points">Temporary Points</h3>
<p>These are like temporary stickers attached to a map on the wall. They’re simply a way to quickly mark something on the map without creating a separate Place with a name, position in the tree, etc.</p>
<ul>
<li>Not saved in the database; exist only in the current session.</li>
<li>Can be converted into permanent entities.</li>
</ul>
<h3 id="active-points">Active Points</h3>
<p>There are “current” (active) entities in the system: Place, Route, Point.
Active markers are displayed in green. Activity for Places and Routes is independent.</p>
<h2 id="3-operating-modes">3. Operating Modes</h2>
<p>The system has three modes: <strong>Normal</strong>, <strong>Routes</strong>, and <strong>Ruler</strong>.
The mode determines the map behavior and Right-Click (RMB) actions.</p>
<h3 id="normal-mode">Normal Mode</h3>
<p>Working with Places and temporary Points.</p>
<ul>
<li>RMB (Right Mouse Button) on empty space on the map: Creates a new Place.</li>
<li>RMB on an existing Place or Point: Shows coordinate information.</li>
<li>RMB on empty space on the map with <code>Shift</code> pressed: Creates a new temporary Point.</li>
</ul>
<h3 id="routes-mode">Routes Mode</h3>
<p>Working with the current Route.</p>
<ul>
<li>RMB on empty space on the map or an existing Place or Point with <code>Shift</code> pressed: Adds Point to the end of the route.</li>
<li>RMB on an existing Place or Point: Shows coordinate information.</li>
<li>Double-click on a route line segment: Add a new Point there.</li>
</ul>
<h3 id="ruler-mode">Ruler Mode</h3>
<p>A service route for measuring distances.</p>
<ul>
<li>Not saved in the database.</li>
<li>Allows you to quickly find the distance of a path without creating a permanent Route.</li>
</ul>
<h2 id="4-interface">4. Interface</h2>
<p>The application interface is divided into functional zones.</p>
<h3 id="top-panel-(header)">Top Panel (Header)</h3>
<p>The header contains the main controls and settings.</p>
<h4 id="left-top-area--toggle-buttons">Left-Top Area — Toggle Buttons</h4>
<ul>
<li><strong>Places</strong>: Toggle the visibility of the Places layer on the map.</li>
<li><strong>Routes</strong>: Toggle the visibility of the Routes layer on the map.</li>
<li><strong>Points</strong>: Toggle the visibility of the Points layer on the map.</li>
<li><strong>Radius</strong>: Utility for circular area selection.</li>
<li><strong>Folder Names</strong>: Toggle the display of folder names directly on the map.</li>
<li><strong>Mode Switcher</strong>: Selection between <strong>Normal</strong>, <strong>Route</strong>, and <strong>Ruler</strong> (measuring) modes.</li>
</ul>
<h4 id="right-top-area--system-buttons">Right-Top Area — System Buttons</h4>
<ul>
<li><strong>Undo / Redo</strong>: Buttons to revert or repeat the last actions performed in the current session.</li>
<li><strong>Save</strong>: The most important button. It initiates the batch synchronization of all changes made in the current session with the database.</li>
<li><strong>PWA / Install</strong>: Button to install “The Places” as a standalone application on your device.</li>
<li><strong>Export / Import</strong>: Tools for working with external data formats (<strong>GPX</strong>, <strong>JSON</strong>).</li>
<li><strong>Help</strong>: Opens this manual.</li>
<li><strong>Logout</strong>: End the current session.</li>
</ul>
<h4>Center Area</h4>
<ul>
<li><strong>Profile</strong>: Link to account settings (password change, e-mail management, account deletion).</li>
<li><strong>Language</strong>: Toggle between <strong>RU</strong> (Russian) and <strong>EN</strong> (English).</li>
<li><strong>Theme</strong>: Switch between <strong>Dark</strong> and <strong>Light</strong> interface themes.</li>
</ul>
<h3 id="main-area">Main Area</h3>
<h4 id="left-panel--hierarchy-and-structure">Left Panel — Hierarchy and Structure</h4>
<ul>
<li><strong>Search</strong>: Quick search for entities by name.</li>
<li><strong>Radius Control</strong>: Settings for the radius utility.</li>
<li><strong>Ruler Points</strong>: List of points for the current measurement in Ruler mode.</li>
<li><strong>Folders Tree</strong>: The main navigation tool through the hierarchy. Each folder has:</li>
<li><strong>Visibility Eye</strong>: Toggle visibility for the folder's content on the map.</li>
<li><strong>Plus (+)</strong>: Add a Place, Route, or Subfolder inside this folder.</li>
<li><strong>Delete (X)</strong>: Remove the folder. When deleting, you can choose to transfer its content to the parent folder.</li>
</ul>
<h4 id="right-panel--content-and-editing">Right Panel — Content and Editing</h4>
<ul>
<li>Appears only when a specific entity (Place or Route) is selected.</li>
<li><strong>Input Fields</strong>: Name, description, external links.</li>
<li><strong>Coordinates</strong>: Display and manual editing of the Point's location.</li>
<li><strong>System Fields</strong>: Sorting index (<code>srt</code>) and the “Public” flag (visible to everyone or private).</li>
<li><strong>Photo Album</strong>: Section for uploading and managing images.</li>
</ul>
<h4 id="center--the-map">Center — The Map</h4>
<p>Interactive area powered by <strong>OpenStreetMap</strong> or <strong>Yandex Maps</strong>. Displays all active and visible entities.</p>
<h3 id="bottom-panel-(footer)">Bottom Panel (Footer)</h3>
<h4>Left side</h4>
<p><strong>Show Own / Show All</strong>: Independent toggle buttons to show only your markers/routes or all public data available in the system.</p>
<h4>Right side</h4>
<ul>
<li>Dropdown to select the map engine (<strong>OSM</strong>, <strong>Yandex</strong>).</li>
<li>Real-time display of the coordinates of the map center.</li>
</ul>
<h3 id="current-location">Current Location</h3>
<p>There are buttons located in the bottom-left corner of the map:</p>
<ul>
<li>“<strong>Get current location</strong>”. Centers the map on the device’s current location (using the GPS module).</li>
<li>“<strong>Get current location. Add a place/point.</strong>” Centers the map on the device’s current location and, depending on the current <a href="#3-operating-modes">operating mode</a>:
<ul>
<li><em>Normal</em> — adds a new Place.</li>
<li><em>Routes</em> — adds a new Point (only if a Route exists and is active).</li>
<li><em>Ruler</em> — adds a new measurement point.</li>
</ul>
</li>
</ul>
<h3 id="hotkeys">Hotkeys</h3>
<p>Hotkey management is implemented in a Vim-like style: you press a “leader key” (activator) to put the application into a shortcut-waiting mode, and the next key pressed triggers the action. By default, the “leader key” is the backtick (the key to the left of the number 1, right below <code>Esc</code>).</p>
<p>For example: you press the “leader key” → a blinking indicator lights up in the top left corner of the window (indicating you are in shortcut mode) → pressing <code>A</code> next adds a new place and exits shortcut mode.</p>
<p>If you change your mind, pressing the “leader key” again or hitting <code>Esc</code> deactivates the shortcut mode.</p>
<h4>List of Hotkeys</h4>
<ul>
<li><code>1</code> — normal mode</li>
<li><code>2</code> — routes mode</li>
<li><code>3</code> — measure mode</li>
<li><code>p</code> — show / hide places</li>
<li><code>r</code> — show / hide routes</li>
<li><code>t</code> — show / hide temporary points</li>
<li><code>a</code> — add a new place following the current one</li>
<li><code>f</code> — add a new folder inside the current one</li>
<li><code>i</code> — import from file</li>
<li><code>e</code> — export to file</li>
<li><code>s</code> — save changes</li>
<li><code>h</code> — show this manual</li>
<li><code>q</code> — quit (log out)</li>
<li><code>m</code> — show / hide markers on the map</li>
<li><code>c</code> — show / hide map center crosshair</li>
<li><code>z</code> — undo the last action</li>
<li><code>y</code> — redo the undone action</li>
</ul>
<h2 id="5-settings">5. Settings</h2>
<p>“The Places” has a centralized settings system that allows users to customize the application’s behavior and appearance. The administrator manages the settings catalog and their default values.</p>
<p>Settings are grouped by purpose. Depending on their type, users can choose from predefined options, enable or disable individual features, or specify their own values.</p>
<p>If a user has not changed a setting, its default value is used. A custom value can be reset at any time, in which case the default value is applied again.</p>
<p>There are two settings sections, both accessible from the menu that opens when clicking the username in the header:</p>
<ul>
<li><p><strong>Settings</strong>. This section contains the settings for the current account. They are organized as a tree with folder-like groups.</p>
<p>Each setting can have one of three types:</p>
<ol>
<li><em>Boolean</em> — a Yes/No toggle</li>
<li><em>Number</em></li>
<li><em>String</em></li>
</ol>
<p>Numeric and string settings may have a list of allowed values. If no such list is provided, the value can be entered manually.</p>
</li>
<li><p><strong>Admin</strong>. This section is available to administrators only. It allows them to add, edit, and delete settings, specify default values and other properties, and create or edit lists of allowed values. Settings can be sorted, organized into folder-like groups, and much more.</p>
</li>
</ul>
<h2 id="6-storage-and-ordering-principles">6. Storage and Ordering Principles</h2>
<p><strong>Data vs. Order</strong>: Elements are stored by ID. Display order is determined by the <code>srt</code> field. This ensures stability during synchronization and independence from JS object ordering.</p>
<p><strong>Explicit Saving</strong>: An “offline-first” / “deferred saving” model. Changes are marked as “dirty” and sent to the server only when the “Save” button is clicked. This provides control over transactions and allows for batch updates.</p>
<h2 id="7-basic-workflow">7. Basic Workflow</h2>
<h3 id="creating-a-place">Creating a Place</h3>
<ol>
<li>Add a Place (into a folder or after another item).</li>
<li>Fill in the data in the right panel.</li>
<li>Add photos.</li>
<li>Save.</li>
</ol>
<h3 id="creating-a-route">Creating a Route</h3>
<ol>
<li>Create a Route in the left column.</li>
<li>Fill it with points via RMB on the map or buttons in the list.</li>
<li>Adjust the order in the right panel if necessary by dragging Point buttons in their list.</li>
<li>Save.</li>
</ol>
<p>A Point can be added multiple times — the system does not create duplicates.</p>
<h3 id="working-with-images">Working with Images</h3>
<ul>
<li>Upload new images via the “Add Photos” button.</li>
<li>Use Drag &amp; Drop to change the preview order.</li>
<li>The order is also synchronized with the database.</li>
</ul>
<h2 id="8-offline-mode">8. Offline Mode</h2>
<p>
	You can work with “The Places” completely offline, without internet access.
	For this, a special <strong>Offline Mode</strong> is provided, which you
	toggle manually and explicitly. Think of it like “Airplane Mode” for mobile
	devices.
</p>
<p>
	Also, technically independent of the Offline Mode itself, you have a current
	<strong>network status</strong> — Online / Offline.
</p>
<p>
	<strong>Offline Mode</strong> is toggled via a dedicated button
	in the header. Click it — it highlights — and you are fully offline.
	Click it again — the highlight disappears — and depending on actual network
	availability, you are either Online or Offline.
</p>
<p>
	On the button itself, there is a colored indicator dot in the corner showing
	the <strong>network status</strong>:<br />
	<strong>Gray</strong> — <strong>Offline Mode</strong> is ON (the <strong
		>network status</strong
	>
	is obviously Offline).<br />
	<strong>Red</strong> — <strong>Offline Mode</strong> is OFF, but the network
	itself is unavailable; the <strong>network status</strong> is Offline.<br />
	<strong>Green</strong> — <strong>Offline Mode</strong> is OFF, the network
	is available; the <strong>network status</strong> is Online. This is
	the default operational state.
</p>
<p>
	If manual Offline Mode is <strong>OFF</strong>, the app periodically pings
	its server on the network, which hosts the backend and database. If a ping
	fails, the network status changes to <strong>Offline</strong>, and
	the indicator turns red (a notification popup also appears, etc.). Pings
	continue until connection is restored. As soon as pings succeed,
	the network status switches back to <strong>Online</strong>, and
	the indicator turns green.
</p>
<p>
	If you <strong>turn ON</strong> Offline Mode, the network status changes
	to <strong>Offline</strong>, all pings stop, and any network requests to the
	backend and database are completely halted. You are entirely autonomous, and
	the indicator dot turns gray. When you
	<strong>turn OFF</strong> Offline Mode, a corresponding notification
	appears, pings resume, and as soon as they succeed, your network status
	becomes <strong>Online</strong>, turning the indicator green.
</p>
<p>
	Now regarding the mechanics. As mentioned earlier in this manual,
	“The Places” operates on the explicit change-saving principle
	(“batch saving”) — any requests to modify data in the server database via
	backend occur only when you explicitly click the “Save” button.
</p>
<p>
	If the <strong>network status</strong> is Online — all your changes are sent
	to the server and saved to the database upon clicking “Save”.
</p>
<p>
	If the <strong>network status</strong> is Offline — everything is written
	locally to your device’s disk and nowhere else. Once the <strong
		>network status</strong
	>
	becomes Online, you can click “Save” again, and only then will all your
	accumulated changes on the local disk be pushed to the server database.
</p>
<h3 id="offline-openstreetmap-maps">Offline OpenStreetMap Maps</h3>
<p>
	Specifically for <strong>Offline Mode</strong> (or simply when the network
	is unavailable and the <strong>network status</strong> is Offline),
	“The Places” provides the ability to import OpenStreetMap tiles from
	a pre-downloaded ZIP archive. The import button is located right next to the
	map selection dropdown (OpenStreetMap / Yandex.Maps), but only when
	OpenStreetMap is selected.
</p>
<p>
	Thus, by importing maps from a ZIP archive onto your device and switching
	to <strong>Offline Mode</strong>, you can work completely autonomously,
	without any network connection.
</p>
<h2 id="9-architectural-features">9. Architectural Features</h2>
<ul>
<li><strong>Frontend</strong>: Vue 3, Pinia, Axios.</li>
<li>Centralized state.</li>
<li>Frontend data model mirrors the database structure.</li>
<li>Batch synchronization of changes.</li>
</ul>
<p>The system is designed with scalability and data consistency in mind.</p>
<h3 id="deletion-and-data-safety">Deletion and Data Safety</h3>
<p>If you delete a Place or a Point from a Route:</p>
<ul>
<li>If the corresponding Point is no longer used anywhere else, it is deleted.</li>
<li>If it is still in use, it remains in the database.</li>
</ul>
<h3 id="saving-principle">Saving Principle</h3>
<p>All changes (addition, modification, deletion) are first accumulated in memory.
Only clicking the “Save” button in the top right writes them to the database.</p>
<p>This allows you to:</p>
<ul>
<li>Work fast.</li>
<li>Undo actions.</li>
<li>Control the moment of data commitment.</li>
</ul>
	</div>
</template>

<script setup lang="ts">
import { constants } from '@/shared/constants';
</script>

<style lang="scss" scoped>
ol {
	list-style-type: none;
	counter-reset: item;
	& > li {
		display: block;
		position: relative;
		&::before {
			content: counters(item, ".") ". ";
			counter-increment: item;
		}
	}
}
ul {
	list-style-type: disc;
	li {
		display: list-item;
		&::before {
			content: none;
		}
	}
}
.about__header-links {
	display: flex;
	flex-flow: row nowrap;
	gap: 8px;
	padding-left: 0;
	li {
		display: block;
		&:not(:last-child)::after {
			content: "|";
			margin-left: 7px;
		}
	}
	a::after {
		display: none;
	}
}
</style>
