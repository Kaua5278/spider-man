from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.common.by import By
import time
o=Options();o.add_argument('--headless=new');o.add_argument('--window-size=1600,900');o.set_capability('goog:loggingPrefs',{'browser':'ALL'})
d=webdriver.Edge(options=o)
try:
 d.execute_cdp_cmd('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'no-preference'}]})
 d.get('http://localhost:5174/?debug=12')
 for seconds in [0.2,1.3,3.0]:
  time.sleep(seconds)
  print('STATE',seconds,d.execute_script("""return {ready:document.readyState,loader:!!document.querySelector('.cine-loader'),loading:document.body.classList.contains('cine-loading'),readyClass:document.body.classList.contains('cine-ready'),headlines:document.querySelectorAll('.scroll-line').length,words:document.querySelectorAll('.scroll-word').length,dataset:document.documentElement.dataset.cinematic,bodyOverflow:getComputedStyle(document.body).overflow}"""),flush=True)
 d.execute_script("document.querySelector('#historia').scrollIntoView({behavior:'instant'})")
 time.sleep(.7)
 print('SCROLL',d.execute_script("""let el=document.querySelector('#historia .section-display');return {scrollY,lines:[...el.querySelectorAll('.scroll-line')].map(x=>({lit:x.classList.contains('lit'),opacity:getComputedStyle(x).opacity})),html:el.innerHTML.slice(0,700)}"""),flush=True)
 print('ERRORS',d.get_log('browser'),flush=True)
 d.save_screenshot(r'C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\debug-cinematic.png')
finally:d.quit()
