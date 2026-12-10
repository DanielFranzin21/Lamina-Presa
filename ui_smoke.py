from playwright.sync_api import sync_playwright
import sys
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1100,'height':900})
    pg.on('console',lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.on('pageerror',lambda e: errs.append('PAGEERR '+str(e)))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_selector('#panel .card')
    print('title',pg.title())
    for t in ['combate','pericias','tecnicas','poderes','equip','notas','ficha']:
        pg.click(f'[data-act=tab][data-a={t}]'); pg.wait_for_timeout(100)
        print(t, len(pg.inner_text('#panel')))
    pg.fill('[data-p=nome]','Akira'); pg.dispatch_event('[data-p=nome]','change')
    pg.select_option('[data-p=origem]','Selecionado da Colina')
    pg.click('[data-act=tab][data-a=combate]')
    # cair a 0 PV
    pg.fill('[data-hud=pv]','0'); pg.dispatch_event('[data-hud=pv]','change'); pg.wait_for_timeout(100)
    print('banner', pg.inner_text('#morr')[:80])
    pg.click('[data-act=portao]'); pg.wait_for_timeout(100); print('toast', pg.inner_text('#toast')[:160])
    pg.screenshot(path='/tmp/s1.png')
    b.close()
print('ERRS',errs)
