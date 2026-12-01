from pathlib import Path
p=Path(r"C:\Users\kauak\OneDrive\Desktop\SPIDER-MAN-REVEAL\index.html")
s=p.read_text(encoding='utf-8')
s=s.replace('<link rel="stylesheet" href="scroll-director.css?v=16">','<link rel="stylesheet" href="scroll-director.css?v=16">\n  <link rel="stylesheet" href="spider-narrative.css?v=16">')
s=s.replace('<script src="scroll-director.js?v=16" defer></script>','<script src="scroll-director.js?v=16" defer></script>\n  <script src="spider-narrative.js?v=16" defer></script>')
p.write_text(s,encoding='utf-8')
print('NARRATIVE_OK', 'spider-narrative.js' in s)
