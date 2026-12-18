// Resample only the selected tile, outside the UI thread. Use a separable
// Lanczos-3 kernel and clamp each result to nearby levels to limit ringing.
function taps(src,dst){
 const idx=new Int32Array(dst*6), weight=new Float32Array(dst*6);
 const sinc=x=>Math.abs(x)<1e-7?1:Math.sin(Math.PI*x)/(Math.PI*x);
 for(let i=0;i<dst;i++){
   const p=(i+.5)*src/dst-.5, base=Math.floor(p)-2;
   let total=0;
   for(let k=0;k<6;k++){
     const d=p-base-k, j=i*6+k;
     idx[j]=Math.max(0,Math.min(src-1,base+k));
     total+=weight[j]=sinc(d)*sinc(d/3);
   }
   for(let k=0;k<6;k++)weight[i*6+k]/=total;
 }
 return {idx,weight};
}
function pass(input,w,h,size,output){
 const {idx,weight}=taps(w,size);
 // Transpose so the second pass runs along the other axis.
 for(let y=0;y<h;y++)for(let x=0;x<size;x++){
   const p=x*6, offset=4*y*w, dst=4*(x*h+y);
   for(let c=0;c<3;c++){
     let sum=0;
     for(let k=p;k<p+6;k++)sum+=input[offset+idx[k]*4+c]*weight[k];
     const a=input[offset+idx[p+2]*4+c], b=input[offset+idx[p+3]*4+c];
     output[dst+c]=Math.max(Math.min(a,b)-4,Math.min(Math.max(a,b)+4,sum));
   }
   output[dst+3]=255;
 }
}
self.onmessage=({data:{image,width,height,id}})=>{
 try{
   const {width:w,height:h}=image;
   const ctx=new OffscreenCanvas(w,h).getContext('2d');
   ctx.drawImage(image,0,0);
   const middle=new Float32Array(4*width*h),out=new ImageData(width,height);
   pass(ctx.getImageData(0,0,w,h).data,w,h,width,middle);
   pass(middle,h,width,height,out.data);
   self.postMessage({id,out},[out.data.buffer]);
 }finally{image.close()}
};
