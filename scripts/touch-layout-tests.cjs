// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),load=require('./pure-loader.cjs')();
const {resolveTouchLayout,defaultLayout}=load('src/input/touchLayout.ts');
for(const [width,height,portrait] of [[844,390,false],[667,375,false],[390,413,true],[768,502,true],[320,278,true]]) {
  for(const expanded of [false,true]) for(const custom of [false,true]) {
    const saved=defaultLayout();
    if(custom) Object.values(saved).forEach(p=>Object.assign(p,{x:50,y:50,size:150}));
    const before=JSON.stringify(saved),result=resolveTouchLayout(saved,width,height,portrait,expanded),rects=Object.values(result);
    assert.equal(JSON.stringify(saved),before,'responsive resolution must not overwrite requested layout');
    for(let i=0;i<rects.length;i++) {
      const p=rects[i];assert(p.size>=44);assert(p.x-p.size/2>=0&&p.x+p.size/2<=width);
      assert(p.y-p.size/2>=0&&p.y+p.size/2<=height);
      for(let j=0;j<i;j++) {const q=rects[j];assert(Math.abs(p.x-q.x)>=(p.size+q.size)/2+8 || Math.abs(p.y-q.y)>=(p.size+q.size)/2+8);}
    }
    assert.equal(!!result.skill1,!portrait||expanded);
  }
}
console.log('PASS five viewport layouts, worst-case overlaps, 44px targets, 8px gaps and immutable preferences');
