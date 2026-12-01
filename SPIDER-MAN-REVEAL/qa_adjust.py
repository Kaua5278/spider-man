from pathlib import Path
p=Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\qa_v16.py")
s=p.read_text(encoding='utf-8')
s=s.replace(" d.get('http://localhost:5174/?v=16')"," d.execute_cdp_cmd('Emulation.setEmulatedMedia',{'features':[{'name':'prefers-reduced-motion','value':'no-preference'},{'name':'pointer','value':'fine'}]})\n d.get('http://localhost:5174/?v=16')")
s=s.replace("'triggers:ScrollTrigger.getAll().length'","'triggers:ScrollTrigger.getAll().length'")
p.write_text(s,encoding='utf-8')
