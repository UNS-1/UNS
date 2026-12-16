"""Check My Health with Chromium. Serve the site and set UNS_URL to its index.html."""
import os

from playwright.sync_api import expect, sync_playwright

URL = os.environ.get('UNS_URL', 'http://localhost:8765/index.html')
AGES = ('7-8', '9-10', '11-12')
CHARACTERS = ('boy', 'girl')
FRONT = {'head': 1, 'chest': 1, 'stomach': 1, 'arms': 2, 'legs': 2}
BACK = {'head': 1, 'back': 1, 'arms': 2, 'legs': 2}
# Garment waist boundaries read independently from the front illustrations, in the 200 × 400 canvas.
WAIST = {'7-8': {'boy': 215, 'girl': 190}, '9-10': {'boy': 217, 'girl': 187},
         '11-12': {'boy': 213, 'girl': 155}}


def target(page, key):
    return page.locator(f'.health-journal [data-hj-focus="{key}"]')


def tap(page, locator, mobile):
    locator.tap() if mobile else locator.click()


def check_art(page, age, character, side, zones):
    image = page.locator('.hj-zone-art image').first
    expect(image).to_have_attribute('href', f'health-art/map-{age}-{character}-{side}.webp')
    expect(page.locator('.hj-zone-art .hj-figure-clothes')).to_have_attribute(
        'href', f'health-art/map-{age}-{character}-{side}-clothes.webp')
    counts = page.locator('.hj-zone-figure [data-zone]').evaluate_all(
        """pins => pins.reduce((counts, pin) => {
          counts[pin.dataset.zone] = (counts[pin.dataset.zone] || 0) + 1;
          return counts;
        }, {})""")
    assert counts == zones, counts
    # Assert that every pin is on an opaque part of this actual artwork.
    assert page.locator('.hj-zone-figure').evaluate("""async figure => {
      const canvas = document.createElement('canvas');
      canvas.width = 200; canvas.height = 400;
      const ctx = canvas.getContext('2d');
      for (const artwork of figure.querySelectorAll('image')) {
        const img = new Image();
        img.src = artwork.getAttribute('href');
        await img.decode();
        ctx.drawImage(img, 0, 0, 200, 400);
      }
      return [...figure.querySelectorAll('[data-zone]')].every(pin => {
        const x = parseFloat(pin.style.getPropertyValue('--pin-x')) * 2;
        const y = parseFloat(pin.style.getPropertyValue('--pin-y')) * 4;
        return ctx.getImageData(x, y, 1, 1).data[3] > 220;
      });
    }""")
    if side == 'front':
        def y(area):
            return target(page, f'zone-pin-{area}-0').evaluate(
                "pin => parseFloat(pin.style.getPropertyValue('--pin-y')) * 4")
        assert y('head') < y('chest') < y('stomach') < y('legs')
        assert y('chest') + 25 <= y('stomach') < WAIST[age][character]


def verify_overlap(page, mobile):
    # The selected abdomen button is stacked over its neighbour's touch area.
    # Tap the overlap on the chest side of the midpoint.
    stomach = target(page, 'zone-pin-stomach-0')
    stomach.scroll_into_view_if_needed()
    chest_rect = target(page, 'zone-pin-chest-0').bounding_box()
    belly_rect = stomach.bounding_box()
    x = chest_rect['x'] + chest_rect['width'] / 2
    y = (chest_rect['y'] + belly_rect['y']) / 2 + chest_rect['height'] / 2 - 1
    if belly_rect['y'] < y < chest_rect['y'] + chest_rect['height']:
        assert page.evaluate("([x,y]) => document.elementFromPoint(x,y).closest('[data-zone]').dataset.zone", [x,y]) == 'stomach'
        if mobile:
            page.touchscreen.tap(x, y)
        else:
            page.mouse.click(x, y)
    else:
        tap(page, target(page, 'zone-pin-chest-0'), mobile)
    expect(target(page, 'chest')).to_have_attribute('aria-pressed', 'true')
    expect(target(page, 'stomach')).to_have_attribute('aria-pressed', 'true')


def check_case(browser, width, lang, mobile, age, character):
    with browser.new_page(
        viewport={'width': width, 'height': 860}, has_touch=mobile, reduced_motion='reduce',
        service_workers='block',
    ) as page:
        errors = []
        page.on('pageerror', lambda err: errors.append(str(err)))
        page.goto(URL + '#health')
        page.evaluate('([age, lang]) => { ST.ab=age; ST.lang=lang; R(); }', [age,lang])
        tap(page, target(page, f'hj-character-{character}'), mobile)
        expect(page.locator('.hj-zone-option')).to_have_count(7)
        expect(page.locator('.hj-zone-privacy')).to_be_visible()
        expect(page.locator('.hj-safety')).to_be_visible()
        check_art(page, age, character, 'front', FRONT)
        tap(page, target(page, 'zone-pin-stomach-0'), mobile)
        expect(target(page, 'stomach')).to_have_attribute('aria-pressed','true')
        verify_overlap(page, mobile)
        for area in ('head','arms','legs'):
            tap(page, target(page, f'zone-pin-{area}-{FRONT[area]-1}'), mobile)
            expect(target(page, area)).to_have_attribute('aria-pressed','true')
        tap(page, target(page, 'zone-back'), mobile)
        check_art(page, age, character, 'back', BACK)
        expect(page.locator('.hj-zone-art .hj-zone-highlight')).to_have_count(5)
        tap(page, target(page, 'zone-pin-back-0'), mobile)
        expect(target(page, 'back')).to_have_attribute('aria-pressed','true')
        target(page, 'other').press('Enter')
        expect(target(page, 'other')).to_have_attribute('aria-pressed','true')
        tap(page, target(page, 'stomach'), mobile)
        expect(target(page, 'zone-front')).to_have_attribute('aria-pressed','true')
        expect(target(page, 'stomach')).to_have_attribute('aria-pressed','false')
        tap(page, target(page, 'stomach'), mobile)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 1')

        tap(page, page.locator('.hj-actions .hj-primary'), mobile)
        expect(page.locator('.health-journal')).to_have_attribute('data-health-step','1')
        expect(page.locator('.hj-map-areas li')).to_have_count(7)
        expect(page.locator('#bmsvg .hj-area-ring')).to_have_count(7)
        tap(page, target(page,'dot'), mobile)
        for side, area in (('front','stomach'),('back','back')):
            tap(page, target(page, side), mobile)
            figure = page.locator('#bmsvg')
            expect(figure.locator('image').first).to_have_attribute('href', f'health-art/map-{age}-{character}-{side}.webp')
            x,y = page.evaluate('([age,side,area,character]) => hjZonePoints(age,side,area,character)[0]',[age,side,area,character])
            bounds = figure.bounding_box()
            options = {'position': {'x':bounds['width']*x/200, 'y':bounds['height']*y/400}}
            figure.tap(**options) if mobile else figure.click(**options)
            mark = page.evaluate('side => ST.bm[side][0][0]',side)
            assert abs(mark[0]-x*5)<=11 and abs(mark[1]-y*2.5)<=11, (side, mark)
        for step in range(1,6):
            expect(page.locator('.health-journal')).to_have_attribute('data-health-step',str(step))
            if step==2:
                tap(page,target(page,'pain4'),mobile)
            if step==5:
                expect(page.locator('.hj-review .hj-figure')).to_have_count(2)
            tap(page,page.locator('.hj-actions .hj-primary'),mobile)
        expect(page.locator('.health-journal')).to_have_attribute('data-health-step','6')
        report=page.evaluate('D.reports.at(-1)')
        assert set(report['a'])==set(FRONT)|{'back','other'}
        assert report['mapAge']==age and report['mapCharacter']==character
        assert report['pain']==4 and len(report['bm']['front'])==len(report['bm']['back'])==1
        assert not errors,errors


with sync_playwright() as playwright:
    options={'args':['--no-sandbox']}
    if os.environ.get('PW_CHROME'):
        options['executable_path']=os.environ['PW_CHROME']
    browser=playwright.chromium.launch(**options)
    for width,lang,mobile in ((320,'ar',True),(1100,'en',False)):
        for age in AGES:
            for character in CHARACTERS:
                check_case(browser,width,lang,mobile,age,character)
                print('PASS',width,lang,age,character,flush=True)
    browser.close()
