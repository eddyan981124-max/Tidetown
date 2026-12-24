# Run after source changes to refresh offline exports.
import json,re
from pathlib import Path
root=Path(__file__).resolve().parent
def read(name):return (root/name).read_text(encoding='utf-8')
def inline(match):
 name=match[1]
 if name=='wall-template.js':return ''
 return '<script>\n'+read(name).replace('</script','<\\/script')+'\n</script>'
page=re.sub(r'<script src="([^"]+)"></script>',inline,read('index.html'))
page=page.replace('<header>', '''<style>body{overflow:hidden}body>*:not(canvas):not(script){display:none!important}</style>
<script>window.tideWallpaper=__TIDE_DATA__;
window.wallpaperPropertyListener={
 applyGeneralProperties:p=>{if(p.fps>0)window.tideWallpaper.fps=p.fps},
 setPaused:p=>{window.tideWallpaper.paused=p}
}</script><header>''')
page+='\n<!--\n'+read('LICENSE-three.txt')+'\n-->'
(root/'wall-template.js').write_text('window.wallTemplate='+json.dumps(page,ensure_ascii=False),encoding='utf-8')
out=root.parent/'Tide-Wallpaper'
out.mkdir(exist_ok=True)
data=dict(corner=True,largeBay=True,people=True,population=[1]*6,gulls=6,mode=0,night=False,cruise=True)
(out/'index.html').write_text(page.replace('__TIDE_DATA__',json.dumps(data)),encoding='utf-8')
