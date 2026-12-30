from pathlib import Path
import sys

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


def launch_browser(playwright):
    try:
        return playwright.chromium.launch(headless=True)
    except Exception:
        candidates = [
            Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe"),
            Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
            Path(r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"),
        ]
        for executable in candidates:
            if executable.exists():
                return playwright.chromium.launch(headless=True, executable_path=str(executable))
        raise


def run() -> None:
    with sync_playwright() as playwright:
        browser = launch_browser(playwright)
        page = browser.new_page()
        page.set_content("<!doctype html><html><body></body></html>")
        page.add_script_tag(path=str(ROOT / "js" / "sanitizer.js"))

        result = page.evaluate(
            """
            () => {
                const payload = `
                    <script>window.pwned = true</script>
                    <iframe srcdoc="bad"></iframe>
                    <div onclick="window.pwned=true" style="color:red;background:url(javascript:bad)">
                        <img src="x" onerror="window.pwned=true">
                        <table><tbody><tr><td data-key="criterio" contenteditable="true">Contenido</td></tr></tbody></table>
                    </div>`;
                const session = SpaceLabSanitizer.sanitizeSessionHTML(payload);
                const fragment = SpaceLabSanitizer.sanitizeFragment(
                    '<strong>Seguro</strong><img src=x onerror=alert(1)><object>mal</object>'
                );
                const criteria = SpaceLabSanitizer.sanitizeCriteria(
                    '<li onclick=alert(1)>Primero</li><li><img src=x onerror=alert(1)>Segundo</li>'
                );
                return { session, fragment, criteria, pwned: window.pwned === true };
            }
            """
        )
        sanitizer_edge = page.evaluate(
            """
            () => {
                const html = SpaceLabSanitizer.sanitizeSessionHTML(
                    '<div id="location" style="po/**/sition: fixed; z-index: 9999; color: red">ok</div>' +
                    '<div id="official-header-logos-list"><img id="header-logo-left" src="https://example.com/a.png"></div>'
                );
                return html;
            }
            """
        )
        assert 'id="location"' not in sanitizer_edge
        assert 'position' not in sanitizer_edge.lower()
        assert 'z-index' not in sanitizer_edge.lower()
        assert 'color: red' in sanitizer_edge.lower()
        assert 'id="official-header-logos-list"' in sanitizer_edge
        assert 'id="header-logo-left"' in sanitizer_edge

        page.set_content(
            '<!doctype html><html><body><div id="official-header-logos-list">'
            '<img id="header-logo-left" src="assets/logo.png"></div></body></html>'
        )
        page.evaluate(
            """
            () => {
                window.warnings = [];
                window.Toast = { warning: m => window.warnings.push(m), success: () => {} };
            }
            """
        )
        page.add_script_tag(path=str(ROOT / "js" / "controllers" / "design-controller.js"))
        logo_check = page.evaluate(
            """
            async () => {
                const controller = window.SpaceLabDesignController.create({
                    state: {}, dom: {}, saveCurrentState: () => {},
                    getOrCreateResizeHandle: () => null, hideResizeHandle: () => {},
                    openLogosGalleryModal: () => {}, swapLogos: () => {}
                });
                controller.addLogoToHeader('javascript:alert(1)');
                await controller.applyLogoToDocument('javascript:alert(1)', 'header-logo-left');
                return {
                    count: document.querySelectorAll('#official-header-logos-list img').length,
                    src: document.getElementById('header-logo-left').getAttribute('src'),
                    warnings: window.warnings.length
                };
            }
            """
        )
        assert logo_check["count"] == 1
        assert logo_check["src"] == "assets/logo.png"
        assert logo_check["warnings"] >= 2
        browser.close()

    forbidden = ("<script", "<iframe", "<object", "onerror", "onclick", "javascript:")
    assert not result["pwned"]
    assert all(token not in result["session"].lower() for token in forbidden)
    assert "<table>" in result["session"]
    assert 'contenteditable="true"' in result["session"]
    assert 'data-key="criterio"' in result["session"]
    assert all(token not in result["fragment"].lower() for token in forbidden)
    assert result["criteria"].count("<li>") == 2
    assert all(token not in result["criteria"].lower() for token in forbidden)

    admin_source = (ROOT / "react-ui/src/admin/main.tsx").read_text(encoding="utf-8")
    admin_html = (ROOT / "admin.html").read_text(encoding="utf-8")
    assert "dangerouslySetInnerHTML" not in admin_source
    assert "sessionData.htmlContent" not in admin_source
    assert "js/admin.js" not in admin_html
    assert "assets/react-admin/admin.js" in admin_html
    assert "getClient" in admin_source

    # Block 4 regressions: no inline handlers in logo DOM, KaTeX untrusted, no PII names.
    design = (ROOT / "js/controllers/design-controller.js").read_text(encoding="utf-8")
    assert "onerror=" not in design and "onclick=" not in design
    assert "sanitizeLogoUrl" in design
    assert "trust: false" in (ROOT / "js/app.js").read_text(encoding="utf-8")
    templates = (ROOT / "js/templates.js").read_text(encoding="utf-8")
    assert "Silvia Carrasco" not in templates and "ACOSTA MURGA" not in templates
    assert "Libro de cr?ditos" not in admin_source and "Cr?ditos disponibles" not in admin_source
    sanitizer = (ROOT / "js/sanitizer.js").read_text(encoding="utf-8")
    assert "SAFE_SESSION_ID" in sanitizer and "removeProperty('z-index')" in sanitizer

    print("frontend_security.py: OK")


if __name__ == "__main__":
    try:
        run()
    except Exception as exc:
        print(f"frontend_security.py: FAILED: {exc}", file=sys.stderr)
        raise
