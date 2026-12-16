from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args) -> None:
        pass


def run() -> None:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0),
        partial(QuietHandler, directory=str(ROOT)),
    )
    thread = Thread(target=server.serve_forever, daemon=True)
    thread.start()

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            for width, height in ((375, 812), (768, 900), (1024, 800), (1280, 800), (1440, 1000)):
                page = browser.new_page(viewport={"width": width, "height": height})
                page_errors: list[str] = []
                page.on("pageerror", lambda error: page_errors.append(str(error)))
                response = page.goto(
                    f"http://127.0.0.1:{server.server_port}/index.html?ui=legacy",
                    wait_until="domcontentloaded",
                )
                page.wait_for_timeout(400)

                assert response and response.status == 200
                assert not page_errors
                assert page.locator(".sidebar-tab").count() == 6
                assert page.locator('[data-tab="tab-design"]').count() == 1
                assert page.locator('[data-tab="tab-fichas"]').count() == 1
                assert page.evaluate(
                    "document.documentElement.scrollWidth <= window.innerWidth"
                )
                assert not page.locator("#sidebar").evaluate(
                    "element => element.classList.contains('open')"
                )
                rail_width = page.locator("#workflow-rail").evaluate(
                    "element => element.getBoundingClientRect().width"
                )
                expected_rail_width = 204 if width > 1100 else (58 if width <= 560 else 68)
                assert rail_width == expected_rail_width
                assert page.locator("#preview-area").evaluate(
                    "element => element.getBoundingClientRect().left >= 58"
                )
                hierarchy_colors = page.evaluate("""() => {
                    const styles = getComputedStyle(document.documentElement);
                    return ['--color-background', '--color-card', '--color-card-surface', '--color-elevated', '--color-popover']
                        .map(token => styles.getPropertyValue(token).trim());
                }""")
                assert hierarchy_colors[0] in ('#F7F8FC', '#000000')
                if width > 1100:
                    assert page.evaluate("""() => {
                        const context = document.querySelector('.editor-context').getBoundingClientRect();
                        const modes = document.querySelector('.editor-mode-switch').getBoundingClientRect();
                        const commands = document.querySelector('.editor-commands').getBoundingClientRect();
                        return context.right <= modes.left && modes.right <= commands.left;
                    }""")

                page.click('[data-tab="tab-ai"]')
                page.wait_for_timeout(250)
                assert page.locator("#sidebar").evaluate(
                    "element => element.classList.contains('open')"
                )
                assert page.locator("#btn-menu-mobile").get_attribute(
                    "aria-expanded"
                ) == "true"
                first_tab = page.locator('.sidebar-tab[data-tab="tab-ai"]')
                assert page.locator("#workflow-rail").evaluate(
                    f"element => element.getBoundingClientRect().width === {expected_rail_width}"
                )
                tab_copy_visibility = first_tab.locator(".tab-copy").evaluate(
                    "element => getComputedStyle(element).visibility"
                )
                assert tab_copy_visibility == ("visible" if width > 1100 else "hidden")
                assert page.locator("#btn-generate").is_visible()
                drawer_surfaces = page.evaluate("""() => [
                    getComputedStyle(document.querySelector('.session-form')).backgroundColor,
                    getComputedStyle(document.querySelector('.ai-model-card')).backgroundColor,
                    getComputedStyle(document.querySelector('.form-select')).backgroundColor
                ]""")
                assert all(surface != 'rgba(0, 0, 0, 0)' for surface in drawer_surfaces)
                assert page.locator("#btn-generate").evaluate(
                    "element => element.getBoundingClientRect().bottom <= window.innerHeight"
                )

                # All sections remain in the scroll flow, and the mouse wheel
                # advances the navigation without activating a sidebar button.
                assert page.locator('#session-form > .tab-pane:visible').count() == 6
                positions = page.locator('#session-form > .tab-pane').evaluate_all(
                    'sections => sections.map(section => section.getBoundingClientRect().top)'
                )
                assert positions == sorted(set(positions))
                form_bounds = page.locator('#session-form').bounding_box()
                data_top = page.locator('#tab-general').bounding_box()['y']
                page.mouse.move(form_bounds['x'] + form_bounds['width'] / 2, form_bounds['y'] + 80)
                page.mouse.wheel(0, max(100, data_top - form_bounds['y'] - 35))
                page.wait_for_function("document.querySelector('[data-tab=\"tab-general\"]').getAttribute('aria-current') === 'step'")

                first_tab.focus()
                first_tab.press("ArrowDown")
                page.wait_for_timeout(50)
                assert page.locator('[data-tab="tab-general"]').get_attribute(
                    "aria-current"
                ) == "step"
                first_state = first_tab.locator(".tab-state").text_content()
                assert first_state == "Visitado", (width, first_state)

                page.locator('#input-docente').fill('Docente de prueba')

                assert page.locator("#chatbot-container").evaluate(
                    "element => { const s = getComputedStyle(element); return s.display !== 'none' && s.visibility !== 'hidden' && element.getBoundingClientRect().width > 0; }"
                )
                page.click('[data-tab="tab-design"]')
                assert page.locator("#tab-design").is_visible()
                assert page.locator('[data-tab="tab-design"]').get_attribute(
                    "aria-current"
                ) == "step"
                assert page.locator('#input-docente').input_value() == 'Docente de prueba'

                page.click("#btn-close-sidebar")
                page.wait_for_timeout(220)
                assert not page.locator("#sidebar").evaluate(
                    "element => element.classList.contains('open')"
                )
                assert page.locator("#btn-menu-mobile").get_attribute(
                    "aria-expanded"
                ) == "false"

                page.click("#btn-toggle-rail")
                page.wait_for_timeout(200)
                assert page.locator("#btn-toggle-rail").get_attribute(
                    "aria-expanded"
                ) == "true"
                assert page.locator("#workflow-rail").evaluate(
                    "element => element.getBoundingClientRect().width > 150"
                )

                page.close()
            browser.close()
    finally:
        server.shutdown()
        server.server_close()

    print("ui_smoke.py: OK (375, 768, 1024, 1280 y 1440 px)")


if __name__ == "__main__":
    run()
