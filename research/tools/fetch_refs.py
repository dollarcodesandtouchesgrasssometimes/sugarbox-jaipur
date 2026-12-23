"""Download the publicly displayed reference images listed by the browser research pass.
Usage: python fetch_refs.py <file containing the URLs> <research/originals dir>"""
import re,sys,urllib.request,pathlib
txt=open(sys.argv[1],encoding='utf8',errors='ignore').read().replace('\\\\n','\n').replace('\\n','\n').replace('\\u0026','&')
out=pathlib.Path(sys.argv[2])
jobs={}
for m in re.finditer(r'(?:^|["\s])(D[\w-]{10}) (https://scontent\.cdninstagram\.com/[^\s"\\]+)',txt): jobs[out/'instagram'/f'{m[1]}.jpg']=m[2]
m=re.search(r'https://scontent\.cdninstagram\.com/v/t51\.82787-19/[^\s"\\]+oe=\w+',txt)
if m: jobs[out/'instagram'/'profile-logo.jpg']=m[0]
for m in re.finditer(r'(\d+) \| (?:Photo|Video)[^|]*\|[^|]*\|[^|]*\| (https://lh3\.googleusercontent\.com/[\w/-]+)',txt): jobs[out/'google'/f'g{int(m[1])+1:02d}.jpg']=m[2]+'=s2400'
for m in re.finditer(r'"([^"\\]+)\\?",\s*\d+,\s*\d+,\s*\\?"(https://media-assets\.swiggy\.com/[^\s"\\]+(?:FOOD_CATALOG|RX_THUMBNAIL)[^\s"\\]+)',txt):
    slug=re.sub(r'\W+','-',m[1].lower()).strip('-')
    jobs[out/'swiggy'/f'{slug}.jpg']='https://media-assets.swiggy.com/swiggy/image/upload/f_jpg,q_90,w_1600,c_limit/'+re.search(r'(?:FOOD_CATALOG|RX_THUMBNAIL).*',m[2])[0]
m=re.search(r'https://b\.zmtcdn\.com/data/pictures/chains/[^\s"\\?]+',txt)
if m: jobs[out/'zomato'/'cover.jpg']=m[0]
for p,u in jobs.items():
    try:
        b=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=60).read(); p.write_bytes(b); print(p.name,len(b))
    except Exception as e: print('FAIL',p.name,e)
