from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context(viewport={'width':1100,'height':900})
    gm=ctx.new_page(); pl=ctx.new_page()
    for n,pg in (('gm',gm),('pl',pl)):
        pg.on('pageerror',lambda e,n=n: errs.append(n+' ERR '+str(e)[:300]))
        pg.on('console',lambda m,n=n: errs.append(n+' CON '+m.text[:200]) if m.type=='error' else None)
    gm.goto('http://localhost:8765/mestre.html'); gm.wait_for_selector('#k')
    gm.select_option('#k','local'); gm.fill('#cd','TESTE1'); gm.fill('#nm','Mesa Teste'); gm.click('[data-a=entrar]')
    gm.wait_for_selector('#cod'); print('gm code',gm.inner_text('#cod'))
    pl.goto('http://localhost:8765/index.html'); pl.wait_for_selector('#panel .card')
    pl.fill('[data-p=nome]','Akira'); pl.dispatch_event('[data-p=nome]','change')
    pl.click('#syncBtn'); pl.select_option('#m-k','local'); pl.fill('#m-c','TESTE1'); pl.click('[data-act=mesaIr]')
    pl.wait_for_timeout(1500)
    print('sync btn', pl.inner_text('#syncBtn'))
    gm.wait_for_selector('.pc',timeout=5000); print('gm sees:', gm.inner_text('.pc')[:90].replace('\n',' | '))
    gm.click('.pc'); gm.wait_for_selector('#dmg')
    gm.fill('#dmg','100'); gm.click('[data-a=dano]'); pl.wait_for_timeout(800)
    print('player banner:', pl.inner_text('#morr')[:60]); 
    gm.wait_for_timeout(1500); print('gm card:', gm.inner_text('.pc')[:200].replace('\n',' | '))
    # socorro: gm manda +1 portao e cond
    gm.click('[data-a=portao][data-n="1"]'); pl.wait_for_timeout(600); print('portoes after gm:', pl.inner_text('#morr')[:45])
    # combate
    gm.keyboard.press('Escape'); gm.evaluate("document.getElementById('modal').style.display='none'")
    gm.click('[data-b=combate]'); gm.click('[data-a=pcsCb]'); gm.select_option('#adv','4'); gm.click('[data-a=addAdv]'); gm.click('[data-a=prox]')
    pl.wait_for_timeout(800); pl.click('[data-act=tab][data-a=combate]'); print('player ordem:', pl.inner_text('#panel')[:140].replace('\n',' | '))
    gm.screenshot(path='/tmp/gm.png'); b.close()
print('ERRS',errs)
