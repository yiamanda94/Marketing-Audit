import re
def norm(s): return re.sub(r'\s+',' ',str(s).replace('\xa0',' ')).strip()
def trail(s):
    s=norm(s)
    if '花雕雞' in s:
        if s.endswith('1項以下'): return -1
        if s.endswith('有其中2項'): return 0
        if s.endswith('3項皆有'): return 1
    m=re.search(r'([+-])\s?(\d+)$',s)
    return int(m.group(1)+m.group(2)) if m else None
def score_row(labels,vals):
    base=65; items=[]
    for lab,v in zip(labels,vals):
        if lab is None or v is None: continue
        L=norm(lab)
        if not L.startswith(('啤酒','酒類','泡麵','飲料','易洗樂','其他','是否為菸酒專')): continue
        if L.endswith('是否為菸酒專\\是'):
            if v=='v': base=70
            continue
        if '是否為菸酒專' in L: continue
        if L.startswith('其他\\加分 ('):
            if isinstance(v,(int,float)) and v: items.append(('其他｜加分',v))
            continue
        if L.startswith('其他\\扣分 ('):
            if isinstance(v,(int,float)) and v: items.append(('其他｜扣分',-abs(v)))
            continue
        if L.startswith('其他\\') or L.startswith('照片上傳'): continue
        if isinstance(v,str):
            if v.strip()=='v': p=trail(L)
            else:
                m=re.search(r'([+-])\s?(\d+)$',norm(v)); p=int(m.group(1)+m.group(2)) if m else None
            if p: items.append((L,p))
    return base,items,base+sum(p for _,p in items)
