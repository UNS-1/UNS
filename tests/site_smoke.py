"""Exercise the site locally, without accounts or a connection to Supabase.

Run after installing Playwright and Chromium: python tests/site_smoke.py
Set UNS_CHROMIUM to use a preinstalled Chromium executable.
"""

import os
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


ROOT = Path(__file__).resolve().parents[1]
DEVICE_SIZES = {
    "desktop": {"width": 1440, "height": 900},
    "tablet": {"width": 820, "height": 1180},
    "phone": {"width": 390, "height": 844},
}
PUBLIC_ROUTES = (
    "landing", "onb", "home", "daily", "feel", "health", "happy", "puzzle",
    "mem", "match", "chess", "five-line", "album", "draw", "story", "people",
    "pets", "wish", "settings", "care", "nurse",
)


class SiteHandler(SimpleHTTPRequestHandler):
    """Serve the repo under the same /UNS/ prefix used by GitHub Pages."""

    def do_GET(self):
        if not self.path.startswith("/UNS/"):
            self.send_error(404)
            return
        self.path = self.path.removeprefix("/UNS")
        super().do_GET()

    def log_message(self, *_):
        pass


def check_site(browser, base):
    context = browser.new_context(
        service_workers="block",
        reduced_motion="reduce",
    )
    # Preserve the site's normal requests for local assets. Nothing can use an
    # external service, even if its JavaScript or deployment config changes.
    origin = urlsplit(base).netloc
    context.route("**/*", lambda route: (
        route.continue_() if urlsplit(route.request.url).netloc == origin else route.abort()
    ))
    page = context.new_page()
    page.set_default_timeout(7000)
    page.set_default_navigation_timeout(40000)
    errors = []
    missing_assets = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def record_asset(response):
        if (urlsplit(response.url).netloc == origin and response.status >= 400
                and response.request.resource_type in {"document", "script", "stylesheet"}):
            missing_assets.append(f"{response.status} {urlsplit(response.url).path}")

    page.on("response", record_asset)
    try:
        for name, size in DEVICE_SIZES.items():
            page.set_viewport_size(size)
            for route in PUBLIC_ROUTES:
                url = base if route == "landing" else f"{base}#{route}"
                page.goto(url, wait_until="domcontentloaded")
                page.wait_for_function("(view) => typeof ST !== 'undefined' && ST.view === view", arg=route)
                expect(page.locator("#app")).to_be_visible()
                assert page.locator("#app").inner_text().strip(), f"{name}: empty {route}"
                assert not errors, f"{name} / {route}: {errors}"
                assert not missing_assets, f"{name} / {route}: {missing_assets}"
                dimensions = page.evaluate("""() => ({
                    width: document.documentElement.clientWidth,
                    content: document.documentElement.scrollWidth
                })""")
                overflow = dimensions["content"] - dimensions["width"]
                if overflow > 2 and route in {"chess", "five-line", "happy"}:
                    raise AssertionError(f"{name} / {route}: {overflow}px of horizontal overflow")
                if overflow > 2:
                    print(f"::warning::{name} / {route}: {overflow}px of horizontal overflow")

                expect(page.locator("#ft-rights")).to_contain_text("جميع الحقوق محفوظة")
                expect(page.locator("#ft-credit")).to_have_text("Developed by shahd hassan")
                if route in {"home","care","nurse"}:
                    page.evaluate("document.fonts.ready")
                    page.locator("#app .uns-guide").click()
                    guide=page.locator("#uns-screen")
                    expect(guide).to_be_visible()
                    frame=guide.bounding_box()
                    footer=guide.locator(".guide-controls").bounding_box()
                    total={"home":10,"care":12,"nurse":9}[route]
                    for step in range(total):
                        expect(guide.locator(".guide-try").first).to_be_enabled()
                        r=guide.bounding_box()
                        f=guide.locator(".guide-controls").bounding_box()
                        assert all(abs(r[k]-frame[k])<=2 for k in ("x","y","width","height")), (name,route,step,"window changed")
                        assert all(abs(f[k]-footer[k])<=2 for k in ("x","y","width","height")), (name,route,step,"footer changed")
                        if step<total-1:
                            guide.locator(".guide-next").click()
                    guide.locator(".guide-prev").click()
                    guide.locator(".guide-close").click()
                    expect(guide).to_have_count(0)
                    assert not errors, f"{name} / {route} guide: {errors}"

            print(f"{name}: {len(PUBLIC_ROUTES)} routes passed")

        # The approved menu must retain the same row dimensions on all pages.
        # A local mock supplies a read-only aggregate without touching live data.
        for device, size in DEVICE_SIZES.items():
            page.set_viewport_size(size)
            for route in ("#landing", "#home", "#care", "#nurse", "feedback.html#community", "feedback.html#private", "inbox.html", "recovery.html", "app.html"):
                page.goto(base if route == "#landing" else f"{base}{route}", wait_until="domcontentloaded")
                page.evaluate("""() => { window.UNSVisits = {
                    current: () => ({total: 57, demo: false}),
                    refresh: async () => window.dispatchEvent(new Event('uns-visit-total'))
                }; }""")
                header = page.locator("#unsMenu") if route.startswith("#") else page.locator("#shared-nav #drawer")
                header.click()
                menu = page.locator("dialog.uns-menu-panel[open]")
                expect(menu).to_be_visible()
                rows = menu.locator(".us-menu-rows > *")
                expect(rows).to_have_count(4)
                expect(menu.locator(".us-swatches button")).to_have_count(5)
                expect(menu.locator(".us-visit-card strong")).to_have_text(re.compile(r"^(٥٧|57)$"))
                assert menu.bounding_box()["width"] <= size["width"] - 22, (device, route, "drawer overflows")
                for row in rows.all():
                    assert abs(row.bounding_box()["height"] - 48) <= 1, (device, route, "inconsistent row size")
                rows.nth(2).click()
                expect(page.locator("html")).to_have_attribute("lang", "en")
                expect(menu.locator(".us-visit-card strong")).to_have_text("57")
                rows.nth(2).click()
                expect(page.locator("html")).to_have_attribute("lang", "ar")
                rows.nth(3).click()
                expect(rows.nth(3)).to_have_attribute("aria-pressed", "true")
                rows.nth(3).click()
                expect(rows.nth(3)).to_have_attribute("aria-pressed", "false")
                menu.locator(".us-swatches button").nth(1).click()
                expect(menu.locator(".us-swatches button").nth(1)).to_have_attribute("aria-pressed", "true")
                menu.locator(".us-swatches button").first.click()
                expect(menu.locator(".us-swatches button").first).to_have_attribute("aria-pressed", "true")
                page.keyboard.press("Escape")
                expect(menu).to_have_count(0)
            print(f"{device}: consistent menus on all sections and standalone pages")

        page.goto(f"{base}#home", wait_until="domcontentloaded")
        page.locator("#unsMenu").click()
        page.locator('[data-do="lang"]').click()
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page.locator("html")).to_have_attribute("dir", "ltr")
        expect(page.locator("#ft-rights")).to_contain_text("All rights reserved")
        expect(page.locator("#ft-credit")).to_have_text("Developed by shahd hassan")
        page.locator('[data-do="lang"]').click()
        page.keyboard.press("Escape")
        expect(page.locator("html")).to_have_attribute("lang", "ar")
        expect(page.locator("html")).to_have_attribute("dir", "rtl")

        page.goto(f"{base}#happy", wait_until="domcontentloaded")
        page.locator('[data-happy-route="chess"]').click()
        expect(page.locator(".duo-chessboard button")).to_have_count(64)
        expect(page.locator('[data-clock="w"]')).to_have_text("10:00")
        page.locator('[data-duo="square"][data-value="e2"]').click()
        page.locator('[data-duo="square"][data-value="e4"]').click()
        expect(page.locator('[data-value="e4"] .duo-piece')).to_have_count(1)
        expect(page.locator('.duo-player[data-active="true"] [data-clock="b"]')).to_have_text(
            re.compile(r"^09:\d{2}$")
        )
        page.locator('[data-book-action="open"]').click()
        expect(page.locator(".duo-book")).to_have_attribute("data-book", "chess")
        page.keyboard.press("Escape")
        expect(page.locator(".duo-book")).not_to_be_visible()

        page.goto(f"{base}#five-line", wait_until="domcontentloaded")
        for column in (0, 8, 1, 8, 2, 8, 3, 8, 4):
            page.locator(f'[data-duo="drop"][data-value="{column}"]').click()
        expect(page.locator('.duo-status[data-state="win"]')).to_contain_text("الأحمر")
        expect(page.locator('[data-win="true"].duo-pocket')).to_have_count(5)
        page.goto(f"{base}#happy")
        page.locator('[data-happy-route="five-line"]').click()
        expect(page.locator(".duo-pocket .duo-disc")).to_have_count(0)

        page.goto(f"{base}app.html", wait_until="domcontentloaded")
        expect(page.locator("#em")).to_be_visible()
        expect(page.locator("#pw")).to_be_visible()
        assert not errors, f"Browser errors: {errors}"
        assert not missing_assets, f"Missing assets: {missing_assets}"
        print("Language switch, chess clock, two games and account sign-in passed")
    finally:
        context.close()


def main():
    handler = partial(SiteHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            base = f"http://127.0.0.1:{server.server_port}/UNS/"
            with sync_playwright() as playwright:
                options = {}
                if os.getenv("UNS_CHROMIUM"):
                    options["executable_path"] = os.environ["UNS_CHROMIUM"]
                browser = playwright.chromium.launch(**options)
                try:
                    check_site(browser, base)
                finally:
                    browser.close()
        finally:
            server.shutdown()
            thread.join()


if __name__ == "__main__":
    main()
