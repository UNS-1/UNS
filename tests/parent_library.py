"""Regression checks for the integrated parent library and assigned child videos."""
import os,json,hashlib
from functools import partial
from http.server import ThreadingHTTPServer
from threading import Thread
from pathlib import Path
from playwright.sync_api import sync_playwright
from site_smoke import SiteHandler

class LibraryHandler(SiteHandler):
 """Match GitHub Pages byte ranges so chapter seeks do not replay entire MP4s."""
 def handle(self):
  try:super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
 def send_head(self):
  self.video_range=None
  path=Path(self.translate_path(self.path));header=self.headers.get('Range','')
  if path.suffix=='.mp4' and header.startswith('bytes=') and path.is_file():
   size=path.stat().st_size
   try:
    a,b=header[6:].split('-',1);start=int(a) if a else max(0,size-int(b));end=min(size-1,int(b)) if b and a else size-1
    if not 0<=start<=end<size:raise ValueError()
   except ValueError:
    self.send_error(416);return None
   self.send_response(206);self.send_header('Content-Type','video/mp4');self.send_header('Content-Length',str(end-start+1));self.send_header('Content-Range',f'bytes {start}-{end}/{size}');self.send_header('Accept-Ranges','bytes');self.end_headers()
   self.video_range=(start,end);return path.open('rb')
  return super().send_head()
 def copyfile(self,source,output):
  if not self.video_range:return super().copyfile(source,output)
  start,end=self.video_range;source.seek(start);left=end-start+1
  while left:
   data=source.read(min(left,65536))
   if not data:break
   output.write(data);left-=len(data)
ROOT=Path(__file__).resolve().parents[1]
SIZES={'phone':(430,932),'tablet':(820,1180),'laptop':(1440,1000)}

def start_player(p):
 if p.locator('.hospital-start:visible').count():
  p.locator('.hospital-start').click()

def check(browser,base):
 for device,(width,height) in SIZES.items():
  if os.getenv('UNS_LIBRARY_DEVICES') and device not in os.environ['UNS_LIBRARY_DEVICES'].split(','):continue
  ctx=browser.new_context(viewport={'width':width,'height':height},service_workers='block',reduced_motion='reduce');p=ctx.new_page();p.set_default_timeout(8000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(base+'?familyDemo=1#care',wait_until='domcontentloaded');p.wait_for_function('()=>typeof ST!=="undefined"&&!!linkedFamilyPatient()')
  p.locator('.family-action-acd').click();assert p.locator('[data-hospital-movie]').count()==24
  assert p.locator('[data-hospital-movie=angry]').count()==1
  assert p.locator('.family-garden').count()==1
  if width<=760:
   p.locator('.family-back').click()
   assert p.locator('.family-cover>div').bounding_box()['width']>=p.locator('.family-cover').bounding_box()['width']-4
   p.locator('.family-action-acd').click()
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  if device=='laptop':p.screenshot(path='/workspace/work/uns-video-exports/parent-library-integrated.png') if os.path.isdir('/workspace/work/uns-video-exports') else None
  # Exercise every visible video through the real card handler, not the standalone review page.
  ids=p.locator('[data-hospital-movie]').evaluate_all('(els)=>els.map(e=>e.dataset.hospitalMovie)')
  assert len(set(ids))==24
  for film in ids:
   for lang in ('ar','en'):
    link=p.locator(f'[data-hospital-movie="{film}"] a[data-file-lang="{lang}"][download]')
    assert link.get_attribute('href').split('?')[0].endswith((f'/{film}-{lang}.mp4',f'/video-downloads/{lang}/{film}.mp4'))
    assert (ROOT/'video-review'/'studio'/f'{film}-{lang}.mp4').stat().st_size>0
  checked_ids=ids if os.getenv('UNS_LIBRARY_ALL')=='1' else ['angry','feelings','fear','sad','xray','drip']
  for id in checked_ids:
   p.locator(f'[data-hospital-movie="{id}"] .hospital-cover').click();start_player(p);p.wait_for_function('()=>{const v=document.querySelector("#hospital-player");if(v?.error)throw new Error(v.error.message);return v?.readyState>=1}')
   assert p.evaluate('ST.view==="acad"&&ST.hospitalReturn==="care"'),(device,id,'lost parent context')
   assert p.locator('#hospital-player').evaluate('(v)=>v.duration')>0
   assert p.locator('#app .site-back').count()==1
   assert p.locator('.speed-choice').count()==1
   assert p.locator('#app .hospital-watch').count()==1
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if id=='fear':
    assert p.locator('.scan-links button').all_text_contents()==['قبل ما نبدأ','تجهيز المغذّي','تنظيف الجلد','الإبرة والأنبوب','خروج الإبرة','بقاء الأنبوب','التثبيت','أخبر فريقي']
    if device=='laptop' and os.path.isdir('/workspace/work/uns-video-exports'):p.screenshot(path='/workspace/work/uns-video-exports/parent-player-integrated.png')
   p.locator('#hospital-player').evaluate('(v)=>v.pause()')
   p.locator('.hospital-watch .site-back').click();p.wait_for_function('()=>document.querySelectorAll("[data-hospital-movie]").length===24 && ST.view==="care" && ST.ct==="acd"');assert p.locator('[data-hospital-movie]').count()==24
  # Browser back restores the same library tab rather than the child challenge fallback.
  p.locator('[data-hospital-movie=fear] .hospital-cover').click();start_player(p);p.wait_for_function('()=>{const v=document.querySelector("#hospital-player");if(v?.error)throw new Error(v.error.message);return v?.readyState>=1}')
  p.go_back();p.wait_for_function('()=>document.querySelectorAll("[data-hospital-movie]").length===24')
  assert p.evaluate('ST.view==="care"&&ST.ct==="acd"')
  # Language changes must keep the same parent context and select the English media.
  p.evaluate('ST.lang="en";R()')
  for id in ['angry','feelings','fear','sad','xray','drip']:
   p.locator(f'[data-hospital-movie="{id}"] .hospital-cover').click();start_player(p);p.wait_for_function('()=>{const v=document.querySelector("#hospital-player");if(v?.error)throw new Error(v.error.message);return v?.readyState>=1}')
   assert p.locator('#hospital-player').get_attribute('src').split('?')[0].endswith(id+'-en.mp4')
   p.locator('.scan-links button').last.click();p.wait_for_function('()=>document.querySelector("#hospital-player").currentTime>20');p.locator('#hospital-player').evaluate('(v)=>v.pause()')
   # Ending an assigned or parent film is safe even without an optional reflection panel.
   p.locator('#hospital-player').evaluate('(v)=>v.dispatchEvent(new Event("ended"))')
   p.locator('.hospital-watch .site-back').click();p.wait_for_function('()=>document.querySelectorAll("[data-hospital-movie]").length===24 && ST.view==="care" && ST.ct==="acd"')
  # Assign using the real parent controls; opening the child task must autoplay the film.
  p.evaluate('ST.lang="ar";R()');p.locator('[data-hospital-movie=fear] .film-options summary').click();p.locator('[data-hospital-movie=fear] .film-options button').click()
  assert p.evaluate('acActive().includes("lib:fear")')
  p.evaluate('acOpen("lib:fear")');p.wait_for_function('()=>{const v=document.querySelector("#hospital-player");if(v?.error)throw new Error(v.error.message);return v?.readyState>=1}')
  assert p.evaluate('ST.view==="acad"&&ST.hospitalReturn==="daily"')
  assert p.locator('#hospital-player').evaluate('(v)=>!v.paused')
  p.locator('#hospital-player').evaluate('(v)=>v.dispatchEvent(new Event("ended"))')
  assert p.evaluate('D.dt.d.includes("lib:fear")')
  assert not errors,(device,errors)
  print(device,'24 cards;',len(checked_ids),'representative players, English, back/history, assignment and child task passed',flush=True)
  ctx.close()

def main():
 handler=partial(LibraryHandler,directory=str(ROOT))
 with ThreadingHTTPServer(('127.0.0.1',0),handler) as server:
  thread=Thread(target=server.serve_forever,daemon=True);thread.start()
  try:
   with sync_playwright() as w:
    options={}
    if os.getenv('UNS_CHROMIUM'):options['executable_path']=os.environ['UNS_CHROMIUM']
    elif os.getenv('UNS_BROWSER_CHANNEL'):options['channel']=os.environ['UNS_BROWSER_CHANNEL']
    browser=w.chromium.launch(**options)
    try:check(browser,f'http://127.0.0.1:{server.server_port}/UNS/')
    finally:browser.close()
  finally:server.shutdown();thread.join()
if __name__=='__main__':main()
