#!/usr/bin/env python3
"""由 產生程式/page.html 產生 ../index.html（電腦版）與 ../m.html（手機版）；兩版共用 ../data.js、app.css、app.js。
用法：python3 產生程式/make_mobile.py   （不要手改 index.html／m.html）"""
import os,time
here=os.path.dirname(os.path.abspath(__file__)); root=os.path.dirname(here)
ts=time.strftime('%Y%m%d%H%M'); src=open(os.path.join(here,'page.html'),encoding='utf-8').read()
redir='<script>(function(){try{var h=location.hash;if(sessionStorage.getItem("ma_view")==="pc")return;if(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)||innerWidth<700)location.replace("m.html"+h)}catch(e){}})()</script>'
def build(mob):
    h=src.replace('__TS__',ts).replace('__BODYCLS__','mob' if mob else '').replace('__REDIR__','' if mob else redir)
    return h.replace('__SWITCH__','💻 電腦版' if mob else '📱 手機版')
open(os.path.join(root,'index.html'),'w',encoding='utf-8').write(build(False))
open(os.path.join(root,'m.html'),'w',encoding='utf-8').write(build(True)); print('ok',ts)
