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
    page.get_by_text("Saved 1", exact=True).click()
    expect(page.get_by_text("Starter", exact=True)).to_have_count(4)
    page.get_by_role("button", name="Close").click()
    page.get_by_role("button", name="Advanced", exact=True).click()
    expect(matchup.get_by_text("Per 40 min")).to_be_visible()
    page.get_by_role("button", name="My Roster", exact=True).click()
    page.get_by_role("button", name="Reset season").click()
    page.get_by_role("dialog").get_by_role("button", name="Reset season").click()
    page.get_by_role("button", name="Sim to Next Year").click()
    for checkbox in page.get_by_role("checkbox").all():
        checkbox.check()
    page.get_by_role("button", name="Advance season").click()
    page.get_by_role("button", name="Compare", exact=True).click()
    expect(matchup.get_by_text("No data", exact=True)).to_have_count(6)
    expect(matchup.locator(".winner")).to_have_count(0)
    page.reload()
    page.get_by_role("button", name="Compare", exact=True).click()
    page.get_by_text("Saved 1", exact=True).click()
    expect(page.get_by_text("Starter", exact=True)).to_have_count(4)
    page.get_by_role("button", name="Close").click()
    page.get_by_role("button", name="Past seasons").click()
    left = page.get_by_label("Left season")
    right = page.get_by_label("Right season")
    expect(left).to_have_value("2024-25")
    expect(right).to_have_value("2025-26")
    expect(matchup.locator("tbody td").first).to_contain_text("83.2")
    matchup.get_by_role("button").first.click()
    expect(page.get_by_text("Cooper Flagg", exact=True)).to_be_visible()
    page.get_by_role("button", name="Close").click()
    left.select_option("2023-24")
    right.select_option("2024-25")
    page.get_by_role("button", name="Advanced", exact=True).click()
    for label, value in [("eFG%", "57.9"), ("TS%", "61.9"), ("AST/TO", "1.82")]:
        row = matchup.locator("tbody tr").filter(has_text=label)
        expect(row.locator("td").last).to_contain_text(value)
    assert matchup.evaluate("table => table.scrollWidth <= table.clientWidth + 1")
    right.select_option("2023-24")
    expect(matchup.get_by_text("Tie", exact=True)).to_have_count(3)
    page.get_by_role("button", name="Basic", exact=True).click()
    expect(matchup.get_by_text("Tie", exact=True)).to_have_count(6)
    assert page.evaluate("ratio(5, 0)") is None
    page.get_by_role("button", name="All Teams").click()
    page.get_by_role("textbox").fill("Gonzaga")
    page.locator(".team").first.click()
    page.get_by_role("button", name="Compare", exact=True).click()
    page.get_by_role("button", name="Past seasons").click()
    matchup.get_by_role("button").first.click()
    expect(page.get_by_text("Graham Ike", exact=True)).to_be_visible()
    page.get_by_role("button", name="Close").click()
    totals = matchup.locator("tbody").inner_text()
    matchup.get_by_role("button").last.click()
    roster = page.locator(".season-list tbody tr")
    expect(roster).to_have_count(16)
    expect(roster.filter(has_text="Alonzo Metz").locator("td")).to_have_text(["Alonzo Metz", "0", "—", "—", "—"])
    page.get_by_role("button", name="Played (14)").click()
    expect(roster).to_have_count(14)
    expect(roster.filter(has_text="Alonzo Metz")).to_have_count(0)
    page.get_by_role("button", name="Full roster (16)").click()
    expect(roster).to_have_count(16)
    page.get_by_role("button", name="Close").click()
    assert matchup.locator("tbody").inner_text() == totals
    page.get_by_role("button", name="All Teams").click()
    page.get_by_role("textbox").fill("Abilene")
    page.locator(".team").first.click()
    page.get_by_role("button", name="Compare", exact=True).click()
    page.get_by_role("button", name="Past seasons").click()
    expect(page.get_by_text("Past seasons are unavailable", exact=False)).to_be_visible()
    assert not errors, errors
    page.close()



def check_league(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    page.set_default_timeout(5000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)

    def click(name):
        page.get_by_role("button", name=name, exact=True).click()

    def choose(name):
        click("All Teams")
        page.get_by_role("textbox").fill(name)
        page.locator(".team").first.click()

    choose("Gonzaga")
    totals = page.locator(".team-summary .totals b")
    expect(totals).to_have_count(6)
    footer = page.locator(".roster-footer .totals b")
    expect(footer).to_have_text(totals.all_text_contents())
    page.get_by_role("textbox").fill("Davis Fogle")
    expect(page.locator("tbody tr")).to_have_count(1)
    expect(footer).to_have_text(totals.all_text_contents())
    page.get_by_role("textbox").fill("")
    assert totals.all_text_contents() == page.evaluate("""[10,11,12,13,14,15].map(k =>
        s.roster.reduce((sum,id) => sum + Number(P[id][k] || 0),0).toFixed(1))""")
    expect(page.locator("#plan")).to_contain_text("#25 of 365")
    click("Depth Chart")
    first = page.evaluate("s.depth.slots[0]")
    slots = page.locator(".slot button")
    slots.first.click()
    slots.nth(1).click()
    assert page.evaluate("s.depth.slots[5]") == first
    click("Auto lineup")
    click("My Roster")
    click("Sim to Next Year")
    click("Advance season")
    assert page.evaluate("""schools.every(id => db[id].sim &&
      JSON.stringify(db[id].roster) === JSON.stringify(originals[id].filter(key => P[key][4] !== 'SR')))""")
    expect(page.locator("#plan")).to_contain_text("#42 of 364")
    assert page.evaluate("""standings({...originals, [team]:s.roster})[team].rank !== league[team].rank""")
    choose("Duke Blue")
    page.reload()
    expect(page.locator(".hero")).to_contain_text("2027–28")
    assert page.evaluate("s.roster.every(id => P[id][4] !== 'SR')")
    click("Reset season")
    page.get_by_role("dialog").get_by_role("button", name="Reset season").click()
    assert page.evaluate("schools.every(id => !db[id].sim && db[id].roster.length === originals[id].length)")
    choose("Gonzaga")
    click("Sim to Next Year")
    page.get_by_role("checkbox", name="Braden Huff", exact=False).uncheck()
    page.get_by_role("checkbox", name="Davis Fogle", exact=False).check()
    click("Advance season")
    assert page.evaluate("""s.roster.some(id => P[id][1] === 'Braden Huff') &&
                           !s.roster.some(id => P[id][1] === 'Davis Fogle')""")
    # Create an explicit depth need using real roster actions.
    for name in page.evaluate("s.roster.filter(id => P[id][3]?.includes('G')).map(id => P[id][1])"):
        page.get_by_role("textbox").fill(name)
        click("Drop")
    click("Add Players")
    click("Fits only")
    page.locator('.filters input[name="19"]').fill("70")
    expect(page.locator(".needs")).to_contain_text("Guards")
    page.get_by_label("Filter", exact=True).select_option("G")
    candidate = page.locator("tbody tr").first
    expect(candidate.locator(".fit")).to_contain_text("Guards")
    assert candidate.evaluate("row => row.lastElementChild.getBoundingClientRect().right <= innerWidth")
    player_id = candidate.evaluate("row => row.getAttribute('onclick').split(\"'\")[1]")
    expected_ppg = page.evaluate("id => (rosterTotal(s.roster,10) + Number(P[id][10])).toFixed(1)", player_id)
    before = page.evaluate("id => [league[team],league[P[id][0]]]", player_id)
    candidate.get_by_role("button", name="+ Add").click()
    expect(page.get_by_role("button", name="On roster").first).to_be_disabled()
    assert page.evaluate("""id => owners.get(id) === team && !db[P[id][0]].roster.includes(id)
        && schools.filter(k => db[k].roster.includes(id)).length === 1""", player_id)
    after = page.evaluate("id => [league[team],league[P[id][0]]]", player_id)
    assert before[0]["rank"] != after[0]["rank"] and before[1]["score"] != after[1]["score"], (before, after)
    page.reload()
    expect(totals.first).to_have_text(expected_ppg)
    expect(footer).to_have_text(totals.all_text_contents())
    click("All Teams")
    expect(page.locator(".team .totals")).to_have_count(365)
    page.get_by_role("textbox").fill("Gonzaga")
    expect(page.locator(".team .totals b").first).to_have_text(expected_ppg)
    page.locator(".team").first.click()
    assert page.evaluate("id => [league[team],league[P[id][0]]]", player_id) == after
    click("Compare")
    expect(page.locator(".track")).to_have_count(12)
    assert page.evaluate("""strength([])[0] === null && temper(90, 1) < temper(90, 100) &&
        standings({a:s.roster,b:s.roster}).b.rank === 1""")
    # Import a pre-league simulation and a roster-only saved comparison.
    page.evaluate("""localStorage.portalGM = JSON.stringify({team:'2250',2250:{
      sim:true, roster:originals[2250].concat(originals[150][0]), saved:[originals[2250]]}})""")
    page.reload()
    assert page.evaluate("""s.saved[0].roster.length === originals[2250].length &&
      owners.get(originals[150][0]) === team && !db[150].roster.includes(originals[150][0])""")
    assert not errors, errors
    page.close()



def check_scouting(browser, url, width):
    page = browser.new_page(viewport={"width": width, "height": 850}, has_touch=width < 600)
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    page.get_by_role("button", name="Depth Chart", exact=True).click()
    court = page.locator(".floor")
    expect(court.locator("button")).to_have_count(5)
    assert court.evaluate("el => el.getBoundingClientRect().right <= innerWidth")
    first = page.evaluate("s.depth.slots[5]")
    reserve = page.locator('.subs [data-slot="5"]')
    starter = court.locator('[data-slot="0"]')
    if width < 600:
        reserve.tap()
        starter.tap()
    else:
        reserve.drag_to(starter)
    assert page.evaluate("s.depth.slots[0]") == first
    assert page.locator(".court-side .totals b").first.inner_text() == page.evaluate(
        "rosterTotal(s.depth.slots.slice(0,5),10).toFixed(1)")
    page.get_by_role("button", name="Transfer Portal", exact=True).click()
    page.locator(".board-link").click()
    page.get_by_label("Board name").fill("Top guards")
    page.get_by_role("button", name="Create", exact=True).click()
    page.get_by_role("button", name="Close").click()
    page.get_by_role("combobox", name="Transfer likelihood").select_option("Low")
    assert page.evaluate("""contextAdjustment(82,81,28,10) === 2 &&
        contextAdjustment(82,81,10,10) === 0 &&
        contextAdjustment(89,81,28,10) === 0 &&
        contextAdjustment(82,75,28,10) === 0 &&
        contextAdjustment(92,75,28,10) === -2 &&
        Object.keys(scores).some(id => conferenceStrength.get(T[P[id][0]][1]) < 77 && scores[id].ovr >= 90)""")
    for player in ("Quentin Coleman", "Tyler Tanner"):
        page.get_by_role("textbox").fill(player)
        expect(page.locator(".signal")).to_contain_text("Low transfer likelihood")
        page.get_by_role("button", name="Favorite " + player).click()
    page.reload()
    page.get_by_role("button", name="Transfer Portal", exact=True).click()
    page.locator(".board-link").click()
    dialog = page.get_by_role("dialog")
    expect(dialog.locator(".prospect-row")).to_have_count(2)
    dialog.get_by_role("button", name="Compare player", exact=True).first.click()
    dialog.get_by_role("button", name="Compare now", exact=True).click()
    expect(dialog.locator(".player-chart tbody tr")).to_have_count(13)
    expect(dialog).to_contain_text("Quentin Coleman")
    expect(dialog).to_contain_text("Tyler Tanner")
    assert dialog.evaluate("el => el.scrollWidth <= el.clientWidth")
    dialog.locator(".board-link").click()
    dialog.get_by_role("button", name="Remove Tyler Tanner").click()
    expect(dialog.locator(".prospect-row")).to_have_count(1)
    dialog.get_by_label("Recruiting board").select_option("0")
    expect(dialog.locator(".prospect-row")).to_have_count(0)
    assert not errors, errors
    page.close()


if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SimpleHTTPRequestHandler, directory=root)) as server:
        Thread(target=server.serve_forever, daemon=True).start()
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch(executable_path=os.getenv("CHROMIUM", "/usr/bin/chromium"))
            for width in (375, 1280):
                check_scouting(browser, f"http://127.0.0.1:{server.server_port}/", width)
                check_league(browser, f"http://127.0.0.1:{server.server_port}/", width)
                check(browser, f"http://127.0.0.1:{server.server_port}/", width)
                print(f"Passed roster flow at {width}px")
