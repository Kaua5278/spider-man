from pathlib import Path
p=Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\index.html")
s=p.read_text(encoding="utf-8")
s=s.replace('<link rel="stylesheet" href="art-direction.css?v=15">','<link rel="stylesheet" href="art-direction.css?v=15">\n  <link rel="stylesheet" href="scroll-director.css?v=16">')
s=s.replace('  <script src="motion.js?v=4" defer></script>','  <!-- Native motion disabled: GSAP now owns section transforms and progress. -->')
s=s.replace('  <script src="cinematic.js?v=13" defer></script>','  <!-- Legacy cinematic text splitting disabled to prevent competing scroll transforms. -->\n  <script src="gsap.min.js" defer></script>\n  <script src="ScrollTrigger.min.js" defer></script>\n  <script src="SplitText.min.js" defer></script>\n  <script src="lenis.min.js" defer></script>\n  <script src="scroll-director.js?v=16" defer></script>')
p.write_text(s,encoding="utf-8")
print('V16_OK',s.count('scroll-director.js'),s.count('motion.js?v=4'),s.count('cinematic.js?v=13'))
