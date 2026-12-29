# Workout tracker

A phone app that builds workouts from your sports and goals, such as surfing, basketball, running, building muscle, yoga, staying lean and flexibility. Check off sets in the gym, see a diagram of each exercise, and move a character along a game board with your own rewards. It installs from Chrome and works offline.

## Privacy

There are no accounts, analytics or outside requests. Everything a person enters stays in their own browser. **Never commit anyone's details, workouts or backup files here, because this repository is public.**

## Files

- `index.html`, `styles.css`, `app.js`: the screens and storage
- `engine.js`: coaching rules (weights, pain adjustments, knee stages, rotation)
- `figures.js`: exercise diagrams, drawn from joint angles
- `board.js`: the character and game board
- `data/program.json`, `data/pain.json`: exercises, workouts and pain rules
- `sw.js`: offline support. Raise `VERSION` with every release so installed phones update

There is no build step. To run it, serve the folder with `python3 -m http.server`. To test the rules, run `node --test tests/engine.test.js`.

This app adjusts training. It does not diagnose pain, and a physio should review the pain rules before it is shared widely.
