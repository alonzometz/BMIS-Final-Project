"""Run against the static entry point with Python Playwright and local Chromium."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect


def check(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.evaluate("localStorage.setItem('portalGM', '{broken')")
    page.reload()
    assert page.evaluate("localStorage.getItem('portalGM.recovery')") == "{broken"
    expect(page.locator("tbody tr")).to_have_count(15)
    table = page.locator(".player-table")
    assert table.evaluate("e => e.scrollWidth <= e.clientWidth")
    page.get_by_role("button", name="More stats").click()
    expect(page.get_by_text("HOMETOWN", exact=True)).to_be_visible()
    page.get_by_role("button", name="Compare", exact=True).click()
    matchup = page.locator(".matchup")
    expect(matchup.get_by_text("Tie", exact=True)).to_have_count(6)
    page.get_by_role("button", name="Sim to Next Year").click()
    page.get_by_role("button", name="Advance season").click()
    page.get_by_role("button", name="Starting five").click()
    choices = page.get_by_role("checkbox")
    for i in range(5):
        choices.nth(i).check()
    expect(choices.nth(5)).to_be_disabled()
    first = choices.first.locator("..").inner_text().splitlines()[0].strip()
    page.get_by_role("button", name="Save starters").click()
    page.reload()
    expect(page.get_by_role("button", name="Starting five (5/5)")).to_be_visible()
    page.get_by_role("button", name="Add Players").click()
    player = page.locator(".player").first.inner_text().split("#")[0].strip()
    page.get_by_role("textbox").fill(player)
    page.get_by_role("button", name="+ Add", exact=True).first.click()
    expect(page.get_by_role("button", name="On roster").first).to_be_disabled()
    page.get_by_role("button", name="View Roster").click()
    page.get_by_role("textbox").fill(player)
    expect(page.locator("tbody tr")).to_have_count(1)
    page.get_by_role("textbox").fill(first)
    page.get_by_role("button", name="Drop", exact=True).first.click()
    expect(page.get_by_role("textbox")).to_have_value(first.lower())
    expect(page.get_by_role("button", name="Starting five (4/5)")).to_be_visible()
    page.get_by_role("button", name="Departures").click()
    page.get_by_role("dialog").locator("p").filter(has_text=first).get_by_role("button").click()
    page.get_by_role("button", name="Save roster").click()
    expect(page.get_by_text("Saved 1", exact=True)).to_be_visible()
    expect(page.get_by_text("Arrivals (1)", exact=True)).to_be_visible()
    expect(page.get_by_text("Position depth", exact=True)).to_be_visible()
    expect(matchup.get_by_text("2027–28 plan")).to_be_visible()
    assert matchup.evaluate("table => table.getBoundingClientRect().right <= innerWidth")
    for index, row in enumerate(matchup.locator("tbody tr").all()):
        cells = row.locator("td")
        before, after = [float(text.split()[0]) for text in cells.all_inner_texts()]
        if before == after:
            expect(row.get_by_text("Tie")).to_be_visible()
        else:
            winner = (min if index == 5 else max)(before, after)
            expect(cells.nth(int(after == winner))).to_contain_text(f"Leads by {abs(after-before):.1f}")
    page.get_by_role("button", name="My Roster").click()
    page.get_by_role("button", name="Reset season").click()
    page.get_by_role("dialog").get_by_role("button", name="Reset season").click()
    page.get_by_role("button", name="Sim to Next Year").click()
    for checkbox in page.get_by_role("checkbox").all():
        checkbox.check()
    page.get_by_role("button", name="Advance season").click()
    page.get_by_role("button", name="Compare", exact=True).click()
    expect(matchup.get_by_text("No data", exact=True)).to_have_count(6)
    expect(matchup.locator(".winner")).to_have_count(0)
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
            for width in (375, 1280):
                check(browser, f"http://127.0.0.1:{server.server_port}/", width)
                print(f"Passed roster flow at {width}px")
