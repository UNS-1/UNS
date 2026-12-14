"""Exercise Uns’s Magnifying Glass in Chromium. Override UNS_URL and PW_CHROME as needed."""
import os
from playwright.sync_api import sync_playwright, expect

url = os.environ.get('UNS_URL', 'http://localhost:8765/index.html#match')
launch = {'args': ['--no-sandbox']}
if os.environ.get('PW_CHROME'):
    launch['executable_path'] = os.environ['PW_CHROME']


def correct_indices(page):
    return page.evaluate('''() => {
        const round = G.mr[G.r];
        return round.bub.flatMap((item, index) => round.tgt.includes(item) ? [index] : []);
    }''')


def play_stage(page, level):
    option_count = [3, 4, 5, 6][level - 1]
    expect(page.locator('.bub')).to_have_count(option_count)
    scene = page.locator('.bb-scene image')
    variants = [('street', 'station'), ('garden', 'greenhouse'), ('studio', 'trail'), ('beach', 'picnic')][level - 1]
    source = scene.get_attribute('href')
    assert source in {f'match-art/{variant}.webp' for variant in variants}
    scene.evaluate("node=>{const img=new Image();img.src=node.getAttribute('href');return img.decode()}")
    assert {crop.get_attribute('href') for crop in page.locator('.bub .bb-crop image').all()} == {source}
    assert len({crop.get_attribute('viewBox') for crop in page.locator('.bub .bb-crop').all()}) == option_count
    expect(page.locator('.bb-scene ellipse.bb-spot-focus')).to_have_count(1)
    if level == 3:
        expect(page.locator('#bb-question .bb-crop image')).to_have_attribute('href', source)
        assert float(page.locator('#bb-question .bb-crop').get_attribute('viewBox').split()[2]) < 90
    for turn in range(3 if level == 4 else 4):
        correct = correct_indices(page)
        assert len(correct) == (3 if level == 4 else 1)
        if not turn:
            wrong = next(i for i in range(option_count) if i not in correct)
            page.locator(f'[data-mk="b:{wrong}"]').click()
            expect(page.locator('.bb-try')).to_be_visible()
            expect(page.locator('.bub')).to_have_count(option_count)
        for count, i in enumerate(correct, 1):
            button = page.locator(f'[data-mk="b:{i}"]')
            button.press('Enter') if level == 1 else button.click()
            expect(page.locator('.bb-matched')).to_have_count(count)
            expect(page.locator('.bb-scene .bb-spot-found')).to_have_count(count)
            count_left = int(count < len(correct))
            expect(page.locator('.bb-scene ellipse.bb-spot-focus')).to_have_count(count_left)
            expect(page.locator('#bb-next')).to_have_count(int(count == len(correct)))
        expect(page.locator('.bb-cel')).to_be_visible()
        page.locator('#bb-next').click()
    expect(page.locator(f'.bb-stop[data-stage="{level}"]')).to_have_attribute('data-finished', '')
    expect(page.locator('.bb-chest')).to_be_visible()
    page.locator('.bb-chest').click()
    expect(page.locator('.bb-reveal')).to_be_visible()
    expect(page.locator('.bb-fish:not(.off)')).to_have_count(level)
    page.evaluate('bubChest()')
    expect(page.locator('.bb-fish:not(.off)')).to_have_count(level)


with sync_playwright() as p:
    browser = p.chromium.launch(**launch)
    for width in (320, 1200):
        page = browser.new_page(viewport={'width': width, 'height': 820}, reduced_motion='reduce')
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(url)
        for age, level in [('7-8', 1), ('9-10', 2), ('11-12', 3)]:
            page.evaluate("(age) => { ST.ab=age; go('match'); }", age)
            expect(page.locator(f'.bb-stop[data-stage="{level}"]')).to_have_attribute('aria-current', 'step')
        if width > 1000:
            page.locator('#lg').click()
            expect(page.get_by_role('heading', name='Uns’s Magnifying Glass')).to_be_visible()
        page.locator('.bb-stop[data-stage="1"]').click()
        for level in (1, 2, 3, 4):
            assert page.evaluate('innerWidth === document.documentElement.scrollWidth')
            assert page.locator('.bb').evaluate("""el => [...el.querySelectorAll('button')]
                .every(b => b.getBoundingClientRect().width >= 44 && b.getBoundingClientRect().height >= 44)""")
            play_stage(page, level)
            if level < 4:
                page.locator('.bb-next-stage').click()
        assert page.evaluate('D.bubStages.length === 4 && D.sea.length === 4')
        previous=page.locator('.bb-scene image').get_attribute('href')
        page.locator('.bb-replay').click()
        assert page.locator('.bb-scene image').get_attribute('href') != previous
        page.reload()
        expect(page.locator('.bb-stop[data-finished]')).to_have_count(4)
        assert page.evaluate('D.sea.length === 4')
        assert not errors, errors
        page.close()
        print(width, 'four illustrated stages, scene crops, keyboard, album rewards and reload passed')

    page = browser.new_page(viewport={'width': 390, 'height': 810}, reduced_motion='no-preference')
    page.goto(url)
    page.locator('.bb-stop[data-stage="3"]').click()
    expect(page.locator('.bb-q .bb-crop')).to_be_visible()
    glow=page.locator('.bb-spot-halo')
    expect(glow).to_have_css('animation-name','bb-beacon')
    page.locator('#bb-guide').click()
    expect(glow).to_have_count(0)
    page.locator('#bb-guide').click()
    expect(glow).to_have_count(1)
    expect(page.locator('.bb-ask .mm-hear')).to_have_count(0)
    expect(page.locator('.bbody').first).to_have_css('animation-name', 'bbfloat')
    page.locator('#rm').click()
    expect(page.locator('.bbody').first).to_have_css('animation-name', 'none')
    expect(glow).to_have_css('animation-name','none')
    page.locator(f'[data-mk="b:{correct_indices(page)[0]}"]').click()
    page.wait_for_timeout(1800)
    assert page.evaluate('G.r === 0 && G.cl === 1')
    page.locator('#bb-next').click()
    assert page.evaluate('G.r === 1')
    print('Motion setting, removed Listen control, and child-led pacing passed')

    rotation=browser.new_page(viewport={'width':390,'height':810})
    rotation.goto(url)
    for idx in range(1,5):
        button=rotation.locator(f'.bb-stop[data-stage="{idx}"]')
        button.click()
        first=rotation.locator('.bb-scene image').get_attribute('href')
        objects=rotation.evaluate("G.bbBoard.items.map(item=>item.name[1])")
        button.click()
        second=rotation.locator('.bb-scene image').get_attribute('href')
        assert first != second
        assert objects != rotation.evaluate("G.bbBoard.items.map(item=>item.name[1])")
        for path in (first, second):
            rotation.evaluate("path=>{const image=new Image();image.src=path;return image.decode()}",path)
        button.click()
        expect(rotation.locator('.bb-scene image')).to_have_attribute('href', first)
    rotation.evaluate("ST.ab='7-8';psSave();go('match')")
    before=rotation.locator('.bb-scene image').get_attribute('href')
    rotation.reload()
    expect(rotation.locator('.bb-stop[data-stage="1"]')).to_have_attribute('aria-current','step')
    assert rotation.locator('.bb-scene image').get_attribute('href') != before
    print('Two distinct boards per stage and repeat avoidance across reload passed')
