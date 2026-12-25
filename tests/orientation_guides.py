"""Regression for the experimental illustrated guides; blocks all external connections."""
import os
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright, expect
from site_smoke import SiteHandler, ROOT, DEVICE_SIZES

def main():
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(SiteHandler, directory=str(ROOT))) as server:
        thread=Thread(target=server.serve_forever, daemon=True); thread.start()
        try:
            base=f"http://127.0.0.1:{server.server_port}/UNS/"
            with sync_playwright() as p:
                browser=p.chromium.launch(**({"executable_path":os.environ["UNS_CHROMIUM"]} if os.getenv("UNS_CHROMIUM") else {}),args=["--no-sandbox"])
                context=browser.new_context(service_workers="block",reduced_motion="reduce")
                context.route("**/*",lambda route: route.continue_() if urlsplit(route.request.url).netloc==urlsplit(base).netloc else route.abort())
                page=context.new_page(); page.set_default_timeout(10000)
                errors=[]; page.on("pageerror",lambda error: errors.append(str(error)))
                for name,size in DEVICE_SIZES.items():
                    page.set_viewport_size(size)
                    for route,total in (("home",10),("care",8),("nurse",9)):
                        page.goto(base+"#"+route,wait_until="domcontentloaded")
                        page.wait_for_function("(view)=>typeof ST!=='undefined'&&ST.view===view",arg=route)
                        if route=="care":
                            art=page.locator(".family-entry-art")
                            expect(art).to_be_visible()
                            rect=art.bounding_box()
                            assert abs(rect["width"]/rect["height"]-1.5)<0.03
                        card=page.locator("#app .uns-guide")
                        expect(card).to_have_count(1)
                        card.click()
                        d=page.locator("#uns-screen")
                        expect(d).to_be_visible()
                        expect(d.locator("#guide-chapter option")).to_have_count(total)
                        frame=d.bounding_box()
                        footer=d.locator(".guide-controls").bounding_box()
                        for i in range(total):
                            expect(d.locator("#guide-step-title")).to_be_visible()
                            expect(d.locator(".guide-action-hint")).to_be_visible()
                            page.wait_for_function("()=>{const images=[...document.querySelectorAll('#uns-screen .guide-illustration img')];return images.every(i=>i.complete&&i.naturalWidth>0)}")
                            expect(d.locator(".guide-try").first).to_be_enabled()
                            current_frame=d.bounding_box()
                            current_footer=d.locator(".guide-controls").bounding_box()
                            for key in ("x","y","width","height"):
                                assert abs(current_frame[key]-frame[key])<=1, (name,route,i,key,current_frame,frame)
                                assert abs(current_footer[key]-footer[key])<=1, (name,route,i,key,current_footer,footer)
                            for selector in (".guide-prev",".guide-next",".guide-try"):
                                rect=d.locator(selector).first.bounding_box()
                                assert rect["y"]>=frame["y"] and rect["y"]+rect["height"]<=frame["y"]+frame["height"]+1
                            assert d.locator(".guide-scroll").evaluate("(el)=>el.scrollTop===0")
                            assert d.evaluate("(el)=>el.scrollWidth<=el.clientWidth+2"), f"{name}/{route}/{i}: horizontal overflow"
                            if route=="home" and i in (1,5,6,7):
                                before=page.evaluate("JSON.stringify(ST)")
                                d.locator('[data-guide-choice="1"]').click()
                                expect(d.locator('[data-guide-choice="1"]')).to_have_attribute("aria-pressed","true")
                                assert page.evaluate("JSON.stringify(ST)")==before
                            if route=="home" and i==3:
                                before=page.evaluate("JSON.stringify(ST.f)")
                                d.locator('[data-guide-emotion="sad"]').click()
                                expect(d.locator('[data-guide-emotion="sad"]')).to_have_attribute("aria-pressed","true")
                                assert page.evaluate("JSON.stringify(ST.f)")==before
                            if route=="home" and i==4:
                                before=page.evaluate("JSON.stringify([ST.a,ST.pain])")
                                d.locator('[data-guide-area="back"]').click()
                                d.locator('[data-guide-pain="6"]').click()
                                expect(d.locator('[data-guide-pain="6"]')).to_have_attribute("aria-pressed","true")
                                assert page.evaluate("JSON.stringify([ST.a,ST.pain])")==before
                            if i<total-1: d.locator(".guide-next").click()
                        d.locator(".guide-prev").click()
                        d.locator("#guide-chapter").select_option("0")
                        expect(d.locator(".guide-prev")).to_be_disabled()
                        d.locator(".guide-close").click()
                        expect(d).to_have_count(0)
                        assert not errors, f"{name}/{route}: {errors}"
                    print(name,": all 27 steps, images, index, next/back and close passed",flush=True)
                page.goto(base+"#home")
                page.locator("#unsMenu").click(); page.locator('[data-do="lang"]').click(); page.keyboard.press("Escape")
                expect(page.locator("html")).to_have_attribute("lang","en")
                page.locator("#app .uns-guide").click()
                expect(page.locator("#uns-screen .guide-next")).to_have_text("Next")
                expect(page.locator("#uns-screen #guide-step-title")).to_have_text("Welcome to your little world")
                page.locator("#uns-screen .guide-close").click()
                expect(page.locator("#uns-screen")).to_have_count(0)
                print("English guide and navigation passed",flush=True)
                page.goto(base+"#home")
                page.locator("#app .uns-guide").click()
                page.locator('#guide-chapter').select_option('8')
                page.locator("#uns-screen .guide-try").first.click()
                page.wait_for_function("()=>ST.view==='people'")
                expect(page.locator("#uns-screen")).to_have_count(0)
                page.goto(base+"#care")
                page.locator("#app .uns-guide").click()
                page.locator('#guide-chapter').select_option('7')
                page.locator('#uns-screen [data-guide-action="family:sum"]').click()
                page.wait_for_function("()=>window.unsFamilyDemo&&ST.view==='care'&&ST.ct==='sum'")
                page.goto(base+"#nurse")
                page.locator("#app .uns-guide").click()
                page.locator('#guide-chapter').select_option('4')
                page.locator("#uns-screen .guide-try").first.click()
                page.wait_for_function("()=>window.unsFamilyDemo&&ST.view==='nurse'&&ST.nurseDeskTab==='reports'&&ST.nurseReportType==='feel'&&ptCur()?.demo")
                print("Child, family summary and nurse report buttons passed",flush=True)
                browser.close()
        finally:
            server.shutdown();thread.join()
if __name__=="__main__":main()
