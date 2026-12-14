// © 2026 Hublot_Cheung · Non-commercial study and collaborative development only.
import { px, ellipse, line, type Ctx } from './canvas';
export const SPECIAL_KINDS = ['bomber', 'shield', 'summoner', 'spiker'] as const;
/** Distinct silhouettes at native 32px; chapter colors never carry the cue alone. */
export function drawSpecial(ctx: Ctx, kind: typeof SPECIAL_KINDS[number], chapter: number, frame: number): void {
  const metal = ['#987159','#7d96a1','#879e75','#9585a4'][chapter];
  const glow = ['#ffc58a','#a7e5fa','#d2e6a0','#e6b4f7'][chapter];
  const phase = frame / 6 * Math.PI * 2;
  const bob = Math.round(Math.sin(phase));
  const stride = Math.round(Math.cos(phase) * 2);
  ctx.clearRect(0,0,32,32);
  if (kind === 'bomber') {
    line(ctx,8,25,5+stride,31,'#151c23',3);line(ctx,23,25,27-stride,31,'#151c23',3);
    ellipse(ctx,16,20,12,11,'#151c23');ellipse(ctx,16,19,10,9,metal);
    ellipse(ctx,16,20,6,6,'#482b26');ellipse(ctx,16,20,3+bob,4,glow);
    line(ctx,16,10,19,4,'#151c23',3);px(ctx,18,2+bob,3,3,glow);
  } else if(kind === 'shield') {
    px(ctx,10,9+bob,14,19, '#151c23');px(ctx,12,10+bob,10,16,metal);
    px(ctx,11,4+bob,12,10,'#151c23');px(ctx,13,6+bob,8,5,metal);
    px(ctx,19,8+bob,3,2,glow);px(ctx,9+stride,28,5,4,metal);px(ctx,20-stride,28,5,4,metal);
    px(ctx,23,10,8,21,'#151c23');px(ctx,24,12,6,16,'#80b9d2');
    line(ctx,27,13,27,27,glow,1);
  } else if(kind === 'summoner') {
    for(let y=10;y<31;y++) px(ctx,16-(y-8)/2,y,y-8,1,'#151c23');
    px(ctx,12,14,8,14,metal);ellipse(ctx,16,8+bob,7,7,'#151c23');
    px(ctx,12,7+bob,8,5,metal);px(ctx,13,8+bob,2,2,glow);px(ctx,18,8+bob,2,2,glow);
    line(ctx,28,7,28,31,metal,2);ellipse(ctx,28,5+bob,3,3,glow);
    px(ctx,7+stride,16-bob,2,2,glow);
    px(ctx,15,20,2,7,glow);
  } else {
    ellipse(ctx,16,24,15,8,'#151c23');ellipse(ctx,16,24,12,6,metal);
    for(let i=0;i<4;i++) {
      const x=4+i*7, lift=Math.round(Math.sin(phase+i)*2);
      line(ctx,x,24,x+3,9+(i%2)*3+lift,'#151c23',4);
      line(ctx,x+1,22,x+3,10+(i%2)*3+lift,glow,1);
    }
    px(ctx,13,25,6,2,glow);
  }
}
