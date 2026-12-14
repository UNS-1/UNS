"""Check navigation, legacy sticker counts, and the illustrated collection."""
import os
from playwright.sync_api import expect, sync_playwright

url=os.environ.get('UNS_URL','http://127.0.0.1:3010/#jour')
launch={'args':['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path']=os.environ['PW_CHROME']

with sync_playwright() as p:
    browser=p.chromium.launch(**launch)
    page=browser.new_page(viewport={'width':390,'height':800},ignore_https_errors=url.startswith('https:'))
    errors=[]
    page.on('pageerror',lambda error: errors.append(str(error)))
    page.goto(url)
    page.evaluate("""()=>{
        localStorage.setItem('uns_sk_'+psKey().slice(7),JSON.stringify({c1:2,e8:1}));
        D.stkk=null;
        R();
    }""")
    expect(page.locator('[data-sticker="c1"]')).to_have_class('stk is-owned')
    expect(page.locator('[data-sticker="c1"] .stk-qty')).to_have_text('×٢')
    expect(page.locator('[data-sticker="e8"]')).to_have_class('stk is-owned')
    expect(page.locator('[data-sticker]')).to_have_count(45)
    expect(page.locator('.stk-e')).to_have_count(40)
    expect(page.locator('.stk-mystery')).to_have_count(5)
    for route in ('mem','match','puzzle','album','draw','story','star'):
        page.evaluate('route=>go(route)',route)
        expect(page.locator('.game-back')).to_be_visible()
        expect(page.locator('.game-jour')).to_be_visible()
        page.locator('.game-jour').click()
        expect(page.locator('.stk-album')).to_be_visible()
        page.locator('.game-back').click()
        assert page.evaluate('ST.view')=='happy'
    page.evaluate("go('puzzle'); startPz()")
    expect(page.locator('.game-back')).to_be_visible()
    page.locator('.game-back').click()
    assert page.evaluate('ST.view')=='happy'
    page.evaluate("go('album');paintOpen('sailboat')")
    expect(page.locator('.game-back')).to_be_visible()
    page.locator('.game-jour').click()
    expect(page.locator('.stk-album')).to_be_visible()
    assert not errors,errors
    print('All games and editors return to the games menu or My Journey, and legacy stickers keep their ownership and counts.')
