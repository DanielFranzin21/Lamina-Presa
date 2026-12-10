from playwright.sync_api import sync_playwright
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1100,'height':900})
    pg.on('pageerror',lambda e: errs.append('ERR '+str(e)[:300]))
    pg.on('dialog',lambda d: d.accept('7'))
    pg.goto('http://localhost:8765/index.html'); pg.wait_for_selector('#panel .card')
    for cls in ['hun','dev','oni','pac']:
        pg.click('[data-act=tab][data-a=ficha]'); pg.select_option('[data-p=classe]',cls); pg.wait_for_timeout(80)
        pg.fill('[data-p=np]','12'); pg.dispatch_event('[data-p=np]','change')
        for t in ['ficha','combate','pericias','tecnicas','poderes','equip']:
            pg.click(f'[data-act=tab][data-a={t}]')
        pg.click('[data-act=tab][data-a=combate]')
        n=0
        for act in ['turno','descanso','ini','atkDes','garras','atkDem','forma','arte','controle','medicina','comer','sanev','dano','cura','bloqueio','saciar','pacto','cena']:
            for el in pg.query_selector_all(f'#panel [data-act={act}]:not([disabled])')[:2]:
                try: el.click(timeout=800); n+=1
                except Exception as ex: pass
        print(cls,'cliques',n,'PV',pg.inner_text('#hud .hres .hl input') if False else pg.input_value('[data-hud=pv]'))
    # forja
    pg.click('[data-act=tab][data-a=poderes]'); pg.click('[data-act=forja]'); pg.wait_for_selector('#fj-n')
    pg.fill('#fj-n','Fôlego Teste'); pg.dispatch_event('#fj-n','change')
    pg.check('.fj-e >> nth=12'); pg.wait_for_timeout(100); print('forja:',pg.inner_text('#fj-r')[:120])
    pg.click('[data-act=forjaOk]'); pg.wait_for_timeout(150); print('poder criado:', 'Fôlego Teste' in pg.inner_text('#panel'))
    # equip: melhorar arma
    pg.click('[data-act=tab][data-a=ficha]'); pg.select_option('[data-p=classe]','hun'); pg.click('[data-act=tab][data-a=equip]')
    pg.click('[data-act=melhorar]'); pg.wait_for_timeout(100); print('upgrade:',pg.inner_text('#toast')[:120])
    # ecra mobile
    pg.set_viewport_size({'width':390,'height':800}); pg.click('[data-act=tab][data-a=ficha]'); pg.screenshot(path='/tmp/mob.png')
    pg.click('[data-act=tab][data-a=tecnicas]'); pg.click('[data-act=custP]'); print('custom ok', 'Minha Respiração' in pg.inner_text('#panel'))
    b.close()
print('ERRS',errs)
