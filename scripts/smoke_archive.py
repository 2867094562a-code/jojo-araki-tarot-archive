"""Exercise the built archive in Chrome. Run with a Vite preview server URL as argv[1]."""
import sys
from playwright.sync_api import sync_playwright

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/'
with sync_playwright() as driver:
    browser = driver.chromium.launch(channel='chrome', args=['--disable-gpu'])
    page = browser.new_page(viewport={'width':1280, 'height':820})
    page.set_default_timeout(60000)
    problems = []
    page.on('pageerror', lambda e: problems.append(str(e)))
    page.on('response', lambda res: problems.append(res.url) if res.status>=400 else None)
    page.goto(url)
    page.wait_for_load_state('networkidle')
    page.wait_for_selector('[data-hero]')
    ids = page.locator('[data-hero]').evaluate_all('cards=>cards.map(c=>c.dataset.hero)')
    assert len(set(ids)) == len(ids) == 48
    page.evaluate('''async ()=>{await Promise.all(Array.from(document.images,i=>{
      i.loading="eager";return i.decode()
    }))}''')
    part_two = set()
    for part,count in enumerate([48,8,9,21,10]):
        page.locator('.press-filters nav button').nth(part).click()
        assert page.locator('[data-hero]').count() == count
        if part == 2:
            part_two.update(page.locator('[data-hero]').evaluate_all('cards=>cards.map(c=>c.dataset.hero)'))
    page.get_by_role('searchbox').fill('killer queen')
    assert page.locator('[data-hero]').count() == 1
    page.locator('.press-filters nav button').first.click()
    print('Filters and grid OK', flush=True)
    def open_card(current):
        page.evaluate("id=>{ location.hash='#/char/'+id }",current)
        page.wait_for_selector('[data-cast="'+current+'"] [data-trigger]')
        page.wait_for_function('''id=>{const img=document.querySelector('[data-stage] .pose-user')
          return img && img.complete && img.naturalWidth>0 && img.src.includes(id)}''',arg=current)
    for i,hero in enumerate(ids):
        open_card(hero)
        assert page.locator('.archive-stage').bounding_box()['width']>230
        trigger=page.locator('[data-trigger]')
        key=trigger.get_attribute('data-trigger')
        trigger.evaluate("b=>b.click()")
        if key in ('signature','hamon_ripple','caesar_bubbles'):
            page.wait_for_selector('[data-power="'+hero+'"]', state='attached')
            if hero not in part_two:  # Part 2 keeps its interactions on the portrait.
                show = page.locator('[data-show="'+hero+'"][open][data-frozen]')
                show.wait_for(state='visible')
                if hero in ('koichi','kira_p4','tamami'):
                    show.locator('.morioh-action').click()
                    if hero=='koichi':
                        page.wait_for_selector('.pose-user[src*="koichi-"]', state='attached')
                    elif hero=='kira_p4':
                        assert page.locator('[data-quick]').count()
                    else:
                        assert '再次上锁' in show.locator('.morioh-hint').inner_text()
        page.wait_for_timeout(95)
        print(i+1,hero,key,flush=True)
    open_card('rohan')
    page.locator('button:has(img[src*="stills/"])').first.click()
    img=page.locator('[data-gallery] img')
    src=img.get_attribute('src')
    page.keyboard.press('ArrowRight')
    assert src != img.get_attribute('src')
    page.keyboard.press('Escape')
    page.wait_for_selector('[data-gallery]', state='detached')
    page.keyboard.press('Escape')
    page.wait_for_selector('[data-cast]', state='detached')
    assert page.evaluate('document.body.style.overflow') != 'hidden'
    page.set_viewport_size({'width':360,'height':740})
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    open_card('tamami')
    assert page.evaluate('document.querySelector("[role=dialog]").scrollWidth <= innerWidth')
    page.locator('[data-stage]').click()
    page.wait_for_selector('[data-show=tamami][open] canvas')
    page.keyboard.press('ArrowLeft')
    page.wait_for_selector('[data-cast="keicho"]')
    assert not page.locator('[data-show]').count()
    page.keyboard.press('Escape')
    page.wait_for_selector('[data-cast]',state='detached')
    page.wait_for_timeout(450)
    browser.close()
    assert not problems, problems
    print('48 abilities, mobile, routing, gallery and cleanup OK')
