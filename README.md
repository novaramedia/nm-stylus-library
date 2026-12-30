# nm-stylus-library

This is the single source of truth for NM web design system in code.

## Variable Synchronization

This library now includes synchronized variables between Stylus and JavaScript. All design tokens (colors, spacing, typography, etc.) are available in both environments while maintaining a single source of truth. See [README-VARIABLES.md](./README-VARIABLES.md) for detailed usage instructions.

## What the version number covers

These are public. Removing, renaming or breaking one needs a major version (see the versioning policy in [CONVENTIONS.md](./CONVENTIONS.md)):

- Class names, including the ones `grid-maker()` generates
- CSS custom properties (`--*`)
- Stylus variables: `$breakpoint-*`, `$container-*`, `$golden-ratio`, `$large-scale` and `$small-scale`
- Two mixins: `grid-maker()` and `formElementBase()`
- What `variables.js` and `palettes/*.js` export
- File paths, as some projects import single modules
- The import order in `index.styl`, as it decides which of two classes wins

These are not, and can change at any time:

- Every other mixin and Stylus variable, such as `font-size-maker()` and `spacer-maker()`
- Form modifiers that only exist because the elements share a mixin, such as `.ui-checkbox--slimline`
- `scripts/` and `development/`

## Dependencies

This library uses the Meyer css reset and Modern-normalise.css to create a consistent reset base for styling. The Meyer reset will probably not change from v2 ever again. However Modern-normalise.css might update at some point. That project had 2 updates in 2024 so the pace of change is likely to be slow. We need to check and potentially update the file every 6 months or so.

## Releases

There are 2 flows for releases to this library:

### Need

The primary way this libray will change over time is due to need. We might be building a new feature that requires a new type of component as yet not existing in the library. At this point that component will be developed inside the project that needs it. But once that project is complete and whatever product being worked on needs to be released we need to upstream those changes into this library.

- Project on existing product needs new component
- Component is built out inside the project to a stable complete state
- Before release of the finished feature or next version of this product the stable css is copied from the product's codebase into this nm-stylus-library and removed from the product in development
- This library is then version bumped and released
- The package reference in the product being released is then updated, and then that product's new version is released

### Design System Iteration

At times we may want to change the way parts of this library work without this specifically being part of a project. This is a more challenging moment because all products that use this library will need new releases to implement any significant changes. This will also likely represent major version releases on this project as the changes will not be backwards compatable

- Digi team decide that certain changes need to be made
- The library is changed accordingly and the changes tested on staging sites for key products
- The library has a new version released
- All projects which use the library update their package reference and then bump their releases

### How to release

- Checkout `main`
- `npm run release`
- Follow the question set
- Publish the draft release if all correct

## Dev

### Howto: Clone this repo into the novaramediacom wp theme

- Navigate to the novaramediacom theme file and go into the node_modules
- Delete the existing nm-stylus-library file
- Pull this nm-stylus-library repo in its place
