
# Cast Compass

## Project Idea and Intended Audience

**Cast Compass** is a television discovery tool for viewers who find new shows through actors they already know and enjoy. A user searches for a TV show, selects a matching result, views its cast, and selects an actor to discover other television shows in that actor's credits.

## Features

- Search TVmaze by show title and display matching title, premiere year, language, and genres.
- Select a show to retrieve its cast using the selected show's TVmaze ID.
- Select a cast member to retrieve their other TV show credits.
- Draw a live cast-connection graphic on an HTML canvas and provide a text equivalent for accessibility.
- Loading, empty, missing-data, and error states, with retry controls for failed requests.
- Responsive layout, semantic HTML, labeled search field, keyboard-operable buttons, and visible keyboard focus.

## Files

- `index.html` — semantic page structure and labeled controls.
- `styles.css` — custom styling and responsive layout.
- `script.js` — API requests, state management, DOM updates, and canvas drawing.

## Run Instructions

1. Download or clone the project folder.
2. Open the folder in Visual Studio Code.
3. Run `index.html` using a local development server (for example, the VS Code Live Server extension), or use another local static web server.
4. Search for a show title, select one of the results, and then select a cast member.
5. To test empty results, search for a made-up title. To test request failure, temporarily disconnect the internet or change the API base URL in `script.js` to an invalid address, then restore it.

The app uses `fetch()` from the browser and requires an internet connection to reach TVmaze. No API key is required for the public endpoints used here.

## TVmaze Request Mapping

1. Search for a Show
- User Action: Search for a television show by title.
- API Endpoint: GET https://api.tvmaze.com/search/shows?q={query}
- Data Retrieved:
  - show.id
  - show.name
  - show.premiered
  - show.language
  - show.genres
  - show.image
  - show.summary
2. Select a Show
- User Action: Select a show from the search results to view its cast.
- API Endpoint: GET https://api.tvmaze.com/shows/{id}/cast
- Data Retrieved:
  - person.id
  - person.name
  - person.image
  - character.name
3. Select a Cast Member
- User Action: Select an actor to discover their other television credits.
- API Endpoint: GET https://api.tvmaze.com/people/{id}/castcredits?embed=show
- Data Retrieved:
  - _embedded.show.id
  - _embedded.show.name
  - _embedded.show.premiered
  - _embedded.show.language
  - _embedded.show.genres

## Design and Implementation Notes

The interface uses a dark, high-contrast theme to create a focused entertainment-discovery experience. The workflow is divided into finding a show, inspecting its cast, and exploring an actor's other credits.
The page uses semantic landmarks and headings, a properly labeled search input, real buttons for selectable results, live status regions, and a skip link. The CSS switches to a single-column layout on narrower screens.
JavaScript uses `fetch()` and `async`/`await` to request data only after user actions. Request counters and selected IDs prevent older responses from replacing content for a newer selection.
Returned text is inserted with `textContent`; show summaries are converted to plain text before display. Missing images use a local SVG placeholder, and missing metadata receives a readable fallback.
The canvas graphic updates when a cast member is selected. The text equivalent directly below the canvas lists the selected actor and their related shows.

## Test Plan

Test Case 1: Search Success
- Steps: Search for Friends.
- Expected Result: Matching show results appear with identifying details.
Test Case 2: Show Selection
- Steps: Select a show from the search results.
- Expected Result: The selected show's summary and cast are displayed.
Test Case 3: Cast Discovery
- Steps: Select an actor from the cast list.
- Expected Result: The actor's other television credits appear, and the canvas graphic updates.
Test Case 4: No Search Results
- Steps: Search for a random, made-up show title.
- Expected Result: A clear message indicating that no results were found appears.
Test Case 5: Blank Search
- Steps: Submit the search form without entering a title.
- Expected Result: A validation message appears, and the search input receives focus.
Test Case 6: Missing Values
- Steps: Use a show result without an image or summary, if available.
- Expected Result: A placeholder image and fallback text are displayed.
Test Case 7: Request Failure
- Steps: Disconnect from the internet and attempt to search for a show or select an actor.
- Expected Result: An error message and retry option appear.
Test Case 8: Responsive Layout
- Steps: Resize the browser to a phone-width viewport.
- Expected Result: The content adjusts to a readable single-column layout.
Test Case 9: Keyboard Accessibility
- Steps: Use the Tab key to navigate through controls and press Enter or Space to activate them.
- Expected Result: Search, show selection, and cast selection can all be operated using the keyboard.

## Data Credits

Show, cast, and television-credit data are provided by **TVmaze**.

- Website: https://www.tvmaze.com/
- API documentation: https://www.tvmaze.com/api

This is an educational project and is not affiliated with TVmaze.
