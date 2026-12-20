# Daybook Project Overview

This document is the architecture and implementation handoff for Daybook. It is intended to give a developer or coding assistant enough context to understand the product, trace a request from the UI to disk, and make changes without accidentally losing local data.

## What the application does

Daybook is a single-user personal workspace with three root views:

- **ToDo**: create, switch between, rename, and delete empty sections, then add, edit, update, and delete todos in each section.
- **Links**: save web links into the same sections as todos, with Copy, Open, Edit, and Delete actions.
- **Analytics**: show overall totals and per-section counts for each status, plus the completion rate.

The initial sections are Personal, Professional, and Trading. Users can add more sections. Sections are shared between ToDo and Links; renaming a section keeps both task and link associations. A section cannot be deleted while it contains todos or saved links.

A todo has a subject, description, section, status, and an optional local file attachment. An important link has a title, URL, and section. Link cards display the title and actions but do not render the URL as card text. Attachments can be downloaded, replaced, or removed while editing a todo.

The interface supports light and dark themes. The selected theme is kept in browser `localStorage` under `daybook-theme`.

This is a local, single-user application. It has no login, user accounts, cloud sync, or database.

## Technology and runtime

| Area | Technology |
| --- | --- |
| Frontend | React, JavaScript, Vite, Axios |
| Backend | Java 21, Spring Boot 3.5, Maven |
| Todo and section persistence | Local CSV file |
| Important link persistence | Separate local CSV file |
| Attachment persistence | Local files on disk |

Default development URLs:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`

The backend allows CORS from `http://localhost:5173`.

## Architecture

```text
Browser
  └─ React application
       ├─ App.jsx: shared workspace state, root navigation, theme
       ├─ TodoList.jsx / TodoForm.jsx / TodoItem.jsx
       ├─ ImportantLinks.jsx
       ├─ Analytics.jsx
       └─ TodoService.js: Axios requests
              │ HTTP / JSON / multipart form data
              ▼
       Spring Boot REST API
       TodoController
              ▼
       TodoService
          ├─ CsvWorkspaceRepository
          │    └─ to-do-backend/data/todos.csv
          ├─ CsvLinkRepository
          │    └─ to-do-backend/data/links.csv
          └─ LocalAttachmentStorage
               └─ to-do-backend/data/attachments/
```

There is no database layer. The CSV repository loads the workspace when the backend starts and rewrites the CSV after each section or todo mutation. This is intentionally safer than waiting for a browser-close event, which cannot be relied on to run.

## Source map

### Frontend

| File | Responsibility |
| --- | --- |
| `frontend/src/App.jsx` | Owns sections, todos, selected section, loading/error state, root view, and theme. Loads sections and todos on startup and passes actions to child components. |
| `frontend/src/services/TodoService.js` | Defines the API base URL and Axios functions. Builds multipart requests for todo create/update and attachment operations. |
| `frontend/src/components/TodoList.jsx` | Renders section navigation, section creation, the right-click rename/delete menu, the add form, and the selected section's todo cards. |
| `frontend/src/components/TodoForm.jsx` | Shared create/edit form for subject, description, section, status, and optional attachment. |
| `frontend/src/components/TodoItem.jsx` | Renders a todo card, its attachment download link, edit/delete actions, and status selector. |
| `frontend/src/components/ImportantLinks.jsx` | Renders shared section navigation, saved-link cards, Copy/Open actions, and add/edit/delete forms. |
| `frontend/src/components/Analytics.jsx` | Derives global and per-section analytics from the shared todo/section state; it does not call a separate analytics API. |
| `frontend/src/App.css`, `frontend/src/index.css` | Layout, responsive styling, and light/dark theme styles. |

`App.jsx` is the state owner. Successful API responses update its local state so both the ToDo and Analytics views show the same current workspace without reloading the page.

### Backend

All backend classes are under `to-do-backend/src/main/java/com/gagan/to_do_backend/`.

| Package/file | Responsibility |
| --- | --- |
| `ToDoBackendApplication.java` | Spring Boot entry point. |
| `controller/TodoController.java` | HTTP routes for sections, todos, and file downloads. |
| `controller/ImportantLinkController.java` | HTTP routes for important links. |
| `service/TodoService.java` | Validates section names and todo fields/statuses; coordinates persistence and attachment operations. |
| `repository/CsvWorkspaceRepository.java` | Loads and saves sections/todos in CSV. Writes through a temporary file and atomic move where supported. |
| `service/ImportantLinkService.java` | Validates link titles, HTTP(S) URLs, and shared section IDs. |
| `repository/CsvLinkRepository.java` | Loads and saves important links in their own CSV file. |
| `service/LocalAttachmentStorage.java` | Saves, loads, and deletes attachment bytes by generated ID. |
| `model/Section.java`, `model/Todo.java` | Section and todo API/data models. |
| `resources/application.properties` | CSV/attachment paths, upload limits, and Spring application configuration. |

## Data model

### Section

```json
{
  "id": "personal",
  "name": "Personal"
}
```

The three default section IDs are `personal`, `professional`, and `trading`. User-created sections receive generated UUIDs.

### Todo

```json
{
  "id": "generated-uuid",
  "sectionId": "personal",
  "subject": "Prepare weekly review",
  "description": "Collect notes and tasks",
  "status": "in-progress",
  "attachmentId": null,
  "localFileName": null
}
```

Valid status values sent to and stored by the backend are:

| Stored value | UI label |
| --- | --- |
| `pending` | Pending |
| `in-progress` | In progress |
| `on-hold` | Hold |
| `completed` | Completed |

## End-to-end data flow

### Startup and reload

1. `App.jsx` sends `GET /api/sections` and `GET /api/todos` in parallel.
2. The controller delegates to `TodoService`, which reads the already-loaded workspace from `CsvWorkspaceRepository`.
3. The repository loads `todos.csv` during backend startup. If no CSV exists, it creates the default sections.
4. The frontend stores the returned arrays in React state and selects the first section.
5. Analytics is computed from those same arrays.

### Create or edit a todo

1. `TodoForm.jsx` collects the todo fields and, optionally, a file selected through the browser file picker.
2. `TodoService.js` sends the todo as a JSON multipart part, with the file as an optional multipart part.
3. `TodoController` passes the request to backend `TodoService`.
4. The service validates the subject, section, and status. If a file is provided, `LocalAttachmentStorage` writes its bytes to disk and returns an attachment ID and original filename.
5. `CsvWorkspaceRepository` adds or updates the todo and immediately saves the CSV.
6. On edit, an existing attachment is preserved unless a replacement file or explicit remove request is sent.
7. The API returns the saved todo; `App.jsx` updates React state. The todo card and Analytics reflect the new values.

### Update status

The status selector in a todo card calls the same todo update route with the changed status. The backend validates and writes it to CSV, then the frontend updates state. Analytics counts update from that shared state.

### Delete a todo

The frontend sends `DELETE /api/todos/{id}`. The backend removes the todo from CSV and deletes its associated attachment, if any.

### Rename or delete a section

Right-click a section in the ToDo sidebar to open its Rename/Delete menu. Rename opens a dialog and sends `PUT /api/sections/{id}` with `{"name":"New name"}`; the backend validates uniqueness and persists the new section name to CSV.

Delete is enabled only when the section has no todos. The UI asks for confirmation, then sends `DELETE /api/sections/{id}`. The backend independently enforces the empty-section rule and responds with HTTP 409 if todos remain, preventing accidental task or attachment loss. Deleting the selected section selects another remaining section. Built-in sections follow the same rename/delete rules as other sections.

### Download an attachment

The todo stores the original filename and a generated attachment ID. The browser requests `GET /api/files/{id}`; the controller streams the corresponding local file and sets a download filename.

### Save and use an important link

The Links view uses the same section list loaded for ToDo. It sends `GET /api/links` on startup, then creates or updates links with JSON requests containing `sectionId`, `title`, and an HTTP(S) `url`. `ImportantLinkService` validates the URL and checks that its section exists. `CsvLinkRepository` persists link changes to `links.csv`. Copy writes the saved URL to the browser clipboard; Open opens it in a new tab; neither action displays the URL in the link card.

Section deletion is blocked when either the todo CSV or links CSV contains an item for that section.

## HTTP API

Base URL: `http://localhost:8080/api`

| Method | Route | Request / response |
| --- | --- | --- |
| `GET` | `/sections` | Returns an array of sections. |
| `POST` | `/sections` | JSON body: `{"name":"Research"}`. Returns the new section. |
| `PUT` | `/sections/{id}` | JSON body: `{"name":"Renamed section"}`. Renames a section, preserving its ID and todos. |
| `DELETE` | `/sections/{id}` | Deletes an empty section. Returns HTTP 409 while the section has todos or links. |
| `GET` | `/links` | Returns saved important links across sections. |
| `POST` | `/links` | JSON body: `{"sectionId":"personal","title":"Project dashboard","url":"https://example.com"}`. Saves a link. |
| `PUT` | `/links/{id}` | JSON body with `sectionId`, `title`, and `url`. Updates a link. |
| `DELETE` | `/links/{id}` | Deletes a saved link. |
| `GET` | `/todos` | Returns an array of todos across all sections. |
| `POST` | `/todos` | `multipart/form-data`: required `todo` JSON part; optional `file` part. Returns the saved todo. |
| `PUT` | `/todos/{id}` | `multipart/form-data`: required `todo` JSON part; optional `file` replacement and optional `removeAttachment=true`. Returns the saved todo. |
| `DELETE` | `/todos/{id}` | Deletes a todo and its attachment, if present. |
| `GET` | `/files/{id}` | Streams a todo attachment as a download. |

Example `todo` multipart JSON part:

```json
{
  "sectionId": "personal",
  "subject": "Prepare weekly review",
  "description": "Collect notes and tasks",
  "status": "pending"
}
```

The frontend API functions and payload construction live in `frontend/src/services/TodoService.js`; route handling lives in `TodoController.java`.

## Local persistence and data safety

Configured in `to-do-backend/src/main/resources/application.properties`:

- CSV: `./data/todos.csv`
- Important links CSV: `./data/links.csv`
- Attachments: `./data/attachments/`
- Maximum upload size: 10 MB per file

When run from the documented backend directory, these resolve to:

- `to-do-backend/data/todos.csv`
- `to-do-backend/data/links.csv`
- `to-do-backend/data/attachments/`

The todo CSV stores section and todo records. The separate links CSV stores link IDs, shared section IDs, titles, and URLs. Fields with commas, quotes, or newlines are escaped.

The `to-do-backend/data/` directory is excluded from Git. **Do not delete or replace it when changing application code**: it contains the user's local todos, links, and attachments. A backup of this folder is the way to move the workspace to another machine. The todo CSV contains attachment metadata; the actual file bytes are in the attachments directory.

## Run locally

### One-click startup on Windows

Run `Start-Daybook.bat` from the project root (or create a desktop shortcut to it). It checks whether the expected ports are already serving Daybook, starts only missing services in separate command windows, waits for both the backend API and frontend page, and opens `http://localhost:5173`.

The backend process is started with `to-do-backend` as its working directory, preserving the configured `./data/todos.csv` and `./data/attachments/` paths. The launcher does not edit or delete workspace data. Keep both service windows open while using the app; close them or press Ctrl+C in each to stop the services. If `frontend/node_modules/` is missing, run `npm install` once from `frontend` and launch again.

Open two terminals from the project root.

Backend:

```powershell
cd to-do-backend
.\mvnw.cmd spring-boot:run
```

Frontend:

```powershell
cd frontend
npm install
npm run dev
```

Then open `http://localhost:5173`. Keep the backend running for todo, section, analytics, and attachment data to load.

## Validation commands

```powershell
cd to-do-backend
.\mvnw.cmd test
```

```powershell
cd frontend
npm run lint
npm run build
```

## Guidance for future changes

- Preserve the no-database design unless the product requirements explicitly change.
- Any new persistent todo/section field must be represented in the model, CSV encoder/parser, frontend forms/cards, and relevant analytics.
- For a new status, update backend validation, create/edit form options, card labels/styles, Analytics totals and per-section breakdowns, and tests.
- Keep analytics derived from current todo/section data unless a separate API is deliberately introduced.
- Keep attachment bytes in local storage and metadata in the CSV; do not put binary contents into CSV cells.
- Preserve `to-do-backend/data/` while building, testing, or refactoring.
- Add any new frontend API calls to `TodoService.js` and keep backend behavior in the controller/service/repository layers.