# Cinematic V5 verification

The comparison uses clean V4 source at `e5d0fdd5965b2491c9082725462fa6ebf32f2706` and the feature branch production build. Both ran on Node 24.22.3. The screenshots show local builds with reduced motion at desktop (1440 × 1000) and Pixel 7 emulation. Each image is a viewport positioned at the start of the section.

| Section | V4 desktop | V5 desktop | V4 mobile | V5 mobile |
| --- | --- | --- | --- | --- |
| Cover | [V4 desktop](screenshots/v4/desktop-home.webp) | [V5 desktop](screenshots/v5/desktop-home.webp) | [V4 mobile](screenshots/v4/mobile-home.webp) | [V5 mobile](screenshots/v5/mobile-home.webp) |
| The art of the plate | [V4 desktop](screenshots/v4/desktop-food-stories.webp) | [V5 desktop](screenshots/v5/desktop-food-stories.webp) | [V4 mobile](screenshots/v4/mobile-food-stories.webp) | [V5 mobile](screenshots/v5/mobile-food-stories.webp) |
| Food explorer | [V4 desktop](screenshots/v4/desktop-menu.webp) | [V5 desktop](screenshots/v5/desktop-menu.webp) | [V4 mobile](screenshots/v4/mobile-menu.webp) | [V5 mobile](screenshots/v5/mobile-menu.webp) |
| Dining table | [V4 desktop](screenshots/v4/desktop-experience.webp) | [V5 desktop](screenshots/v5/desktop-experience.webp) | [V4 mobile](screenshots/v4/mobile-experience.webp) | [V5 mobile](screenshots/v5/mobile-experience.webp) |
| Restaurant story | [V4 desktop](screenshots/v4/desktop-story.webp) | [V5 desktop](screenshots/v5/desktop-story.webp) | [V4 mobile](screenshots/v4/mobile-story.webp) | [V5 mobile](screenshots/v5/mobile-story.webp) |
| Dining notes | [V4 desktop](screenshots/v4/desktop-dining.webp) | [V5 desktop](screenshots/v5/desktop-dining.webp) | [V4 mobile](screenshots/v4/mobile-dining.webp) | [V5 mobile](screenshots/v5/mobile-dining.webp) |
| Gallery | [V4 desktop](screenshots/v4/desktop-gallery.webp) | [V5 desktop](screenshots/v5/desktop-gallery.webp) | [V4 mobile](screenshots/v4/mobile-gallery.webp) | [V5 mobile](screenshots/v5/mobile-gallery.webp) |
| Reviews | [V4 desktop](screenshots/v4/desktop-reviews.webp) | [V5 desktop](screenshots/v5/desktop-reviews.webp) | [V4 mobile](screenshots/v4/mobile-reviews.webp) | [V5 mobile](screenshots/v5/mobile-reviews.webp) |
| Visit | [V4 desktop](screenshots/v4/desktop-location.webp) | [V5 desktop](screenshots/v5/desktop-location.webp) | [V4 mobile](screenshots/v4/mobile-location.webp) | [V5 mobile](screenshots/v5/mobile-location.webp) |
| Footer | [V4 desktop](screenshots/v4/desktop-footer.webp) | [V5 desktop](screenshots/v5/desktop-footer.webp) | [V4 mobile](screenshots/v4/mobile-footer.webp) | [V5 mobile](screenshots/v5/mobile-footer.webp) |
| Dish details | [V4 desktop](screenshots/v4/desktop-dish.webp) | [V5 desktop](screenshots/v5/desktop-dish.webp) | [V4 mobile](screenshots/v4/mobile-dish.webp) | [V5 mobile](screenshots/v5/mobile-dish.webp) |

## Baseline

The detached V4 checkout passed `npm ci`, typecheck, lint and production build. All three emulated browser projects ran against the production build. Of 90 cases, 82 passed, five were intentionally skipped and three failed. Two desktop cases timed out while creating the Chromium context before running their assertions. Both passed on the first Chromium run. The Android local puppet calibration reached its contact-error threshold but missed the target's contact highlight on both runs.

Playwright 1.65.1 installed Chromium 159 and WebKit 27.2. The exact `install --with-deps` command failed at root authentication on this machine. The browser download succeeded. Six missing runtime libraries were supplied to the temporary WebKit browser from signed Debian 13 packages and checked by loading them. All iPhone checks used the actual WebKit engine. The Chromium profiles used SwiftShader for opt-in rendering.

The V4 production release marker returned HTTP 200 and matched the baseline SHA and design. The V4 public smoke script validated that marker and then stopped when the browser rejected the managed proxy's TLS certificate. No V5 production deploy is represented by these results.

## Scope of measurements

Lighthouse uses mobile simulated throttling on the local production build. LCP and CLS are navigation lab values. Real-user INP and field Core Web Vitals require traffic or device instrumentation. The screenshot run exercised every major section and opened a dish dialog on both viewport profiles. It observed zero page exceptions and zero HTTP responses with status 400 or higher. The commercial ordering and review destinations are link-target checks. External Google Maps content is stubbed in the automated activation test. No physical phone was attached.
