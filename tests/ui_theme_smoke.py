from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import re
from threading import Thread

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def rgb(value: str) -> tuple[int, int, int]:
    channels = re.findall(r"\d+", value)
    assert len(channels) >= 3, value
    return tuple(int(channel) for channel in channels[:3])


def luminance(color: tuple[int, int, int]) -> float:
    channels = []
    for channel in color:
        value = channel / 255
        channels.append(value / 12.92 if value <= 0.03928 else ((value + 0.055) / 1.055) ** 2.4)
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]


def contrast(foreground: str, background: str) -> float:
    values = sorted((luminance(rgb(foreground)), luminance(rgb(background))), reverse=True)
    return (values[0] + 0.05) / (values[1] + 0.05)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *_args) -> None:
        pass


def run() -> None:
    server = ThreadingHTTPServer(
        ("127.0.0.1", 0),
        partial(QuietHandler, directory=str(ROOT)),
    )
    Thread(target=server.serve_forever, daemon=True).start()

    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(headless=True)
            # Measure settled theme colors without sampling a CSS transition.
            page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
            page.add_init_script(
                "if (!localStorage.getItem('spacelab_theme_preference')) localStorage.setItem('spacelab_theme_preference', 'light')"
            )
            page.goto(
                f"http://127.0.0.1:{server.server_port}/index.html?ui=legacy",
                wait_until="domcontentloaded",
            )

            assert page.locator("html").get_attribute("data-theme") == "light"
            assert page.locator("#theme-preference").input_value() == "light"

            page.locator(".editor-account-menu > summary").click()
            page.locator("#theme-preference").select_option("dark")
            page.keyboard.press("Escape")
            assert page.locator("html").get_attribute("data-theme") == "dark"
            assert page.evaluate(
                "localStorage.getItem('spacelab_theme_preference')"
            ) == "dark"

            # Mi espacio must use theme tokens rather than fixed dark surfaces.
            page.evaluate(
                """
                document.querySelector('#landing-view').classList.add('hidden');
                document.querySelector('#app-view').classList.add('hidden');
                document.querySelector('#home-view').classList.remove('hidden');
                """
            )
            page.evaluate(
                """
                async () => {
                    window.SupabaseClient = {
                        getCurrentUser: async () => ({ email: 'docente@example.com' }),
                        getUserProfile: async () => ({ docente: 'Docente Prueba' }),
                        getAiCreditBalance: async () => ({ balance: 150 }),
                        getCommercialPlan: async () => 'teacher'
                    };
                    await window.SpaceLabHome.refresh();
                }
                """
            )
            page.locator('.home-account-menu > summary').click()
            page.locator('[data-home-action="view-plans"]').click()
            plans_dialog = page.locator('#home-plans-dialog')
            assert plans_dialog.is_visible()
            assert plans_dialog.get_attribute('open') is not None
            assert plans_dialog.locator('[data-plan-code]').count() == 4
            assert plans_dialog.locator('[data-plan-code="teacher"]').get_attribute('aria-current') == 'true'
            assert plans_dialog.locator('[data-plan-code="teacher"] .home-plan-status').inner_text() == 'Plan actual'
            assert plans_dialog.get_by_text('En desarrollo', exact=True).count() == 3
            assert 'Comprar' not in plans_dialog.inner_text()

            workspace_styles = {}
            for theme in ("light", "dark"):
                page.evaluate("theme => window.SpaceLabTheme.setPreference(theme)", theme)
                page.wait_for_function(
                    """() => ['.home-empty-sessions', '.home-empty-sessions h3',
                        '.home-empty-sessions p', '.home-plan-card', '.home-plan-card h3',
                        '.home-plan-description'].every(selector =>
                            [...document.querySelector(selector).getAnimations()].every(
                                animation => animation.playState === 'finished'))"""
                )
                workspace_styles[theme] = page.evaluate(
                    """
                    () => {
                        const style = selector => getComputedStyle(document.querySelector(selector));
                        return {
                            page: style('.home-view').backgroundColor,
                            card: style('.home-empty-sessions').backgroundColor,
                            heading: style('.home-empty-sessions h3').color,
                            secondary: style('.home-empty-sessions p').color,
                            border: style('.home-empty-sessions').borderColor,
                            planCard: style('.home-plan-card').backgroundColor,
                            planHeading: style('.home-plan-card h3').color,
                            planCopy: style('.home-plan-description').color
                        };
                    }
                    """
                )

            assert workspace_styles["light"]["card"] != workspace_styles["dark"]["card"], workspace_styles
            assert luminance(rgb(workspace_styles["light"]["card"])) > 0.8, workspace_styles
            assert luminance(rgb(workspace_styles["dark"]["card"])) < 0.03
            for theme in ("light", "dark"):
                styles = workspace_styles[theme]
                assert contrast(styles["heading"], styles["card"]) >= 7
                assert contrast(styles["secondary"], styles["card"]) >= 4.5
                assert styles["border"] != styles["card"]
                assert contrast(styles["planHeading"], styles["planCard"]) >= 7
                assert contrast(styles["planCopy"], styles["planCard"]) >= 4.5

            page.set_viewport_size({"width": 390, "height": 844})
            page.wait_for_function("document.querySelector('#home-view').getBoundingClientRect().width <= innerWidth")
            assert page.locator("#home-view").is_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), page.evaluate(
                """() => ({scrollWidth: document.documentElement.scrollWidth,
                    offenders: [...document.querySelectorAll('body *')]
                        .filter(el => el.getBoundingClientRect().right > innerWidth + 1)
                        .slice(0, 10).map(el => [el.tagName, el.className, el.getBoundingClientRect().right])})"""
            )
            assert plans_dialog.is_visible()
            assert plans_dialog.evaluate("element => element.scrollWidth <= element.clientWidth")
            assert page.locator('.home-plans-grid').evaluate(
                "element => getComputedStyle(element).gridTemplateColumns.split(' ').length === 1"
            )
            page.locator('[data-home-action="close-plans"]').click()
            assert not plans_dialog.is_visible()
            page.set_viewport_size({"width": 1440, "height": 900})
            page.evaluate(
                """
                document.querySelector('#home-view').classList.add('hidden');
                document.querySelector('#app-view').classList.remove('hidden');
                """
            )

            export_menu = page.locator("#export-command-menu")
            assert not export_menu.get_attribute("open")
            page.locator("#export-command-menu > summary").click()
            assert export_menu.get_attribute("open") is not None
            assert page.locator("#btn-export-pdf").is_visible()
            assert page.locator("#btn-export-word").is_visible()

            page.locator('[data-tab="tab-design"]').click()
            advanced = page.locator("#tab-design .form-disclosure")
            advanced.wait_for(state='visible')
            assert advanced.is_visible()
            assert advanced.get_attribute("open") is None
            advanced.locator("summary").click()
            assert advanced.get_attribute("open") is not None
            assert page.locator("#select-design-font-family").is_visible()

            # Imported sessions use upper-case area names and punctuated capacities.
            # Their existing values must remain selectable and survive checkbox edits.
            fixture = json.loads((ROOT / 'tests/fixtures/secundaria-matematica-polya.v1.json').read_text(encoding='utf-8'))
            fixture['id'] = 'fluent-ui-curriculum-smoke'
            page.evaluate('''session => {
                StorageManager.saveSession(session);
                window.appOpenSession(session.id);
            }''', fixture)
            page.locator('[data-tab="tab-propositos"]').click()
            assert page.locator('#input-area').input_value() == 'Matemática'
            assert page.locator('[data-curriculum-competency="1"]').is_checked()
            assert page.locator('[data-curriculum-capacity="1:0"]').is_checked()
            page.locator('[data-curriculum-capacity="1:0"]').uncheck()
            page.wait_for_function('''() => !window.getCurrentSession().proposito.capacidades.some(
                value => value.startsWith('Traduce datos y condiciones'))''')
            page.locator('[data-curriculum-capacity="1:0"]').check()
            page.wait_for_function('''() => window.getCurrentSession().proposito.capacidades.some(
                value => value.startsWith('Traduce datos y condiciones'))''')
            for theme, expected in [('light','rgb(247, 245, 240)'),('dark','rgb(16, 17, 20)')]:
                page.evaluate('theme => window.SpaceLabTheme.setPreference(theme)', theme)
                page.wait_for_function('expected => getComputedStyle(document.body).backgroundColor === expected', arg=expected)
                assert page.locator('#sidebar').bounding_box()['width'] > 1000
            page.set_viewport_size({'width':390,'height':844})
            assert page.locator('#sidebar').evaluate('el => el.scrollWidth <= el.clientWidth')
            assert page.locator('[data-curriculum-capacity="1:0"]').is_checked()
            page.set_viewport_size({'width':1440,'height':900})
            page.keyboard.press('Escape')

            for secondary_page in ("conexion.html", "descargas_landing.html"):
                page.evaluate("localStorage.setItem('spacelab_theme_preference', 'dark')")
                page.goto(
                    f"http://127.0.0.1:{server.server_port}/{secondary_page}",
                    wait_until="domcontentloaded",
                )
                assert page.locator("html").get_attribute("data-theme") == "dark"
                assert page.locator("#theme-preference").input_value() == "dark"
                page.locator("#theme-preference").select_option("light")
                assert page.locator("html").get_attribute("data-theme") == "light"
                assert page.locator("body").evaluate(
                    "element => getComputedStyle(element).backgroundColor !== 'rgb(3, 7, 18)'"
                )

            browser.close()
    finally:
        server.shutdown()
        server.server_close()

    print("ui_theme_smoke.py: OK")


if __name__ == "__main__":
    run()
