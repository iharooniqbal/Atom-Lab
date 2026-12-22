# Architecture

Plain HTML, CSS and JavaScript with no build step. `python build.py` only regenerates `js/elements-data.js` from `data/elements.csv`. Scripts load in the order listed in `index.html` and share globals, so the app also opens straight from the folder.

```
fractions, elements, config, formula, balance, solutions, gas, quiz   pure chemistry logic (all covered by tests)
elements-data.js                                                      generated data
storage.js, views.js, main.js                                         saving, HTML strings, events
```

Results are drawn by `main.js` straight into small result containers while you type, so the inputs keep their focus. The tests load every file except `main.js` into Node and check the logic without a browser.
