<!-- © 2026 Hublot_Cheung · Non-commercial study and collaborative development only. -->
# Capacitor packaging assessment

Date: 2026-12-14. Decision: reuse the same Web build in a future native shell;
native shipping and device certification remain open.

An isolated spike installed `@capacitor/core`, `cli`, `android` and `ios` at
9.2.0 using Node 24.22.1. No native dependencies were added to the Web project.
The CLI requires Node ≥24, whereas the Web CI template uses Node 22.
The spike used `appId: io.hublotcheung.cinderwake`, `appName: CINDERWAKE`,
`webDir: www` and an exact copy of the existing `dist` output.

| Operation | Observed outcome |
| --- | --- |
| `cap init CINDERWAKE io.hublotcheung.cinderwake --web-dir www` | Configuration generated |
| `cap add android` | Android project, MainActivity, Gradle config and bundled Web assets generated |
| `cap add ios` | Xcode project, Swift host, Swift Package configuration and Web assets generated |
| `cap sync` | Both platforms copied the Web bundle and completed plugin updates; CLI printed “Sync finished” |
| CLI shutdown/configuration | Each command then logged EACCES while attempting to create `~/Library/Preferences/capacitor`; permission review also rejected this filesystem write |
| Native compile / signing / installation | NOT RUN; full Xcode, Android SDK, signing identities and devices were unavailable |

The successful generation/copy messages demonstrate packaging compatibility,
but the preference-write errors mean the CLI run is not recorded as an entirely
green native build. The denied directory was not created or reconfigured.
Transient spike files and full logs remain outside the repository.

To continue on an authorized native workstation: install Node 24, full Xcode
and the Android toolchain; create a separate native checkout; build the Web
project, point Capacitor at `dist`, generate platforms and run `cap sync`.
Complete platform compilation, signing and the physical matrix before
distribution. Preserve LICENSE, third-party notices, screenshot attribution
and ownership manifests in bundled assets. Native launcher icons/splash art
must be original CINDERWAKE assets before shipping.

The engine, combat, procedural content and save migration need no rewrite.
The shell still needs lifecycle/audio interruption testing, safe-area checks,
WebView GPU/memory profiling, controller transport validation, storage backup
decisions and upgrade/uninstall tests. Web-origin saves do not automatically
transfer into the native origin; uninstall may delete them.
