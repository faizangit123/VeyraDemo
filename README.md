# Veyra

A travel guide built with HTML, CSS and JavaScript. Compare destinations, browse itineraries and keep a shortlist in your browser.

[Positano](positano.html) · [Kyoto](kyoto.html) · [Bali](bali.html) · [The Dolomites](dolomites.html)

## Preview locally

From the repository root, start a local server with Python 3.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [localhost on port 8000](http://127.0.0.1:8000/). Press **Ctrl+C** to stop the server.

## Try the saved list

1. Open **Destinations** and save a place.
2. Visit **Saved** and reload the page. The selection is stored locally in that browser.
3. Remove the place and check the list again.

The [interaction code](js/main.js) handles navigation, filtering and saved places. See the [credits page](credits.html) for asset sources.
