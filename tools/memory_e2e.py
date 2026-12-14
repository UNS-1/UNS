"""Exercise the memory game in desktop and mobile Chromium."""
import os
from playwright.sync_api import expect, sync_playwright

URL=os.environ.get('UNS_URL','http://127.0.0.1:3010/#mem')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']

with sync_playwright() as playwright:
    browser=playwright.chromium.launch(**launch)
    for width in (320,390,1180):
        page=browser.new_page(viewport={'width':width,'height':870},has_touch=width<700,
                              ignore_https_errors=URL.startswith('https:'))
        errors=[]
        page.on('pageerror',lambda error: errors.append(str(error)))
        page.goto(URL)
        levels=page.locator('[data-mem-level]')
        cards=page.locator('[data-mem-card]')
        expect(levels).to_have_count(6)
        levels.nth(5).click()
        expect(cards).to_have_count(24)
        assert page.evaluate('document.documentElement.scrollWidth===innerWidth')
        assert cards.first.bounding_box()['width']>=44
        levels.first.click()
        expect(cards).to_have_count(6)
        deck=page.evaluate('G.c.slice()')
        different=next(i for i,id in enumerate(deck) if id!=deck[0])
        card=cards.first
        assert ' · ' in card.get_attribute('aria-label')
        card.focus()
        card.press('ArrowLeft')
        expect(cards.nth(1)).to_be_focused()
        card.click()
        expect(card).to_have_class('mem-card is-open')
        page.wait_for_function('document.querySelector(".mem-card.is-open img").naturalWidth===224')
        cards.nth(different).click()
        expect(page.locator('.mem-card.is-open')).to_have_count(2)
        expect(page.locator('#mem-moves')).to_have_text('١')
        expect(card).to_have_class('mem-card')
        expect(page.locator('.mem-card.is-open')).to_have_count(0)
        deck=page.evaluate('G.c.slice()')
        groups={id:[i for i,entry in enumerate(deck) if entry==id] for id in set(deck)}
        for order,(first,second) in enumerate(groups.values(),1):
            cards.nth(first).click()
            cards.nth(second).click()
            expect(page.locator('.mem-card.is-matched')).to_have_count(order*2)
            expect(page.locator('#mem-progress')).to_have_js_property('value',order)
        expect(page.locator('#mem-done')).to_be_visible()
        expect(page.locator('.mem-finish .pz-celebration-star svg')).to_be_visible()
        expect(page.locator('.mem-finish .pz-burst')).to_have_count(3)
        page.locator('.mem-finish button').click()
        expect(page.locator('#mem-progress')).to_have_js_property('value',0)
        assert set(page.evaluate('G.c'))!=set(deck)
        reduced=page.locator('#rm')
        reduced.click()
        expect(page.locator('.mem-turn').first).to_have_css('transition-duration','0s')
        english=page.locator('#lg')
        english.click()
        expect(page.locator('#mem-title')).to_have_text('Memory Cards')
        assert not errors,errors
        print(f'{width}px: six levels, keyboard, picture flip, mismatch, matches, celebration, restart and reduced motion passed.')
