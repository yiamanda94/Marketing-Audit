import sys,re,json,os,io,shutil,collections,openpyxl
sys.path.insert(0,'/home/claude/q4'); import scorer
from PIL import Image
SRC=sys.argv[1]; SITE='/home/claude/q4/Marketing-Audit'
CATS=['啤酒','酒類','泡麵','飲料','易洗樂','其他']; YUN='雲泡罐'
def cat(h):
    for k in CATS:
        if h.startswith(k): return k
def clean(h,k):
    h=scorer.norm(h); h=re.sub(r'^'+k+r'[：:]?','',h).replace('\\','｜').strip('｜ '); return h
d=json.load(open('/home/claude/q4/data2.json')); ph=json.load(open('/home/claude/q4/photos.json'))
wb=openpyxl.load_workbook(SRC); ws=wb.active
g=[c.value for c in ws[1]]; s2=[c.value for c in ws[2]]
labels=[];cur=None
for a,b in zip(g,s2):
    if a: cur=a
    labels.append(None if cur is None else (cur if (b is None and a) or b==cur else (cur+'\\'+b if b else cur)))
st=[]
for r in range(3,ws.max_row+1):
    v=[c.value for c in ws[r]]
    if not v[g.index('店家')]: continue
    base,items,tot=scorer.score_row(labels,v); its=[];yun=0
    for lab,p in items:
        k=cat(lab) or ('其他' if lab.startswith('其他') else None)
        if YUN in lab: yun=p; continue
        its.append([k,clean(lab,k),p])
    assert base+sum(p for _,_,p in its)+yun==tot
    H=lambda n:v[g.index(n)]
    st.append(dict(so=H('店家區域').replace('北部-',''),type=H('店家型態'),name=H('店家'),code=H('店家代碼'),chk=H('查核人員姓名'),time=str(H('回報時間'))[5:16].replace('-','/'),month=str(H('月份'))[:7],base=base,items=its,yun=yun))
d['q4']=dict(stores=st,summ={})
json.dump(d,open('/home/claude/q4/data2.json','w'),ensure_ascii=False)
# photos q4
CODECOL=g.index('店家代碼')
PHCOL={i:s2[i] for i,x in enumerate(labels) if x and x.startswith('照片上傳') and s2[i] in CATS}
assert len(PHCOL)==6,PHCOL
shutil.rmtree(f'{SITE}/photos/q4',ignore_errors=True)
cnt=collections.Counter(); ph['q4']={}
for im in sorted(ws._images,key=lambda i:(i.anchor._from.row,i.anchor._from.col)):
    a=im.anchor._from; code=ws.cell(a.row+1,CODECOL+1).value; c=PHCOL.get(a.col)
    if not c: continue
    cnt[(code,c)]+=1; n=cnt[(code,c)]; rel=f'q4/{code}/{c}-{n}.jpg'; p=f'{SITE}/photos/{rel}'
    os.makedirs(os.path.dirname(p),exist_ok=True)
    x=Image.open(io.BytesIO(im._data())).convert('RGB'); x.thumbnail((900,900)); x.save(p,'JPEG',quality=70,optimize=True)
    ph['q4'].setdefault(code,[]).append([c,'photos/'+rel])
json.dump(ph,open('/home/claude/q4/photos.json','w'),ensure_ascii=False)
bySo=collections.Counter(s['so'] for s in st)
print('stores',len(st),'yun',sum(s['yun'] for s in st),dict(bySo),'photos',sum(len(x) for x in ph['q4'].values()),'stores w/photo',len(ph['q4']))
nop=[s['code'] for s in st if s['code'] not in ph['q4']]; print('no photo',len(nop))
