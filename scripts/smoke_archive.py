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
    assert len(set(ids)) == len(ids) == 51
    page.evaluate('''async ()=>{await Promise.all(Array.from(document.images,i=>{
      i.loading="eager";return i.decode()
    }))}''')
    for part,count in enumerate([51,8,9,21,13]):
        page.locator('.press-filters nav button').nth(part).click()
        assert page.locator('[data-hero]').count() == count
        if part == 3:
            stardust = page.locator('[data-hero]').evaluate_all('''cards=>Object.fromEntries(
                cards.map(card=>[card.dataset.hero,card.querySelector('.folio-support')?.getAttribute('src')])
            )''')
            assert all(stardust.values()) and len(set(stardust.values())) == count, stardust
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
        stand = {'jotaro':'star_platinum','jotaro_p4':'star_platinum_p4','rohan':'heavens_door','tonio':'pearl_jam','akira':'red_hot_chili_pepper','bug_eaten':'ratt'}.get(hero)
        if stand or hero in stardust:
            panel = page.locator('[data-stage] .pose-support')
            panel.evaluate('img=>img.decode()')
            src = panel.get_attribute('src')
            assert src == page.locator(f'[data-hero="{hero}"] .folio-support').get_attribute('src')
            if stand:
                assert src.split('/')[-1].split('-')[0].split('.')[0] == stand, (hero,src)
            if hero in stardust:
                assert stardust[hero] == src
        trigger=page.locator('[data-trigger]')
        key=trigger.get_attribute('data-trigger')
        trigger.evaluate("b=>b.click()")
        if key in ('signature','hamon_ripple'):
            page.wait_for_selector('[data-power="'+hero+'"]', state='attached')
            show = page.locator('[data-show="'+hero+'"][open][data-frozen]')
            show.wait_for(state='visible')
            if hero in ('koichi','kira_p4','tamami','santana','suzi_q','joseph_p2','tonio','akira','bug_eaten'):
                show.locator('.morioh-action').click()
                show.wait_for(state='visible')
                if hero=='koichi':
                    page.wait_for_selector('.pose-user[src*="koichi-"]', state='attached')
                elif hero=='kira_p4':
                    assert page.locator('[data-quick]').count()
                elif hero=='bug_eaten':
                    assert '反弹' in show.locator('.morioh-hint').inner_text()
                    assert page.get_by_text('空条承太郎（1 / 1）', exact=True).count() == 1
                elif hero in ('tonio','akira'):
                    hint = '再来一盘意面' if hero=='tonio' else '点哪里'
                    assert hint in show.locator('.morioh-hint').inner_text()
                elif hero in ('tamami','santana','suzi_q'):
                    hint = {'tamami':'再次上锁','santana':'再次包围','suzi_q':'2 / 3'}[hero]
                    assert hint in show.locator('.morioh-hint').inner_text()
        elif key=='caesar_bubbles':
            page.locator('.cae-orb').first.wait_for(state='visible')
            for _ in range(7):
                page.locator('.cae-orb:not(.cae-final)').first.evaluate('el=>el.click()')
            page.locator('.cae-final').first.wait_for(state='visible')
        elif key in ('stroheim_uv','kars_ultimate','wamuu_sandstorm','esidisi_flame'):
            panel = page.locator('dialog[data-egg="'+key+'"][open]')
            panel.locator('.caster-tag').wait_for(state='visible')
            if hero=='kars':
                assert panel.locator('.cast-front').get_attribute('src').find('kars_ultimate')>=0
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
    print('51 abilities, mobile, routing, gallery and cleanup OK')
