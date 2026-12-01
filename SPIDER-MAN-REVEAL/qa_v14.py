from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.common.by import By
import time
o=Options();o.add_argument('--headless=new');o.add_argument('--enable-webgl');o.add_argument('--use-angle=swiftshader');o.add_argument('--window-size=1600,900')
o.set_capability('goog:loggingPrefs',{'browser':'ALL'})
d=webdriver.Edge(options=o)
try:
 d.get('http://localhost:5174/?v=14')
 d.execute_script("document.querySelector('#multiverso').scrollIntoView({block:'center',behavior:'instant'})")
 time.sleep(4)
 print('3D',d.execute_script("return {status:document.documentElement.dataset.webgl,model:document.documentElement.dataset.spiderModel,fps:document.documentElement.dataset.spiderFps,draws:document.documentElement.dataset.spiderDrawCalls}"),flush=True)
 print('STYLE',d.execute_script("return {bg:getComputedStyle(document.querySelector('.webverse-sticky')).backgroundColor,ring:getComputedStyle(document.querySelector('.ring-one')).opacity,art:!!document.querySelector('link[href*=art-direction]')}"),flush=True)
 d.save_screenshot(r'C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\preview-v14.png')
 for c in ['spiderZoomIn','spiderZoomOut','spiderFront','spiderNight','spinWeb','explodeWeb']:
  d.find_element(By.ID,c).click()
 print('CONTROLS_OK',True,flush=True)
 print('ERRORS',[x['message'][-250:] for x in d.get_log('browser') if x['level']=='SEVERE'],flush=True)
finally:d.quit()
