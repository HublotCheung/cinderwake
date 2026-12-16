// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
const assert=require('node:assert/strict'),load=require('./pure-loader.cjs')();
const {resolveTouchLayout,defaultLayout,presetLayout,clampTouchOpacity,movePlacement,resizePlacement,TOUCH_LAYOUT}=load('src/input/touchLayout.ts');
const right=presetLayout('right'),left=presetLayout('left');
for(const id of Object.keys(right)) {
  assert.equal(left[id].x,100-right[id].x);
  assert.equal(left[id].y,right[id].y);assert.equal(left[id].size,right[id].size);
}
left.stick.x=50;assert.equal(presetLayout('left').stick.x,85,'presets must be independent copies');
assert.equal(clampTouchOpacity(0.05),TOUCH_LAYOUT.minOpacity);
assert.equal(clampTouchOpacity(4),TOUCH_LAYOUT.maxOpacity);
assert.equal(clampTouchOpacity(Number.NaN),TOUCH_LAYOUT.defaultOpacity);
const origin=defaultLayout().stick;
assert.equal(resizePlacement(origin,20,10).size,142);
assert.equal(resizePlacement(origin,-100,-100).size,44);
assert.equal(resizePlacement(origin,100,100).size,150);
assert.equal(resizePlacement(origin,Number.NaN,Number.NaN).size,112);
assert.equal(resizePlacement(origin,6,6,0.6).size,132);
assert.equal(resizePlacement(origin,20,10).x,origin.x);
const moved=movePlacement(origin,120,-120);
assert.equal(moved.x,TOUCH_LAYOUT.maxPercent);assert.equal(moved.y,TOUCH_LAYOUT.minPercent);assert.equal(moved.size,origin.size);
const still=movePlacement(origin,0,0);
assert.equal(still.x,origin.x);assert.equal(still.y,origin.y);assert.equal(still.size,origin.size);
const invalid=movePlacement(origin,Number.NaN,Number.NaN);
assert.equal(invalid.x,origin.x);assert.equal(invalid.y,origin.y);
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
const editorPortrait=resolveTouchLayout(defaultLayout(),390,413,true,true,false);
assert.equal(editorPortrait.more,undefined);
assert(editorPortrait.skill1&&editorPortrait.interact&&editorPortrait.run,'editor exposes every control');
console.log('PASS five viewport layouts, worst-case overlaps, 44px targets, 8px gaps, in-field editor and immutable preferences');
