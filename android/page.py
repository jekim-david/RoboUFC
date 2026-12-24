# 웹 버전 → 앱에 넣을 한 파일 (엔진과 글꼴 내장)
import base64,os,sys
d=os.path.dirname(os.path.abspath(__file__))+'/';s=open(d+'../web/index.html',encoding='utf8').read()
def R(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]);s=s.replace(a,b)
F=lambda n,w,f:"@font-face{font-family:'%s';font-weight:%d;src:url(data:font/ttf;base64,%s)}"%(n,w,base64.b64encode(open(d+'vendor/'+f,'rb').read()).decode())
R('<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Gothic+A1:wght@400;700&display=swap">','<style>'+F('Black Han Sans',400,'blackhansans_BlackHanSans-Regular.ttf')+F('Gothic A1',400,'gothica1_GothicA1-Regular.ttf')+F('Gothic A1',700,'gothica1_GothicA1-Bold.ttf')+'</style>')
t=open(d+'vendor/three.min.js',encoding='utf8').read();assert '</script' not in t
R('<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>','<script>'+t+'</script>')
i=s.index("<script>window.THREE||");j=s.index('</script>',s.index('<\\/script>',i))+9;s=s[:i]+s[j:]
b='''
/* 안드로이드 뒤로 가기 */
window.__idle=()=>view==='garage'&&!$('.ov')&&$('#home')&&!$('#dx')&&!$('#zv')?1:0;
window.__back=()=>{const o=$$('.ov').pop();if(o){if(o.id==='res'||o.id==='cor'||o.id==='tov')return 1;const x=o.querySelector('[data-x]');if(x)x.click();else o.remove();return 1}
 if(view==='fight'&&FT){if(FT.tr){trainEnd();return 1}if(!FT.pause){const p=$('#ps');if(p&&FT.phase==='fight'){p.click();return 1}}return 0}
 const z=$('#zkx')||$('#zx');if(z){z.click();return 1}const q=$('#dx');if(q){q.click();return 1}if($('#home'))return 0;const b=$('#bb');if(b&&b.offsetParent){b.click();return 1}if($('.tabs')&&S?.me){title();return 1}return 0};
'''
k=s.rindex('}</script>');s=s[:k]+b+s[k:]
v=open(d+'version.txt').read().strip();R('</style></head>','.in h1::after,#home .hd .f::after{content:"v'+v+'";font:400 13px "Gothic A1",sans-serif;color:var(--mut);margin-left:8px;letter-spacing:0}</style></head>')
assert 'src="http' not in s and 'href="http' not in s
open(d+'assets/index.html','w',encoding='utf8').write(s);print(len(s)//1024,'KB')
