from selenium import webdriver
from selenium.webdriver.edge.options import Options
from selenium.webdriver.common.by import By
import time
o=Options();o.add_argument('--headless=new');o.add_argument('--window-size=1600,900');o.set_capability('goog:loggingPrefs',{'browser':'ALL'})
d=webdriver.Edge(options=o)
try:
 d.execute_cdp_cmd('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'no-preference'}]})
 d.get('http://localhost:5174/?v=13')
 time.sleep(2.4)
 print('INTRO_DONE',d.execute_script("return {loader:!!document.querySelector('.cine-loader'),ready:document.body.classList.contains('cine-ready'),replay:!!document.querySelector('.cine-repeat'),lines:document.querySelectorAll('.scroll-line').length}"),flush=True)
 d.find_element(By.CLASS_NAME,'cine-repeat').click()
 time.sleep(.15)
 print('REPLAY_STARTED',d.execute_script("return !!document.querySelector('.cine-loader')"),flush=True)
 time.sleep(2.4)
 print('REPLAY_FINISHED',d.execute_script("return !document.querySelector('.cine-loader')"),flush=True)
 d.execute_script("document.querySelector('#historia').scrollIntoView({behavior:'instant'})")
 time.sleep(1)
 print('SCROLL_TEXT',d.execute_script("return [...document.querySelectorAll('#historia .scroll-line')].map(e=>({visible:e.classList.contains('lit'),opacity:getComputedStyle(e).opacity}))"),flush=True)
 print('ERRORS',[x['message'][-350:] for x in d.get_log('browser') if x['level']=='SEVERE'],flush=True)
finally:d.quit()
