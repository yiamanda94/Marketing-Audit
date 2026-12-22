import json,sys,time
ver=sys.argv[1]; asof=sys.argv[2]
d=json.load(open('/home/claude/q4/data2.json')); p=json.load(open('/home/claude/q4/photos.json'))
js='var D=%s;\nvar PH=%s;\nvar VER="%s",AS_OF="%s",BUILT="%s";\n'%(json.dumps(d,ensure_ascii=False,separators=(',',':')),json.dumps(p,ensure_ascii=False,separators=(',',':')),ver,asof,time.strftime('%Y/%m/%d %H:%M'))
open(__import__('os').path.join(__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__))),'data.js'),'w',encoding='utf-8').write(js); print(len(js))
