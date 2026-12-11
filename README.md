# Cast Compass

## Project Overview

**Cast Compass** is a television discovery application that helps viewers discover new shows through actors they already know and enjoy.

Users can search for a television show, select a matching result, view its cast, and select an actor to discover other television shows in that actor's credits. Related shows are displayed as clickable cards, allowing users to explore another show and view its information and cast.

## Project Idea and Intended Audience

The project is designed for television viewers who enjoy discovering new shows based on familiar actors. It provides a simple and interactive way to explore connections between television shows and their cast members.

## Features

- Search TVmaze by show title and display matching titles, premiere years, languages, and genres.
- Select a show to retrieve its cast using the selected show's TVmaze ID.
- Select a cast member to retrieve their other television show credits.
- Display related shows as clickable cards.
- Select a related show to view its information and cast.
- Draw a live cast-connection graphic using an HTML Canvas element.
- Provide a text equivalent of the Canvas graphic for accessibility.
- Display loading, empty, missing-data, and error states.
- Provide retry controls for failed requests.
- Responsive layout for desktop and mobile devices.
- Semantic HTML, labeled controls, keyboard-operable buttons, and visible keyboard focus.

## Technologies Used

- HTML5 – Page structure and semantic elements.
- CSS3 – Styling, layout, and responsive design.
- JavaScript – API requests, application logic, DOM manipulation, and Canvas drawing.
- TVmaze API – Television show, cast, and actor credit information.

## Project Files

- `index.html` – Semantic page structure and labeled controls.
- `styles.css` – Custom styling and responsive layout.
- `script.js` – API requests, state management, DOM updates, and Canvas drawing.
- `README.md` – Project documentation and instructions.

## Live Application and Repository

- **Live Website:** https://dakiwildham-ctrl.github.io/cast-compass/
- **GitHub Repository:** https://github.com/dakiwildham-ctrl/cast-compass

## Run Instructions

1. Download or clone the project repository.
2. Open the project folder in Visual Studio Code.
3. Run `index.html` using a local development server, such as the VS Code Live Server extension, or another local static web server.
4. Search for a television show title.
5. Select one of the matching results to view its details and cast.
6. Select a cast member to discover their other television credits.
7. Click a related show card to explore that show.

The application uses the browser's `fetch()` function and requires an internet connection to communicate with the TVmaze API. No API key is required for the public endpoints used in this project.

## TVmaze API Request Mapping

### 1. Search for a Show

- **User Action:** Search for a television show by title.
- **API Endpoint:** `GET https://api.tvmaze.com/search/shows?q={query}`
- **Data Retrieved:**
  - `show.id`
  - `show.name`
  - `show.premiered`
  - `show.language`
  - `show.genres`
  - `show.image`
  - `show.summary`

### 2. Select a Show

- **User Action:** Select a show from the search results to view its cast.
- **API Endpoint:** `GET https://api.tvmaze.com/shows/{id}/cast`
- **Data Retrieved:**
  - `person.id`
  - `person.name`
  - `person.image`
  - `character.name`

### 3. Select a Cast Member

- **User Action:** Select an actor to discover their other television credits.
- **API Endpoint:** `GET https://api.tvmaze.com/people/{id}/castcredits?embed=show`
- **Data Retrieved:**
  - `_embedded.show.id`
  - `_embedded.show.name`
  - `_embedded.show.premiered`
  - `_embedded.show.language`
  - `_embedded.show.genres`

## Design and Implementation Notes

The interface uses a dark, high-contrast theme to create a focused entertainment-discovery experience. The workflow is divided into three main stages: finding a show, inspecting its cast, and exploring an actor's other credits.

The page uses semantic landmarks and headings, a properly labeled search input, real buttons for selectable results, live status regions, and a skip link. The CSS switches to a single-column layout on narrower screens.

JavaScript uses `fetch()` and `async`/`await` to request data after user interactions. Request counters and selected IDs help prevent older responses from replacing content belonging to a newer selection.

Returned text is inserted using `textContent`, and show summaries are converted to plain text before display. Missing images use a local SVG placeholder, while missing metadata receives a readable fallback.

The Canvas graphic updates when a cast member is selected. A text equivalent is provided below the graphic to describe the selected actor and their related shows.

Related television shows are displayed as clickable cards. Selecting one loads that show's details and cast, allowing users to continue discovering television programmes without returning to the original search.

## Test Plan

### Test Case 1: Search Success
- **Steps:** Search for Friends.
- **Expected Result:** Matching show results appear with identifying details.

### Test Case 2: Show Selection
- **Steps:** Select a show from the search results.
- **Expected Result:** The selected show's summary and cast are displayed.

### Test Case 3: Cast Discovery
- **Steps:** Select an actor from the cast list.
- **Expected Result:** The actor's other television credits appear, and the Canvas graphic updates.

### Test Case 4: Related Show Navigation
- **Steps:** Click one of the related show cards.
- **Expected Result:** The selected show's information and cast are loaded.

### Test Case 5: No Search Results
- **Steps:** Search for a random, made-up show title.
- **Expected Result:** A clear message indicating that no results were found appears.

### Test Case 6: Blank Search
- **Steps:** Submit the search form without entering a title.
- **Expected Result:** A validation message appears, and the search input receives focus.

### Test Case 7: Missing Values
- **Steps:** Use a show result without an image or summary, if available.
- **Expected Result:** A placeholder image and fallback text are displayed.

### Test Case 8: Request Failure
- **Steps:** Disconnect from the internet and attempt to search for a show or select an actor.
- **Expected Result:** An error message and retry option appear.

### Test Case 9: Responsive Layout
- **Steps:** Resize the browser to a phone-width viewport.
- **Expected Result:** The content adjusts to a readable single-column layout.

### Test Case 10: Keyboard Accessibility
- **Steps:** Use the Tab key to navigate through controls and press Enter or Space to activate them.
- **Expected Result:** Search, show selection, and cast selection can be operated using the keyboard.

## Limitations and Requirements

- An internet connection is required to retrieve television data.
- The application depends on the availability of the TVmaze API.
- The information displayed depends on the data available through TVmaze.
- The application is an educational project and is not affiliated with TVmaze.

## Data Credits and References

Show, cast, and television-credit data are provided by **TVmaze**.

- Website: https://www.tvmaze.com/
- API Documentation: https://www.tvmaze.com/api

This project uses TVmaze's public API for educational purposes.
