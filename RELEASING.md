# Releasing

Published versions of `@itsomkar30/liquidglass` come from the `release` branch. Day-to-day work happens on feature branches merged into `main`.

## Flow

1. Merge the finished work into `main`.
2. Bring it into `release`:
   ```sh
   git checkout release
   git merge --no-ff main
   ```
3. Bump the version (this also creates a `vX.Y.Z` git tag):
   ```sh
   npm version patch   # bug fixes      0.2.0 -> 0.2.1
   npm version minor   # new features   0.2.0 -> 0.3.0
   npm version major   # breaking change
   ```
   Also update `version` and `versionCode` in `android/build.gradle` to match.
4. Publish (it rebuilds `build/` first automatically):
   ```sh
   npm publish --access public --dry-run   # check
   npm publish --access public
   ```
5. Push the branch and the tag:
   ```sh
   git push origin release --follow-tags
   ```
6. Merge `release` back into `main` so the version number is in sync.

## Rules

- A version number can only be published once. To fix a bad release, publish a new version.
- `npm unpublish` only works within 72 hours. Prefer `npm deprecate @itsomkar30/liquidglass@X.Y.Z "reason"`.
- Every published version has a matching `vX.Y.Z` tag on GitHub.

## History

| Version | Notes |
|---|---|
| 0.2.0 | First npm release. Full widget set of the native library, vector icons, tilt highlight, 3 Android quality tiers. |
| 0.2.1 | README rewritten as a self-contained guide (repo is private). No code changes. |
| 0.3.0 | iOS support: Apple Liquid Glass surfaces (iOS 26+, blur fallback), vector icons, glass nav bar. Android unchanged. |
