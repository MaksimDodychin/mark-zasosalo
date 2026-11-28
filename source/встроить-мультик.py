from pathlib import Path
import re
root=Path(__file__).resolve().parent
p=root/'Засосало.html'
s=p.read_text()
block='/* CASTLE_CARTOON_BEGIN */\n'+(root/'замковая-трасса.js').read_text()+'/* CASTLE_CARTOON_END */'
s,n=re.subn(r'/\* CASTLE_CARTOON_BEGIN \*/[\s\S]*?/\* CASTLE_CARTOON_END \*/',lambda _:block,s,count=1)
if n!=1:raise RuntimeError('Не найден блок мультика')
p.write_text(s)
