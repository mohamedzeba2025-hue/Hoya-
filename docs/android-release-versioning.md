# Android release versioning

Hoya's Android package version is configured in `android/app/build.gradle`.

- Local builds default to version code `1` and version name `1.0.0`.
- Gradle properties `hoyaVersionCode` and `hoyaVersionName` override the defaults.
- Environment variables `HOYA_VERSION_CODE` and `HOYA_VERSION_NAME` are also supported.
- The signed GitHub Actions release workflow uses its monotonically increasing `github.run_number` as Android `versionCode`.
- A tag such as `v1.2.3` produces version name `1.2.3`.
- A manual dispatch uses the optional `version_name` input; if omitted, it produces `0.1.0-dev.<run_number>`.

The Android Gradle task `verifyHoyaReleaseVersion` prints the resolved version and Gradle rejects invalid version codes or version names. The debug APK workflow exercises an explicit override on every Android build.

For Google Play updates, keep release tags in increasing semantic-version order. Android `versionCode` is generated independently and increases with each run of the release workflow.
