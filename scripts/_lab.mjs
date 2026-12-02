import sharp from 'sharp';
const lin=(c)=>{c/=255;return c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4};
const lab=(r,g,b)=>{const R=lin(r),G=lin(g),B=lin(b);const X=(0.4124*R+0.3576*G+0.1805*B)/0.95047,Y=0.2126*R+0.7152*G+0.0722*B,Z=(0.0193*R+0.1192*G+0.9505*B)/1.08883;const f=t=>t>0.008856?Math.cbrt(t):7.787*t+16/116;return [116*f(Y)-16,500*(f(X)-f(Y)),200*(f(Y)-f(Z))]};
const {data,info}=await sharp(process.argv[2]).resize(480).removeAlpha().raw().toBuffer({resolveWithObject:true});
const A=[],B=[];for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++){const i=(y*info.width+x)*3,[L,a,b]=lab(data[i],data[i+1],data[i+2]);if(L>55)A.push(a);if(y<info.height*0.15)B.push(b);}
A.sort((m,n)=>m-n);console.log('p99 a*',A[Math.floor(A.length*.99)].toFixed(1),'sky b*',(B.reduce((m,n)=>m+n,0)/B.length).toFixed(1));
