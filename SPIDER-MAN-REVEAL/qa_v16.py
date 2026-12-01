from selenium import webdriver
from selenium.webdriver.edge.options import Options
import time
o=Options();o.add_argument('--headless=new');o.add_argument('--enable-webgl');o.add_argument('--use-angle=swiftshader');o.add_argument('--window-size=1440,900');o.set_capability('goog:loggingPrefs',{'browser':'ALL'})
d=webdriver.Edge(options=o)
try:
 d.execute_cdp_cmd('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'no-preference'},{'name':'pointer','value':'fine'}]})
 d.get('http://localhost:5174/?v=16')
 time.sleep(2)
 print('ENGINE',d.execute_script("return {engine:document.documentElement.dataset.motionEngine,gsap:typeof gsap,trigger:typeof ScrollTrigger,lenis:!!window.__spiderScrollDirector?.lenis,split:document.querySelectorAll('.sm-line-inner').length,words:document.querySelectorAll('.sm-word').length,triggers:ScrollTrigger.getAll().length}"),flush=True)
 for s in ['historia','sentido','teias','multiverso','laboratorio']:
  d.execute_script("document.getElementById(arguments[0]).scrollIntoView({behavior:'instant',block:'center'})",s)
  time.sleep(.5)
  print('SECTION',s,d.execute_script("return {scrollY,progress:getComputedStyle(document.querySelector('.sm-scroll-progress span')).transform,webgl:document.documentElement.dataset.webgl}"),flush=True)
 d.execute_script("window.scrollTo({top:0,behavior:'instant'})")
 time.sleep(.4)
 print('COMPARE',d.execute_script("return {slider:document.querySelector('#identitySlider').value,clip:getComputedStyle(document.querySelector('#storyPeter')).clipPath}"),flush=True)
 print('ERRORS',[x['message'][-360:] for x in d.get_log('browser') if x['level']=='SEVERE'],flush=True)
 d.save_screenshot(r'C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\preview-v16.png')
finally:d.quit()
