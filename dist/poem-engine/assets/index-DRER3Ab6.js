(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const Eo="160",ci={ROTATE:0,DOLLY:1,PAN:2},hi={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},ul=0,Zo=1,dl=2,$0=1,q0=2,mn=3,Fn=0,Le=1,_n=2,Ln=0,Li=1,Jo=2,Qo=3,ta=4,fl=5,Zn=100,pl=101,ml=102,ea=103,na=104,gl=200,_l=201,vl=202,xl=203,ao=204,lo=205,Ml=206,yl=207,bl=208,Sl=209,El=210,wl=211,Tl=212,Al=213,Cl=214,Rl=0,Pl=1,Ll=2,qs=3,Dl=4,Ul=5,Nl=6,Il=7,Y0=0,Ol=1,Fl=2,Dn=0,kl=1,Bl=2,zl=3,Hl=4,Gl=5,Vl=6,j0=300,Ni=301,Ii=302,co=303,ho=304,cr=306,uo=1e3,tn=1001,fo=1002,Ae=1003,ia=1004,yr=1005,Ge=1006,Wl=1007,is=1008,Un=1009,Xl=1010,$l=1011,wo=1012,K0=1013,Rn=1014,Pn=1015,ss=1016,Z0=1017,J0=1018,ti=1020,ql=1021,en=1023,Yl=1024,jl=1025,ei=1026,Oi=1027,Kl=1028,Q0=1029,Zl=1030,t1=1031,e1=1033,br=33776,Sr=33777,Er=33778,wr=33779,sa=35840,ra=35841,oa=35842,aa=35843,n1=36196,la=37492,ca=37496,ha=37808,ua=37809,da=37810,fa=37811,pa=37812,ma=37813,ga=37814,_a=37815,va=37816,xa=37817,Ma=37818,ya=37819,ba=37820,Sa=37821,Tr=36492,Ea=36494,wa=36495,Jl=36283,Ta=36284,Aa=36285,Ca=36286,i1=3e3,ni=3001,Ql=3200,tc=3201,s1=0,ec=1,We="",Me="srgb",xn="srgb-linear",To="display-p3",hr="display-p3-linear",Ys="linear",ee="srgb",js="rec709",Ks="p3",ui=7680,Ra=519,nc=512,ic=513,sc=514,r1=515,rc=516,oc=517,ac=518,lc=519,Pa=35044,La="300 es",po=1035,vn=2e3,Zs=2001;class li{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const Ee=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Gs=Math.PI/180,mo=180/Math.PI;function cs(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ee[i&255]+Ee[i>>8&255]+Ee[i>>16&255]+Ee[i>>24&255]+"-"+Ee[t&255]+Ee[t>>8&255]+"-"+Ee[t>>16&15|64]+Ee[t>>24&255]+"-"+Ee[e&63|128]+Ee[e>>8&255]+"-"+Ee[e>>16&255]+Ee[e>>24&255]+Ee[n&255]+Ee[n>>8&255]+Ee[n>>16&255]+Ee[n>>24&255]).toLowerCase()}function ye(i,t,e){return Math.max(t,Math.min(e,i))}function cc(i,t){return(i%t+t)%t}function Ar(i,t,e){return(1-e)*i+e*t}function Da(i){return(i&i-1)===0&&i!==0}function go(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Wi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Re(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const hc={DEG2RAD:Gs};class gt{constructor(t=0,e=0){gt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ye(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Xt{constructor(t,e,n,s,r,a,o,l,c){Xt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],p=n[5],_=n[8],g=s[0],m=s[3],u=s[6],x=s[1],v=s[4],b=s[7],R=s[2],T=s[5],C=s[8];return r[0]=a*g+o*x+l*R,r[3]=a*m+o*v+l*T,r[6]=a*u+o*b+l*C,r[1]=c*g+h*x+d*R,r[4]=c*m+h*v+d*T,r[7]=c*u+h*b+d*C,r[2]=f*g+p*x+_*R,r[5]=f*m+p*v+_*T,r[8]=f*u+p*b+_*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=h*a-o*c,f=o*l-h*r,p=c*r-a*l,_=e*d+n*f+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return t[0]=d*g,t[1]=(s*c-h*n)*g,t[2]=(o*n-s*a)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-o*e)*g,t[6]=p*g,t[7]=(n*l-c*e)*g,t[8]=(a*e-n*r)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Cr.makeScale(t,e)),this}rotate(t){return this.premultiply(Cr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Cr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Cr=new Xt;function o1(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Js(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function uc(){const i=Js("canvas");return i.style.display="block",i}const Ua={};function Qi(i){i in Ua||(Ua[i]=!0,console.warn(i))}const Na=new Xt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Ia=new Xt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),ps={[xn]:{transfer:Ys,primaries:js,toReference:i=>i,fromReference:i=>i},[Me]:{transfer:ee,primaries:js,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[hr]:{transfer:Ys,primaries:Ks,toReference:i=>i.applyMatrix3(Ia),fromReference:i=>i.applyMatrix3(Na)},[To]:{transfer:ee,primaries:Ks,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Ia),fromReference:i=>i.applyMatrix3(Na).convertLinearToSRGB()}},dc=new Set([xn,hr]),Qt={enabled:!0,_workingColorSpace:xn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!dc.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;const n=ps[t].toReference,s=ps[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return ps[i].primaries},getTransfer:function(i){return i===We?Ys:ps[i].transfer}};function Di(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Rr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let di;class a1{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{di===void 0&&(di=Js("canvas")),di.width=t.width,di.height=t.height;const n=di.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=di}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Js("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Di(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Di(e[n]/255)*255):e[n]=Di(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let fc=0;class l1{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:fc++}),this.uuid=cs(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Pr(s[a].image)):r.push(Pr(s[a]))}else r=Pr(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Pr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?a1.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let pc=0;class Fe extends li{constructor(t=Fe.DEFAULT_IMAGE,e=Fe.DEFAULT_MAPPING,n=tn,s=tn,r=Ge,a=is,o=en,l=Un,c=Fe.DEFAULT_ANISOTROPY,h=We){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:pc++}),this.uuid=cs(),this.name="",this.source=new l1(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Xt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ni?Me:We),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==j0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case uo:t.x=t.x-Math.floor(t.x);break;case tn:t.x=t.x<0?0:1;break;case fo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case uo:t.y=t.y-Math.floor(t.y);break;case tn:t.y=t.y<0?0:1;break;case fo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===Me?ni:i1}set encoding(t){Qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ni?Me:We}}Fe.DEFAULT_IMAGE=null;Fe.DEFAULT_MAPPING=j0;Fe.DEFAULT_ANISOTROPY=1;class _e{constructor(t=0,e=0,n=0,s=1){_e.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],p=l[5],_=l[9],g=l[2],m=l[6],u=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+g)<.1&&Math.abs(_+m)<.1&&Math.abs(c+p+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(c+1)/2,b=(p+1)/2,R=(u+1)/2,T=(h+f)/4,C=(d+g)/4,H=(_+m)/4;return v>b&&v>R?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=T/n,r=C/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=T/s,r=H/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=C/r,s=H/r),this.set(n,s,r,e),this}let x=Math.sqrt((m-_)*(m-_)+(d-g)*(d-g)+(f-h)*(f-h));return Math.abs(x)<.001&&(x=1),this.x=(m-_)/x,this.y=(d-g)/x,this.z=(f-h)/x,this.w=Math.acos((c+p+u-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class mc extends li{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new _e(0,0,t,e),this.scissorTest=!1,this.viewport=new _e(0,0,t,e);const s={width:t,height:e,depth:1};n.encoding!==void 0&&(Qi("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ni?Me:We),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ge,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Fe(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new l1(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ri extends mc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class c1 extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ae,this.minFilter=Ae,this.wrapR=tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class gc extends Fe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ae,this.minFilter=Ae,this.wrapR=tn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class oi{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3];const f=r[a+0],p=r[a+1],_=r[a+2],g=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(o===1){t[e+0]=f,t[e+1]=p,t[e+2]=_,t[e+3]=g;return}if(d!==g||l!==f||c!==p||h!==_){let m=1-o;const u=l*f+c*p+h*_+d*g,x=u>=0?1:-1,v=1-u*u;if(v>Number.EPSILON){const R=Math.sqrt(v),T=Math.atan2(R,u*x);m=Math.sin(m*T)/R,o=Math.sin(o*T)/R}const b=o*x;if(l=l*m+f*b,c=c*m+p*b,h=h*m+_*b,d=d*m+g*b,m===1-o){const R=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=R,c*=R,h*=R,d*=R}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[a],f=r[a+1],p=r[a+2],_=r[a+3];return t[e]=o*_+h*d+l*p-c*f,t[e+1]=l*_+h*f+c*d-o*p,t[e+2]=c*_+h*p+o*f-l*d,t[e+3]=h*_-o*d-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),d=o(r/2),f=l(n/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=f*h*d+c*p*_,this._y=c*p*d-f*h*_,this._z=c*h*_+f*p*d,this._w=c*h*d-f*p*_;break;case"YXZ":this._x=f*h*d+c*p*_,this._y=c*p*d-f*h*_,this._z=c*h*_-f*p*d,this._w=c*h*d+f*p*_;break;case"ZXY":this._x=f*h*d-c*p*_,this._y=c*p*d+f*h*_,this._z=c*h*_+f*p*d,this._w=c*h*d-f*p*_;break;case"ZYX":this._x=f*h*d-c*p*_,this._y=c*p*d+f*h*_,this._z=c*h*_-f*p*d,this._w=c*h*d+f*p*_;break;case"YZX":this._x=f*h*d+c*p*_,this._y=c*p*d+f*h*_,this._z=c*h*_-f*p*d,this._w=c*h*d-f*p*_;break;case"XZY":this._x=f*h*d-c*p*_,this._y=c*p*d-f*h*_,this._z=c*h*_+f*p*d,this._w=c*h*d+f*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=n+o+d;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>d){const p=2*Math.sqrt(1+n-o-d);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>d){const p=2*Math.sqrt(1+o-n-d);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+d-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ye(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Oa.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Oa.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),d=2*(r*n-a*e);return this.x=e+l*c+a*d-o*h,this.y=n+l*h+o*c-r*d,this.z=s+l*d+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Lr.copy(this).projectOnVector(t),this.sub(Lr)}reflect(t){return this.sub(Lr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ye(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const Lr=new D,Oa=new oi;class Mn{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(qe.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(qe.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=qe.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,qe):qe.fromBufferAttribute(r,a),qe.applyMatrix4(t.matrixWorld),this.expandByPoint(qe);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),ms.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),ms.copy(n.boundingBox)),ms.applyMatrix4(t.matrixWorld),this.union(ms)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,qe),qe.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Xi),gs.subVectors(this.max,Xi),fi.subVectors(t.a,Xi),pi.subVectors(t.b,Xi),mi.subVectors(t.c,Xi),bn.subVectors(pi,fi),Sn.subVectors(mi,pi),Xn.subVectors(fi,mi);let e=[0,-bn.z,bn.y,0,-Sn.z,Sn.y,0,-Xn.z,Xn.y,bn.z,0,-bn.x,Sn.z,0,-Sn.x,Xn.z,0,-Xn.x,-bn.y,bn.x,0,-Sn.y,Sn.x,0,-Xn.y,Xn.x,0];return!Dr(e,fi,pi,mi,gs)||(e=[1,0,0,0,1,0,0,0,1],!Dr(e,fi,pi,mi,gs))?!1:(_s.crossVectors(bn,Sn),e=[_s.x,_s.y,_s.z],Dr(e,fi,pi,mi,gs))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,qe).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(qe).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(cn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),cn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),cn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),cn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),cn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),cn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),cn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),cn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(cn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const cn=[new D,new D,new D,new D,new D,new D,new D,new D],qe=new D,ms=new Mn,fi=new D,pi=new D,mi=new D,bn=new D,Sn=new D,Xn=new D,Xi=new D,gs=new D,_s=new D,$n=new D;function Dr(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){$n.fromArray(i,r);const o=s.x*Math.abs($n.x)+s.y*Math.abs($n.y)+s.z*Math.abs($n.z),l=t.dot($n),c=e.dot($n),h=n.dot($n);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const _c=new Mn,$i=new D,Ur=new D;class hs{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):_c.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;$i.subVectors(t,this.center);const e=$i.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector($i,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ur.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint($i.copy(t.center).add(Ur)),this.expandByPoint($i.copy(t.center).sub(Ur))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const hn=new D,Nr=new D,vs=new D,En=new D,Ir=new D,xs=new D,Or=new D;class h1{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,hn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=hn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(hn.copy(this.origin).addScaledVector(this.direction,e),hn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Nr.copy(t).add(e).multiplyScalar(.5),vs.copy(e).sub(t).normalize(),En.copy(this.origin).sub(Nr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(vs),o=En.dot(this.direction),l=-En.dot(vs),c=En.lengthSq(),h=Math.abs(1-a*a);let d,f,p,_;if(h>0)if(d=a*l-o,f=a*o-l,_=r*h,d>=0)if(f>=-_)if(f<=_){const g=1/h;d*=g,f*=g,p=d*(d+a*f+2*o)+f*(a*d+f+2*l)+c}else f=r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;else f<=-_?(d=Math.max(0,-(-a*r+o)),f=d>0?-r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c):f<=_?(d=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(d=Math.max(0,-(a*r+o)),f=d>0?r:Math.min(Math.max(-r,-l),r),p=-d*d+f*(f+2*l)+c);else f=a>0?-r:r,d=Math.max(0,-(a*f+o)),p=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Nr).addScaledVector(vs,f),p}intersectSphere(t,e){hn.subVectors(t.center,this.origin);const n=hn.dot(this.direction),s=hn.dot(hn)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),d>=0?(o=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(o=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,hn)!==null}intersectTriangle(t,e,n,s,r){Ir.subVectors(e,t),xs.subVectors(n,t),Or.crossVectors(Ir,xs);let a=this.direction.dot(Or),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;En.subVectors(this.origin,t);const l=o*this.direction.dot(xs.crossVectors(En,xs));if(l<0)return null;const c=o*this.direction.dot(Ir.cross(En));if(c<0||l+c>a)return null;const h=-o*En.dot(Or);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Ht{constructor(t,e,n,s,r,a,o,l,c,h,d,f,p,_,g,m){Ht.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,d,f,p,_,g,m)}set(t,e,n,s,r,a,o,l,c,h,d,f,p,_,g,m){const u=this.elements;return u[0]=t,u[4]=e,u[8]=n,u[12]=s,u[1]=r,u[5]=a,u[9]=o,u[13]=l,u[2]=c,u[6]=h,u[10]=d,u[14]=f,u[3]=p,u[7]=_,u[11]=g,u[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ht().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/gi.setFromMatrixColumn(t,0).length(),r=1/gi.setFromMatrixColumn(t,1).length(),a=1/gi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const f=a*h,p=a*d,_=o*h,g=o*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=p+_*c,e[5]=f-g*c,e[9]=-o*l,e[2]=g-f*c,e[6]=_+p*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,p=l*d,_=c*h,g=c*d;e[0]=f+g*o,e[4]=_*o-p,e[8]=a*c,e[1]=a*d,e[5]=a*h,e[9]=-o,e[2]=p*o-_,e[6]=g+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,p=l*d,_=c*h,g=c*d;e[0]=f-g*o,e[4]=-a*d,e[8]=_+p*o,e[1]=p+_*o,e[5]=a*h,e[9]=g-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,p=a*d,_=o*h,g=o*d;e[0]=l*h,e[4]=_*c-p,e[8]=f*c+g,e[1]=l*d,e[5]=g*c+f,e[9]=p*c-_,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,p=a*c,_=o*l,g=o*c;e[0]=l*h,e[4]=g-f*d,e[8]=_*d+p,e[1]=d,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*d+_,e[10]=f-g*d}else if(t.order==="XZY"){const f=a*l,p=a*c,_=o*l,g=o*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+g,e[5]=a*h,e[9]=p*d-_,e[2]=_*d-p,e[6]=o*h,e[10]=g*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(vc,t,xc)}lookAt(t,e,n){const s=this.elements;return Ue.subVectors(t,e),Ue.lengthSq()===0&&(Ue.z=1),Ue.normalize(),wn.crossVectors(n,Ue),wn.lengthSq()===0&&(Math.abs(n.z)===1?Ue.x+=1e-4:Ue.z+=1e-4,Ue.normalize(),wn.crossVectors(n,Ue)),wn.normalize(),Ms.crossVectors(Ue,wn),s[0]=wn.x,s[4]=Ms.x,s[8]=Ue.x,s[1]=wn.y,s[5]=Ms.y,s[9]=Ue.y,s[2]=wn.z,s[6]=Ms.z,s[10]=Ue.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],p=n[13],_=n[2],g=n[6],m=n[10],u=n[14],x=n[3],v=n[7],b=n[11],R=n[15],T=s[0],C=s[4],H=s[8],y=s[12],w=s[1],N=s[5],W=s[9],j=s[13],P=s[2],I=s[6],G=s[10],q=s[14],$=s[3],X=s[7],K=s[11],it=s[15];return r[0]=a*T+o*w+l*P+c*$,r[4]=a*C+o*N+l*I+c*X,r[8]=a*H+o*W+l*G+c*K,r[12]=a*y+o*j+l*q+c*it,r[1]=h*T+d*w+f*P+p*$,r[5]=h*C+d*N+f*I+p*X,r[9]=h*H+d*W+f*G+p*K,r[13]=h*y+d*j+f*q+p*it,r[2]=_*T+g*w+m*P+u*$,r[6]=_*C+g*N+m*I+u*X,r[10]=_*H+g*W+m*G+u*K,r[14]=_*y+g*j+m*q+u*it,r[3]=x*T+v*w+b*P+R*$,r[7]=x*C+v*N+b*I+R*X,r[11]=x*H+v*W+b*G+R*K,r[15]=x*y+v*j+b*q+R*it,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],p=t[14],_=t[3],g=t[7],m=t[11],u=t[15];return _*(+r*l*d-s*c*d-r*o*f+n*c*f+s*o*p-n*l*p)+g*(+e*l*p-e*c*f+r*a*f-s*a*p+s*c*h-r*l*h)+m*(+e*c*d-e*o*p-r*a*d+n*a*p+r*o*h-n*c*h)+u*(-s*o*h-e*l*d+e*o*f+s*a*d-n*a*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],p=t[11],_=t[12],g=t[13],m=t[14],u=t[15],x=d*m*c-g*f*c+g*l*p-o*m*p-d*l*u+o*f*u,v=_*f*c-h*m*c-_*l*p+a*m*p+h*l*u-a*f*u,b=h*g*c-_*d*c+_*o*p-a*g*p-h*o*u+a*d*u,R=_*d*l-h*g*l-_*o*f+a*g*f+h*o*m-a*d*m,T=e*x+n*v+s*b+r*R;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/T;return t[0]=x*C,t[1]=(g*f*r-d*m*r-g*s*p+n*m*p+d*s*u-n*f*u)*C,t[2]=(o*m*r-g*l*r+g*s*c-n*m*c-o*s*u+n*l*u)*C,t[3]=(d*l*r-o*f*r-d*s*c+n*f*c+o*s*p-n*l*p)*C,t[4]=v*C,t[5]=(h*m*r-_*f*r+_*s*p-e*m*p-h*s*u+e*f*u)*C,t[6]=(_*l*r-a*m*r-_*s*c+e*m*c+a*s*u-e*l*u)*C,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*p+e*l*p)*C,t[8]=b*C,t[9]=(_*d*r-h*g*r-_*n*p+e*g*p+h*n*u-e*d*u)*C,t[10]=(a*g*r-_*o*r+_*n*c-e*g*c-a*n*u+e*o*u)*C,t[11]=(h*o*r-a*d*r-h*n*c+e*d*c+a*n*p-e*o*p)*C,t[12]=R*C,t[13]=(h*g*s-_*d*s+_*n*f-e*g*f-h*n*m+e*d*m)*C,t[14]=(_*o*s-a*g*s-_*n*l+e*g*l+a*n*m-e*o*m)*C,t[15]=(a*d*s-h*o*s+h*n*l-e*d*l-a*n*f+e*o*f)*C,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,d=o+o,f=r*c,p=r*h,_=r*d,g=a*h,m=a*d,u=o*d,x=l*c,v=l*h,b=l*d,R=n.x,T=n.y,C=n.z;return s[0]=(1-(g+u))*R,s[1]=(p+b)*R,s[2]=(_-v)*R,s[3]=0,s[4]=(p-b)*T,s[5]=(1-(f+u))*T,s[6]=(m+x)*T,s[7]=0,s[8]=(_+v)*C,s[9]=(m-x)*C,s[10]=(1-(f+g))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=gi.set(s[0],s[1],s[2]).length();const a=gi.set(s[4],s[5],s[6]).length(),o=gi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Ye.copy(this);const c=1/r,h=1/a,d=1/o;return Ye.elements[0]*=c,Ye.elements[1]*=c,Ye.elements[2]*=c,Ye.elements[4]*=h,Ye.elements[5]*=h,Ye.elements[6]*=h,Ye.elements[8]*=d,Ye.elements[9]*=d,Ye.elements[10]*=d,e.setFromRotationMatrix(Ye),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=vn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s);let p,_;if(o===vn)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===Zs)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=vn){const l=this.elements,c=1/(e-t),h=1/(n-s),d=1/(a-r),f=(e+t)*c,p=(n+s)*h;let _,g;if(o===vn)_=(a+r)*d,g=-2*d;else if(o===Zs)_=r*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const gi=new D,Ye=new Ht,vc=new D(0,0,0),xc=new D(1,1,1),wn=new D,Ms=new D,Ue=new D,Fa=new Ht,ka=new oi;class ur{constructor(t=0,e=0,n=0,s=ur.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(ye(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ye(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ye(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ye(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(ye(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-ye(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Fa.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Fa,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return ka.setFromEuler(this),this.setFromQuaternion(ka,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}ur.DEFAULT_ORDER="XYZ";class u1{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let Mc=0;const Ba=new D,_i=new oi,un=new Ht,ys=new D,qi=new D,yc=new D,bc=new oi,za=new D(1,0,0),Ha=new D(0,1,0),Ga=new D(0,0,1),Sc={type:"added"},Ec={type:"removed"};class be extends li{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mc++}),this.uuid=cs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=be.DEFAULT_UP.clone();const t=new D,e=new ur,n=new oi,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ht},normalMatrix:{value:new Xt}}),this.matrix=new Ht,this.matrixWorld=new Ht,this.matrixAutoUpdate=be.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new u1,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.multiply(_i),this}rotateOnWorldAxis(t,e){return _i.setFromAxisAngle(t,e),this.quaternion.premultiply(_i),this}rotateX(t){return this.rotateOnAxis(za,t)}rotateY(t){return this.rotateOnAxis(Ha,t)}rotateZ(t){return this.rotateOnAxis(Ga,t)}translateOnAxis(t,e){return Ba.copy(t).applyQuaternion(this.quaternion),this.position.add(Ba.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(za,t)}translateY(t){return this.translateOnAxis(Ha,t)}translateZ(t){return this.translateOnAxis(Ga,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(un.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?ys.copy(t):ys.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),qi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?un.lookAt(qi,ys,this.up):un.lookAt(ys,qi,this.up),this.quaternion.setFromRotationMatrix(un),s&&(un.extractRotation(s.matrixWorld),_i.setFromRotationMatrix(un),this.quaternion.premultiply(_i.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Sc)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Ec)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),un.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),un.multiply(t.parent.matrixWorld)),t.applyMatrix4(un),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qi,t,yc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qi,bc,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++){const r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++){const o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),d=a(t.shapes),f=a(t.skeletons),p=a(t.animations),_=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}be.DEFAULT_UP=new D(0,1,0);be.DEFAULT_MATRIX_AUTO_UPDATE=!0;be.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const je=new D,dn=new D,Fr=new D,fn=new D,vi=new D,xi=new D,Va=new D,kr=new D,Br=new D,zr=new D;let bs=!1;class Je{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),je.subVectors(t,e),s.cross(je);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){je.subVectors(s,e),dn.subVectors(n,e),Fr.subVectors(t,e);const a=je.dot(je),o=je.dot(dn),l=je.dot(Fr),c=dn.dot(dn),h=dn.dot(Fr),d=a*c-o*o;if(d===0)return r.set(0,0,0),null;const f=1/d,p=(c*l-o*h)*f,_=(a*h-o*l)*f;return r.set(1-p-_,_,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,fn)===null?!1:fn.x>=0&&fn.y>=0&&fn.x+fn.y<=1}static getUV(t,e,n,s,r,a,o,l){return bs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),bs=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,fn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,fn.x),l.addScaledVector(a,fn.y),l.addScaledVector(o,fn.z),l)}static isFrontFacing(t,e,n,s){return je.subVectors(n,e),dn.subVectors(t,e),je.cross(dn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return je.subVectors(this.c,this.b),dn.subVectors(this.a,this.b),je.cross(dn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Je.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Je.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return bs===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),bs=!0),Je.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return Je.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Je.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Je.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;vi.subVectors(s,n),xi.subVectors(r,n),kr.subVectors(t,n);const l=vi.dot(kr),c=xi.dot(kr);if(l<=0&&c<=0)return e.copy(n);Br.subVectors(t,s);const h=vi.dot(Br),d=xi.dot(Br);if(h>=0&&d<=h)return e.copy(s);const f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(vi,a);zr.subVectors(t,r);const p=vi.dot(zr),_=xi.dot(zr);if(_>=0&&p<=_)return e.copy(r);const g=p*c-l*_;if(g<=0&&c>=0&&_<=0)return o=c/(c-_),e.copy(n).addScaledVector(xi,o);const m=h*_-p*d;if(m<=0&&d-h>=0&&p-_>=0)return Va.subVectors(r,s),o=(d-h)/(d-h+(p-_)),e.copy(s).addScaledVector(Va,o);const u=1/(m+g+f);return a=g*u,o=f*u,e.copy(n).addScaledVector(vi,a).addScaledVector(xi,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const d1={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Tn={h:0,s:0,l:0},Ss={h:0,s:0,l:0};function Hr(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Ot{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Me){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Qt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Qt.workingColorSpace){if(t=cc(t,1),e=ye(e,0,1),n=ye(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Hr(a,r,t+1/3),this.g=Hr(a,r,t),this.b=Hr(a,r,t-1/3)}return Qt.toWorkingColorSpace(this,s),this}setStyle(t,e=Me){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Me){const n=d1[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Di(t.r),this.g=Di(t.g),this.b=Di(t.b),this}copyLinearToSRGB(t){return this.r=Rr(t.r),this.g=Rr(t.g),this.b=Rr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Me){return Qt.fromWorkingColorSpace(we.copy(this),t),Math.round(ye(we.r*255,0,255))*65536+Math.round(ye(we.g*255,0,255))*256+Math.round(ye(we.b*255,0,255))}getHexString(t=Me){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.fromWorkingColorSpace(we.copy(this),e);const n=we.r,s=we.g,r=we.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const d=a-o;switch(c=h<=.5?d/(a+o):d/(2-a-o),a){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Qt.workingColorSpace){return Qt.fromWorkingColorSpace(we.copy(this),e),t.r=we.r,t.g=we.g,t.b=we.b,t}getStyle(t=Me){Qt.fromWorkingColorSpace(we.copy(this),t);const e=we.r,n=we.g,s=we.b;return t!==Me?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Tn),this.setHSL(Tn.h+t,Tn.s+e,Tn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Tn),t.getHSL(Ss);const n=Ar(Tn.h,Ss.h,e),s=Ar(Tn.s,Ss.s,e),r=Ar(Tn.l,Ss.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const we=new Ot;Ot.NAMES=d1;let wc=0;class zi extends li{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wc++}),this.uuid=cs(),this.name="",this.type="Material",this.blending=Li,this.side=Fn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ao,this.blendDst=lo,this.blendEquation=Zn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ot(0,0,0),this.blendAlpha=0,this.depthFunc=qs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ra,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ui,this.stencilZFail=ui,this.stencilZPass=ui,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Li&&(n.blending=this.blending),this.side!==Fn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ao&&(n.blendSrc=this.blendSrc),this.blendDst!==lo&&(n.blendDst=this.blendDst),this.blendEquation!==Zn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==qs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Ra&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ui&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ui&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ui&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class f1 extends zi{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=Y0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ue=new D,Es=new gt;class Ce{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Pa,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Pn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Es.fromBufferAttribute(this,e),Es.applyMatrix3(t),this.setXY(e,Es.x,Es.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyMatrix3(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyMatrix4(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyNormalMatrix(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.transformDirection(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Wi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Re(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Wi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Re(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Wi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Re(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Wi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Re(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Wi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Re(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Re(e,this.array),n=Re(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Re(e,this.array),n=Re(n,this.array),s=Re(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Re(e,this.array),n=Re(n,this.array),s=Re(s,this.array),r=Re(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Pa&&(t.usage=this.usage),t}}class p1 extends Ce{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class m1 extends Ce{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class ke extends Ce{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Tc=0;const ze=new Ht,Gr=new be,Mi=new D,Ne=new Mn,Yi=new Mn,ge=new D;class nn extends li{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Tc++}),this.uuid=cs(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(o1(t)?m1:p1)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Xt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ze.makeRotationFromQuaternion(t),this.applyMatrix4(ze),this}rotateX(t){return ze.makeRotationX(t),this.applyMatrix4(ze),this}rotateY(t){return ze.makeRotationY(t),this.applyMatrix4(ze),this}rotateZ(t){return ze.makeRotationZ(t),this.applyMatrix4(ze),this}translate(t,e,n){return ze.makeTranslation(t,e,n),this.applyMatrix4(ze),this}scale(t,e,n){return ze.makeScale(t,e,n),this.applyMatrix4(ze),this}lookAt(t){return Gr.lookAt(t),Gr.updateMatrix(),this.applyMatrix4(Gr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Mi).negate(),this.translate(Mi.x,Mi.y,Mi.z),this}setFromPoints(t){const e=[];for(let n=0,s=t.length;n<s;n++){const r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new ke(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Mn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Ne.setFromBufferAttribute(r),this.morphTargetsRelative?(ge.addVectors(this.boundingBox.min,Ne.min),this.boundingBox.expandByPoint(ge),ge.addVectors(this.boundingBox.max,Ne.max),this.boundingBox.expandByPoint(ge)):(this.boundingBox.expandByPoint(Ne.min),this.boundingBox.expandByPoint(Ne.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new hs);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Ne.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];Yi.setFromBufferAttribute(o),this.morphTargetsRelative?(ge.addVectors(Ne.min,Yi.min),Ne.expandByPoint(ge),ge.addVectors(Ne.max,Yi.max),Ne.expandByPoint(ge)):(Ne.expandByPoint(Yi.min),Ne.expandByPoint(Yi.max))}Ne.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ge.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ge));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)ge.fromBufferAttribute(o,c),l&&(Mi.fromBufferAttribute(t,c),ge.add(Mi)),s=Math.max(s,n.distanceToSquared(ge))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ce(new Float32Array(4*o),4));const l=this.getAttribute("tangent").array,c=[],h=[];for(let w=0;w<o;w++)c[w]=new D,h[w]=new D;const d=new D,f=new D,p=new D,_=new gt,g=new gt,m=new gt,u=new D,x=new D;function v(w,N,W){d.fromArray(s,w*3),f.fromArray(s,N*3),p.fromArray(s,W*3),_.fromArray(a,w*2),g.fromArray(a,N*2),m.fromArray(a,W*2),f.sub(d),p.sub(d),g.sub(_),m.sub(_);const j=1/(g.x*m.y-m.x*g.y);isFinite(j)&&(u.copy(f).multiplyScalar(m.y).addScaledVector(p,-g.y).multiplyScalar(j),x.copy(p).multiplyScalar(g.x).addScaledVector(f,-m.x).multiplyScalar(j),c[w].add(u),c[N].add(u),c[W].add(u),h[w].add(x),h[N].add(x),h[W].add(x))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let w=0,N=b.length;w<N;++w){const W=b[w],j=W.start,P=W.count;for(let I=j,G=j+P;I<G;I+=3)v(n[I+0],n[I+1],n[I+2])}const R=new D,T=new D,C=new D,H=new D;function y(w){C.fromArray(r,w*3),H.copy(C);const N=c[w];R.copy(N),R.sub(C.multiplyScalar(C.dot(N))).normalize(),T.crossVectors(H,N);const j=T.dot(h[w])<0?-1:1;l[w*4]=R.x,l[w*4+1]=R.y,l[w*4+2]=R.z,l[w*4+3]=j}for(let w=0,N=b.length;w<N;++w){const W=b[w],j=W.start,P=W.count;for(let I=j,G=j+P;I<G;I+=3)y(n[I+0]),y(n[I+1]),y(n[I+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ce(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);const s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,d=new D;if(t)for(let f=0,p=t.count;f<p;f+=3){const _=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),a.fromBufferAttribute(e,m),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ge.fromBufferAttribute(t,e),ge.normalize(),t.setXYZ(e,ge.x,ge.y,ge.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,d=o.normalized,f=new c.constructor(l.length*h);let p=0,_=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?p=l[g]*o.data.stride+o.offset:p=l[g]*h;for(let u=0;u<h;u++)f[_++]=c[p++]}return new Ce(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new nn,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,d=c.length;h<d;h++){const f=c[h],p=t(f,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){const p=c[d];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],d=r[c];for(let f=0,p=d.length;f<p;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const d=a[c];this.addGroup(d.start,d.count,d.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Wa=new Ht,qn=new h1,ws=new hs,Xa=new D,yi=new D,bi=new D,Si=new D,Vr=new D,Ts=new D,As=new gt,Cs=new gt,Rs=new gt,$a=new D,qa=new D,Ya=new D,Ps=new D,Ls=new D;class $e extends be{constructor(t=new nn,e=new f1){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){Ts.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],d=r[l];h!==0&&(Vr.fromBufferAttribute(d,t),a?Ts.addScaledVector(Vr,h):Ts.addScaledVector(Vr.sub(e),h))}e.add(Ts)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ws.copy(n.boundingSphere),ws.applyMatrix4(r),qn.copy(t.ray).recast(t.near),!(ws.containsPoint(qn.origin)===!1&&(qn.intersectSphere(ws,Xa)===null||qn.origin.distanceToSquared(Xa)>(t.far-t.near)**2))&&(Wa.copy(r).invert(),qn.copy(t.ray).applyMatrix4(Wa),!(n.boundingBox!==null&&qn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,qn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],u=a[m.materialIndex],x=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let b=x,R=v;b<R;b+=3){const T=o.getX(b),C=o.getX(b+1),H=o.getX(b+2);s=Ds(this,u,t,n,c,h,d,T,C,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let m=_,u=g;m<u;m+=3){const x=o.getX(m),v=o.getX(m+1),b=o.getX(m+2);s=Ds(this,a,t,n,c,h,d,x,v,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],u=a[m.materialIndex],x=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let b=x,R=v;b<R;b+=3){const T=b,C=b+1,H=b+2;s=Ds(this,u,t,n,c,h,d,T,C,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let m=_,u=g;m<u;m+=3){const x=m,v=m+1,b=m+2;s=Ds(this,a,t,n,c,h,d,x,v,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function Ac(i,t,e,n,s,r,a,o){let l;if(t.side===Le?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Fn,o),l===null)return null;Ls.copy(o),Ls.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Ls);return c<e.near||c>e.far?null:{distance:c,point:Ls.clone(),object:i}}function Ds(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,yi),i.getVertexPosition(l,bi),i.getVertexPosition(c,Si);const h=Ac(i,t,e,n,yi,bi,Si,Ps);if(h){s&&(As.fromBufferAttribute(s,o),Cs.fromBufferAttribute(s,l),Rs.fromBufferAttribute(s,c),h.uv=Je.getInterpolation(Ps,yi,bi,Si,As,Cs,Rs,new gt)),r&&(As.fromBufferAttribute(r,o),Cs.fromBufferAttribute(r,l),Rs.fromBufferAttribute(r,c),h.uv1=Je.getInterpolation(Ps,yi,bi,Si,As,Cs,Rs,new gt),h.uv2=h.uv1),a&&($a.fromBufferAttribute(a,o),qa.fromBufferAttribute(a,l),Ya.fromBufferAttribute(a,c),h.normal=Je.getInterpolation(Ps,yi,bi,Si,$a,qa,Ya,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a:o,b:l,c,normal:new D,materialIndex:0};Je.getNormal(yi,bi,Si,d.normal),h.face=d}return h}class Hi extends nn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],d=[];let f=0,p=0;_("z","y","x",-1,-1,n,e,t,a,r,0),_("z","y","x",1,-1,n,e,-t,a,r,1),_("x","z","y",1,1,t,n,e,s,a,2),_("x","z","y",1,-1,t,n,-e,s,a,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new ke(c,3)),this.setAttribute("normal",new ke(h,3)),this.setAttribute("uv",new ke(d,2));function _(g,m,u,x,v,b,R,T,C,H,y){const w=b/C,N=R/H,W=b/2,j=R/2,P=T/2,I=C+1,G=H+1;let q=0,$=0;const X=new D;for(let K=0;K<G;K++){const it=K*N-j;for(let ht=0;ht<I;ht++){const V=ht*w-W;X[g]=V*x,X[m]=it*v,X[u]=P,c.push(X.x,X.y,X.z),X[g]=0,X[m]=0,X[u]=T>0?1:-1,h.push(X.x,X.y,X.z),d.push(ht/C),d.push(1-K/H),q+=1}}for(let K=0;K<H;K++)for(let it=0;it<C;it++){const ht=f+it+I*K,V=f+it+I*(K+1),Y=f+(it+1)+I*(K+1),ct=f+(it+1)+I*K;l.push(ht,V,ct),l.push(V,Y,ct),$+=6}o.addGroup(p,$,y),p+=$,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Hi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Fi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Te(i){const t={};for(let e=0;e<i.length;e++){const n=Fi(i[e]);for(const s in n)t[s]=n[s]}return t}function Cc(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function g1(i){return i.getRenderTarget()===null?i.outputColorSpace:Qt.workingColorSpace}const Rc={clone:Fi,merge:Te};var Pc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Lc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ai extends zi{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Pc,this.fragmentShader=Lc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Fi(t.uniforms),this.uniformsGroups=Cc(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class _1 extends be{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ht,this.projectionMatrix=new Ht,this.projectionMatrixInverse=new Ht,this.coordinateSystem=vn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class Ve extends _1{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=mo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Gs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return mo*2*Math.atan(Math.tan(Gs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Gs*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Ei=-90,wi=1;class Dc extends be{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Ve(Ei,wi,t,e);s.layers=this.layers,this.add(s);const r=new Ve(Ei,wi,t,e);r.layers=this.layers,this.add(r);const a=new Ve(Ei,wi,t,e);a.layers=this.layers,this.add(a);const o=new Ve(Ei,wi,t,e);o.layers=this.layers,this.add(o);const l=new Ve(Ei,wi,t,e);l.layers=this.layers,this.add(l);const c=new Ve(Ei,wi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Zs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,f,p),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class v1 extends Fe{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ni,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class Uc extends ri{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(Qi("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ni?Me:We),this.texture=new v1(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Ge}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Hi(5,5,5),r=new ai({name:"CubemapFromEquirect",uniforms:Fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Le,blending:Ln});r.uniforms.tEquirect.value=e;const a=new $e(s,r),o=e.minFilter;return e.minFilter===is&&(e.minFilter=Ge),new Dc(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}const Wr=new D,Nc=new D,Ic=new Xt;class An{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Wr.subVectors(n,e).cross(Nc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Wr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Ic.getNormalMatrix(t),s=this.coplanarPoint(Wr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Yn=new hs,Us=new D;class Ao{constructor(t=new An,e=new An,n=new An,s=new An,r=new An,a=new An){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=vn){const n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],p=s[8],_=s[9],g=s[10],m=s[11],u=s[12],x=s[13],v=s[14],b=s[15];if(n[0].setComponents(l-r,f-c,m-p,b-u).normalize(),n[1].setComponents(l+r,f+c,m+p,b+u).normalize(),n[2].setComponents(l+a,f+h,m+_,b+x).normalize(),n[3].setComponents(l-a,f-h,m-_,b-x).normalize(),n[4].setComponents(l-o,f-d,m-g,b-v).normalize(),e===vn)n[5].setComponents(l+o,f+d,m+g,b+v).normalize();else if(e===Zs)n[5].setComponents(o,d,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Yn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Yn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Yn)}intersectsSprite(t){return Yn.center.set(0,0,0),Yn.radius=.7071067811865476,Yn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Yn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Us.x=s.normal.x>0?t.max.x:t.min.x,Us.y=s.normal.y>0?t.max.y:t.min.y,Us.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Us)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function x1(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Oc(i,t){const e=t.isWebGL2,n=new WeakMap;function s(c,h){const d=c.array,f=c.usage,p=d.byteLength,_=i.createBuffer();i.bindBuffer(h,_),i.bufferData(h,d,f),c.onUploadCallback();let g;if(d instanceof Float32Array)g=i.FLOAT;else if(d instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)g=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=i.UNSIGNED_SHORT;else if(d instanceof Int16Array)g=i.SHORT;else if(d instanceof Uint32Array)g=i.UNSIGNED_INT;else if(d instanceof Int32Array)g=i.INT;else if(d instanceof Int8Array)g=i.BYTE;else if(d instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:_,type:g,bytesPerElement:d.BYTES_PER_ELEMENT,version:c.version,size:p}}function r(c,h,d){const f=h.array,p=h._updateRange,_=h.updateRanges;if(i.bindBuffer(d,c),p.count===-1&&_.length===0&&i.bufferSubData(d,0,f),_.length!==0){for(let g=0,m=_.length;g<m;g++){const u=_[g];e?i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f,u.start,u.count):i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f.subarray(u.start,u.start+u.count))}h.clearUpdateRanges()}p.count!==-1&&(e?i.bufferSubData(d,p.offset*f.BYTES_PER_ELEMENT,f,p.offset,p.count):i.bufferSubData(d,p.offset*f.BYTES_PER_ELEMENT,f.subarray(p.offset,p.offset+p.count)),p.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){const f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);const d=n.get(c);if(d===void 0)n.set(c,s(c,h));else if(d.version<c.version){if(d.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(d.buffer,c,h),d.version=c.version}}return{get:a,remove:o,update:l}}class dr extends nn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,d=t/o,f=e/l,p=[],_=[],g=[],m=[];for(let u=0;u<h;u++){const x=u*f-a;for(let v=0;v<c;v++){const b=v*d-r;_.push(b,-x,0),g.push(0,0,1),m.push(v/o),m.push(1-u/l)}}for(let u=0;u<l;u++)for(let x=0;x<o;x++){const v=x+c*u,b=x+c*(u+1),R=x+1+c*(u+1),T=x+1+c*u;p.push(v,b,T),p.push(b,R,T)}this.setIndex(p),this.setAttribute("position",new ke(_,3)),this.setAttribute("normal",new ke(g,3)),this.setAttribute("uv",new ke(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new dr(t.width,t.height,t.widthSegments,t.heightSegments)}}var Fc=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,kc=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Bc=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,zc=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Hc=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Gc=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Vc=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,Wc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Xc=`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,$c=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,qc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Yc=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,jc=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Kc=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Zc=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Jc=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#pragma unroll_loop_start
	for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
		plane = clippingPlanes[ i ];
		if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
	}
	#pragma unroll_loop_end
	#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
		bool clipped = true;
		#pragma unroll_loop_start
		for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
		}
		#pragma unroll_loop_end
		if ( clipped ) discard;
	#endif
#endif`,Qc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,th=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,eh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,nh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,ih=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,sh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,rh=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,oh=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,ah=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,lh=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,ch=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,hh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,uh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,dh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,fh="gl_FragColor = linearToOutputTexel( gl_FragColor );",ph=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,mh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,gh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,_h=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,vh=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,xh=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Mh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,yh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,bh=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Sh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Eh=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,wh=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Th=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Ah=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Ch=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Rh=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,Ph=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,Lh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Dh=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Uh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Nh=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Ih=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Oh=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Fh=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,kh=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Bh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,zh=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Hh=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Gh=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Vh=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Wh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Xh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,$h=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,qh=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Yh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,jh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Kh=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Zh=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,Jh=`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,Qh=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,tu=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,eu=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,nu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,iu=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,su=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,ru=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,ou=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,au=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,lu=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,cu=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,hu=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,uu=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,du=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,fu=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,pu=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,mu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,gu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,_u=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,vu=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,xu=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Mu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,yu=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,bu=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Su=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Eu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,wu=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Tu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Au=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Cu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Ru=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 OptimizedCineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Pu=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Lu=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Du=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Uu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Nu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Iu=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const Ou=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Fu=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ku=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Bu=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,zu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Hu=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Gu=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,Vu=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,Wu=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Xu=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,$u=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,qu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Yu=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,ju=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ku=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Zu=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ju=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Qu=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,td=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,ed=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,nd=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,id=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,sd=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,rd=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,od=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,ad=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ld=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,cd=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,hd=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,ud=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,dd=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,fd=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,pd=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,md=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,zt={alphahash_fragment:Fc,alphahash_pars_fragment:kc,alphamap_fragment:Bc,alphamap_pars_fragment:zc,alphatest_fragment:Hc,alphatest_pars_fragment:Gc,aomap_fragment:Vc,aomap_pars_fragment:Wc,batching_pars_vertex:Xc,batching_vertex:$c,begin_vertex:qc,beginnormal_vertex:Yc,bsdfs:jc,iridescence_fragment:Kc,bumpmap_pars_fragment:Zc,clipping_planes_fragment:Jc,clipping_planes_pars_fragment:Qc,clipping_planes_pars_vertex:th,clipping_planes_vertex:eh,color_fragment:nh,color_pars_fragment:ih,color_pars_vertex:sh,color_vertex:rh,common:oh,cube_uv_reflection_fragment:ah,defaultnormal_vertex:lh,displacementmap_pars_vertex:ch,displacementmap_vertex:hh,emissivemap_fragment:uh,emissivemap_pars_fragment:dh,colorspace_fragment:fh,colorspace_pars_fragment:ph,envmap_fragment:mh,envmap_common_pars_fragment:gh,envmap_pars_fragment:_h,envmap_pars_vertex:vh,envmap_physical_pars_fragment:Ph,envmap_vertex:xh,fog_vertex:Mh,fog_pars_vertex:yh,fog_fragment:bh,fog_pars_fragment:Sh,gradientmap_pars_fragment:Eh,lightmap_fragment:wh,lightmap_pars_fragment:Th,lights_lambert_fragment:Ah,lights_lambert_pars_fragment:Ch,lights_pars_begin:Rh,lights_toon_fragment:Lh,lights_toon_pars_fragment:Dh,lights_phong_fragment:Uh,lights_phong_pars_fragment:Nh,lights_physical_fragment:Ih,lights_physical_pars_fragment:Oh,lights_fragment_begin:Fh,lights_fragment_maps:kh,lights_fragment_end:Bh,logdepthbuf_fragment:zh,logdepthbuf_pars_fragment:Hh,logdepthbuf_pars_vertex:Gh,logdepthbuf_vertex:Vh,map_fragment:Wh,map_pars_fragment:Xh,map_particle_fragment:$h,map_particle_pars_fragment:qh,metalnessmap_fragment:Yh,metalnessmap_pars_fragment:jh,morphcolor_vertex:Kh,morphnormal_vertex:Zh,morphtarget_pars_vertex:Jh,morphtarget_vertex:Qh,normal_fragment_begin:tu,normal_fragment_maps:eu,normal_pars_fragment:nu,normal_pars_vertex:iu,normal_vertex:su,normalmap_pars_fragment:ru,clearcoat_normal_fragment_begin:ou,clearcoat_normal_fragment_maps:au,clearcoat_pars_fragment:lu,iridescence_pars_fragment:cu,opaque_fragment:hu,packing:uu,premultiplied_alpha_fragment:du,project_vertex:fu,dithering_fragment:pu,dithering_pars_fragment:mu,roughnessmap_fragment:gu,roughnessmap_pars_fragment:_u,shadowmap_pars_fragment:vu,shadowmap_pars_vertex:xu,shadowmap_vertex:Mu,shadowmask_pars_fragment:yu,skinbase_vertex:bu,skinning_pars_vertex:Su,skinning_vertex:Eu,skinnormal_vertex:wu,specularmap_fragment:Tu,specularmap_pars_fragment:Au,tonemapping_fragment:Cu,tonemapping_pars_fragment:Ru,transmission_fragment:Pu,transmission_pars_fragment:Lu,uv_pars_fragment:Du,uv_pars_vertex:Uu,uv_vertex:Nu,worldpos_vertex:Iu,background_vert:Ou,background_frag:Fu,backgroundCube_vert:ku,backgroundCube_frag:Bu,cube_vert:zu,cube_frag:Hu,depth_vert:Gu,depth_frag:Vu,distanceRGBA_vert:Wu,distanceRGBA_frag:Xu,equirect_vert:$u,equirect_frag:qu,linedashed_vert:Yu,linedashed_frag:ju,meshbasic_vert:Ku,meshbasic_frag:Zu,meshlambert_vert:Ju,meshlambert_frag:Qu,meshmatcap_vert:td,meshmatcap_frag:ed,meshnormal_vert:nd,meshnormal_frag:id,meshphong_vert:sd,meshphong_frag:rd,meshphysical_vert:od,meshphysical_frag:ad,meshtoon_vert:ld,meshtoon_frag:cd,points_vert:hd,points_frag:ud,shadow_vert:dd,shadow_frag:fd,sprite_vert:pd,sprite_frag:md},ot={common:{diffuse:{value:new Ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Xt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Xt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Xt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Xt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Xt},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Xt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Xt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Xt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Xt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0},uvTransform:{value:new Xt}},sprite:{diffuse:{value:new Ot(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Xt},alphaMap:{value:null},alphaMapTransform:{value:new Xt},alphaTest:{value:0}}},rn={basic:{uniforms:Te([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:Te([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:Te([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)},specular:{value:new Ot(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:Te([ot.common,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.roughnessmap,ot.metalnessmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:Te([ot.common,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.gradientmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:Te([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:Te([ot.points,ot.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:Te([ot.common,ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:Te([ot.common,ot.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:Te([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:Te([ot.sprite,ot.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Xt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:Te([ot.common,ot.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:Te([ot.lights,ot.fog,{color:{value:new Ot(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};rn.physical={uniforms:Te([rn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Xt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Xt},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Xt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Xt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Xt},sheen:{value:0},sheenColor:{value:new Ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Xt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Xt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Xt},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Xt},attenuationDistance:{value:0},attenuationColor:{value:new Ot(0)},specularColor:{value:new Ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Xt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Xt},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Xt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};const Ns={r:0,b:0,g:0};function gd(i,t,e,n,s,r,a){const o=new Ot(0);let l=r===!0?0:1,c,h,d=null,f=0,p=null;function _(m,u){let x=!1,v=u.isScene===!0?u.background:null;v&&v.isTexture&&(v=(u.backgroundBlurriness>0?e:t).get(v)),v===null?g(o,l):v&&v.isColor&&(g(v,1),x=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||x)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),v&&(v.isCubeTexture||v.mapping===cr)?(h===void 0&&(h=new $e(new Hi(1,1,1),new ai({name:"BackgroundCubeMaterial",uniforms:Fi(rn.backgroundCube.uniforms),vertexShader:rn.backgroundCube.vertexShader,fragmentShader:rn.backgroundCube.fragmentShader,side:Le,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=u.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,h.material.toneMapped=Qt.getTransfer(v.colorSpace)!==ee,(d!==v||f!==v.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,d=v,f=v.version,p=i.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new $e(new dr(2,2),new ai({name:"BackgroundMaterial",uniforms:Fi(rn.background.uniforms),vertexShader:rn.background.vertexShader,fragmentShader:rn.background.fragmentShader,side:Fn,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,c.material.toneMapped=Qt.getTransfer(v.colorSpace)!==ee,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||f!==v.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,d=v,f=v.version,p=i.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function g(m,u){m.getRGB(Ns,g1(i)),n.buffers.color.setClear(Ns.r,Ns.g,Ns.b,u,a)}return{getClearColor:function(){return o},setClearColor:function(m,u=1){o.set(m),l=u,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,g(o,l)},render:_}}function _d(i,t,e,n){const s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=m(null);let c=l,h=!1;function d(P,I,G,q,$){let X=!1;if(a){const K=g(q,G,I);c!==K&&(c=K,p(c.object)),X=u(P,q,G,$),X&&x(P,q,G,$)}else{const K=I.wireframe===!0;(c.geometry!==q.id||c.program!==G.id||c.wireframe!==K)&&(c.geometry=q.id,c.program=G.id,c.wireframe=K,X=!0)}$!==null&&e.update($,i.ELEMENT_ARRAY_BUFFER),(X||h)&&(h=!1,H(P,I,G,q),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function p(P){return n.isWebGL2?i.bindVertexArray(P):r.bindVertexArrayOES(P)}function _(P){return n.isWebGL2?i.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function g(P,I,G){const q=G.wireframe===!0;let $=o[P.id];$===void 0&&($={},o[P.id]=$);let X=$[I.id];X===void 0&&(X={},$[I.id]=X);let K=X[q];return K===void 0&&(K=m(f()),X[q]=K),K}function m(P){const I=[],G=[],q=[];for(let $=0;$<s;$++)I[$]=0,G[$]=0,q[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:I,enabledAttributes:G,attributeDivisors:q,object:P,attributes:{},index:null}}function u(P,I,G,q){const $=c.attributes,X=I.attributes;let K=0;const it=G.getAttributes();for(const ht in it)if(it[ht].location>=0){const Y=$[ht];let ct=X[ht];if(ct===void 0&&(ht==="instanceMatrix"&&P.instanceMatrix&&(ct=P.instanceMatrix),ht==="instanceColor"&&P.instanceColor&&(ct=P.instanceColor)),Y===void 0||Y.attribute!==ct||ct&&Y.data!==ct.data)return!0;K++}return c.attributesNum!==K||c.index!==q}function x(P,I,G,q){const $={},X=I.attributes;let K=0;const it=G.getAttributes();for(const ht in it)if(it[ht].location>=0){let Y=X[ht];Y===void 0&&(ht==="instanceMatrix"&&P.instanceMatrix&&(Y=P.instanceMatrix),ht==="instanceColor"&&P.instanceColor&&(Y=P.instanceColor));const ct={};ct.attribute=Y,Y&&Y.data&&(ct.data=Y.data),$[ht]=ct,K++}c.attributes=$,c.attributesNum=K,c.index=q}function v(){const P=c.newAttributes;for(let I=0,G=P.length;I<G;I++)P[I]=0}function b(P){R(P,0)}function R(P,I){const G=c.newAttributes,q=c.enabledAttributes,$=c.attributeDivisors;G[P]=1,q[P]===0&&(i.enableVertexAttribArray(P),q[P]=1),$[P]!==I&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,I),$[P]=I)}function T(){const P=c.newAttributes,I=c.enabledAttributes;for(let G=0,q=I.length;G<q;G++)I[G]!==P[G]&&(i.disableVertexAttribArray(G),I[G]=0)}function C(P,I,G,q,$,X,K){K===!0?i.vertexAttribIPointer(P,I,G,$,X):i.vertexAttribPointer(P,I,G,q,$,X)}function H(P,I,G,q){if(n.isWebGL2===!1&&(P.isInstancedMesh||q.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;v();const $=q.attributes,X=G.getAttributes(),K=I.defaultAttributeValues;for(const it in X){const ht=X[it];if(ht.location>=0){let V=$[it];if(V===void 0&&(it==="instanceMatrix"&&P.instanceMatrix&&(V=P.instanceMatrix),it==="instanceColor"&&P.instanceColor&&(V=P.instanceColor)),V!==void 0){const Y=V.normalized,ct=V.itemSize,yt=e.get(V);if(yt===void 0)continue;const xt=yt.buffer,Ut=yt.type,Nt=yt.bytesPerElement,At=n.isWebGL2===!0&&(Ut===i.INT||Ut===i.UNSIGNED_INT||V.gpuType===K0);if(V.isInterleavedBufferAttribute){const $t=V.data,F=$t.stride,xe=V.offset;if($t.isInstancedInterleavedBuffer){for(let Et=0;Et<ht.locationSize;Et++)R(ht.location+Et,$t.meshPerAttribute);P.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=$t.meshPerAttribute*$t.count)}else for(let Et=0;Et<ht.locationSize;Et++)b(ht.location+Et);i.bindBuffer(i.ARRAY_BUFFER,xt);for(let Et=0;Et<ht.locationSize;Et++)C(ht.location+Et,ct/ht.locationSize,Ut,Y,F*Nt,(xe+ct/ht.locationSize*Et)*Nt,At)}else{if(V.isInstancedBufferAttribute){for(let $t=0;$t<ht.locationSize;$t++)R(ht.location+$t,V.meshPerAttribute);P.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=V.meshPerAttribute*V.count)}else for(let $t=0;$t<ht.locationSize;$t++)b(ht.location+$t);i.bindBuffer(i.ARRAY_BUFFER,xt);for(let $t=0;$t<ht.locationSize;$t++)C(ht.location+$t,ct/ht.locationSize,Ut,Y,ct*Nt,ct/ht.locationSize*$t*Nt,At)}}else if(K!==void 0){const Y=K[it];if(Y!==void 0)switch(Y.length){case 2:i.vertexAttrib2fv(ht.location,Y);break;case 3:i.vertexAttrib3fv(ht.location,Y);break;case 4:i.vertexAttrib4fv(ht.location,Y);break;default:i.vertexAttrib1fv(ht.location,Y)}}}}T()}function y(){W();for(const P in o){const I=o[P];for(const G in I){const q=I[G];for(const $ in q)_(q[$].object),delete q[$];delete I[G]}delete o[P]}}function w(P){if(o[P.id]===void 0)return;const I=o[P.id];for(const G in I){const q=I[G];for(const $ in q)_(q[$].object),delete q[$];delete I[G]}delete o[P.id]}function N(P){for(const I in o){const G=o[I];if(G[P.id]===void 0)continue;const q=G[P.id];for(const $ in q)_(q[$].object),delete q[$];delete G[P.id]}}function W(){j(),h=!0,c!==l&&(c=l,p(c.object))}function j(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:W,resetDefaultState:j,dispose:y,releaseStatesOfGeometry:w,releaseStatesOfProgram:N,initAttributes:v,enableAttribute:b,disableUnusedAttributes:T}}function vd(i,t,e,n){const s=n.isWebGL2;let r;function a(h){r=h}function o(h,d){i.drawArrays(r,h,d),e.update(d,r,1)}function l(h,d,f){if(f===0)return;let p,_;if(s)p=i,_="drawArraysInstanced";else if(p=t.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[_](r,h,d,f),e.update(d,r,f)}function c(h,d,f){if(f===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<f;_++)this.render(h[_],d[_]);else{p.multiDrawArraysWEBGL(r,h,0,d,0,f);let _=0;for(let g=0;g<f;g++)_+=d[g];e.update(_,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function xd(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let o=e.precision!==void 0?e.precision:"highp";const l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);const c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),u=i.getParameter(i.MAX_VARYING_VECTORS),x=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),v=f>0,b=a||t.has("OES_texture_float"),R=v&&b,T=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:d,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:m,maxVaryings:u,maxFragmentUniforms:x,vertexTextures:v,floatFragmentTextures:b,floatVertexTextures:R,maxSamples:T}}function Md(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new An,o=new Xt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const p=d.length!==0||f||n!==0||s;return s=f,n=d.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,p){const _=d.clippingPlanes,g=d.clipIntersection,m=d.clipShadows,u=i.get(d);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{const x=r?0:n,v=x*4;let b=u.clippingState||null;l.value=b,b=h(_,f,v,p);for(let R=0;R!==v;++R)b[R]=e[R];u.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,p,_){const g=d!==null?d.length:0;let m=null;if(g!==0){if(m=l.value,_!==!0||m===null){const u=p+g*4,x=f.matrixWorldInverse;o.getNormalMatrix(x),(m===null||m.length<u)&&(m=new Float32Array(u));for(let v=0,b=p;v!==g;++v,b+=4)a.copy(d[v]).applyMatrix4(x,o),a.normal.toArray(m,b),m[b+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function yd(i){let t=new WeakMap;function e(a,o){return o===co?a.mapping=Ni:o===ho&&(a.mapping=Ii),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===co||o===ho)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new Uc(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class M1 extends _1{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ri=4,ja=[.125,.215,.35,.446,.526,.582],Jn=20,Xr=new M1,Ka=new Ot;let $r=null,qr=0,Yr=0;const jn=(1+Math.sqrt(5))/2,Ti=1/jn,Za=[new D(1,1,1),new D(-1,1,1),new D(1,1,-1),new D(-1,1,-1),new D(0,jn,Ti),new D(0,jn,-Ti),new D(Ti,0,jn),new D(-Ti,0,jn),new D(jn,Ti,0),new D(-jn,Ti,0)];class Ja{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){$r=this._renderer.getRenderTarget(),qr=this._renderer.getActiveCubeFace(),Yr=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=e0(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=t0(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget($r,qr,Yr),t.scissorTest=!1,Is(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ni||t.mapping===Ii?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),$r=this._renderer.getRenderTarget(),qr=this._renderer.getActiveCubeFace(),Yr=this._renderer.getActiveMipmapLevel();const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Ge,minFilter:Ge,generateMipmaps:!1,type:ss,format:en,colorSpace:xn,depthBuffer:!1},s=Qa(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Qa(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=bd(r)),this._blurMaterial=Sd(r,t,e)}return s}_compileMaterial(t){const e=new $e(this._lodPlanes[0],t);this._renderer.compile(e,Xr)}_sceneToCubeUV(t,e,n,s){const o=new Ve(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Ka),h.toneMapping=Dn,h.autoClear=!1;const p=new f1({name:"PMREM.Background",side:Le,depthWrite:!1,depthTest:!1}),_=new $e(new Hi,p);let g=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,g=!0):(p.color.copy(Ka),g=!0);for(let u=0;u<6;u++){const x=u%3;x===0?(o.up.set(0,l[u],0),o.lookAt(c[u],0,0)):x===1?(o.up.set(0,0,l[u]),o.lookAt(0,c[u],0)):(o.up.set(0,l[u],0),o.lookAt(0,0,c[u]));const v=this._cubeSize;Is(s,x*v,u>2?v:0,v,v),h.setRenderTarget(s),g&&h.render(_,o),h.render(t,o)}_.geometry.dispose(),_.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Ni||t.mapping===Ii;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=e0()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=t0());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new $e(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Is(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,Xr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Za[(s-1)%Za.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new $e(this._lodPlanes[s],c),f=c.uniforms,p=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Jn-1),g=r/_,m=isFinite(r)?1+Math.floor(h*g):Jn;m>Jn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Jn}`);const u=[];let x=0;for(let C=0;C<Jn;++C){const H=C/g,y=Math.exp(-H*H/2);u.push(y),C===0?x+=y:C<m&&(x+=2*y)}for(let C=0;C<u.length;C++)u[C]=u[C]/x;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=u,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:v}=this;f.dTheta.value=_,f.mipInt.value=v-n;const b=this._sizeLods[s],R=3*b*(s>v-Ri?s-v+Ri:0),T=4*(this._cubeSize-b);Is(e,R,T,3*b,2*b),l.setRenderTarget(e),l.render(d,Xr)}}function bd(i){const t=[],e=[],n=[];let s=i;const r=i-Ri+1+ja.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let l=1/o;a>i-Ri?l=ja[a-i+Ri-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],p=6,_=6,g=3,m=2,u=1,x=new Float32Array(g*_*p),v=new Float32Array(m*_*p),b=new Float32Array(u*_*p);for(let T=0;T<p;T++){const C=T%3*2/3-1,H=T>2?0:-1,y=[C,H,0,C+2/3,H,0,C+2/3,H+1,0,C,H,0,C+2/3,H+1,0,C,H+1,0];x.set(y,g*_*T),v.set(f,m*_*T);const w=[T,T,T,T,T,T];b.set(w,u*_*T)}const R=new nn;R.setAttribute("position",new Ce(x,g)),R.setAttribute("uv",new Ce(v,m)),R.setAttribute("faceIndex",new Ce(b,u)),t.push(R),s>Ri&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Qa(i,t,e){const n=new ri(i,t,e);return n.texture.mapping=cr,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Is(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Sd(i,t,e){const n=new Float32Array(Jn),s=new D(0,1,0);return new ai({name:"SphericalGaussianBlur",defines:{n:Jn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Co(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function t0(){return new ai({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Co(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function e0(){return new ai({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Co(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function Co(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Ed(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===co||l===ho,h=l===Ni||l===Ii;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let d=t.get(o);return e===null&&(e=new Ja(i)),d=c?e.fromEquirectangular(o,d):e.fromCubemap(o,d),t.set(o,d),d.texture}else{if(t.has(o))return t.get(o).texture;{const d=o.image;if(c&&d&&d.height>0||h&&d&&s(d)){e===null&&(e=new Ja(i));const f=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function wd(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){const s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Td(i,t,e,n){const s={},r=new WeakMap;function a(d){const f=d.target;f.index!==null&&t.remove(f.index);for(const _ in f.attributes)t.remove(f.attributes[_]);for(const _ in f.morphAttributes){const g=f.morphAttributes[_];for(let m=0,u=g.length;m<u;m++)t.remove(g[m])}f.removeEventListener("dispose",a),delete s[f.id];const p=r.get(f);p&&(t.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(d,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(d){const f=d.attributes;for(const _ in f)t.update(f[_],i.ARRAY_BUFFER);const p=d.morphAttributes;for(const _ in p){const g=p[_];for(let m=0,u=g.length;m<u;m++)t.update(g[m],i.ARRAY_BUFFER)}}function c(d){const f=[],p=d.index,_=d.attributes.position;let g=0;if(p!==null){const x=p.array;g=p.version;for(let v=0,b=x.length;v<b;v+=3){const R=x[v+0],T=x[v+1],C=x[v+2];f.push(R,T,T,C,C,R)}}else if(_!==void 0){const x=_.array;g=_.version;for(let v=0,b=x.length/3-1;v<b;v+=3){const R=v+0,T=v+1,C=v+2;f.push(R,T,T,C,C,R)}}else return;const m=new(o1(f)?m1:p1)(f,1);m.version=g;const u=r.get(d);u&&t.remove(u),r.set(d,m)}function h(d){const f=r.get(d);if(f){const p=d.index;p!==null&&f.version<p.version&&c(d)}else c(d);return r.get(d)}return{get:o,update:l,getWireframeAttribute:h}}function Ad(i,t,e,n){const s=n.isWebGL2;let r;function a(p){r=p}let o,l;function c(p){o=p.type,l=p.bytesPerElement}function h(p,_){i.drawElements(r,_,o,p*l),e.update(_,r,1)}function d(p,_,g){if(g===0)return;let m,u;if(s)m=i,u="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),u="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[u](r,_,o,p*l,g),e.update(_,r,g)}function f(p,_,g){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let u=0;u<g;u++)this.render(p[u]/l,_[u]);else{m.multiDrawElementsWEBGL(r,_,0,o,p,0,g);let u=0;for(let x=0;x<g;x++)u+=_[x];e.update(u,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=d,this.renderMultiDraw=f}function Cd(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Rd(i,t){return i[0]-t[0]}function Pd(i,t){return Math.abs(t[1])-Math.abs(i[1])}function Ld(i,t,e){const n={},s=new Float32Array(8),r=new WeakMap,a=new _e,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,d){const f=c.morphTargetInfluences;if(t.isWebGL2===!0){const p=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,_=p!==void 0?p.length:0;let g=r.get(h);if(g===void 0||g.count!==_){let P=function(){W.dispose(),r.delete(h),h.removeEventListener("dispose",P)};g!==void 0&&g.texture.dispose();const x=h.morphAttributes.position!==void 0,v=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,R=h.morphAttributes.position||[],T=h.morphAttributes.normal||[],C=h.morphAttributes.color||[];let H=0;x===!0&&(H=1),v===!0&&(H=2),b===!0&&(H=3);let y=h.attributes.position.count*H,w=1;y>t.maxTextureSize&&(w=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const N=new Float32Array(y*w*4*_),W=new c1(N,y,w,_);W.type=Pn,W.needsUpdate=!0;const j=H*4;for(let I=0;I<_;I++){const G=R[I],q=T[I],$=C[I],X=y*w*4*I;for(let K=0;K<G.count;K++){const it=K*j;x===!0&&(a.fromBufferAttribute(G,K),N[X+it+0]=a.x,N[X+it+1]=a.y,N[X+it+2]=a.z,N[X+it+3]=0),v===!0&&(a.fromBufferAttribute(q,K),N[X+it+4]=a.x,N[X+it+5]=a.y,N[X+it+6]=a.z,N[X+it+7]=0),b===!0&&(a.fromBufferAttribute($,K),N[X+it+8]=a.x,N[X+it+9]=a.y,N[X+it+10]=a.z,N[X+it+11]=$.itemSize===4?a.w:1)}}g={count:_,texture:W,size:new gt(y,w)},r.set(h,g),h.addEventListener("dispose",P)}let m=0;for(let x=0;x<f.length;x++)m+=f[x];const u=h.morphTargetsRelative?1:1-m;d.getUniforms().setValue(i,"morphTargetBaseInfluence",u),d.getUniforms().setValue(i,"morphTargetInfluences",f),d.getUniforms().setValue(i,"morphTargetsTexture",g.texture,e),d.getUniforms().setValue(i,"morphTargetsTextureSize",g.size)}else{const p=f===void 0?0:f.length;let _=n[h.id];if(_===void 0||_.length!==p){_=[];for(let v=0;v<p;v++)_[v]=[v,0];n[h.id]=_}for(let v=0;v<p;v++){const b=_[v];b[0]=v,b[1]=f[v]}_.sort(Pd);for(let v=0;v<8;v++)v<p&&_[v][1]?(o[v][0]=_[v][0],o[v][1]=_[v][1]):(o[v][0]=Number.MAX_SAFE_INTEGER,o[v][1]=0);o.sort(Rd);const g=h.morphAttributes.position,m=h.morphAttributes.normal;let u=0;for(let v=0;v<8;v++){const b=o[v],R=b[0],T=b[1];R!==Number.MAX_SAFE_INTEGER&&T?(g&&h.getAttribute("morphTarget"+v)!==g[R]&&h.setAttribute("morphTarget"+v,g[R]),m&&h.getAttribute("morphNormal"+v)!==m[R]&&h.setAttribute("morphNormal"+v,m[R]),s[v]=T,u+=T):(g&&h.hasAttribute("morphTarget"+v)===!0&&h.deleteAttribute("morphTarget"+v),m&&h.hasAttribute("morphNormal"+v)===!0&&h.deleteAttribute("morphNormal"+v),s[v]=0)}const x=h.morphTargetsRelative?1:1-u;d.getUniforms().setValue(i,"morphTargetBaseInfluence",x),d.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function Dd(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class y1 extends Fe{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:ei,h!==ei&&h!==Oi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===ei&&(n=Rn),n===void 0&&h===Oi&&(n=ti),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Ae,this.minFilter=l!==void 0?l:Ae,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const b1=new Fe,S1=new y1(1,1);S1.compareFunction=r1;const E1=new c1,w1=new gc,T1=new v1,n0=[],i0=[],s0=new Float32Array(16),r0=new Float32Array(9),o0=new Float32Array(4);function Gi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=n0[s];if(r===void 0&&(r=new Float32Array(s),n0[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function fe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function pe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function fr(i,t){let e=i0[t];e===void 0&&(e=new Int32Array(t),i0[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Ud(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Nd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2fv(this.addr,t),pe(e,t)}}function Id(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(fe(e,t))return;i.uniform3fv(this.addr,t),pe(e,t)}}function Od(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4fv(this.addr,t),pe(e,t)}}function Fd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),pe(e,t)}else{if(fe(e,n))return;o0.set(n),i.uniformMatrix2fv(this.addr,!1,o0),pe(e,n)}}function kd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),pe(e,t)}else{if(fe(e,n))return;r0.set(n),i.uniformMatrix3fv(this.addr,!1,r0),pe(e,n)}}function Bd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),pe(e,t)}else{if(fe(e,n))return;s0.set(n),i.uniformMatrix4fv(this.addr,!1,s0),pe(e,n)}}function zd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Hd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2iv(this.addr,t),pe(e,t)}}function Gd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fe(e,t))return;i.uniform3iv(this.addr,t),pe(e,t)}}function Vd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4iv(this.addr,t),pe(e,t)}}function Wd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Xd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2uiv(this.addr,t),pe(e,t)}}function $d(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fe(e,t))return;i.uniform3uiv(this.addr,t),pe(e,t)}}function qd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4uiv(this.addr,t),pe(e,t)}}function Yd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);const r=this.type===i.SAMPLER_2D_SHADOW?S1:b1;e.setTexture2D(t||r,s)}function jd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||w1,s)}function Kd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||T1,s)}function Zd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||E1,s)}function Jd(i){switch(i){case 5126:return Ud;case 35664:return Nd;case 35665:return Id;case 35666:return Od;case 35674:return Fd;case 35675:return kd;case 35676:return Bd;case 5124:case 35670:return zd;case 35667:case 35671:return Hd;case 35668:case 35672:return Gd;case 35669:case 35673:return Vd;case 5125:return Wd;case 36294:return Xd;case 36295:return $d;case 36296:return qd;case 35678:case 36198:case 36298:case 36306:case 35682:return Yd;case 35679:case 36299:case 36307:return jd;case 35680:case 36300:case 36308:case 36293:return Kd;case 36289:case 36303:case 36311:case 36292:return Zd}}function Qd(i,t){i.uniform1fv(this.addr,t)}function tf(i,t){const e=Gi(t,this.size,2);i.uniform2fv(this.addr,e)}function ef(i,t){const e=Gi(t,this.size,3);i.uniform3fv(this.addr,e)}function nf(i,t){const e=Gi(t,this.size,4);i.uniform4fv(this.addr,e)}function sf(i,t){const e=Gi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function rf(i,t){const e=Gi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function of(i,t){const e=Gi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function af(i,t){i.uniform1iv(this.addr,t)}function lf(i,t){i.uniform2iv(this.addr,t)}function cf(i,t){i.uniform3iv(this.addr,t)}function hf(i,t){i.uniform4iv(this.addr,t)}function uf(i,t){i.uniform1uiv(this.addr,t)}function df(i,t){i.uniform2uiv(this.addr,t)}function ff(i,t){i.uniform3uiv(this.addr,t)}function pf(i,t){i.uniform4uiv(this.addr,t)}function mf(i,t,e){const n=this.cache,s=t.length,r=fr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),pe(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||b1,r[a])}function gf(i,t,e){const n=this.cache,s=t.length,r=fr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),pe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||w1,r[a])}function _f(i,t,e){const n=this.cache,s=t.length,r=fr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),pe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||T1,r[a])}function vf(i,t,e){const n=this.cache,s=t.length,r=fr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),pe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||E1,r[a])}function xf(i){switch(i){case 5126:return Qd;case 35664:return tf;case 35665:return ef;case 35666:return nf;case 35674:return sf;case 35675:return rf;case 35676:return of;case 5124:case 35670:return af;case 35667:case 35671:return lf;case 35668:case 35672:return cf;case 35669:case 35673:return hf;case 5125:return uf;case 36294:return df;case 36295:return ff;case 36296:return pf;case 35678:case 36198:case 36298:case 36306:case 35682:return mf;case 35679:case 36299:case 36307:return gf;case 35680:case 36300:case 36308:case 36293:return _f;case 36289:case 36303:case 36311:case 36292:return vf}}class Mf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Jd(e.type)}}class yf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=xf(e.type)}}class bf{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const jr=/(\w+)(\])?(\[|\.)?/g;function a0(i,t){i.seq.push(t),i.map[t.id]=t}function Sf(i,t,e){const n=i.name,s=n.length;for(jr.lastIndex=0;;){const r=jr.exec(n),a=jr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){a0(e,c===void 0?new Mf(o,i,t):new yf(o,i,t));break}else{let d=e.map[o];d===void 0&&(d=new bf(o),a0(e,d)),e=d}}}class Vs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);Sf(r,a,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function l0(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Ef=37297;let wf=0;function Tf(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function Af(i){const t=Qt.getPrimaries(Qt.workingColorSpace),e=Qt.getPrimaries(i);let n;switch(t===e?n="":t===Ks&&e===js?n="LinearDisplayP3ToLinearSRGB":t===js&&e===Ks&&(n="LinearSRGBToLinearDisplayP3"),i){case xn:case hr:return[n,"LinearTransferOETF"];case Me:case To:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function c0(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Tf(i.getShaderSource(t),a)}else return s}function Cf(i,t){const e=Af(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Rf(i,t){let e;switch(t){case kl:e="Linear";break;case Bl:e="Reinhard";break;case zl:e="OptimizedCineon";break;case Hl:e="ACESFilmic";break;case Vl:e="AgX";break;case Gl:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function Pf(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Pi).join(`
`)}function Lf(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Pi).join(`
`)}function Df(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Uf(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Pi(i){return i!==""}function h0(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function u0(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const Nf=/^[ \t]*#include +<([\w\d./]+)>/gm;function _o(i){return i.replace(Nf,Of)}const If=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Of(i,t){let e=zt[t];if(e===void 0){const n=If.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return _o(e)}const Ff=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function d0(i){return i.replace(Ff,kf)}function kf(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function f0(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Bf(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===$0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===q0?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===mn&&(t="SHADOWMAP_TYPE_VSM"),t}function zf(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ni:case Ii:t="ENVMAP_TYPE_CUBE";break;case cr:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Hf(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ii:t="ENVMAP_MODE_REFRACTION";break}return t}function Gf(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Y0:t="ENVMAP_BLENDING_MULTIPLY";break;case Ol:t="ENVMAP_BLENDING_MIX";break;case Fl:t="ENVMAP_BLENDING_ADD";break}return t}function Vf(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function Wf(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Bf(e),c=zf(e),h=Hf(e),d=Gf(e),f=Vf(e),p=e.isWebGL2?"":Pf(e),_=Lf(e),g=Df(r),m=s.createProgram();let u,x,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Pi).join(`
`),u.length>0&&(u+=`
`),x=[p,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Pi).join(`
`),x.length>0&&(x+=`
`)):(u=[f0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Pi).join(`
`),x=[p,f0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Dn?"#define TONE_MAPPING":"",e.toneMapping!==Dn?zt.tonemapping_pars_fragment:"",e.toneMapping!==Dn?Rf("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,Cf("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Pi).join(`
`)),a=_o(a),a=h0(a,e),a=u0(a,e),o=_o(o),o=h0(o,e),o=u0(o,e),a=d0(a),o=d0(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,u=[_,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,x=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===La?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===La?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+x);const b=v+u+a,R=v+x+o,T=l0(s,s.VERTEX_SHADER,b),C=l0(s,s.FRAGMENT_SHADER,R);s.attachShader(m,T),s.attachShader(m,C),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function H(W){if(i.debug.checkShaderErrors){const j=s.getProgramInfoLog(m).trim(),P=s.getShaderInfoLog(T).trim(),I=s.getShaderInfoLog(C).trim();let G=!0,q=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,T,C);else{const $=c0(s,T,"vertex"),X=c0(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+j+`
`+$+`
`+X)}else j!==""?console.warn("THREE.WebGLProgram: Program Info Log:",j):(P===""||I==="")&&(q=!1);q&&(W.diagnostics={runnable:G,programLog:j,vertexShader:{log:P,prefix:u},fragmentShader:{log:I,prefix:x}})}s.deleteShader(T),s.deleteShader(C),y=new Vs(s,m),w=Uf(s,m)}let y;this.getUniforms=function(){return y===void 0&&H(this),y};let w;this.getAttributes=function(){return w===void 0&&H(this),w};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(m,Ef)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=wf++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=T,this.fragmentShader=C,this}let Xf=0;class $f{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new qf(t),e.set(t,n)),n}}class qf{constructor(t){this.id=Xf++,this.code=t,this.usedTimes=0}}function Yf(i,t,e,n,s,r,a){const o=new u1,l=new $f,c=[],h=s.isWebGL2,d=s.logarithmicDepthBuffer,f=s.vertexTextures;let p=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(y){return y===0?"uv":`uv${y}`}function m(y,w,N,W,j){const P=W.fog,I=j.geometry,G=y.isMeshStandardMaterial?W.environment:null,q=(y.isMeshStandardMaterial?e:t).get(y.envMap||G),$=q&&q.mapping===cr?q.image.height:null,X=_[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const K=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,it=K!==void 0?K.length:0;let ht=0;I.morphAttributes.position!==void 0&&(ht=1),I.morphAttributes.normal!==void 0&&(ht=2),I.morphAttributes.color!==void 0&&(ht=3);let V,Y,ct,yt;if(X){const ae=rn[X];V=ae.vertexShader,Y=ae.fragmentShader}else V=y.vertexShader,Y=y.fragmentShader,l.update(y),ct=l.getVertexShaderID(y),yt=l.getFragmentShaderID(y);const xt=i.getRenderTarget(),Ut=j.isInstancedMesh===!0,Nt=j.isBatchedMesh===!0,At=!!y.map,$t=!!y.matcap,F=!!q,xe=!!y.aoMap,Et=!!y.lightMap,Pt=!!y.bumpMap,_t=!!y.normalMap,te=!!y.displacementMap,Ft=!!y.emissiveMap,E=!!y.metalnessMap,M=!!y.roughnessMap,O=y.anisotropy>0,et=y.clearcoat>0,Q=y.iridescence>0,nt=y.sheen>0,vt=y.transmission>0,lt=O&&!!y.anisotropyMap,mt=et&&!!y.clearcoatMap,Tt=et&&!!y.clearcoatNormalMap,kt=et&&!!y.clearcoatRoughnessMap,Z=Q&&!!y.iridescenceMap,Jt=Q&&!!y.iridescenceThicknessMap,Gt=nt&&!!y.sheenColorMap,Lt=nt&&!!y.sheenRoughnessMap,St=!!y.specularMap,ut=!!y.specularColorMap,A=!!y.specularIntensityMap,st=vt&&!!y.transmissionMap,Mt=vt&&!!y.thicknessMap,pt=!!y.gradientMap,tt=!!y.alphaMap,L=y.alphaTest>0,rt=!!y.alphaHash,at=!!y.extensions,Ct=!!I.attributes.uv1,wt=!!I.attributes.uv2,qt=!!I.attributes.uv3;let Yt=Dn;return y.toneMapped&&(xt===null||xt.isXRRenderTarget===!0)&&(Yt=i.toneMapping),{isWebGL2:h,shaderID:X,shaderType:y.type,shaderName:y.name,vertexShader:V,fragmentShader:Y,defines:y.defines,customVertexShaderID:ct,customFragmentShaderID:yt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:Nt,instancing:Ut,instancingColor:Ut&&j.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:xt===null?i.outputColorSpace:xt.isXRRenderTarget===!0?xt.texture.colorSpace:xn,map:At,matcap:$t,envMap:F,envMapMode:F&&q.mapping,envMapCubeUVHeight:$,aoMap:xe,lightMap:Et,bumpMap:Pt,normalMap:_t,displacementMap:f&&te,emissiveMap:Ft,normalMapObjectSpace:_t&&y.normalMapType===ec,normalMapTangentSpace:_t&&y.normalMapType===s1,metalnessMap:E,roughnessMap:M,anisotropy:O,anisotropyMap:lt,clearcoat:et,clearcoatMap:mt,clearcoatNormalMap:Tt,clearcoatRoughnessMap:kt,iridescence:Q,iridescenceMap:Z,iridescenceThicknessMap:Jt,sheen:nt,sheenColorMap:Gt,sheenRoughnessMap:Lt,specularMap:St,specularColorMap:ut,specularIntensityMap:A,transmission:vt,transmissionMap:st,thicknessMap:Mt,gradientMap:pt,opaque:y.transparent===!1&&y.blending===Li,alphaMap:tt,alphaTest:L,alphaHash:rt,combine:y.combine,mapUv:At&&g(y.map.channel),aoMapUv:xe&&g(y.aoMap.channel),lightMapUv:Et&&g(y.lightMap.channel),bumpMapUv:Pt&&g(y.bumpMap.channel),normalMapUv:_t&&g(y.normalMap.channel),displacementMapUv:te&&g(y.displacementMap.channel),emissiveMapUv:Ft&&g(y.emissiveMap.channel),metalnessMapUv:E&&g(y.metalnessMap.channel),roughnessMapUv:M&&g(y.roughnessMap.channel),anisotropyMapUv:lt&&g(y.anisotropyMap.channel),clearcoatMapUv:mt&&g(y.clearcoatMap.channel),clearcoatNormalMapUv:Tt&&g(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:kt&&g(y.clearcoatRoughnessMap.channel),iridescenceMapUv:Z&&g(y.iridescenceMap.channel),iridescenceThicknessMapUv:Jt&&g(y.iridescenceThicknessMap.channel),sheenColorMapUv:Gt&&g(y.sheenColorMap.channel),sheenRoughnessMapUv:Lt&&g(y.sheenRoughnessMap.channel),specularMapUv:St&&g(y.specularMap.channel),specularColorMapUv:ut&&g(y.specularColorMap.channel),specularIntensityMapUv:A&&g(y.specularIntensityMap.channel),transmissionMapUv:st&&g(y.transmissionMap.channel),thicknessMapUv:Mt&&g(y.thicknessMap.channel),alphaMapUv:tt&&g(y.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(_t||O),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,vertexUv1s:Ct,vertexUv2s:wt,vertexUv3s:qt,pointsUvs:j.isPoints===!0&&!!I.attributes.uv&&(At||tt),fog:!!P,useFog:y.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:j.isSkinnedMesh===!0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:it,morphTextureStride:ht,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:Yt,useLegacyLights:i._useLegacyLights,decodeVideoTexture:At&&y.map.isVideoTexture===!0&&Qt.getTransfer(y.map.colorSpace)===ee,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===_n,flipSided:y.side===Le,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:at&&y.extensions.derivatives===!0,extensionFragDepth:at&&y.extensions.fragDepth===!0,extensionDrawBuffers:at&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:at&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:at&&y.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function u(y){const w=[];if(y.shaderID?w.push(y.shaderID):(w.push(y.customVertexShaderID),w.push(y.customFragmentShaderID)),y.defines!==void 0)for(const N in y.defines)w.push(N),w.push(y.defines[N]);return y.isRawShaderMaterial===!1&&(x(w,y),v(w,y),w.push(i.outputColorSpace)),w.push(y.customProgramCacheKey),w.join()}function x(y,w){y.push(w.precision),y.push(w.outputColorSpace),y.push(w.envMapMode),y.push(w.envMapCubeUVHeight),y.push(w.mapUv),y.push(w.alphaMapUv),y.push(w.lightMapUv),y.push(w.aoMapUv),y.push(w.bumpMapUv),y.push(w.normalMapUv),y.push(w.displacementMapUv),y.push(w.emissiveMapUv),y.push(w.metalnessMapUv),y.push(w.roughnessMapUv),y.push(w.anisotropyMapUv),y.push(w.clearcoatMapUv),y.push(w.clearcoatNormalMapUv),y.push(w.clearcoatRoughnessMapUv),y.push(w.iridescenceMapUv),y.push(w.iridescenceThicknessMapUv),y.push(w.sheenColorMapUv),y.push(w.sheenRoughnessMapUv),y.push(w.specularMapUv),y.push(w.specularColorMapUv),y.push(w.specularIntensityMapUv),y.push(w.transmissionMapUv),y.push(w.thicknessMapUv),y.push(w.combine),y.push(w.fogExp2),y.push(w.sizeAttenuation),y.push(w.morphTargetsCount),y.push(w.morphAttributeCount),y.push(w.numDirLights),y.push(w.numPointLights),y.push(w.numSpotLights),y.push(w.numSpotLightMaps),y.push(w.numHemiLights),y.push(w.numRectAreaLights),y.push(w.numDirLightShadows),y.push(w.numPointLightShadows),y.push(w.numSpotLightShadows),y.push(w.numSpotLightShadowsWithMaps),y.push(w.numLightProbes),y.push(w.shadowMapType),y.push(w.toneMapping),y.push(w.numClippingPlanes),y.push(w.numClipIntersection),y.push(w.depthPacking)}function v(y,w){o.disableAll(),w.isWebGL2&&o.enable(0),w.supportsVertexTextures&&o.enable(1),w.instancing&&o.enable(2),w.instancingColor&&o.enable(3),w.matcap&&o.enable(4),w.envMap&&o.enable(5),w.normalMapObjectSpace&&o.enable(6),w.normalMapTangentSpace&&o.enable(7),w.clearcoat&&o.enable(8),w.iridescence&&o.enable(9),w.alphaTest&&o.enable(10),w.vertexColors&&o.enable(11),w.vertexAlphas&&o.enable(12),w.vertexUv1s&&o.enable(13),w.vertexUv2s&&o.enable(14),w.vertexUv3s&&o.enable(15),w.vertexTangents&&o.enable(16),w.anisotropy&&o.enable(17),w.alphaHash&&o.enable(18),w.batching&&o.enable(19),y.push(o.mask),o.disableAll(),w.fog&&o.enable(0),w.useFog&&o.enable(1),w.flatShading&&o.enable(2),w.logarithmicDepthBuffer&&o.enable(3),w.skinning&&o.enable(4),w.morphTargets&&o.enable(5),w.morphNormals&&o.enable(6),w.morphColors&&o.enable(7),w.premultipliedAlpha&&o.enable(8),w.shadowMapEnabled&&o.enable(9),w.useLegacyLights&&o.enable(10),w.doubleSided&&o.enable(11),w.flipSided&&o.enable(12),w.useDepthPacking&&o.enable(13),w.dithering&&o.enable(14),w.transmission&&o.enable(15),w.sheen&&o.enable(16),w.opaque&&o.enable(17),w.pointsUvs&&o.enable(18),w.decodeVideoTexture&&o.enable(19),y.push(o.mask)}function b(y){const w=_[y.type];let N;if(w){const W=rn[w];N=Rc.clone(W.uniforms)}else N=y.uniforms;return N}function R(y,w){let N;for(let W=0,j=c.length;W<j;W++){const P=c[W];if(P.cacheKey===w){N=P,++N.usedTimes;break}}return N===void 0&&(N=new Wf(i,w,y,r),c.push(N)),N}function T(y){if(--y.usedTimes===0){const w=c.indexOf(y);c[w]=c[c.length-1],c.pop(),y.destroy()}}function C(y){l.remove(y)}function H(){l.dispose()}return{getParameters:m,getProgramCacheKey:u,getUniforms:b,acquireProgram:R,releaseProgram:T,releaseShaderCache:C,programs:c,dispose:H}}function jf(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function Kf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function p0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function m0(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d,f,p,_,g,m){let u=i[t];return u===void 0?(u={id:d.id,object:d,geometry:f,material:p,groupOrder:_,renderOrder:d.renderOrder,z:g,group:m},i[t]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=p,u.groupOrder=_,u.renderOrder=d.renderOrder,u.z=g,u.group=m),t++,u}function o(d,f,p,_,g,m){const u=a(d,f,p,_,g,m);p.transmission>0?n.push(u):p.transparent===!0?s.push(u):e.push(u)}function l(d,f,p,_,g,m){const u=a(d,f,p,_,g,m);p.transmission>0?n.unshift(u):p.transparent===!0?s.unshift(u):e.unshift(u)}function c(d,f){e.length>1&&e.sort(d||Kf),n.length>1&&n.sort(f||p0),s.length>1&&s.sort(f||p0)}function h(){for(let d=t,f=i.length;d<f;d++){const p=i[d];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Zf(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new m0,i.set(n,[a])):s>=r.length?(a=new m0,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Jf(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Ot};break;case"SpotLight":e={position:new D,direction:new D,color:new Ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Ot,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Ot,groundColor:new Ot};break;case"RectAreaLight":e={color:new Ot,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Qf(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let tp=0;function ep(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function np(i,t){const e=new Jf,n=Qf(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new D);const r=new D,a=new Ht,o=new Ht;function l(h,d){let f=0,p=0,_=0;for(let W=0;W<9;W++)s.probe[W].set(0,0,0);let g=0,m=0,u=0,x=0,v=0,b=0,R=0,T=0,C=0,H=0,y=0;h.sort(ep);const w=d===!0?Math.PI:1;for(let W=0,j=h.length;W<j;W++){const P=h[W],I=P.color,G=P.intensity,q=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)f+=I.r*G*w,p+=I.g*G*w,_+=I.b*G*w;else if(P.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(P.sh.coefficients[X],G);y++}else if(P.isDirectionalLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity*w),P.castShadow){const K=P.shadow,it=n.get(P);it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,s.directionalShadow[g]=it,s.directionalShadowMap[g]=$,s.directionalShadowMatrix[g]=P.shadow.matrix,b++}s.directional[g]=X,g++}else if(P.isSpotLight){const X=e.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(I).multiplyScalar(G*w),X.distance=q,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,s.spot[u]=X;const K=P.shadow;if(P.map&&(s.spotLightMap[C]=P.map,C++,K.updateMatrices(P),P.castShadow&&H++),s.spotLightMatrix[u]=K.matrix,P.castShadow){const it=n.get(P);it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,s.spotShadow[u]=it,s.spotShadowMap[u]=$,T++}u++}else if(P.isRectAreaLight){const X=e.get(P);X.color.copy(I).multiplyScalar(G),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),s.rectArea[x]=X,x++}else if(P.isPointLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity*w),X.distance=P.distance,X.decay=P.decay,P.castShadow){const K=P.shadow,it=n.get(P);it.shadowBias=K.bias,it.shadowNormalBias=K.normalBias,it.shadowRadius=K.radius,it.shadowMapSize=K.mapSize,it.shadowCameraNear=K.camera.near,it.shadowCameraFar=K.camera.far,s.pointShadow[m]=it,s.pointShadowMap[m]=$,s.pointShadowMatrix[m]=P.shadow.matrix,R++}s.point[m]=X,m++}else if(P.isHemisphereLight){const X=e.get(P);X.skyColor.copy(P.color).multiplyScalar(G*w),X.groundColor.copy(P.groundColor).multiplyScalar(G*w),s.hemi[v]=X,v++}}x>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_FLOAT_1,s.rectAreaLTC2=ot.LTC_FLOAT_2):(s.rectAreaLTC1=ot.LTC_HALF_1,s.rectAreaLTC2=ot.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_FLOAT_1,s.rectAreaLTC2=ot.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_HALF_1,s.rectAreaLTC2=ot.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=p,s.ambient[2]=_;const N=s.hash;(N.directionalLength!==g||N.pointLength!==m||N.spotLength!==u||N.rectAreaLength!==x||N.hemiLength!==v||N.numDirectionalShadows!==b||N.numPointShadows!==R||N.numSpotShadows!==T||N.numSpotMaps!==C||N.numLightProbes!==y)&&(s.directional.length=g,s.spot.length=u,s.rectArea.length=x,s.point.length=m,s.hemi.length=v,s.directionalShadow.length=b,s.directionalShadowMap.length=b,s.pointShadow.length=R,s.pointShadowMap.length=R,s.spotShadow.length=T,s.spotShadowMap.length=T,s.directionalShadowMatrix.length=b,s.pointShadowMatrix.length=R,s.spotLightMatrix.length=T+C-H,s.spotLightMap.length=C,s.numSpotLightShadowsWithMaps=H,s.numLightProbes=y,N.directionalLength=g,N.pointLength=m,N.spotLength=u,N.rectAreaLength=x,N.hemiLength=v,N.numDirectionalShadows=b,N.numPointShadows=R,N.numSpotShadows=T,N.numSpotMaps=C,N.numLightProbes=y,s.version=tp++)}function c(h,d){let f=0,p=0,_=0,g=0,m=0;const u=d.matrixWorldInverse;for(let x=0,v=h.length;x<v;x++){const b=h[x];if(b.isDirectionalLight){const R=s.directional[f];R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(u),f++}else if(b.isSpotLight){const R=s.spot[_];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(u),R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(u),_++}else if(b.isRectAreaLight){const R=s.rectArea[g];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(u),o.identity(),a.copy(b.matrixWorld),a.premultiply(u),o.extractRotation(a),R.halfWidth.set(b.width*.5,0,0),R.halfHeight.set(0,b.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){const R=s.point[p];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(u),p++}else if(b.isHemisphereLight){const R=s.hemi[m];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(u),m++}}}return{setup:l,setupView:c,state:s}}function g0(i,t){const e=new np(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(d){n.push(d)}function o(d){s.push(d)}function l(d){e.setup(n,d)}function c(d){e.setupView(n,d)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function ip(i,t){let e=new WeakMap;function n(r,a=0){const o=e.get(r);let l;return o===void 0?(l=new g0(i,t),e.set(r,[l])):a>=o.length?(l=new g0(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}class sp extends zi{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Ql,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class rp extends zi{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const op=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ap=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function lp(i,t,e){let n=new Ao;const s=new gt,r=new gt,a=new _e,o=new sp({depthPacking:tc}),l=new rp,c={},h=e.maxTextureSize,d={[Fn]:Le,[Le]:Fn,[_n]:_n},f=new ai({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:op,fragmentShader:ap}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const _=new nn;_.setAttribute("position",new Ce(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new $e(_,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=$0;let u=this.type;this.render=function(T,C,H){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;const y=i.getRenderTarget(),w=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),W=i.state;W.setBlending(Ln),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);const j=u!==mn&&this.type===mn,P=u===mn&&this.type!==mn;for(let I=0,G=T.length;I<G;I++){const q=T[I],$=q.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);const X=$.getFrameExtents();if(s.multiply(X),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/X.x),s.x=r.x*X.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/X.y),s.y=r.y*X.y,$.mapSize.y=r.y)),$.map===null||j===!0||P===!0){const it=this.type!==mn?{minFilter:Ae,magFilter:Ae}:{};$.map!==null&&$.map.dispose(),$.map=new ri(s.x,s.y,it),$.map.texture.name=q.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();const K=$.getViewportCount();for(let it=0;it<K;it++){const ht=$.getViewport(it);a.set(r.x*ht.x,r.y*ht.y,r.x*ht.z,r.y*ht.w),W.viewport(a),$.updateMatrices(q,it),n=$.getFrustum(),b(C,H,$.camera,q,this.type)}$.isPointLightShadow!==!0&&this.type===mn&&x($,H),$.needsUpdate=!1}u=this.type,m.needsUpdate=!1,i.setRenderTarget(y,w,N)};function x(T,C){const H=t.update(g);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new ri(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(C,null,H,f,g,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(C,null,H,p,g,null)}function v(T,C,H,y){let w=null;const N=H.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(N!==void 0)w=N;else if(w=H.isPointLight===!0?l:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const W=w.uuid,j=C.uuid;let P=c[W];P===void 0&&(P={},c[W]=P);let I=P[j];I===void 0&&(I=w.clone(),P[j]=I,C.addEventListener("dispose",R)),w=I}if(w.visible=C.visible,w.wireframe=C.wireframe,y===mn?w.side=C.shadowSide!==null?C.shadowSide:C.side:w.side=C.shadowSide!==null?C.shadowSide:d[C.side],w.alphaMap=C.alphaMap,w.alphaTest=C.alphaTest,w.map=C.map,w.clipShadows=C.clipShadows,w.clippingPlanes=C.clippingPlanes,w.clipIntersection=C.clipIntersection,w.displacementMap=C.displacementMap,w.displacementScale=C.displacementScale,w.displacementBias=C.displacementBias,w.wireframeLinewidth=C.wireframeLinewidth,w.linewidth=C.linewidth,H.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const W=i.properties.get(w);W.light=H}return w}function b(T,C,H,y,w){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&w===mn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,T.matrixWorld);const j=t.update(T),P=T.material;if(Array.isArray(P)){const I=j.groups;for(let G=0,q=I.length;G<q;G++){const $=I[G],X=P[$.materialIndex];if(X&&X.visible){const K=v(T,X,y,w);T.onBeforeShadow(i,T,C,H,j,K,$),i.renderBufferDirect(H,null,j,K,T,$),T.onAfterShadow(i,T,C,H,j,K,$)}}}else if(P.visible){const I=v(T,P,y,w);T.onBeforeShadow(i,T,C,H,j,I,null),i.renderBufferDirect(H,null,j,I,T,null),T.onAfterShadow(i,T,C,H,j,I,null)}}const W=T.children;for(let j=0,P=W.length;j<P;j++)b(W[j],C,H,y,w)}function R(T){T.target.removeEventListener("dispose",R);for(const H in c){const y=c[H],w=T.target.uuid;w in y&&(y[w].dispose(),delete y[w])}}}function cp(i,t,e){const n=e.isWebGL2;function s(){let L=!1;const rt=new _e;let at=null;const Ct=new _e(0,0,0,0);return{setMask:function(wt){at!==wt&&!L&&(i.colorMask(wt,wt,wt,wt),at=wt)},setLocked:function(wt){L=wt},setClear:function(wt,qt,Yt,re,ae){ae===!0&&(wt*=re,qt*=re,Yt*=re),rt.set(wt,qt,Yt,re),Ct.equals(rt)===!1&&(i.clearColor(wt,qt,Yt,re),Ct.copy(rt))},reset:function(){L=!1,at=null,Ct.set(-1,0,0,0)}}}function r(){let L=!1,rt=null,at=null,Ct=null;return{setTest:function(wt){wt?Nt(i.DEPTH_TEST):At(i.DEPTH_TEST)},setMask:function(wt){rt!==wt&&!L&&(i.depthMask(wt),rt=wt)},setFunc:function(wt){if(at!==wt){switch(wt){case Rl:i.depthFunc(i.NEVER);break;case Pl:i.depthFunc(i.ALWAYS);break;case Ll:i.depthFunc(i.LESS);break;case qs:i.depthFunc(i.LEQUAL);break;case Dl:i.depthFunc(i.EQUAL);break;case Ul:i.depthFunc(i.GEQUAL);break;case Nl:i.depthFunc(i.GREATER);break;case Il:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}at=wt}},setLocked:function(wt){L=wt},setClear:function(wt){Ct!==wt&&(i.clearDepth(wt),Ct=wt)},reset:function(){L=!1,rt=null,at=null,Ct=null}}}function a(){let L=!1,rt=null,at=null,Ct=null,wt=null,qt=null,Yt=null,re=null,ae=null;return{setTest:function(Zt){L||(Zt?Nt(i.STENCIL_TEST):At(i.STENCIL_TEST))},setMask:function(Zt){rt!==Zt&&!L&&(i.stencilMask(Zt),rt=Zt)},setFunc:function(Zt,he,sn){(at!==Zt||Ct!==he||wt!==sn)&&(i.stencilFunc(Zt,he,sn),at=Zt,Ct=he,wt=sn)},setOp:function(Zt,he,sn){(qt!==Zt||Yt!==he||re!==sn)&&(i.stencilOp(Zt,he,sn),qt=Zt,Yt=he,re=sn)},setLocked:function(Zt){L=Zt},setClear:function(Zt){ae!==Zt&&(i.clearStencil(Zt),ae=Zt)},reset:function(){L=!1,rt=null,at=null,Ct=null,wt=null,qt=null,Yt=null,re=null,ae=null}}}const o=new s,l=new r,c=new a,h=new WeakMap,d=new WeakMap;let f={},p={},_=new WeakMap,g=[],m=null,u=!1,x=null,v=null,b=null,R=null,T=null,C=null,H=null,y=new Ot(0,0,0),w=0,N=!1,W=null,j=null,P=null,I=null,G=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,X=0;const K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(K)[1]),$=X>=1):K.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),$=X>=2);let it=null,ht={};const V=i.getParameter(i.SCISSOR_BOX),Y=i.getParameter(i.VIEWPORT),ct=new _e().fromArray(V),yt=new _e().fromArray(Y);function xt(L,rt,at,Ct){const wt=new Uint8Array(4),qt=i.createTexture();i.bindTexture(L,qt),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Yt=0;Yt<at;Yt++)n&&(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)?i.texImage3D(rt,0,i.RGBA,1,1,Ct,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(rt+Yt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return qt}const Ut={};Ut[i.TEXTURE_2D]=xt(i.TEXTURE_2D,i.TEXTURE_2D,1),Ut[i.TEXTURE_CUBE_MAP]=xt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Ut[i.TEXTURE_2D_ARRAY]=xt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ut[i.TEXTURE_3D]=xt(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Nt(i.DEPTH_TEST),l.setFunc(qs),Ft(!1),E(Zo),Nt(i.CULL_FACE),_t(Ln);function Nt(L){f[L]!==!0&&(i.enable(L),f[L]=!0)}function At(L){f[L]!==!1&&(i.disable(L),f[L]=!1)}function $t(L,rt){return p[L]!==rt?(i.bindFramebuffer(L,rt),p[L]=rt,n&&(L===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=rt),L===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=rt)),!0):!1}function F(L,rt){let at=g,Ct=!1;if(L)if(at=_.get(rt),at===void 0&&(at=[],_.set(rt,at)),L.isWebGLMultipleRenderTargets){const wt=L.texture;if(at.length!==wt.length||at[0]!==i.COLOR_ATTACHMENT0){for(let qt=0,Yt=wt.length;qt<Yt;qt++)at[qt]=i.COLOR_ATTACHMENT0+qt;at.length=wt.length,Ct=!0}}else at[0]!==i.COLOR_ATTACHMENT0&&(at[0]=i.COLOR_ATTACHMENT0,Ct=!0);else at[0]!==i.BACK&&(at[0]=i.BACK,Ct=!0);Ct&&(e.isWebGL2?i.drawBuffers(at):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(at))}function xe(L){return m!==L?(i.useProgram(L),m=L,!0):!1}const Et={[Zn]:i.FUNC_ADD,[pl]:i.FUNC_SUBTRACT,[ml]:i.FUNC_REVERSE_SUBTRACT};if(n)Et[ea]=i.MIN,Et[na]=i.MAX;else{const L=t.get("EXT_blend_minmax");L!==null&&(Et[ea]=L.MIN_EXT,Et[na]=L.MAX_EXT)}const Pt={[gl]:i.ZERO,[_l]:i.ONE,[vl]:i.SRC_COLOR,[ao]:i.SRC_ALPHA,[El]:i.SRC_ALPHA_SATURATE,[bl]:i.DST_COLOR,[Ml]:i.DST_ALPHA,[xl]:i.ONE_MINUS_SRC_COLOR,[lo]:i.ONE_MINUS_SRC_ALPHA,[Sl]:i.ONE_MINUS_DST_COLOR,[yl]:i.ONE_MINUS_DST_ALPHA,[wl]:i.CONSTANT_COLOR,[Tl]:i.ONE_MINUS_CONSTANT_COLOR,[Al]:i.CONSTANT_ALPHA,[Cl]:i.ONE_MINUS_CONSTANT_ALPHA};function _t(L,rt,at,Ct,wt,qt,Yt,re,ae,Zt){if(L===Ln){u===!0&&(At(i.BLEND),u=!1);return}if(u===!1&&(Nt(i.BLEND),u=!0),L!==fl){if(L!==x||Zt!==N){if((v!==Zn||T!==Zn)&&(i.blendEquation(i.FUNC_ADD),v=Zn,T=Zn),Zt)switch(L){case Li:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jo:i.blendFunc(i.ONE,i.ONE);break;case Qo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ta:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Li:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Jo:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Qo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case ta:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}b=null,R=null,C=null,H=null,y.set(0,0,0),w=0,x=L,N=Zt}return}wt=wt||rt,qt=qt||at,Yt=Yt||Ct,(rt!==v||wt!==T)&&(i.blendEquationSeparate(Et[rt],Et[wt]),v=rt,T=wt),(at!==b||Ct!==R||qt!==C||Yt!==H)&&(i.blendFuncSeparate(Pt[at],Pt[Ct],Pt[qt],Pt[Yt]),b=at,R=Ct,C=qt,H=Yt),(re.equals(y)===!1||ae!==w)&&(i.blendColor(re.r,re.g,re.b,ae),y.copy(re),w=ae),x=L,N=!1}function te(L,rt){L.side===_n?At(i.CULL_FACE):Nt(i.CULL_FACE);let at=L.side===Le;rt&&(at=!at),Ft(at),L.blending===Li&&L.transparent===!1?_t(Ln):_t(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),l.setFunc(L.depthFunc),l.setTest(L.depthTest),l.setMask(L.depthWrite),o.setMask(L.colorWrite);const Ct=L.stencilWrite;c.setTest(Ct),Ct&&(c.setMask(L.stencilWriteMask),c.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),c.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),O(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Nt(i.SAMPLE_ALPHA_TO_COVERAGE):At(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ft(L){W!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),W=L)}function E(L){L!==ul?(Nt(i.CULL_FACE),L!==j&&(L===Zo?i.cullFace(i.BACK):L===dl?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):At(i.CULL_FACE),j=L}function M(L){L!==P&&($&&i.lineWidth(L),P=L)}function O(L,rt,at){L?(Nt(i.POLYGON_OFFSET_FILL),(I!==rt||G!==at)&&(i.polygonOffset(rt,at),I=rt,G=at)):At(i.POLYGON_OFFSET_FILL)}function et(L){L?Nt(i.SCISSOR_TEST):At(i.SCISSOR_TEST)}function Q(L){L===void 0&&(L=i.TEXTURE0+q-1),it!==L&&(i.activeTexture(L),it=L)}function nt(L,rt,at){at===void 0&&(it===null?at=i.TEXTURE0+q-1:at=it);let Ct=ht[at];Ct===void 0&&(Ct={type:void 0,texture:void 0},ht[at]=Ct),(Ct.type!==L||Ct.texture!==rt)&&(it!==at&&(i.activeTexture(at),it=at),i.bindTexture(L,rt||Ut[L]),Ct.type=L,Ct.texture=rt)}function vt(){const L=ht[it];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function lt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function mt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Tt(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function kt(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Z(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Jt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Gt(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Lt(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function St(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ut(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function A(L){ct.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ct.copy(L))}function st(L){yt.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),yt.copy(L))}function Mt(L,rt){let at=d.get(rt);at===void 0&&(at=new WeakMap,d.set(rt,at));let Ct=at.get(L);Ct===void 0&&(Ct=i.getUniformBlockIndex(rt,L.name),at.set(L,Ct))}function pt(L,rt){const Ct=d.get(rt).get(L);h.get(rt)!==Ct&&(i.uniformBlockBinding(rt,Ct,L.__bindingPointIndex),h.set(rt,Ct))}function tt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},it=null,ht={},p={},_=new WeakMap,g=[],m=null,u=!1,x=null,v=null,b=null,R=null,T=null,C=null,H=null,y=new Ot(0,0,0),w=0,N=!1,W=null,j=null,P=null,I=null,G=null,ct.set(0,0,i.canvas.width,i.canvas.height),yt.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:Nt,disable:At,bindFramebuffer:$t,drawBuffers:F,useProgram:xe,setBlending:_t,setMaterial:te,setFlipSided:Ft,setCullFace:E,setLineWidth:M,setPolygonOffset:O,setScissorTest:et,activeTexture:Q,bindTexture:nt,unbindTexture:vt,compressedTexImage2D:lt,compressedTexImage3D:mt,texImage2D:St,texImage3D:ut,updateUBOMapping:Mt,uniformBlockBinding:pt,texStorage2D:Gt,texStorage3D:Lt,texSubImage2D:Tt,texSubImage3D:kt,compressedTexSubImage2D:Z,compressedTexSubImage3D:Jt,scissor:A,viewport:st,reset:tt}}function hp(i,t,e,n,s,r,a){const o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let d;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(E,M){return p?new OffscreenCanvas(E,M):Js("canvas")}function g(E,M,O,et){let Q=1;if((E.width>et||E.height>et)&&(Q=et/Math.max(E.width,E.height)),Q<1||M===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){const nt=M?go:Math.floor,vt=nt(Q*E.width),lt=nt(Q*E.height);d===void 0&&(d=_(vt,lt));const mt=O?_(vt,lt):d;return mt.width=vt,mt.height=lt,mt.getContext("2d").drawImage(E,0,0,vt,lt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+vt+"x"+lt+")."),mt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function m(E){return Da(E.width)&&Da(E.height)}function u(E){return o?!1:E.wrapS!==tn||E.wrapT!==tn||E.minFilter!==Ae&&E.minFilter!==Ge}function x(E,M){return E.generateMipmaps&&M&&E.minFilter!==Ae&&E.minFilter!==Ge}function v(E){i.generateMipmap(E)}function b(E,M,O,et,Q=!1){if(o===!1)return M;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let nt=M;if(M===i.RED&&(O===i.FLOAT&&(nt=i.R32F),O===i.HALF_FLOAT&&(nt=i.R16F),O===i.UNSIGNED_BYTE&&(nt=i.R8)),M===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(nt=i.R8UI),O===i.UNSIGNED_SHORT&&(nt=i.R16UI),O===i.UNSIGNED_INT&&(nt=i.R32UI),O===i.BYTE&&(nt=i.R8I),O===i.SHORT&&(nt=i.R16I),O===i.INT&&(nt=i.R32I)),M===i.RG&&(O===i.FLOAT&&(nt=i.RG32F),O===i.HALF_FLOAT&&(nt=i.RG16F),O===i.UNSIGNED_BYTE&&(nt=i.RG8)),M===i.RGBA){const vt=Q?Ys:Qt.getTransfer(et);O===i.FLOAT&&(nt=i.RGBA32F),O===i.HALF_FLOAT&&(nt=i.RGBA16F),O===i.UNSIGNED_BYTE&&(nt=vt===ee?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(nt=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(nt=i.RGB5_A1)}return(nt===i.R16F||nt===i.R32F||nt===i.RG16F||nt===i.RG32F||nt===i.RGBA16F||nt===i.RGBA32F)&&t.get("EXT_color_buffer_float"),nt}function R(E,M,O){return x(E,O)===!0||E.isFramebufferTexture&&E.minFilter!==Ae&&E.minFilter!==Ge?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function T(E){return E===Ae||E===ia||E===yr?i.NEAREST:i.LINEAR}function C(E){const M=E.target;M.removeEventListener("dispose",C),y(M),M.isVideoTexture&&h.delete(M)}function H(E){const M=E.target;M.removeEventListener("dispose",H),N(M)}function y(E){const M=n.get(E);if(M.__webglInit===void 0)return;const O=E.source,et=f.get(O);if(et){const Q=et[M.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&w(E),Object.keys(et).length===0&&f.delete(O)}n.remove(E)}function w(E){const M=n.get(E);i.deleteTexture(M.__webglTexture);const O=E.source,et=f.get(O);delete et[M.__cacheKey],a.memory.textures--}function N(E){const M=E.texture,O=n.get(E),et=n.get(M);if(et.__webglTexture!==void 0&&(i.deleteTexture(et.__webglTexture),a.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray(O.__webglFramebuffer[Q]))for(let nt=0;nt<O.__webglFramebuffer[Q].length;nt++)i.deleteFramebuffer(O.__webglFramebuffer[Q][nt]);else i.deleteFramebuffer(O.__webglFramebuffer[Q]);O.__webglDepthbuffer&&i.deleteRenderbuffer(O.__webglDepthbuffer[Q])}else{if(Array.isArray(O.__webglFramebuffer))for(let Q=0;Q<O.__webglFramebuffer.length;Q++)i.deleteFramebuffer(O.__webglFramebuffer[Q]);else i.deleteFramebuffer(O.__webglFramebuffer);if(O.__webglDepthbuffer&&i.deleteRenderbuffer(O.__webglDepthbuffer),O.__webglMultisampledFramebuffer&&i.deleteFramebuffer(O.__webglMultisampledFramebuffer),O.__webglColorRenderbuffer)for(let Q=0;Q<O.__webglColorRenderbuffer.length;Q++)O.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer(O.__webglColorRenderbuffer[Q]);O.__webglDepthRenderbuffer&&i.deleteRenderbuffer(O.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let Q=0,nt=M.length;Q<nt;Q++){const vt=n.get(M[Q]);vt.__webglTexture&&(i.deleteTexture(vt.__webglTexture),a.memory.textures--),n.remove(M[Q])}n.remove(M),n.remove(E)}let W=0;function j(){W=0}function P(){const E=W;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function I(E){const M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function G(E,M){const O=n.get(E);if(E.isVideoTexture&&te(E),E.isRenderTargetTexture===!1&&E.version>0&&O.__version!==E.version){const et=E.image;if(et===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(et.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ct(O,E,M);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+M)}function q(E,M){const O=n.get(E);if(E.version>0&&O.__version!==E.version){ct(O,E,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+M)}function $(E,M){const O=n.get(E);if(E.version>0&&O.__version!==E.version){ct(O,E,M);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+M)}function X(E,M){const O=n.get(E);if(E.version>0&&O.__version!==E.version){yt(O,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+M)}const K={[uo]:i.REPEAT,[tn]:i.CLAMP_TO_EDGE,[fo]:i.MIRRORED_REPEAT},it={[Ae]:i.NEAREST,[ia]:i.NEAREST_MIPMAP_NEAREST,[yr]:i.NEAREST_MIPMAP_LINEAR,[Ge]:i.LINEAR,[Wl]:i.LINEAR_MIPMAP_NEAREST,[is]:i.LINEAR_MIPMAP_LINEAR},ht={[nc]:i.NEVER,[lc]:i.ALWAYS,[ic]:i.LESS,[r1]:i.LEQUAL,[sc]:i.EQUAL,[ac]:i.GEQUAL,[rc]:i.GREATER,[oc]:i.NOTEQUAL};function V(E,M,O){if(O?(i.texParameteri(E,i.TEXTURE_WRAP_S,K[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,K[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,K[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,it[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,it[M.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(M.wrapS!==tn||M.wrapT!==tn)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,T(M.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,T(M.minFilter)),M.minFilter!==Ae&&M.minFilter!==Ge&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ht[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const et=t.get("EXT_texture_filter_anisotropic");if(M.magFilter===Ae||M.minFilter!==yr&&M.minFilter!==is||M.type===Pn&&t.has("OES_texture_float_linear")===!1||o===!1&&M.type===ss&&t.has("OES_texture_half_float_linear")===!1)return;(M.anisotropy>1||n.get(M).__currentAnisotropy)&&(i.texParameterf(E,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy)}}function Y(E,M){let O=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",C));const et=M.source;let Q=f.get(et);Q===void 0&&(Q={},f.set(et,Q));const nt=I(M);if(nt!==E.__cacheKey){Q[nt]===void 0&&(Q[nt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,O=!0),Q[nt].usedTimes++;const vt=Q[E.__cacheKey];vt!==void 0&&(Q[E.__cacheKey].usedTimes--,vt.usedTimes===0&&w(M)),E.__cacheKey=nt,E.__webglTexture=Q[nt].texture}return O}function ct(E,M,O){let et=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(et=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(et=i.TEXTURE_3D);const Q=Y(E,M),nt=M.source;e.bindTexture(et,E.__webglTexture,i.TEXTURE0+O);const vt=n.get(nt);if(nt.version!==vt.__version||Q===!0){e.activeTexture(i.TEXTURE0+O);const lt=Qt.getPrimaries(Qt.workingColorSpace),mt=M.colorSpace===We?null:Qt.getPrimaries(M.colorSpace),Tt=M.colorSpace===We||lt===mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);const kt=u(M)&&m(M.image)===!1;let Z=g(M.image,kt,!1,s.maxTextureSize);Z=Ft(M,Z);const Jt=m(Z)||o,Gt=r.convert(M.format,M.colorSpace);let Lt=r.convert(M.type),St=b(M.internalFormat,Gt,Lt,M.colorSpace,M.isVideoTexture);V(et,M,Jt);let ut;const A=M.mipmaps,st=o&&M.isVideoTexture!==!0&&St!==n1,Mt=vt.__version===void 0||Q===!0,pt=R(M,Z,Jt);if(M.isDepthTexture)St=i.DEPTH_COMPONENT,o?M.type===Pn?St=i.DEPTH_COMPONENT32F:M.type===Rn?St=i.DEPTH_COMPONENT24:M.type===ti?St=i.DEPTH24_STENCIL8:St=i.DEPTH_COMPONENT16:M.type===Pn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),M.format===ei&&St===i.DEPTH_COMPONENT&&M.type!==wo&&M.type!==Rn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),M.type=Rn,Lt=r.convert(M.type)),M.format===Oi&&St===i.DEPTH_COMPONENT&&(St=i.DEPTH_STENCIL,M.type!==ti&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),M.type=ti,Lt=r.convert(M.type))),Mt&&(st?e.texStorage2D(i.TEXTURE_2D,1,St,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,St,Z.width,Z.height,0,Gt,Lt,null));else if(M.isDataTexture)if(A.length>0&&Jt){st&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,St,A[0].width,A[0].height);for(let tt=0,L=A.length;tt<L;tt++)ut=A[tt],st?e.texSubImage2D(i.TEXTURE_2D,tt,0,0,ut.width,ut.height,Gt,Lt,ut.data):e.texImage2D(i.TEXTURE_2D,tt,St,ut.width,ut.height,0,Gt,Lt,ut.data);M.generateMipmaps=!1}else st?(Mt&&e.texStorage2D(i.TEXTURE_2D,pt,St,Z.width,Z.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Z.width,Z.height,Gt,Lt,Z.data)):e.texImage2D(i.TEXTURE_2D,0,St,Z.width,Z.height,0,Gt,Lt,Z.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){st&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,St,A[0].width,A[0].height,Z.depth);for(let tt=0,L=A.length;tt<L;tt++)ut=A[tt],M.format!==en?Gt!==null?st?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,tt,0,0,0,ut.width,ut.height,Z.depth,Gt,ut.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,tt,St,ut.width,ut.height,Z.depth,0,ut.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):st?e.texSubImage3D(i.TEXTURE_2D_ARRAY,tt,0,0,0,ut.width,ut.height,Z.depth,Gt,Lt,ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,tt,St,ut.width,ut.height,Z.depth,0,Gt,Lt,ut.data)}else{st&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,St,A[0].width,A[0].height);for(let tt=0,L=A.length;tt<L;tt++)ut=A[tt],M.format!==en?Gt!==null?st?e.compressedTexSubImage2D(i.TEXTURE_2D,tt,0,0,ut.width,ut.height,Gt,ut.data):e.compressedTexImage2D(i.TEXTURE_2D,tt,St,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):st?e.texSubImage2D(i.TEXTURE_2D,tt,0,0,ut.width,ut.height,Gt,Lt,ut.data):e.texImage2D(i.TEXTURE_2D,tt,St,ut.width,ut.height,0,Gt,Lt,ut.data)}else if(M.isDataArrayTexture)st?(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,St,Z.width,Z.height,Z.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,Gt,Lt,Z.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,St,Z.width,Z.height,Z.depth,0,Gt,Lt,Z.data);else if(M.isData3DTexture)st?(Mt&&e.texStorage3D(i.TEXTURE_3D,pt,St,Z.width,Z.height,Z.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,Gt,Lt,Z.data)):e.texImage3D(i.TEXTURE_3D,0,St,Z.width,Z.height,Z.depth,0,Gt,Lt,Z.data);else if(M.isFramebufferTexture){if(Mt)if(st)e.texStorage2D(i.TEXTURE_2D,pt,St,Z.width,Z.height);else{let tt=Z.width,L=Z.height;for(let rt=0;rt<pt;rt++)e.texImage2D(i.TEXTURE_2D,rt,St,tt,L,0,Gt,Lt,null),tt>>=1,L>>=1}}else if(A.length>0&&Jt){st&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,St,A[0].width,A[0].height);for(let tt=0,L=A.length;tt<L;tt++)ut=A[tt],st?e.texSubImage2D(i.TEXTURE_2D,tt,0,0,Gt,Lt,ut):e.texImage2D(i.TEXTURE_2D,tt,St,Gt,Lt,ut);M.generateMipmaps=!1}else st?(Mt&&e.texStorage2D(i.TEXTURE_2D,pt,St,Z.width,Z.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Gt,Lt,Z)):e.texImage2D(i.TEXTURE_2D,0,St,Gt,Lt,Z);x(M,Jt)&&v(et),vt.__version=nt.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function yt(E,M,O){if(M.image.length!==6)return;const et=Y(E,M),Q=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+O);const nt=n.get(Q);if(Q.version!==nt.__version||et===!0){e.activeTexture(i.TEXTURE0+O);const vt=Qt.getPrimaries(Qt.workingColorSpace),lt=M.colorSpace===We?null:Qt.getPrimaries(M.colorSpace),mt=M.colorSpace===We||vt===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const Tt=M.isCompressedTexture||M.image[0].isCompressedTexture,kt=M.image[0]&&M.image[0].isDataTexture,Z=[];for(let tt=0;tt<6;tt++)!Tt&&!kt?Z[tt]=g(M.image[tt],!1,!0,s.maxCubemapSize):Z[tt]=kt?M.image[tt].image:M.image[tt],Z[tt]=Ft(M,Z[tt]);const Jt=Z[0],Gt=m(Jt)||o,Lt=r.convert(M.format,M.colorSpace),St=r.convert(M.type),ut=b(M.internalFormat,Lt,St,M.colorSpace),A=o&&M.isVideoTexture!==!0,st=nt.__version===void 0||et===!0;let Mt=R(M,Jt,Gt);V(i.TEXTURE_CUBE_MAP,M,Gt);let pt;if(Tt){A&&st&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,ut,Jt.width,Jt.height);for(let tt=0;tt<6;tt++){pt=Z[tt].mipmaps;for(let L=0;L<pt.length;L++){const rt=pt[L];M.format!==en?Lt!==null?A?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L,0,0,rt.width,rt.height,Lt,rt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L,ut,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L,0,0,rt.width,rt.height,Lt,St,rt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L,ut,rt.width,rt.height,0,Lt,St,rt.data)}}}else{pt=M.mipmaps,A&&st&&(pt.length>0&&Mt++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,ut,Z[0].width,Z[0].height));for(let tt=0;tt<6;tt++)if(kt){A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Z[tt].width,Z[tt].height,Lt,St,Z[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,ut,Z[tt].width,Z[tt].height,0,Lt,St,Z[tt].data);for(let L=0;L<pt.length;L++){const at=pt[L].image[tt].image;A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L+1,0,0,at.width,at.height,Lt,St,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L+1,ut,at.width,at.height,0,Lt,St,at.data)}}else{A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Lt,St,Z[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,ut,Lt,St,Z[tt]);for(let L=0;L<pt.length;L++){const rt=pt[L];A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L+1,0,0,Lt,St,rt.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,L+1,ut,Lt,St,rt.image[tt])}}}x(M,Gt)&&v(i.TEXTURE_CUBE_MAP),nt.__version=Q.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function xt(E,M,O,et,Q,nt){const vt=r.convert(O.format,O.colorSpace),lt=r.convert(O.type),mt=b(O.internalFormat,vt,lt,O.colorSpace);if(!n.get(M).__hasExternalTextures){const kt=Math.max(1,M.width>>nt),Z=Math.max(1,M.height>>nt);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,nt,mt,kt,Z,M.depth,0,vt,lt,null):e.texImage2D(Q,nt,mt,kt,Z,0,vt,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),_t(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,et,Q,n.get(O).__webglTexture,0,Pt(M)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,et,Q,n.get(O).__webglTexture,nt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(E,M,O){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer&&!M.stencilBuffer){let et=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(O||_t(M)){const Q=M.depthTexture;Q&&Q.isDepthTexture&&(Q.type===Pn?et=i.DEPTH_COMPONENT32F:Q.type===Rn&&(et=i.DEPTH_COMPONENT24));const nt=Pt(M);_t(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,et,M.width,M.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,et,M.width,M.height)}else i.renderbufferStorage(i.RENDERBUFFER,et,M.width,M.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(M.depthBuffer&&M.stencilBuffer){const et=Pt(M);O&&_t(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,et,i.DEPTH24_STENCIL8,M.width,M.height):_t(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,et,i.DEPTH24_STENCIL8,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{const et=M.isWebGLMultipleRenderTargets===!0?M.texture:[M.texture];for(let Q=0;Q<et.length;Q++){const nt=et[Q],vt=r.convert(nt.format,nt.colorSpace),lt=r.convert(nt.type),mt=b(nt.internalFormat,vt,lt,nt.colorSpace),Tt=Pt(M);O&&_t(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Tt,mt,M.width,M.height):_t(M)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Tt,mt,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,mt,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Nt(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),G(M.depthTexture,0);const et=n.get(M.depthTexture).__webglTexture,Q=Pt(M);if(M.depthTexture.format===ei)_t(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,et,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,et,0);else if(M.depthTexture.format===Oi)_t(M)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,et,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,et,0);else throw new Error("Unknown depthTexture format")}function At(E){const M=n.get(E),O=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");Nt(M.__webglFramebuffer,E)}else if(O){M.__webglDepthbuffer=[];for(let et=0;et<6;et++)e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[et]),M.__webglDepthbuffer[et]=i.createRenderbuffer(),Ut(M.__webglDepthbuffer[et],E,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer=i.createRenderbuffer(),Ut(M.__webglDepthbuffer,E,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function $t(E,M,O){const et=n.get(E);M!==void 0&&xt(et.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&At(E)}function F(E){const M=E.texture,O=n.get(E),et=n.get(M);E.addEventListener("dispose",H),E.isWebGLMultipleRenderTargets!==!0&&(et.__webglTexture===void 0&&(et.__webglTexture=i.createTexture()),et.__version=M.version,a.memory.textures++);const Q=E.isWebGLCubeRenderTarget===!0,nt=E.isWebGLMultipleRenderTargets===!0,vt=m(E)||o;if(Q){O.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(o&&M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer[lt]=[];for(let mt=0;mt<M.mipmaps.length;mt++)O.__webglFramebuffer[lt][mt]=i.createFramebuffer()}else O.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(o&&M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer=[];for(let lt=0;lt<M.mipmaps.length;lt++)O.__webglFramebuffer[lt]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(nt)if(s.drawBuffers){const lt=E.texture;for(let mt=0,Tt=lt.length;mt<Tt;mt++){const kt=n.get(lt[mt]);kt.__webglTexture===void 0&&(kt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&_t(E)===!1){const lt=nt?M:[M];O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let mt=0;mt<lt.length;mt++){const Tt=lt[mt];O.__webglColorRenderbuffer[mt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[mt]);const kt=r.convert(Tt.format,Tt.colorSpace),Z=r.convert(Tt.type),Jt=b(Tt.internalFormat,kt,Z,Tt.colorSpace,E.isXRRenderTarget===!0),Gt=Pt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Gt,Jt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,O.__webglColorRenderbuffer[mt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),Ut(O.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Q){e.bindTexture(i.TEXTURE_CUBE_MAP,et.__webglTexture),V(i.TEXTURE_CUBE_MAP,M,vt);for(let lt=0;lt<6;lt++)if(o&&M.mipmaps&&M.mipmaps.length>0)for(let mt=0;mt<M.mipmaps.length;mt++)xt(O.__webglFramebuffer[lt][mt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,mt);else xt(O.__webglFramebuffer[lt],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);x(M,vt)&&v(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(nt){const lt=E.texture;for(let mt=0,Tt=lt.length;mt<Tt;mt++){const kt=lt[mt],Z=n.get(kt);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture),V(i.TEXTURE_2D,kt,vt),xt(O.__webglFramebuffer,E,kt,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,0),x(kt,vt)&&v(i.TEXTURE_2D)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?lt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(lt,et.__webglTexture),V(lt,M,vt),o&&M.mipmaps&&M.mipmaps.length>0)for(let mt=0;mt<M.mipmaps.length;mt++)xt(O.__webglFramebuffer[mt],E,M,i.COLOR_ATTACHMENT0,lt,mt);else xt(O.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,lt,0);x(M,vt)&&v(lt),e.unbindTexture()}E.depthBuffer&&At(E)}function xe(E){const M=m(E)||o,O=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let et=0,Q=O.length;et<Q;et++){const nt=O[et];if(x(nt,M)){const vt=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,lt=n.get(nt).__webglTexture;e.bindTexture(vt,lt),v(vt),e.unbindTexture()}}}function Et(E){if(o&&E.samples>0&&_t(E)===!1){const M=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],O=E.width,et=E.height;let Q=i.COLOR_BUFFER_BIT;const nt=[],vt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,lt=n.get(E),mt=E.isWebGLMultipleRenderTargets===!0;if(mt)for(let Tt=0;Tt<M.length;Tt++)e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,lt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglFramebuffer);for(let Tt=0;Tt<M.length;Tt++){nt.push(i.COLOR_ATTACHMENT0+Tt),E.depthBuffer&&nt.push(vt);const kt=lt.__ignoreDepthValues!==void 0?lt.__ignoreDepthValues:!1;if(kt===!1&&(E.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),mt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,lt.__webglColorRenderbuffer[Tt]),kt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[vt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[vt])),mt){const Z=n.get(M[Tt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Z,0)}i.blitFramebuffer(0,0,O,et,0,0,O,et,Q,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,nt)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),mt)for(let Tt=0;Tt<M.length;Tt++){e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,lt.__webglColorRenderbuffer[Tt]);const kt=n.get(M[Tt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,kt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglMultisampledFramebuffer)}}function Pt(E){return Math.min(s.maxSamples,E.samples)}function _t(E){const M=n.get(E);return o&&E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function te(E){const M=a.render.frame;h.get(E)!==M&&(h.set(E,M),E.update())}function Ft(E,M){const O=E.colorSpace,et=E.format,Q=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===po||O!==xn&&O!==We&&(Qt.getTransfer(O)===ee?o===!1?t.has("EXT_sRGB")===!0&&et===en?(E.format=po,E.minFilter=Ge,E.generateMipmaps=!1):M=a1.sRGBToLinear(M):(et!==en||Q!==Un)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),M}this.allocateTextureUnit=P,this.resetTextureUnits=j,this.setTexture2D=G,this.setTexture2DArray=q,this.setTexture3D=$,this.setTextureCube=X,this.rebindTextures=$t,this.setupRenderTarget=F,this.updateRenderTargetMipmap=xe,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=At,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=_t}function up(i,t,e){const n=e.isWebGL2;function s(r,a=We){let o;const l=Qt.getTransfer(a);if(r===Un)return i.UNSIGNED_BYTE;if(r===Z0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===J0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===Xl)return i.BYTE;if(r===$l)return i.SHORT;if(r===wo)return i.UNSIGNED_SHORT;if(r===K0)return i.INT;if(r===Rn)return i.UNSIGNED_INT;if(r===Pn)return i.FLOAT;if(r===ss)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===ql)return i.ALPHA;if(r===en)return i.RGBA;if(r===Yl)return i.LUMINANCE;if(r===jl)return i.LUMINANCE_ALPHA;if(r===ei)return i.DEPTH_COMPONENT;if(r===Oi)return i.DEPTH_STENCIL;if(r===po)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===Kl)return i.RED;if(r===Q0)return i.RED_INTEGER;if(r===Zl)return i.RG;if(r===t1)return i.RG_INTEGER;if(r===e1)return i.RGBA_INTEGER;if(r===br||r===Sr||r===Er||r===wr)if(l===ee)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===br)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Sr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Er)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===wr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===br)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Sr)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Er)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===wr)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===sa||r===ra||r===oa||r===aa)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===sa)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===ra)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===oa)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===aa)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===n1)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===la||r===ca)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===la)return l===ee?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===ca)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===ha||r===ua||r===da||r===fa||r===pa||r===ma||r===ga||r===_a||r===va||r===xa||r===Ma||r===ya||r===ba||r===Sa)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===ha)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===ua)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===da)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===fa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===pa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===ma)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===ga)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===_a)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===va)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===xa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Ma)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===ya)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===ba)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Sa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Tr||r===Ea||r===wa)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===Tr)return l===ee?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===Ea)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===wa)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Jl||r===Ta||r===Aa||r===Ca)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===Tr)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Ta)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===Aa)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Ca)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===ti?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}class dp extends Ve{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Ji extends be{constructor(){super(),this.isGroup=!0,this.type="Group"}}const fp={type:"move"};class Kr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ji,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ji,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ji,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const g of t.hand.values()){const m=e.getJointPose(g,n),u=this._getHandJoint(c,g);m!==null&&(u.matrix.fromArray(m.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=m.radius),u.visible=m!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),p=.02,_=.005;c.inputState.pinching&&f>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(fp)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ji;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class pp extends li{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,d=null,f=null,p=null,_=null;const g=e.getContextAttributes();let m=null,u=null;const x=[],v=[],b=new gt;let R=null;const T=new Ve;T.layers.enable(1),T.viewport=new _e;const C=new Ve;C.layers.enable(2),C.viewport=new _e;const H=[T,C],y=new dp;y.layers.enable(1),y.layers.enable(2);let w=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let Y=x[V];return Y===void 0&&(Y=new Kr,x[V]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(V){let Y=x[V];return Y===void 0&&(Y=new Kr,x[V]=Y),Y.getGripSpace()},this.getHand=function(V){let Y=x[V];return Y===void 0&&(Y=new Kr,x[V]=Y),Y.getHandSpace()};function W(V){const Y=v.indexOf(V.inputSource);if(Y===-1)return;const ct=x[Y];ct!==void 0&&(ct.update(V.inputSource,V.frame,c||a),ct.dispatchEvent({type:V.type,data:V.inputSource}))}function j(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",j),s.removeEventListener("inputsourceschange",P);for(let V=0;V<x.length;V++){const Y=v[V];Y!==null&&(v[V]=null,x[V].disconnect(Y))}w=null,N=null,t.setRenderTarget(m),p=null,f=null,d=null,s=null,u=null,ht.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){r=V,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){o=V,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(V){c=V},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(V){if(s=V,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",j),s.addEventListener("inputsourceschange",P),g.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(b),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const Y={antialias:s.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,Y),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),u=new ri(p.framebufferWidth,p.framebufferHeight,{format:en,type:Un,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let Y=null,ct=null,yt=null;g.depth&&(yt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Y=g.stencil?Oi:ei,ct=g.stencil?ti:Rn);const xt={colorFormat:e.RGBA8,depthFormat:yt,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(xt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),u=new ri(f.textureWidth,f.textureHeight,{format:en,type:Un,depthTexture:new y1(f.textureWidth,f.textureHeight,ct,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0});const Ut=t.properties.get(u);Ut.__ignoreDepthValues=f.ignoreDepthValues}u.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ht.setContext(s),ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(V){for(let Y=0;Y<V.removed.length;Y++){const ct=V.removed[Y],yt=v.indexOf(ct);yt>=0&&(v[yt]=null,x[yt].disconnect(ct))}for(let Y=0;Y<V.added.length;Y++){const ct=V.added[Y];let yt=v.indexOf(ct);if(yt===-1){for(let Ut=0;Ut<x.length;Ut++)if(Ut>=v.length){v.push(ct),yt=Ut;break}else if(v[Ut]===null){v[Ut]=ct,yt=Ut;break}if(yt===-1)break}const xt=x[yt];xt&&xt.connect(ct)}}const I=new D,G=new D;function q(V,Y,ct){I.setFromMatrixPosition(Y.matrixWorld),G.setFromMatrixPosition(ct.matrixWorld);const yt=I.distanceTo(G),xt=Y.projectionMatrix.elements,Ut=ct.projectionMatrix.elements,Nt=xt[14]/(xt[10]-1),At=xt[14]/(xt[10]+1),$t=(xt[9]+1)/xt[5],F=(xt[9]-1)/xt[5],xe=(xt[8]-1)/xt[0],Et=(Ut[8]+1)/Ut[0],Pt=Nt*xe,_t=Nt*Et,te=yt/(-xe+Et),Ft=te*-xe;Y.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(Ft),V.translateZ(te),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert();const E=Nt+te,M=At+te,O=Pt-Ft,et=_t+(yt-Ft),Q=$t*At/M*E,nt=F*At/M*E;V.projectionMatrix.makePerspective(O,et,Q,nt,E,M),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}function $(V,Y){Y===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(Y.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(s===null)return;y.near=C.near=T.near=V.near,y.far=C.far=T.far=V.far,(w!==y.near||N!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),w=y.near,N=y.far);const Y=V.parent,ct=y.cameras;$(y,Y);for(let yt=0;yt<ct.length;yt++)$(ct[yt],Y);ct.length===2?q(y,T,C):y.projectionMatrix.copy(T.projectionMatrix),X(V,y,Y)};function X(V,Y,ct){ct===null?V.matrix.copy(Y.matrixWorld):(V.matrix.copy(ct.matrixWorld),V.matrix.invert(),V.matrix.multiply(Y.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(Y.projectionMatrix),V.projectionMatrixInverse.copy(Y.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=mo*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(V){l=V,f!==null&&(f.fixedFoveation=V),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=V)};let K=null;function it(V,Y){if(h=Y.getViewerPose(c||a),_=Y,h!==null){const ct=h.views;p!==null&&(t.setRenderTargetFramebuffer(u,p.framebuffer),t.setRenderTarget(u));let yt=!1;ct.length!==y.cameras.length&&(y.cameras.length=0,yt=!0);for(let xt=0;xt<ct.length;xt++){const Ut=ct[xt];let Nt=null;if(p!==null)Nt=p.getViewport(Ut);else{const $t=d.getViewSubImage(f,Ut);Nt=$t.viewport,xt===0&&(t.setRenderTargetTextures(u,$t.colorTexture,f.ignoreDepthValues?void 0:$t.depthStencilTexture),t.setRenderTarget(u))}let At=H[xt];At===void 0&&(At=new Ve,At.layers.enable(xt),At.viewport=new _e,H[xt]=At),At.matrix.fromArray(Ut.transform.matrix),At.matrix.decompose(At.position,At.quaternion,At.scale),At.projectionMatrix.fromArray(Ut.projectionMatrix),At.projectionMatrixInverse.copy(At.projectionMatrix).invert(),At.viewport.set(Nt.x,Nt.y,Nt.width,Nt.height),xt===0&&(y.matrix.copy(At.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),yt===!0&&y.cameras.push(At)}}for(let ct=0;ct<x.length;ct++){const yt=v[ct],xt=x[ct];yt!==null&&xt!==void 0&&xt.update(yt,Y,c||a)}K&&K(V,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),_=null}const ht=new x1;ht.setAnimationLoop(it),this.setAnimationLoop=function(V){K=V},this.dispose=function(){}}}function mp(i,t){function e(m,u){m.matrixAutoUpdate===!0&&m.updateMatrix(),u.value.copy(m.matrix)}function n(m,u){u.color.getRGB(m.fogColor.value,g1(i)),u.isFog?(m.fogNear.value=u.near,m.fogFar.value=u.far):u.isFogExp2&&(m.fogDensity.value=u.density)}function s(m,u,x,v,b){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(m,u):u.isMeshToonMaterial?(r(m,u),d(m,u)):u.isMeshPhongMaterial?(r(m,u),h(m,u)):u.isMeshStandardMaterial?(r(m,u),f(m,u),u.isMeshPhysicalMaterial&&p(m,u,b)):u.isMeshMatcapMaterial?(r(m,u),_(m,u)):u.isMeshDepthMaterial?r(m,u):u.isMeshDistanceMaterial?(r(m,u),g(m,u)):u.isMeshNormalMaterial?r(m,u):u.isLineBasicMaterial?(a(m,u),u.isLineDashedMaterial&&o(m,u)):u.isPointsMaterial?l(m,u,x,v):u.isSpriteMaterial?c(m,u):u.isShadowMaterial?(m.color.value.copy(u.color),m.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(m,u){m.opacity.value=u.opacity,u.color&&m.diffuse.value.copy(u.color),u.emissive&&m.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.bumpMap&&(m.bumpMap.value=u.bumpMap,e(u.bumpMap,m.bumpMapTransform),m.bumpScale.value=u.bumpScale,u.side===Le&&(m.bumpScale.value*=-1)),u.normalMap&&(m.normalMap.value=u.normalMap,e(u.normalMap,m.normalMapTransform),m.normalScale.value.copy(u.normalScale),u.side===Le&&m.normalScale.value.negate()),u.displacementMap&&(m.displacementMap.value=u.displacementMap,e(u.displacementMap,m.displacementMapTransform),m.displacementScale.value=u.displacementScale,m.displacementBias.value=u.displacementBias),u.emissiveMap&&(m.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,m.emissiveMapTransform)),u.specularMap&&(m.specularMap.value=u.specularMap,e(u.specularMap,m.specularMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest);const x=t.get(u).envMap;if(x&&(m.envMap.value=x,m.flipEnvMap.value=x.isCubeTexture&&x.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=u.reflectivity,m.ior.value=u.ior,m.refractionRatio.value=u.refractionRatio),u.lightMap){m.lightMap.value=u.lightMap;const v=i._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=u.lightMapIntensity*v,e(u.lightMap,m.lightMapTransform)}u.aoMap&&(m.aoMap.value=u.aoMap,m.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,m.aoMapTransform))}function a(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform))}function o(m,u){m.dashSize.value=u.dashSize,m.totalSize.value=u.dashSize+u.gapSize,m.scale.value=u.scale}function l(m,u,x,v){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.size.value=u.size*x,m.scale.value=v*.5,u.map&&(m.map.value=u.map,e(u.map,m.uvTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function c(m,u){m.diffuse.value.copy(u.color),m.opacity.value=u.opacity,m.rotation.value=u.rotation,u.map&&(m.map.value=u.map,e(u.map,m.mapTransform)),u.alphaMap&&(m.alphaMap.value=u.alphaMap,e(u.alphaMap,m.alphaMapTransform)),u.alphaTest>0&&(m.alphaTest.value=u.alphaTest)}function h(m,u){m.specular.value.copy(u.specular),m.shininess.value=Math.max(u.shininess,1e-4)}function d(m,u){u.gradientMap&&(m.gradientMap.value=u.gradientMap)}function f(m,u){m.metalness.value=u.metalness,u.metalnessMap&&(m.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,m.metalnessMapTransform)),m.roughness.value=u.roughness,u.roughnessMap&&(m.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,m.roughnessMapTransform)),t.get(u).envMap&&(m.envMapIntensity.value=u.envMapIntensity)}function p(m,u,x){m.ior.value=u.ior,u.sheen>0&&(m.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),m.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(m.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,m.sheenColorMapTransform)),u.sheenRoughnessMap&&(m.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,m.sheenRoughnessMapTransform))),u.clearcoat>0&&(m.clearcoat.value=u.clearcoat,m.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(m.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,m.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(m.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===Le&&m.clearcoatNormalScale.value.negate())),u.iridescence>0&&(m.iridescence.value=u.iridescence,m.iridescenceIOR.value=u.iridescenceIOR,m.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(m.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,m.iridescenceMapTransform)),u.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),u.transmission>0&&(m.transmission.value=u.transmission,m.transmissionSamplerMap.value=x.texture,m.transmissionSamplerSize.value.set(x.width,x.height),u.transmissionMap&&(m.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,m.transmissionMapTransform)),m.thickness.value=u.thickness,u.thicknessMap&&(m.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=u.attenuationDistance,m.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(m.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(m.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=u.specularIntensity,m.specularColor.value.copy(u.specularColor),u.specularColorMap&&(m.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,m.specularColorMapTransform)),u.specularIntensityMap&&(m.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,u){u.matcap&&(m.matcap.value=u.matcap)}function g(m,u){const x=t.get(u).light;m.referencePosition.value.setFromMatrixPosition(x.matrixWorld),m.nearDistance.value=x.shadow.camera.near,m.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function gp(i,t,e,n){let s={},r={},a=[];const o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(x,v){const b=v.program;n.uniformBlockBinding(x,b)}function c(x,v){let b=s[x.id];b===void 0&&(_(x),b=h(x),s[x.id]=b,x.addEventListener("dispose",m));const R=v.program;n.updateUBOMapping(x,R);const T=t.render.frame;r[x.id]!==T&&(f(x),r[x.id]=T)}function h(x){const v=d();x.__bindingPointIndex=v;const b=i.createBuffer(),R=x.__size,T=x.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,b),b}function d(){for(let x=0;x<o;x++)if(a.indexOf(x)===-1)return a.push(x),x;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(x){const v=s[x.id],b=x.uniforms,R=x.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let T=0,C=b.length;T<C;T++){const H=Array.isArray(b[T])?b[T]:[b[T]];for(let y=0,w=H.length;y<w;y++){const N=H[y];if(p(N,T,y,R)===!0){const W=N.__offset,j=Array.isArray(N.value)?N.value:[N.value];let P=0;for(let I=0;I<j.length;I++){const G=j[I],q=g(G);typeof G=="number"||typeof G=="boolean"?(N.__data[0]=G,i.bufferSubData(i.UNIFORM_BUFFER,W+P,N.__data)):G.isMatrix3?(N.__data[0]=G.elements[0],N.__data[1]=G.elements[1],N.__data[2]=G.elements[2],N.__data[3]=0,N.__data[4]=G.elements[3],N.__data[5]=G.elements[4],N.__data[6]=G.elements[5],N.__data[7]=0,N.__data[8]=G.elements[6],N.__data[9]=G.elements[7],N.__data[10]=G.elements[8],N.__data[11]=0):(G.toArray(N.__data,P),P+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,W,N.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(x,v,b,R){const T=x.value,C=v+"_"+b;if(R[C]===void 0)return typeof T=="number"||typeof T=="boolean"?R[C]=T:R[C]=T.clone(),!0;{const H=R[C];if(typeof T=="number"||typeof T=="boolean"){if(H!==T)return R[C]=T,!0}else if(H.equals(T)===!1)return H.copy(T),!0}return!1}function _(x){const v=x.uniforms;let b=0;const R=16;for(let C=0,H=v.length;C<H;C++){const y=Array.isArray(v[C])?v[C]:[v[C]];for(let w=0,N=y.length;w<N;w++){const W=y[w],j=Array.isArray(W.value)?W.value:[W.value];for(let P=0,I=j.length;P<I;P++){const G=j[P],q=g(G),$=b%R;$!==0&&R-$<q.boundary&&(b+=R-$),W.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=b,b+=q.storage}}}const T=b%R;return T>0&&(b+=R-T),x.__size=b,x.__cache={},this}function g(x){const v={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(v.boundary=4,v.storage=4):x.isVector2?(v.boundary=8,v.storage=8):x.isVector3||x.isColor?(v.boundary=16,v.storage=12):x.isVector4?(v.boundary=16,v.storage=16):x.isMatrix3?(v.boundary=48,v.storage=48):x.isMatrix4?(v.boundary=64,v.storage=64):x.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",x),v}function m(x){const v=x.target;v.removeEventListener("dispose",m);const b=a.indexOf(v.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function u(){for(const x in s)i.deleteBuffer(s[x]);a=[],s={},r={}}return{bind:l,update:c,dispose:u}}class A1{constructor(t={}){const{canvas:e=uc(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const u=[],x=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Me,this._useLegacyLights=!1,this.toneMapping=Dn,this.toneMappingExposure=1;const v=this;let b=!1,R=0,T=0,C=null,H=-1,y=null;const w=new _e,N=new _e;let W=null;const j=new Ot(0);let P=0,I=e.width,G=e.height,q=1,$=null,X=null;const K=new _e(0,0,I,G),it=new _e(0,0,I,G);let ht=!1;const V=new Ao;let Y=!1,ct=!1,yt=null;const xt=new Ht,Ut=new gt,Nt=new D,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function $t(){return C===null?q:1}let F=n;function xe(S,U){for(let B=0;B<S.length;B++){const z=S[B],k=e.getContext(z,U);if(k!==null)return k}return null}try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${Eo}`),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",rt,!1),F===null){const U=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&U.shift(),F=xe(U,S),F===null)throw xe(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&F instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),F.getShaderPrecisionFormat===void 0&&(F.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Et,Pt,_t,te,Ft,E,M,O,et,Q,nt,vt,lt,mt,Tt,kt,Z,Jt,Gt,Lt,St,ut,A,st;function Mt(){Et=new wd(F),Pt=new xd(F,Et,t),Et.init(Pt),ut=new up(F,Et,Pt),_t=new cp(F,Et,Pt),te=new Cd(F),Ft=new jf,E=new hp(F,Et,_t,Ft,Pt,ut,te),M=new yd(v),O=new Ed(v),et=new Oc(F,Pt),A=new _d(F,Et,et,Pt),Q=new Td(F,et,te,A),nt=new Dd(F,Q,et,te),Gt=new Ld(F,Pt,E),kt=new Md(Ft),vt=new Yf(v,M,O,Et,Pt,A,kt),lt=new mp(v,Ft),mt=new Zf,Tt=new ip(Et,Pt),Jt=new gd(v,M,O,_t,nt,f,l),Z=new lp(v,nt,Pt),st=new gp(F,te,Pt,_t),Lt=new vd(F,Et,te,Pt),St=new Ad(F,Et,te,Pt),te.programs=vt.programs,v.capabilities=Pt,v.extensions=Et,v.properties=Ft,v.renderLists=mt,v.shadowMap=Z,v.state=_t,v.info=te}Mt();const pt=new pp(v,F);this.xr=pt,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){const S=Et.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=Et.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(S){S!==void 0&&(q=S,this.setSize(I,G,!1))},this.getSize=function(S){return S.set(I,G)},this.setSize=function(S,U,B=!0){if(pt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}I=S,G=U,e.width=Math.floor(S*q),e.height=Math.floor(U*q),B===!0&&(e.style.width=S+"px",e.style.height=U+"px"),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(I*q,G*q).floor()},this.setDrawingBufferSize=function(S,U,B){I=S,G=U,q=B,e.width=Math.floor(S*B),e.height=Math.floor(U*B),this.setViewport(0,0,S,U)},this.getCurrentViewport=function(S){return S.copy(w)},this.getViewport=function(S){return S.copy(K)},this.setViewport=function(S,U,B,z){S.isVector4?K.set(S.x,S.y,S.z,S.w):K.set(S,U,B,z),_t.viewport(w.copy(K).multiplyScalar(q).floor())},this.getScissor=function(S){return S.copy(it)},this.setScissor=function(S,U,B,z){S.isVector4?it.set(S.x,S.y,S.z,S.w):it.set(S,U,B,z),_t.scissor(N.copy(it).multiplyScalar(q).floor())},this.getScissorTest=function(){return ht},this.setScissorTest=function(S){_t.setScissorTest(ht=S)},this.setOpaqueSort=function(S){$=S},this.setTransparentSort=function(S){X=S},this.getClearColor=function(S){return S.copy(Jt.getClearColor())},this.setClearColor=function(){Jt.setClearColor.apply(Jt,arguments)},this.getClearAlpha=function(){return Jt.getClearAlpha()},this.setClearAlpha=function(){Jt.setClearAlpha.apply(Jt,arguments)},this.clear=function(S=!0,U=!0,B=!0){let z=0;if(S){let k=!1;if(C!==null){const ft=C.texture.format;k=ft===e1||ft===t1||ft===Q0}if(k){const ft=C.texture.type,bt=ft===Un||ft===Rn||ft===wo||ft===ti||ft===Z0||ft===J0,Rt=Jt.getClearColor(),Dt=Jt.getClearAlpha(),Vt=Rt.r,It=Rt.g,Bt=Rt.b;bt?(p[0]=Vt,p[1]=It,p[2]=Bt,p[3]=Dt,F.clearBufferuiv(F.COLOR,0,p)):(_[0]=Vt,_[1]=It,_[2]=Bt,_[3]=Dt,F.clearBufferiv(F.COLOR,0,_))}else z|=F.COLOR_BUFFER_BIT}U&&(z|=F.DEPTH_BUFFER_BIT),B&&(z|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),F.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),mt.dispose(),Tt.dispose(),Ft.dispose(),M.dispose(),O.dispose(),nt.dispose(),A.dispose(),st.dispose(),vt.dispose(),pt.dispose(),pt.removeEventListener("sessionstart",ae),pt.removeEventListener("sessionend",Zt),yt&&(yt.dispose(),yt=null),he.stop()};function tt(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;const S=te.autoReset,U=Z.enabled,B=Z.autoUpdate,z=Z.needsUpdate,k=Z.type;Mt(),te.autoReset=S,Z.enabled=U,Z.autoUpdate=B,Z.needsUpdate=z,Z.type=k}function rt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function at(S){const U=S.target;U.removeEventListener("dispose",at),Ct(U)}function Ct(S){wt(S),Ft.remove(S)}function wt(S){const U=Ft.get(S).programs;U!==void 0&&(U.forEach(function(B){vt.releaseProgram(B)}),S.isShaderMaterial&&vt.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,B,z,k,ft){U===null&&(U=At);const bt=k.isMesh&&k.matrixWorld.determinant()<0,Rt=al(S,U,B,z,k);_t.setMaterial(z,bt);let Dt=B.index,Vt=1;if(z.wireframe===!0){if(Dt=Q.getWireframeAttribute(B),Dt===void 0)return;Vt=2}const It=B.drawRange,Bt=B.attributes.position;let le=It.start*Vt,De=(It.start+It.count)*Vt;ft!==null&&(le=Math.max(le,ft.start*Vt),De=Math.min(De,(ft.start+ft.count)*Vt)),Dt!==null?(le=Math.max(le,0),De=Math.min(De,Dt.count)):Bt!=null&&(le=Math.max(le,0),De=Math.min(De,Bt.count));const me=De-le;if(me<0||me===1/0)return;A.setup(k,z,Rt,B,Dt);let ln,se=Lt;if(Dt!==null&&(ln=et.get(Dt),se=St,se.setIndex(ln)),k.isMesh)z.wireframe===!0?(_t.setLineWidth(z.wireframeLinewidth*$t()),se.setMode(F.LINES)):se.setMode(F.TRIANGLES);else if(k.isLine){let Wt=z.linewidth;Wt===void 0&&(Wt=1),_t.setLineWidth(Wt*$t()),k.isLineSegments?se.setMode(F.LINES):k.isLineLoop?se.setMode(F.LINE_LOOP):se.setMode(F.LINE_STRIP)}else k.isPoints?se.setMode(F.POINTS):k.isSprite&&se.setMode(F.TRIANGLES);if(k.isBatchedMesh)se.renderMultiDraw(k._multiDrawStarts,k._multiDrawCounts,k._multiDrawCount);else if(k.isInstancedMesh)se.renderInstances(le,me,k.count);else if(B.isInstancedBufferGeometry){const Wt=B._maxInstanceCount!==void 0?B._maxInstanceCount:1/0,_r=Math.min(B.instanceCount,Wt);se.renderInstances(le,me,_r)}else se.render(le,me)};function qt(S,U,B){S.transparent===!0&&S.side===_n&&S.forceSinglePass===!1?(S.side=Le,S.needsUpdate=!0,fs(S,U,B),S.side=Fn,S.needsUpdate=!0,fs(S,U,B),S.side=_n):fs(S,U,B)}this.compile=function(S,U,B=null){B===null&&(B=S),m=Tt.get(B),m.init(),x.push(m),B.traverseVisible(function(k){k.isLight&&k.layers.test(U.layers)&&(m.pushLight(k),k.castShadow&&m.pushShadow(k))}),S!==B&&S.traverseVisible(function(k){k.isLight&&k.layers.test(U.layers)&&(m.pushLight(k),k.castShadow&&m.pushShadow(k))}),m.setupLights(v._useLegacyLights);const z=new Set;return S.traverse(function(k){const ft=k.material;if(ft)if(Array.isArray(ft))for(let bt=0;bt<ft.length;bt++){const Rt=ft[bt];qt(Rt,B,k),z.add(Rt)}else qt(ft,B,k),z.add(ft)}),x.pop(),m=null,z},this.compileAsync=function(S,U,B=null){const z=this.compile(S,U,B);return new Promise(k=>{function ft(){if(z.forEach(function(bt){Ft.get(bt).currentProgram.isReady()&&z.delete(bt)}),z.size===0){k(S);return}setTimeout(ft,10)}Et.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let Yt=null;function re(S){Yt&&Yt(S)}function ae(){he.stop()}function Zt(){he.start()}const he=new x1;he.setAnimationLoop(re),typeof self<"u"&&he.setContext(self),this.setAnimationLoop=function(S){Yt=S,pt.setAnimationLoop(S),S===null?he.stop():he.start()},pt.addEventListener("sessionstart",ae),pt.addEventListener("sessionend",Zt),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),pt.enabled===!0&&pt.isPresenting===!0&&(pt.cameraAutoUpdate===!0&&pt.updateCamera(U),U=pt.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,U,C),m=Tt.get(S,x.length),m.init(),x.push(m),xt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),V.setFromProjectionMatrix(xt),ct=this.localClippingEnabled,Y=kt.init(this.clippingPlanes,ct),g=mt.get(S,u.length),g.init(),u.push(g),sn(S,U,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort($,X),this.info.render.frame++,Y===!0&&kt.beginShadows();const B=m.state.shadowsArray;if(Z.render(B,S,U),Y===!0&&kt.endShadows(),this.info.autoReset===!0&&this.info.reset(),Jt.render(g,S),m.setupLights(v._useLegacyLights),U.isArrayCamera){const z=U.cameras;for(let k=0,ft=z.length;k<ft;k++){const bt=z[k];Xo(g,S,bt,bt.viewport)}}else Xo(g,S,U);C!==null&&(E.updateMultisampleRenderTarget(C),E.updateRenderTargetMipmap(C)),S.isScene===!0&&S.onAfterRender(v,S,U),A.resetDefaultState(),H=-1,y=null,x.pop(),x.length>0?m=x[x.length-1]:m=null,u.pop(),u.length>0?g=u[u.length-1]:g=null};function sn(S,U,B,z){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)B=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)m.pushLight(S),S.castShadow&&m.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||V.intersectsSprite(S)){z&&Nt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(xt);const bt=nt.update(S),Rt=S.material;Rt.visible&&g.push(S,bt,Rt,B,Nt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||V.intersectsObject(S))){const bt=nt.update(S),Rt=S.material;if(z&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Nt.copy(S.boundingSphere.center)):(bt.boundingSphere===null&&bt.computeBoundingSphere(),Nt.copy(bt.boundingSphere.center)),Nt.applyMatrix4(S.matrixWorld).applyMatrix4(xt)),Array.isArray(Rt)){const Dt=bt.groups;for(let Vt=0,It=Dt.length;Vt<It;Vt++){const Bt=Dt[Vt],le=Rt[Bt.materialIndex];le&&le.visible&&g.push(S,bt,le,B,Nt.z,Bt)}}else Rt.visible&&g.push(S,bt,Rt,B,Nt.z,null)}}const ft=S.children;for(let bt=0,Rt=ft.length;bt<Rt;bt++)sn(ft[bt],U,B,z)}function Xo(S,U,B,z){const k=S.opaque,ft=S.transmissive,bt=S.transparent;m.setupLightsView(B),Y===!0&&kt.setGlobalState(v.clippingPlanes,B),ft.length>0&&ol(k,ft,U,B),z&&_t.viewport(w.copy(z)),k.length>0&&ds(k,U,B),ft.length>0&&ds(ft,U,B),bt.length>0&&ds(bt,U,B),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function ol(S,U,B,z){if((B.isScene===!0?B.overrideMaterial:null)!==null)return;const ft=Pt.isWebGL2;yt===null&&(yt=new ri(1,1,{generateMipmaps:!0,type:Et.has("EXT_color_buffer_half_float")?ss:Un,minFilter:is,samples:ft?4:0})),v.getDrawingBufferSize(Ut),ft?yt.setSize(Ut.x,Ut.y):yt.setSize(go(Ut.x),go(Ut.y));const bt=v.getRenderTarget();v.setRenderTarget(yt),v.getClearColor(j),P=v.getClearAlpha(),P<1&&v.setClearColor(16777215,.5),v.clear();const Rt=v.toneMapping;v.toneMapping=Dn,ds(S,B,z),E.updateMultisampleRenderTarget(yt),E.updateRenderTargetMipmap(yt);let Dt=!1;for(let Vt=0,It=U.length;Vt<It;Vt++){const Bt=U[Vt],le=Bt.object,De=Bt.geometry,me=Bt.material,ln=Bt.group;if(me.side===_n&&le.layers.test(z.layers)){const se=me.side;me.side=Le,me.needsUpdate=!0,$o(le,B,z,De,me,ln),me.side=se,me.needsUpdate=!0,Dt=!0}}Dt===!0&&(E.updateMultisampleRenderTarget(yt),E.updateRenderTargetMipmap(yt)),v.setRenderTarget(bt),v.setClearColor(j,P),v.toneMapping=Rt}function ds(S,U,B){const z=U.isScene===!0?U.overrideMaterial:null;for(let k=0,ft=S.length;k<ft;k++){const bt=S[k],Rt=bt.object,Dt=bt.geometry,Vt=z===null?bt.material:z,It=bt.group;Rt.layers.test(B.layers)&&$o(Rt,U,B,Dt,Vt,It)}}function $o(S,U,B,z,k,ft){S.onBeforeRender(v,U,B,z,k,ft),S.modelViewMatrix.multiplyMatrices(B.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),k.onBeforeRender(v,U,B,z,S,ft),k.transparent===!0&&k.side===_n&&k.forceSinglePass===!1?(k.side=Le,k.needsUpdate=!0,v.renderBufferDirect(B,U,z,k,S,ft),k.side=Fn,k.needsUpdate=!0,v.renderBufferDirect(B,U,z,k,S,ft),k.side=_n):v.renderBufferDirect(B,U,z,k,S,ft),S.onAfterRender(v,U,B,z,k,ft)}function fs(S,U,B){U.isScene!==!0&&(U=At);const z=Ft.get(S),k=m.state.lights,ft=m.state.shadowsArray,bt=k.state.version,Rt=vt.getParameters(S,k.state,ft,U,B),Dt=vt.getProgramCacheKey(Rt);let Vt=z.programs;z.environment=S.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(S.isMeshStandardMaterial?O:M).get(S.envMap||z.environment),Vt===void 0&&(S.addEventListener("dispose",at),Vt=new Map,z.programs=Vt);let It=Vt.get(Dt);if(It!==void 0){if(z.currentProgram===It&&z.lightsStateVersion===bt)return Yo(S,Rt),It}else Rt.uniforms=vt.getUniforms(S),S.onBuild(B,Rt,v),S.onBeforeCompile(Rt,v),It=vt.acquireProgram(Rt,Dt),Vt.set(Dt,It),z.uniforms=Rt.uniforms;const Bt=z.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(Bt.clippingPlanes=kt.uniform),Yo(S,Rt),z.needsLights=cl(S),z.lightsStateVersion=bt,z.needsLights&&(Bt.ambientLightColor.value=k.state.ambient,Bt.lightProbe.value=k.state.probe,Bt.directionalLights.value=k.state.directional,Bt.directionalLightShadows.value=k.state.directionalShadow,Bt.spotLights.value=k.state.spot,Bt.spotLightShadows.value=k.state.spotShadow,Bt.rectAreaLights.value=k.state.rectArea,Bt.ltc_1.value=k.state.rectAreaLTC1,Bt.ltc_2.value=k.state.rectAreaLTC2,Bt.pointLights.value=k.state.point,Bt.pointLightShadows.value=k.state.pointShadow,Bt.hemisphereLights.value=k.state.hemi,Bt.directionalShadowMap.value=k.state.directionalShadowMap,Bt.directionalShadowMatrix.value=k.state.directionalShadowMatrix,Bt.spotShadowMap.value=k.state.spotShadowMap,Bt.spotLightMatrix.value=k.state.spotLightMatrix,Bt.spotLightMap.value=k.state.spotLightMap,Bt.pointShadowMap.value=k.state.pointShadowMap,Bt.pointShadowMatrix.value=k.state.pointShadowMatrix),z.currentProgram=It,z.uniformsList=null,It}function qo(S){if(S.uniformsList===null){const U=S.currentProgram.getUniforms();S.uniformsList=Vs.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function Yo(S,U){const B=Ft.get(S);B.outputColorSpace=U.outputColorSpace,B.batching=U.batching,B.instancing=U.instancing,B.instancingColor=U.instancingColor,B.skinning=U.skinning,B.morphTargets=U.morphTargets,B.morphNormals=U.morphNormals,B.morphColors=U.morphColors,B.morphTargetsCount=U.morphTargetsCount,B.numClippingPlanes=U.numClippingPlanes,B.numIntersection=U.numClipIntersection,B.vertexAlphas=U.vertexAlphas,B.vertexTangents=U.vertexTangents,B.toneMapping=U.toneMapping}function al(S,U,B,z,k){U.isScene!==!0&&(U=At),E.resetTextureUnits();const ft=U.fog,bt=z.isMeshStandardMaterial?U.environment:null,Rt=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:xn,Dt=(z.isMeshStandardMaterial?O:M).get(z.envMap||bt),Vt=z.vertexColors===!0&&!!B.attributes.color&&B.attributes.color.itemSize===4,It=!!B.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Bt=!!B.morphAttributes.position,le=!!B.morphAttributes.normal,De=!!B.morphAttributes.color;let me=Dn;z.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(me=v.toneMapping);const ln=B.morphAttributes.position||B.morphAttributes.normal||B.morphAttributes.color,se=ln!==void 0?ln.length:0,Wt=Ft.get(z),_r=m.state.lights;if(Y===!0&&(ct===!0||S!==y)){const Be=S===y&&z.id===H;kt.setState(z,S,Be)}let oe=!1;z.version===Wt.__version?(Wt.needsLights&&Wt.lightsStateVersion!==_r.state.version||Wt.outputColorSpace!==Rt||k.isBatchedMesh&&Wt.batching===!1||!k.isBatchedMesh&&Wt.batching===!0||k.isInstancedMesh&&Wt.instancing===!1||!k.isInstancedMesh&&Wt.instancing===!0||k.isSkinnedMesh&&Wt.skinning===!1||!k.isSkinnedMesh&&Wt.skinning===!0||k.isInstancedMesh&&Wt.instancingColor===!0&&k.instanceColor===null||k.isInstancedMesh&&Wt.instancingColor===!1&&k.instanceColor!==null||Wt.envMap!==Dt||z.fog===!0&&Wt.fog!==ft||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==kt.numPlanes||Wt.numIntersection!==kt.numIntersection)||Wt.vertexAlphas!==Vt||Wt.vertexTangents!==It||Wt.morphTargets!==Bt||Wt.morphNormals!==le||Wt.morphColors!==De||Wt.toneMapping!==me||Pt.isWebGL2===!0&&Wt.morphTargetsCount!==se)&&(oe=!0):(oe=!0,Wt.__version=z.version);let Vn=Wt.currentProgram;oe===!0&&(Vn=fs(z,U,k));let jo=!1,Vi=!1,vr=!1;const Se=Vn.getUniforms(),Wn=Wt.uniforms;if(_t.useProgram(Vn.program)&&(jo=!0,Vi=!0,vr=!0),z.id!==H&&(H=z.id,Vi=!0),jo||y!==S){Se.setValue(F,"projectionMatrix",S.projectionMatrix),Se.setValue(F,"viewMatrix",S.matrixWorldInverse);const Be=Se.map.cameraPosition;Be!==void 0&&Be.setValue(F,Nt.setFromMatrixPosition(S.matrixWorld)),Pt.logarithmicDepthBuffer&&Se.setValue(F,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&Se.setValue(F,"isOrthographic",S.isOrthographicCamera===!0),y!==S&&(y=S,Vi=!0,vr=!0)}if(k.isSkinnedMesh){Se.setOptional(F,k,"bindMatrix"),Se.setOptional(F,k,"bindMatrixInverse");const Be=k.skeleton;Be&&(Pt.floatVertexTextures?(Be.boneTexture===null&&Be.computeBoneTexture(),Se.setValue(F,"boneTexture",Be.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}k.isBatchedMesh&&(Se.setOptional(F,k,"batchingTexture"),Se.setValue(F,"batchingTexture",k._matricesTexture,E));const xr=B.morphAttributes;if((xr.position!==void 0||xr.normal!==void 0||xr.color!==void 0&&Pt.isWebGL2===!0)&&Gt.update(k,B,Vn),(Vi||Wt.receiveShadow!==k.receiveShadow)&&(Wt.receiveShadow=k.receiveShadow,Se.setValue(F,"receiveShadow",k.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Wn.envMap.value=Dt,Wn.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),Vi&&(Se.setValue(F,"toneMappingExposure",v.toneMappingExposure),Wt.needsLights&&ll(Wn,vr),ft&&z.fog===!0&&lt.refreshFogUniforms(Wn,ft),lt.refreshMaterialUniforms(Wn,z,q,G,yt),Vs.upload(F,qo(Wt),Wn,E)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Vs.upload(F,qo(Wt),Wn,E),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&Se.setValue(F,"center",k.center),Se.setValue(F,"modelViewMatrix",k.modelViewMatrix),Se.setValue(F,"normalMatrix",k.normalMatrix),Se.setValue(F,"modelMatrix",k.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){const Be=z.uniformsGroups;for(let Mr=0,hl=Be.length;Mr<hl;Mr++)if(Pt.isWebGL2){const Ko=Be[Mr];st.update(Ko,Vn),st.bind(Ko,Vn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Vn}function ll(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function cl(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(S,U,B){Ft.get(S.texture).__webglTexture=U,Ft.get(S.depthTexture).__webglTexture=B;const z=Ft.get(S);z.__hasExternalTextures=!0,z.__hasExternalTextures&&(z.__autoAllocateDepthBuffer=B===void 0,z.__autoAllocateDepthBuffer||Et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,U){const B=Ft.get(S);B.__webglFramebuffer=U,B.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,B=0){C=S,R=U,T=B;let z=!0,k=null,ft=!1,bt=!1;if(S){const Dt=Ft.get(S);Dt.__useDefaultFramebuffer!==void 0?(_t.bindFramebuffer(F.FRAMEBUFFER,null),z=!1):Dt.__webglFramebuffer===void 0?E.setupRenderTarget(S):Dt.__hasExternalTextures&&E.rebindTextures(S,Ft.get(S.texture).__webglTexture,Ft.get(S.depthTexture).__webglTexture);const Vt=S.texture;(Vt.isData3DTexture||Vt.isDataArrayTexture||Vt.isCompressedArrayTexture)&&(bt=!0);const It=Ft.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(It[U])?k=It[U][B]:k=It[U],ft=!0):Pt.isWebGL2&&S.samples>0&&E.useMultisampledRTT(S)===!1?k=Ft.get(S).__webglMultisampledFramebuffer:Array.isArray(It)?k=It[B]:k=It,w.copy(S.viewport),N.copy(S.scissor),W=S.scissorTest}else w.copy(K).multiplyScalar(q).floor(),N.copy(it).multiplyScalar(q).floor(),W=ht;if(_t.bindFramebuffer(F.FRAMEBUFFER,k)&&Pt.drawBuffers&&z&&_t.drawBuffers(S,k),_t.viewport(w),_t.scissor(N),_t.setScissorTest(W),ft){const Dt=Ft.get(S.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+U,Dt.__webglTexture,B)}else if(bt){const Dt=Ft.get(S.texture),Vt=U||0;F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,Dt.__webglTexture,B||0,Vt)}H=-1},this.readRenderTargetPixels=function(S,U,B,z,k,ft,bt){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&bt!==void 0&&(Rt=Rt[bt]),Rt){_t.bindFramebuffer(F.FRAMEBUFFER,Rt);try{const Dt=S.texture,Vt=Dt.format,It=Dt.type;if(Vt!==en&&ut.convert(Vt)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Bt=It===ss&&(Et.has("EXT_color_buffer_half_float")||Pt.isWebGL2&&Et.has("EXT_color_buffer_float"));if(It!==Un&&ut.convert(It)!==F.getParameter(F.IMPLEMENTATION_COLOR_READ_TYPE)&&!(It===Pn&&(Pt.isWebGL2||Et.has("OES_texture_float")||Et.has("WEBGL_color_buffer_float")))&&!Bt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-z&&B>=0&&B<=S.height-k&&F.readPixels(U,B,z,k,ut.convert(Vt),ut.convert(It),ft)}finally{const Dt=C!==null?Ft.get(C).__webglFramebuffer:null;_t.bindFramebuffer(F.FRAMEBUFFER,Dt)}}},this.copyFramebufferToTexture=function(S,U,B=0){const z=Math.pow(2,-B),k=Math.floor(U.image.width*z),ft=Math.floor(U.image.height*z);E.setTexture2D(U,0),F.copyTexSubImage2D(F.TEXTURE_2D,B,0,0,S.x,S.y,k,ft),_t.unbindTexture()},this.copyTextureToTexture=function(S,U,B,z=0){const k=U.image.width,ft=U.image.height,bt=ut.convert(B.format),Rt=ut.convert(B.type);E.setTexture2D(B,0),F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,B.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,B.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,B.unpackAlignment),U.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,z,S.x,S.y,k,ft,bt,Rt,U.image.data):U.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,z,S.x,S.y,U.mipmaps[0].width,U.mipmaps[0].height,bt,U.mipmaps[0].data):F.texSubImage2D(F.TEXTURE_2D,z,S.x,S.y,bt,Rt,U.image),z===0&&B.generateMipmaps&&F.generateMipmap(F.TEXTURE_2D),_t.unbindTexture()},this.copyTextureToTexture3D=function(S,U,B,z,k=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const ft=S.max.x-S.min.x+1,bt=S.max.y-S.min.y+1,Rt=S.max.z-S.min.z+1,Dt=ut.convert(z.format),Vt=ut.convert(z.type);let It;if(z.isData3DTexture)E.setTexture3D(z,0),It=F.TEXTURE_3D;else if(z.isDataArrayTexture||z.isCompressedArrayTexture)E.setTexture2DArray(z,0),It=F.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}F.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,z.flipY),F.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),F.pixelStorei(F.UNPACK_ALIGNMENT,z.unpackAlignment);const Bt=F.getParameter(F.UNPACK_ROW_LENGTH),le=F.getParameter(F.UNPACK_IMAGE_HEIGHT),De=F.getParameter(F.UNPACK_SKIP_PIXELS),me=F.getParameter(F.UNPACK_SKIP_ROWS),ln=F.getParameter(F.UNPACK_SKIP_IMAGES),se=B.isCompressedTexture?B.mipmaps[k]:B.image;F.pixelStorei(F.UNPACK_ROW_LENGTH,se.width),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,se.height),F.pixelStorei(F.UNPACK_SKIP_PIXELS,S.min.x),F.pixelStorei(F.UNPACK_SKIP_ROWS,S.min.y),F.pixelStorei(F.UNPACK_SKIP_IMAGES,S.min.z),B.isDataTexture||B.isData3DTexture?F.texSubImage3D(It,k,U.x,U.y,U.z,ft,bt,Rt,Dt,Vt,se.data):B.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),F.compressedTexSubImage3D(It,k,U.x,U.y,U.z,ft,bt,Rt,Dt,se.data)):F.texSubImage3D(It,k,U.x,U.y,U.z,ft,bt,Rt,Dt,Vt,se),F.pixelStorei(F.UNPACK_ROW_LENGTH,Bt),F.pixelStorei(F.UNPACK_IMAGE_HEIGHT,le),F.pixelStorei(F.UNPACK_SKIP_PIXELS,De),F.pixelStorei(F.UNPACK_SKIP_ROWS,me),F.pixelStorei(F.UNPACK_SKIP_IMAGES,ln),k===0&&z.generateMipmaps&&F.generateMipmap(It),_t.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?E.setTextureCube(S,0):S.isData3DTexture?E.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?E.setTexture2DArray(S,0):E.setTexture2D(S,0),_t.unbindTexture()},this.resetState=function(){R=0,T=0,C=null,_t.reset(),A.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===To?"display-p3":"srgb",e.unpackColorSpace=Qt.workingColorSpace===hr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===Me?ni:i1}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ni?Me:xn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class _p extends A1{}_p.prototype.isWebGL1Renderer=!0;class vp extends be{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class _0 extends Ce{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const Ai=new Ht,v0=new Ht,Os=[],x0=new Mn,xp=new Ht,ji=new $e,Ki=new hs;class Mp extends $e{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new _0(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,xp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Mn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ai),x0.copy(t.boundingBox).applyMatrix4(Ai),this.boundingBox.union(x0)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new hs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ai),Ki.copy(t.boundingSphere).applyMatrix4(Ai),this.boundingSphere.union(Ki)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const n=this.matrixWorld,s=this.count;if(ji.geometry=this.geometry,ji.material=this.material,ji.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ki.copy(this.boundingSphere),Ki.applyMatrix4(n),t.ray.intersectsSphere(Ki)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ai),v0.multiplyMatrices(n,Ai),ji.matrixWorld=v0,ji.raycast(t,Os);for(let a=0,o=Os.length;a<o;a++){const l=Os[a];l.instanceId=r,l.object=this,e.push(l)}Os.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new _0(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class an{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],f=n[s+1]-h,p=(a-h)/f;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new gt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new D,s=[],r=[],a=[],o=new D,l=new Ht;for(let p=0;p<=t;p++){const _=p/t;s[p]=this.getTangentAt(_,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();const _=Math.acos(ye(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,_))}a[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(ye(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],p*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class C1 extends an{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){const n=e||new gt,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*h-p*d+this.aX,c=f*d+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class yp extends C1{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function Ro(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,d){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+d)+(l-o)/d;f*=h,p*=h,s(a,o,f,p)},calc:function(r){const a=r*r,o=a*r;return i+t*r+e*a+n*o}}}const Fs=new D,Zr=new Ro,Jr=new Ro,Qr=new Ro;class bp extends an{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){const n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Fs.subVectors(s[0],s[1]).add(s[0]),c=Fs);const d=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Fs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Fs),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let _=Math.pow(c.distanceToSquared(d),p),g=Math.pow(d.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);g<1e-4&&(g=1),_<1e-4&&(_=g),m<1e-4&&(m=g),Zr.initNonuniformCatmullRom(c.x,d.x,f.x,h.x,_,g,m),Jr.initNonuniformCatmullRom(c.y,d.y,f.y,h.y,_,g,m),Qr.initNonuniformCatmullRom(c.z,d.z,f.z,h.z,_,g,m)}else this.curveType==="catmullrom"&&(Zr.initCatmullRom(c.x,d.x,f.x,h.x,this.tension),Jr.initCatmullRom(c.y,d.y,f.y,h.y,this.tension),Qr.initCatmullRom(c.z,d.z,f.z,h.z,this.tension));return n.set(Zr.calc(l),Jr.calc(l),Qr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function M0(i,t,e,n,s){const r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function Sp(i,t){const e=1-i;return e*e*t}function Ep(i,t){return 2*(1-i)*i*t}function wp(i,t){return i*i*t}function ts(i,t,e,n){return Sp(i,t)+Ep(i,e)+wp(i,n)}function Tp(i,t){const e=1-i;return e*e*e*t}function Ap(i,t){const e=1-i;return 3*e*e*i*t}function Cp(i,t){return 3*(1-i)*i*i*t}function Rp(i,t){return i*i*i*t}function es(i,t,e,n,s){return Tp(i,t)+Ap(i,e)+Cp(i,n)+Rp(i,s)}class Pp extends an{constructor(t=new gt,e=new gt,n=new gt,s=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(es(t,s.x,r.x,a.x,o.x),es(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Lp extends an{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(es(t,s.x,r.x,a.x,o.x),es(t,s.y,r.y,a.y,o.y),es(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class Dp extends an{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class R1 extends an{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Up extends an{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ts(t,s.x,r.x,a.x),ts(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class P1 extends an{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ts(t,s.x,r.x,a.x),ts(t,s.y,r.y,a.y),ts(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class Np extends an{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){const n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],d=s[a>s.length-3?s.length-1:a+2];return n.set(M0(o,l.x,c.x,h.x,d.x),M0(o,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new gt().fromArray(s))}return this}}var vo=Object.freeze({__proto__:null,ArcCurve:yp,CatmullRomCurve3:bp,CubicBezierCurve:Pp,CubicBezierCurve3:Lp,EllipseCurve:C1,LineCurve:Dp,LineCurve3:R1,QuadraticBezierCurve:Up,QuadraticBezierCurve3:P1,SplineCurve:Np});class Ip extends an{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new vo[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new vo[s.type]().fromJSON(s))}return this}}class Qs extends nn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],d=new D,f=new D,p=[],_=[],g=[],m=[];for(let u=0;u<=n;u++){const x=[],v=u/n;let b=0;u===0&&a===0?b=.5/e:u===n&&l===Math.PI&&(b=-.5/e);for(let R=0;R<=e;R++){const T=R/e;d.x=-t*Math.cos(s+T*r)*Math.sin(a+v*o),d.y=t*Math.cos(a+v*o),d.z=t*Math.sin(s+T*r)*Math.sin(a+v*o),_.push(d.x,d.y,d.z),f.copy(d).normalize(),g.push(f.x,f.y,f.z),m.push(T+b,1-v),x.push(c++)}h.push(x)}for(let u=0;u<n;u++)for(let x=0;x<e;x++){const v=h[u][x+1],b=h[u][x],R=h[u+1][x],T=h[u+1][x+1];(u!==0||a>0)&&p.push(v,b,T),(u!==n-1||l<Math.PI)&&p.push(b,R,T)}this.setIndex(p),this.setAttribute("position",new ke(_,3)),this.setAttribute("normal",new ke(g,3)),this.setAttribute("uv",new ke(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qs(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Po extends nn{constructor(t=new P1(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new D,l=new D,c=new gt;let h=new D;const d=[],f=[],p=[],_=[];g(),this.setIndex(_),this.setAttribute("position",new ke(d,3)),this.setAttribute("normal",new ke(f,3)),this.setAttribute("uv",new ke(p,2));function g(){for(let v=0;v<e;v++)m(v);m(r===!1?e:0),x(),u()}function m(v){h=t.getPointAt(v/e,h);const b=a.normals[v],R=a.binormals[v];for(let T=0;T<=s;T++){const C=T/s*Math.PI*2,H=Math.sin(C),y=-Math.cos(C);l.x=y*b.x+H*R.x,l.y=y*b.y+H*R.y,l.z=y*b.z+H*R.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,d.push(o.x,o.y,o.z)}}function u(){for(let v=1;v<=e;v++)for(let b=1;b<=s;b++){const R=(s+1)*(v-1)+(b-1),T=(s+1)*v+(b-1),C=(s+1)*v+b,H=(s+1)*(v-1)+b;_.push(R,T,H),_.push(T,C,H)}}function x(){for(let v=0;v<=e;v++)for(let b=0;b<=s;b++)c.x=v/e,c.y=b/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Po(new vo[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class Op extends zi{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Ot(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class y0 extends zi{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ot(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=s1,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class L1 extends be{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ot(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class Fp extends L1{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ot(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const to=new Ht,b0=new D,S0=new D;class kp{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.map=null,this.mapPass=null,this.matrix=new Ht,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ao,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new _e(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;b0.setFromMatrixPosition(t.matrixWorld),e.position.copy(b0),S0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(S0),e.updateMatrixWorld(),to.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(to),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(to)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Bp extends kp{constructor(){super(new M1(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class E0 extends L1{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(be.DEFAULT_UP),this.updateMatrix(),this.target=new be,this.shadow=new Bp}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class w0{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ye(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:Eo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=Eo);const T0={type:"change"},eo={type:"start"},A0={type:"end"},ks=new h1,C0=new An,zp=Math.cos(70*hc.DEG2RAD);class Hp extends li{constructor(t,e){super(),this.object=t,this.domElement=e,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ci.ROTATE,MIDDLE:ci.DOLLY,RIGHT:ci.PAN},this.touches={ONE:hi.ROTATE,TWO:hi.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(A){A.addEventListener("keydown",Tt),this._domElementKeyEvents=A},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",Tt),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(T0),n.update(),r=s.NONE},this.update=function(){const A=new D,st=new oi().setFromUnitVectors(t.up,new D(0,1,0)),Mt=st.clone().invert(),pt=new D,tt=new oi,L=new D,rt=2*Math.PI;return function(Ct=null){const wt=n.object.position;A.copy(wt).sub(n.target),A.applyQuaternion(st),o.setFromVector3(A),n.autoRotate&&r===s.NONE&&W(w(Ct)),n.enableDamping?(o.theta+=l.theta*n.dampingFactor,o.phi+=l.phi*n.dampingFactor):(o.theta+=l.theta,o.phi+=l.phi);let qt=n.minAzimuthAngle,Yt=n.maxAzimuthAngle;isFinite(qt)&&isFinite(Yt)&&(qt<-Math.PI?qt+=rt:qt>Math.PI&&(qt-=rt),Yt<-Math.PI?Yt+=rt:Yt>Math.PI&&(Yt-=rt),qt<=Yt?o.theta=Math.max(qt,Math.min(Yt,o.theta)):o.theta=o.theta>(qt+Yt)/2?Math.max(qt,o.theta):Math.min(Yt,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&T||n.object.isOrthographicCamera?o.radius=K(o.radius):o.radius=K(o.radius*c),A.setFromSpherical(o),A.applyQuaternion(Mt),wt.copy(n.target).add(A),n.object.lookAt(n.target),n.enableDamping===!0?(l.theta*=1-n.dampingFactor,l.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(l.set(0,0,0),h.set(0,0,0));let re=!1;if(n.zoomToCursor&&T){let ae=null;if(n.object.isPerspectiveCamera){const Zt=A.length();ae=K(Zt*c);const he=Zt-ae;n.object.position.addScaledVector(b,he),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){const Zt=new D(R.x,R.y,0);Zt.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),re=!0;const he=new D(R.x,R.y,0);he.unproject(n.object),n.object.position.sub(he).add(Zt),n.object.updateMatrixWorld(),ae=A.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;ae!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(ae).add(n.object.position):(ks.origin.copy(n.object.position),ks.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(ks.direction))<zp?t.lookAt(n.target):(C0.setFromNormalAndCoplanarPoint(n.object.up,n.target),ks.intersectPlane(C0,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),re=!0);return c=1,T=!1,re||pt.distanceToSquared(n.object.position)>a||8*(1-tt.dot(n.object.quaternion))>a||L.distanceToSquared(n.target)>0?(n.dispatchEvent(T0),pt.copy(n.object.position),tt.copy(n.object.quaternion),L.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",Jt),n.domElement.removeEventListener("pointerdown",E),n.domElement.removeEventListener("pointercancel",O),n.domElement.removeEventListener("wheel",nt),n.domElement.removeEventListener("pointermove",M),n.domElement.removeEventListener("pointerup",O),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",Tt),n._domElementKeyEvents=null)};const n=this,s={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let r=s.NONE;const a=1e-6,o=new w0,l=new w0;let c=1;const h=new D,d=new gt,f=new gt,p=new gt,_=new gt,g=new gt,m=new gt,u=new gt,x=new gt,v=new gt,b=new D,R=new gt;let T=!1;const C=[],H={};let y=!1;function w(A){return A!==null?2*Math.PI/60*n.autoRotateSpeed*A:2*Math.PI/60/60*n.autoRotateSpeed}function N(A){const st=Math.abs(A*.01);return Math.pow(.95,n.zoomSpeed*st)}function W(A){l.theta-=A}function j(A){l.phi-=A}const P=function(){const A=new D;return function(Mt,pt){A.setFromMatrixColumn(pt,0),A.multiplyScalar(-Mt),h.add(A)}}(),I=function(){const A=new D;return function(Mt,pt){n.screenSpacePanning===!0?A.setFromMatrixColumn(pt,1):(A.setFromMatrixColumn(pt,0),A.crossVectors(n.object.up,A)),A.multiplyScalar(Mt),h.add(A)}}(),G=function(){const A=new D;return function(Mt,pt){const tt=n.domElement;if(n.object.isPerspectiveCamera){const L=n.object.position;A.copy(L).sub(n.target);let rt=A.length();rt*=Math.tan(n.object.fov/2*Math.PI/180),P(2*Mt*rt/tt.clientHeight,n.object.matrix),I(2*pt*rt/tt.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(P(Mt*(n.object.right-n.object.left)/n.object.zoom/tt.clientWidth,n.object.matrix),I(pt*(n.object.top-n.object.bottom)/n.object.zoom/tt.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function q(A){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c/=A:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function $(A){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c*=A:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function X(A,st){if(!n.zoomToCursor)return;T=!0;const Mt=n.domElement.getBoundingClientRect(),pt=A-Mt.left,tt=st-Mt.top,L=Mt.width,rt=Mt.height;R.x=pt/L*2-1,R.y=-(tt/rt)*2+1,b.set(R.x,R.y,1).unproject(n.object).sub(n.object.position).normalize()}function K(A){return Math.max(n.minDistance,Math.min(n.maxDistance,A))}function it(A){d.set(A.clientX,A.clientY)}function ht(A){X(A.clientX,A.clientX),u.set(A.clientX,A.clientY)}function V(A){_.set(A.clientX,A.clientY)}function Y(A){f.set(A.clientX,A.clientY),p.subVectors(f,d).multiplyScalar(n.rotateSpeed);const st=n.domElement;W(2*Math.PI*p.x/st.clientHeight),j(2*Math.PI*p.y/st.clientHeight),d.copy(f),n.update()}function ct(A){x.set(A.clientX,A.clientY),v.subVectors(x,u),v.y>0?q(N(v.y)):v.y<0&&$(N(v.y)),u.copy(x),n.update()}function yt(A){g.set(A.clientX,A.clientY),m.subVectors(g,_).multiplyScalar(n.panSpeed),G(m.x,m.y),_.copy(g),n.update()}function xt(A){X(A.clientX,A.clientY),A.deltaY<0?$(N(A.deltaY)):A.deltaY>0&&q(N(A.deltaY)),n.update()}function Ut(A){let st=!1;switch(A.code){case n.keys.UP:A.ctrlKey||A.metaKey||A.shiftKey?j(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):G(0,n.keyPanSpeed),st=!0;break;case n.keys.BOTTOM:A.ctrlKey||A.metaKey||A.shiftKey?j(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):G(0,-n.keyPanSpeed),st=!0;break;case n.keys.LEFT:A.ctrlKey||A.metaKey||A.shiftKey?W(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):G(n.keyPanSpeed,0),st=!0;break;case n.keys.RIGHT:A.ctrlKey||A.metaKey||A.shiftKey?W(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):G(-n.keyPanSpeed,0),st=!0;break}st&&(A.preventDefault(),n.update())}function Nt(A){if(C.length===1)d.set(A.pageX,A.pageY);else{const st=ut(A),Mt=.5*(A.pageX+st.x),pt=.5*(A.pageY+st.y);d.set(Mt,pt)}}function At(A){if(C.length===1)_.set(A.pageX,A.pageY);else{const st=ut(A),Mt=.5*(A.pageX+st.x),pt=.5*(A.pageY+st.y);_.set(Mt,pt)}}function $t(A){const st=ut(A),Mt=A.pageX-st.x,pt=A.pageY-st.y,tt=Math.sqrt(Mt*Mt+pt*pt);u.set(0,tt)}function F(A){n.enableZoom&&$t(A),n.enablePan&&At(A)}function xe(A){n.enableZoom&&$t(A),n.enableRotate&&Nt(A)}function Et(A){if(C.length==1)f.set(A.pageX,A.pageY);else{const Mt=ut(A),pt=.5*(A.pageX+Mt.x),tt=.5*(A.pageY+Mt.y);f.set(pt,tt)}p.subVectors(f,d).multiplyScalar(n.rotateSpeed);const st=n.domElement;W(2*Math.PI*p.x/st.clientHeight),j(2*Math.PI*p.y/st.clientHeight),d.copy(f)}function Pt(A){if(C.length===1)g.set(A.pageX,A.pageY);else{const st=ut(A),Mt=.5*(A.pageX+st.x),pt=.5*(A.pageY+st.y);g.set(Mt,pt)}m.subVectors(g,_).multiplyScalar(n.panSpeed),G(m.x,m.y),_.copy(g)}function _t(A){const st=ut(A),Mt=A.pageX-st.x,pt=A.pageY-st.y,tt=Math.sqrt(Mt*Mt+pt*pt);x.set(0,tt),v.set(0,Math.pow(x.y/u.y,n.zoomSpeed)),q(v.y),u.copy(x);const L=(A.pageX+st.x)*.5,rt=(A.pageY+st.y)*.5;X(L,rt)}function te(A){n.enableZoom&&_t(A),n.enablePan&&Pt(A)}function Ft(A){n.enableZoom&&_t(A),n.enableRotate&&Et(A)}function E(A){n.enabled!==!1&&(C.length===0&&(n.domElement.setPointerCapture(A.pointerId),n.domElement.addEventListener("pointermove",M),n.domElement.addEventListener("pointerup",O)),Gt(A),A.pointerType==="touch"?kt(A):et(A))}function M(A){n.enabled!==!1&&(A.pointerType==="touch"?Z(A):Q(A))}function O(A){Lt(A),C.length===0&&(n.domElement.releasePointerCapture(A.pointerId),n.domElement.removeEventListener("pointermove",M),n.domElement.removeEventListener("pointerup",O)),n.dispatchEvent(A0),r=s.NONE}function et(A){let st;switch(A.button){case 0:st=n.mouseButtons.LEFT;break;case 1:st=n.mouseButtons.MIDDLE;break;case 2:st=n.mouseButtons.RIGHT;break;default:st=-1}switch(st){case ci.DOLLY:if(n.enableZoom===!1)return;ht(A),r=s.DOLLY;break;case ci.ROTATE:if(A.ctrlKey||A.metaKey||A.shiftKey){if(n.enablePan===!1)return;V(A),r=s.PAN}else{if(n.enableRotate===!1)return;it(A),r=s.ROTATE}break;case ci.PAN:if(A.ctrlKey||A.metaKey||A.shiftKey){if(n.enableRotate===!1)return;it(A),r=s.ROTATE}else{if(n.enablePan===!1)return;V(A),r=s.PAN}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(eo)}function Q(A){switch(r){case s.ROTATE:if(n.enableRotate===!1)return;Y(A);break;case s.DOLLY:if(n.enableZoom===!1)return;ct(A);break;case s.PAN:if(n.enablePan===!1)return;yt(A);break}}function nt(A){n.enabled===!1||n.enableZoom===!1||r!==s.NONE||(A.preventDefault(),n.dispatchEvent(eo),xt(vt(A)),n.dispatchEvent(A0))}function vt(A){const st=A.deltaMode,Mt={clientX:A.clientX,clientY:A.clientY,deltaY:A.deltaY};switch(st){case 1:Mt.deltaY*=16;break;case 2:Mt.deltaY*=100;break}return A.ctrlKey&&!y&&(Mt.deltaY*=10),Mt}function lt(A){A.key==="Control"&&(y=!0,document.addEventListener("keyup",mt,{passive:!0,capture:!0}))}function mt(A){A.key==="Control"&&(y=!1,document.removeEventListener("keyup",mt,{passive:!0,capture:!0}))}function Tt(A){n.enabled===!1||n.enablePan===!1||Ut(A)}function kt(A){switch(St(A),C.length){case 1:switch(n.touches.ONE){case hi.ROTATE:if(n.enableRotate===!1)return;Nt(A),r=s.TOUCH_ROTATE;break;case hi.PAN:if(n.enablePan===!1)return;At(A),r=s.TOUCH_PAN;break;default:r=s.NONE}break;case 2:switch(n.touches.TWO){case hi.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;F(A),r=s.TOUCH_DOLLY_PAN;break;case hi.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;xe(A),r=s.TOUCH_DOLLY_ROTATE;break;default:r=s.NONE}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(eo)}function Z(A){switch(St(A),r){case s.TOUCH_ROTATE:if(n.enableRotate===!1)return;Et(A),n.update();break;case s.TOUCH_PAN:if(n.enablePan===!1)return;Pt(A),n.update();break;case s.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;te(A),n.update();break;case s.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Ft(A),n.update();break;default:r=s.NONE}}function Jt(A){n.enabled!==!1&&A.preventDefault()}function Gt(A){C.push(A.pointerId)}function Lt(A){delete H[A.pointerId];for(let st=0;st<C.length;st++)if(C[st]==A.pointerId){C.splice(st,1);return}}function St(A){let st=H[A.pointerId];st===void 0&&(st=new gt,H[A.pointerId]=st),st.set(A.pageX,A.pageY)}function ut(A){const st=A.pointerId===C[0]?C[1]:C[0];return H[st]}n.domElement.addEventListener("contextmenu",Jt),n.domElement.addEventListener("pointerdown",E),n.domElement.addEventListener("pointercancel",O),n.domElement.addEventListener("wheel",nt,{passive:!1}),document.addEventListener("keydown",lt,{passive:!0,capture:!0}),this.update()}}const Bs={frame:"#DAD7CC",moving:"#1F7A8C",weights:"#E0752D",register:"#F0C24B",keys:"#C9483B",pull:"#7C8A91"},R0="#F4EBD3",Gp=["#DAD7CC","#1F7A8C","#E0752D","#8E979C","#BFD9DF","#3E8EDE"],zs=new Ot("#E0752D"),Vp=new Ot("#FFE14D"),Lo={look:1,key:1,shoe:0,push1:0,add1:0,push2:0,add2:0,pick:0},Ze=(i,t=0,e=1)=>i<t?t:i>e?e:i,Ke=i=>(i=Ze(i),i*i*(3-2*i)),Zi=(i,t,e)=>i+(t-i)*e,pn=i=>new Ht().fromArray(i);class D1{constructor(t,{up:e=.62,under:n=null}={}){this.under=n,this.canvas=t;const s=this.r=new A1({canvas:t,antialias:!0,alpha:!0});s.setPixelRatio(Math.min(devicePixelRatio,2)),s.shadowMap.enabled=!0,s.shadowMap.type=q0,s.shadowMap.autoUpdate=!1;const r=this.scene=new vp;this.cam=new Ve(30,1,5,9e3),this.cam.up.set(0,0,1),this.ctl=new Hp(this.cam,t),this.ctl.enableDamping=!0,this.up=e,this.ctl.maxPolarAngle=1.75,r.add(new Fp("#ffffff","#9aa5a2",1.55));const a=this.sun=new E0("#fff6e6",2.6);a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.bias=-6e-4,a.shadow.normalBias=.4,r.add(a,a.target);const o=new E0("#cfe4ff",.7);o.position.set(-3,4,1.5),r.add(o),this.floor=new $e(new dr(1,1),new Op({opacity:.17})),this.floor.receiveShadow=!0,r.add(this.floor),this.root=new Ji,r.add(this.root),this.pose={...Lo},this.explode=0,this.dirty=!0,this.ctl.addEventListener("start",()=>{this.held=!0}),this.ctl.addEventListener("change",()=>{this.dirty=!0}),new ResizeObserver(()=>this.size()).observe(t.parentElement),this.size()}size(){const t=this.canvas.parentElement.getBoundingClientRect();!t.width||!t.height||(this.r.setSize(t.width,t.height,!1),this.w=t.width,this.h=t.height,this.cam.aspect=t.width/t.height,this.cam.updateProjectionMatrix(),this.box&&this.frame(),this.dirty=!0)}clear(){this.held=!1,this.root.traverse(t=>{(t.isMesh||t.isInstancedMesh)&&(t.geometry.dispose(),t.material.dispose())}),this.root.clear(),this.items=[],this.combs=null,this.balls=null,this.m=null,this.cell=null,this.dirty=this.shadows=!0}mat(t,e={}){return new y0({color:t,roughness:.62,metalness:.02,flatShading:!0,...e})}geo({p:t,t:e}){const n=new nn;return n.setAttribute("position",new Ce(t,3)),n.setIndex(new Ce(e,1)),n}mesh(t,e){const n=new $e(t,e);return n.castShadow=n.receiveShadow=!0,n.matrixAutoUpdate=!1,this.root.add(n),n}machine(t,{focus:e=null,turn:n=[-.62,-1]}={}){this.clear(),this.m=t,this.turn=n;const s=r=>this.mat(e&&!e.test(r.id)?"#AEB7B4":Bs[r.group]||"#ccc",e&&!e.test(r.id)?{transparent:!0,opacity:.5}:{});if(t.lock)this.lockParts(t,s);else{for(const o of t.parts){const l=this.geo(o.mesh),c=h=>{const d=this.mesh(l,s(o));return this.items.push({p:o,i:h,o:d,base:pn(o.place[h]||new Ht().toArray()),color:d.material.color.clone()}),d};if(o.place.forEach((h,d)=>c(d)),!o.place.length){const h=c(0);o.id==="memory"?this.items.at(-1).side=!0:(h.visible=!1,this.items.at(-1).loose=!0,o.tablet!=null&&(c(0).visible=!1,this.items.at(-1).loose=!0,this.items.at(-1).second=!0))}}this.has={1:t.parts.some(o=>o.id==="block1"),2:t.parts.some(o=>o.id==="block2")},this.L={1:pn(t.W1L),2:pn(t.W2L)};const r=new Qs(t.P.real/2,14,10),a=900;this.balls=new Mp(r,new y0({color:"#AEB6BB",metalness:.85,roughness:.28}),a),this.balls.castShadow=!0,this.balls.frustumCulled=!1,this.balls.count=0,this.root.add(this.balls)}this.step=null,this.update(),this.fit()}show(t,e){this.step=t,this.model=e;const n=this.m;if(n){if(!n.lock&&t){const s=n.e01,r=new Array(n.D1.R).fill(0),a=new Array(n.D2.R).fill(0);t.x.forEach((c,h)=>{r[h+(h>=s?n.gap1:0)]=c}),t.y.forEach((c,h)=>{a[h+(h>=n.H?n.gap:0)]=c});const o=Array.from({length:n.D1.R},()=>new Array(n.H).fill(0)),l=Array.from({length:n.D2.R},()=>new Array(n.V).fill(0));e.W1.forEach((c,h)=>c.forEach((d,f)=>{o[h+(h>=s?n.gap1:0)][n.H-1-f]=d})),e.W2.forEach((c,h)=>{l[h+(h>=n.H?n.gap:0)]=c}),this.X={1:r,2:a},this.W={1:o,2:l},this.rolls={};for(const c of[1,2])this.rolls[c]=this.rollPlan(c)}this.update()}}rollPlan(t){const{m:e}=this,n=t===1?e.floor1:e.floor2;if(!n)return null;const s=e["D"+t],r=e.P.pitch,a=this.X[t],o=[],l=h=>-e.P.dep-Math.max(0,h)*e.P.tan,c=s.x1+.2+e.P.regT-e.P.regBack-e.P.real/2-.3;return this.W[t][0].forEach((h,d)=>{let f=0;const p=[];for(let _=s.R-1;_>=0;_--)this.W[t][_][d]&&p.push(_);t===2&&this.model.c[d];for(const _ of p){const g=(_+.5)*r,m=(d+.5)*r,u=e.P.zPlate+e.P.real/2+.1;if(!a[_]){o.push({x:g,y:m,z0:u,stay:!0});continue}const x=l(g)+e.P.real/2,v=l(c)+e.P.real/2,b=n[d]+e.stack[++f];o.push({x:g,y:m,z0:u,zf:x,xe:c,ze:v,zb:b,a:u-x,b:c-g,c:Math.max(0,v-b),row:_})}}),o.max=Math.max(1,...o.filter(h=>!h.stay).map(h=>h.a*.6+h.b+h.c*.5)),o}update(){var u,x;const{m:t,pose:e,step:n}=this;if(this.dirty=this.shadows=!0,!t)return;if(t.lock)return this.lockPose();const s=t.P,r=new Ht,a=new Ht,o=new Ht,l=t.Q,c=this.explode,h=new D,d=this.X||{1:[],2:[]},f=v=>v===1?e.add1:e.add2,p=v=>v===1?e.push1:e.push2,_=v=>Ke(f(v))*(t["D"+v].park-l.start),g=n?Math.max(0,t.goal-Math.max(...n.L)):0,m={frame:0,selector:1,gate:1.7,weights:2.4,comb:1,carriage:2.6,wheel:2.6,shoe:3.4};for(const v of this.items){const{p:b,o:R}=v,T=b.layer||1,C=[0,0,0];let H=0,y=null;if(R.material.color.copy(v.color),v.side){r.makeTranslation(t.D2.X+70,-10,t.table),R.matrix.copy(r);continue}if(v.loose){const N=this.keyUse(v);R.visible=!!N&&!c,N&&R.matrix.copy(N);continue}const w=b.move==="selector"?d[T][b.rows[b.rows.length>1?v.i:0]]:0;if(b.move==="comb")C[1]=-s.travel*p(T);else if(b.move==="selector")C[1]=w?0:-s.travel*p(T),w?R.material.color.lerp(zs,b.group==="weights"?0:.8):b.group==="weights"&&n&&R.material.color.lerp(new Ot("#D9B79D"),.75);else if(b.move==="gate")C[0]=-s.half*(1-Ze(f(T)*8));else if(b.move==="shoe"){const N=t["D"+T];C[0]=(1-Math.abs(1-2*e.shoe))*(N.X+s.porch-2)}else if(b.move==="carriage"||b.move==="wheel"){if(C[0]=_(T),b.move==="wheel"&&n){y="y";const N=l.start+C[0];let W=0;this.W[T].forEach((j,P)=>{d[T][P]&&j[b.lane]&&(W+=Ze((N-(P+.5)*s.pitch)/5+.5))}),T===2&&(W+=g*e.pick,e.pick>.97&&n.tie.includes(b.lane)&&R.material.color.copy(Vp)),H=W*Math.PI/6}}else if(b.move==="finish")C[2]=-(t.finish-0)*0-g*s.pitch*e.pick-0;else if(b.move==="drum"&&n){y="z";const N=t.V+1,W=b.slot?n.prev:n.cur,j=b.slot?((u=this.last)==null?void 0:u.prev)??W:((x=this.last)==null?void 0:x.cur)??W;let P=W-j;P>N/2&&(P-=N),P<-N/2&&(P+=N),H=-(j+P*Ke(e.key))*2*Math.PI/N}if(b.move==="bail"&&n){const N=Math.max(...n.balls.map((W,j)=>t.floor2[j]+t.stack[Math.min(W,15)]));this.bailZ=Math.min(0,N+s.real/2-(t.D2.exitZ??this.exitZ(2))+3.2)*Ke(e.pick)}h.set(...C).transformDirection(this.L[T]).multiplyScalar(Math.hypot(...C)),r.makeTranslation(h.x,h.y,h.z+(b.move==="bail"&&this.bailZ||0)+c*((m[b.move]??m[b.group]??0)*34+(T===1&&b.move!==void 0,0))),c&&((/^(register|bias|bail|finish|fingers)/.test(b.id)||!1)&&(h.set(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:50,0,0).transformDirection(this.L[T]).multiplyScalar(c*(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:45)),o.makeTranslation(h.x,h.y,b.id.startsWith("fingers")?c*50:0),r.multiply(o)),T===1&&(h.set(-1,0,0).transformDirection(this.L[1]),o.makeTranslation(h.x*c*130,h.y*c*130,0),r.premultiply(o))),R.matrix.copy(r).multiply(v.base),y&&R.matrix.multiply(y==="y"?a.makeRotationY(H):a.makeRotationZ(H))}this.placeBalls()}exitZ(t){const e=this.m["D"+t];return-this.m.P.dep-e.x1*this.m.P.tan}keyUse({p:t,second:e}){const{m:n,step:s,pose:r}=this;if(!s)return null;const a=new Ht().makeTranslation(0,-34*(1-Ke(r.key)),0),o=(l,c)=>this.L[l].clone().multiply(a).multiply(pn(c));return t.key!=null?t.key===s.cur?o(1,n.seats.now[0]):t.key===s.prev?o(1,n.seats.before[0]):null:t.tablet===s.rec?e?o(2,n.seats.rec2):o(1,n.seats.rec1):null}placeBalls(){const{m:t,balls:e,pose:n,step:s}=this;if(!e)return;let r=0;const a=new Ht,o=new D;if(s&&!this.explode)for(const l of[1,2]){const c=this.rolls[l];if(!c||!this.has[l])continue;const h=t["D"+l],d=l===1?n.add1:n.add2,f=(1-Math.abs(1-2*n.shoe))*(h.X+t.P.porch),p=g=>n.shoe>=.5||g.x<f-6;let _=Ze(d*1.12-.06)*c.max;if(!n.reset){for(const g of c)if(!(!p(g)||r>=900)){if(g.stay)o.set(g.x,g.y,g.z0-Ze(d*10)*1.9);else{let m=_;const u=g.a*.6,x=g.b,v=g.c*.5;if(m<u)o.set(g.x,g.y,g.z0-g.a*(m/u)**1.6);else if(m<u+x){const b=m-u;o.set(g.x+b,g.y,g.zf+(g.ze-g.zf)*b/x)}else{const b=Ze((m-u-x)/Math.max(v,.01));o.set(g.xe,g.y,g.ze-g.c*b)}}o.applyMatrix4(this.L[l]),a.makeTranslation(o.x,o.y,o.z),e.setMatrixAt(r++,a)}}}e.count=r,e.instanceMatrix.needsUpdate=!0}lockParts(t,e){const{D:n}=t,s=n.L.pitch;this.combs={};for(const r of t.parts){if(r.key!=null){for(let x=0;x<3;x++){const v=this.mesh(this.geo({p:r.mesh.p,t:r.mesh.t}),e(r));v.visible=!1,this.items.push({p:r,o:v,slot:x,color:v.material.color.clone()})}continue}if(r.strip!=null){const x=this.geo(r.mesh);for(let v=0;v<r.qty;v++){const b=this.mesh(x,this.mat(R0));b.visible=!1,this.items.push({p:r,o:b,nth:v})}continue}if(r.id==="rack"){this.rackAt=[n.x0-t.att.W-26,n.Y-(t.att.lines+1)*t.att.line,0];const x=this.mesh(this.geo(r.mesh),this.mat(Bs.frame));this.items.push({p:r,o:x,base:new Ht().makeTranslation(...this.rackAt)});continue}const a=this.geo(r.mesh),o=e(r),l=this.mesh(a,o);if(this.items.push({p:r,o:l,base:pn(r.place[0]),color:o.color.clone()}),r.id==="base")continue;const c=r.id.at(-1),h=c==="B",d=r.mesh.p.length/3,f=new Int16Array(d),p=new Float32Array(d),_=(h?n.X:n.Y)+3,g=c==="A"?n.R:c==="B"?n.H:n.V;for(let x=0;x<d;x++){const v=r.mesh.p[x*3],b=r.mesh.p[x*3+1],R=h?v:b,T=h?b:v;f[x]=Ze(Math.floor(T/s),0,g-1),p[x]=Ze((R-_)/(n.spring-.2))}const m=new Float32Array(d*3).fill(1);a.setAttribute("color",new Ce(m,3)),o.vertexColors=!0;const u=o.color.clone();o.color.set("#fff"),this.combs[c]={rest:r.mesh.p.slice(),g:a,idx:f,w:p,axis:h?0:1,n:d,tone:u}}}lockPose(){const{m:t,pose:e,step:n,explode:s}=this,{D:r}=t,a=r.L,o=a.stroke,l=Ke(e.push1),c=Ke(e.add1)*a.pull,h=Ke(e.pick)*a.pull,d={base:0,combA:1,combB:2,combC:3};for(const u of this.items){if(u.p.strip!=null||u.p.id==="rack"){u.o.matrix.copy(u.base||u.o.matrix);continue}if(u.p.key!=null){const x=n&&[n.cur,n.prev,n.rec][u.slot];u.o.visible=!!n&&x===u.p.key,u.o.visible&&u.o.matrix.copy(pn(t.seats[u.slot])).premultiply(new Ht().makeTranslation(0,-7*(1-l)-30*(1-Ke(e.key)),16*(1-Ke(e.key))+2*(l>0&&l<1?1:0)+s*60));continue}u.o.matrix.copy(u.base).premultiply(new Ht().makeTranslation(0,0,s*46*d[u.p.id]))}if(t.att&&this.rackPose(),!this.combs.A)return;const f=(...u)=>this.slide(...u),p=n?n.x:new Array(r.R).fill(0),_=n?n.y:new Array(r.H).fill(0),g=n?n.free:new Array(r.V).fill(0),m=.3;f("A",p.map(u=>u?o*l:0),0,u=>p[u]?l:0,zs),f("B",_.map(u=>u?Math.min(c,o):Math.min(c,m)),c,u=>_[u]&&c>o?.55:0,new Ot("#fff")),f("C",g.map(u=>u?Math.min(h,o):Math.min(h,m)),h,u=>g[u]&&h>o?1:0,new Ot("#fff"))}rackPose(){const{m:t,pose:e,step:n}=this,{att:s}=t,[r,a,o]=this.rackAt,l=n?n.words:[],c=P=>a+(s.lines-P)*s.line+s.rib/2+.2,h=(...P)=>new Ht().makeTranslation(...P),d=l.length-1,f=(n==null?void 0:n.asks)&&d>0,p=Ze(e.look)*d,_=Math.min(d-1,Math.floor(p)),g=p-_,m=P=>n.flat.includes(P),u=P=>f&&(e.look>=1||d-P<=_);for(const P of this.items)if(P.p.strip!=null){let I=-1,G=0;l.forEach((q,$)=>{q===P.p.strip&&G++===P.nth&&(I=$+1)}),P.o.visible=I>0&&I<=s.lines,P.o.visible&&(P.o.matrix.copy(h(r,c(I),o+s.floor)),P.o.material.color.set(u(I)&&m(I)?e.look>=1&&n.at===I?"#E0752D":"#FFE14D":R0))}if(!f)return;const x=this.items.find(P=>P.slot===0&&P.p.key===n.cur);if(!x)return;const v=P=>s.floor+s.thick+(m(P)?0:s.pinH),b=e.look>=1?n.at>0?n.at:1:null,R=b??d-_,T=Math.max(1,R-1),C=b?0:Ke((g-.55)/.45),H=Zi(c(R),c(T),C)+s.strip/2-s.mid,y=Zi(v(R),v(T),C)+Math.sin(C*Math.PI)*5,w=Ke(e.key),N=pn(t.seats[0]).elements,W=w*1,j=Math.sin(w*Math.PI)*45;(w<1||e.push1<=0)&&x.o.matrix.copy(h(Zi(r+s.x,N[12],W),Zi(H,N[13]-7,W),Zi(o+y,N[14],W)+j))}slide(t,e,n,s,r,a){const{rest:o,g:l,idx:c,w:h,axis:d,n:f,tone:p}=this.combs[t],_=l.attributes.position.array,g=l.attributes.color.array,m=new Ot,u=e.map((v,b)=>{const R=s(b);return R===2?a.toArray():R>0?m.copy(p).lerp(r,R).toArray():p.toArray()}),x=p.toArray();for(let v=0;v<f;v++){const b=c[v],R=v*3;_[R+d]=o[R+d]+e[b]+(n-e[b])*h[v];const T=h[v]>0?x:u[b];g[R]=T[0],g[R+1]=T[1],g[R+2]=T[2]}l.attributes.position.needsUpdate=l.attributes.color.needsUpdate=!0,l.computeBoundingSphere()}crankParts(t,e){this.clear(),this.turn=e.E?[.12,-1]:[.35,-1],this.combs={},this.crankD=e,this.stood="";const{p:n}=e;for(const s of t.parts){if(s.hidden)continue;const r=s.id==="cam disc"||s.wheel,a=this.geo(s.mesh),o=this.mat(Bs[s.group],r?{transparent:!0,opacity:e.E?.3:.38,depthWrite:!1}:{});for(const m of[s.at,...s.also||[]]){const u=this.mesh(a,o),x=new Ht().makeTranslation(...m);r&&(u.castShadow=!1),u.matrix.copy(x),this.items.push({p:s,o:u,base:x})}if(!s.comb)continue;const l="BDG".includes(s.comb),c=s.mesh.p.length/3,h=new Int16Array(c),d=new Float32Array(c),f=(l?e.X:e.Y)+3,p=e.P.count[s.comb],_=m=>s.comb==="B"?m/n:s.comb==="D"?-m/n:-(m-e.rowG(0)-n/2)/n;for(let m=0;m<c;m++){const u=s.mesh.p[m*3],x=s.mesh.p[m*3+1];h[m]=Ze(Math.floor(l?_(x):u/n),0,p-1),d[m]=Ze(((l?u:x)-f)/(e.spring-.2))}a.setAttribute("color",new Ce(new Float32Array(c*3).fill(1),3)),o.vertexColors=!0;const g=o.color.clone();o.color.set("#fff"),this.combs[s.id]={rest:s.mesh.p.slice(),g:a,idx:h,w:d,axis:l?0:1,n:c,tone:g,k:s.comb}}this.shadows=!0,this.fit()}crankLive(t,e){const n=t.angle+" "+e;if(this.stood===n)return;this.stood=n;const s=this.crankD,r=t.angle*Math.PI/180,a=new Ot("#fff"),o=Ht,l=(f,p,_=0)=>new o().makeTranslation(f,p,_),c=f=>new o().makeRotationZ(f),[h,d]=s.E||[s.xc,s.yc];this.dirty=this.shadows=!0;for(const[f,p]of Object.entries(this.combs)){const _=p.k;this.slide(f,[...t.pos[_]],t.spine[_],g=>t.pos[_][g]>t.L.mid?_==="A"||_==="C"?1:.55:0,_==="A"?zs:a)}for(const{p:f,o:p,base:_}of this.items){const g=f.id,m=p.matrix;if(g==="L")m.copy(_).premultiply(l(t.pos.L[0],0));else if(f.pull)m.copy(_).premultiply("AC".includes(f.pull)?l(0,t.spine[f.pull]):l(t.spine[f.pull],0));else if(f.wheel)m.copy(_).multiply(c(s.turn[f.wheel](r)));else if(g==="cam disc")m.copy(_).multiply(c(r));else if(g==="knob")m.copy(_).premultiply(l(-h,-d)).premultiply(c(r)).premultiply(l(h,d));else if(g==="noise disc")m.copy(_).multiply(c(e));else if(g.startsWith("lever")){const u=g.at(-1),[x,v]=s.lever[u].pivot;m.copy(_).premultiply(l(-x,-v)).premultiply(c(s.tilt(u,t.drive[u])-s.tilt(u,0))).premultiply(l(x,v))}}}lockLive(t){const{m:e}=this,n=t.wrong(),s=new Ot("#D8321F");this.dirty=this.shadows=!0;for(const r of this.items)r.p.key!=null?(r.o.visible=t.words[r.slot]===r.p.key&&t.card>-5.9,r.o.visible&&r.o.matrix.copy(pn(e.seats[r.slot])).premultiply(new Ht().makeTranslation(0,t.card-2.6,0))):r.o.matrix.copy(r.base);for(const[r,a]of[["A",t.x.A.map(o=>o>2?1:0)],["B",t.x.B.map(o=>o>2?.55:0)],["C",t.x.C.map(o=>o>2?1:0)]]){const o=new Set(n[r]),l=r==="A"?zs:new Ot("#fff");this.slide(r,[...t.x[r]],r==="A"?0:t.S[r],c=>o.has(c)?2:a[c],l,s)}}exhibit(t){this.clear(),this.turn=[-.35,-1];let e=0,n=0,s=0;for(const r of t.parts){const a=this.geo(r.mesh);a.computeBoundingBox();const o=r.move==="drum",l=o?new Ht().makeRotationY(Math.PI/2):new Ht,c=a.boundingBox.clone().applyMatrix4(l),h=c.getSize(new D);e&&e+h.x>150&&(e=0,n-=s+8,s=0);const d=this.mesh(a,this.mat(Bs[r.group]));d.matrix.makeTranslation(e-c.min.x,n-c.max.y,-c.min.z).multiply(l),e+=h.x+8,s=Math.max(s,h.y),this.items.push({p:r,o:d})}this.shadows=!0,this.fit()}sample(t){this.clear(),this.cell=t,this.turn=t.parts.some(n=>n.fluid)?[.7,1]:[-.5,-1];const e=new Mn;for(const n of t.parts){const s=n.tint===5?"#3E8EDE":Gp[n.tint]||"#ccc",r=n.tint>=4?{transparent:!0,opacity:n.tint===5?.75:.3,depthWrite:!1}:n.bought||n.ball?{metalness:.8,roughness:.3,color:"#AEB6BB"}:{};if(n.fluid)this.items.push({p:n,boxes:Array.from({length:Math.max(...n.fluid.map(a=>a.length))},()=>{const a=this.mesh(new Hi(1,1,1),this.mat(s,r));return a.castShadow=!1,a})});else if(n.cord){const a=this.mesh(new nn,this.mat("#33434A"));this.items.push({p:n,cord:a})}else if(n.ball)this.items.push({p:n,list:Array.from({length:Math.max(...n.at.map(a=>a.length))},()=>this.mesh(new Qs(2.2,20,14),this.mat("#AEB6BB",{metalness:.85,roughness:.28,flatShading:!1})))});else if(n.frames){const a=n.frames.map(l=>this.geo(l)),o=this.mesh(a[0],this.mat(s,r));a[0].computeBoundingBox(),e.union(a[0].boundingBox),this.items.push({p:n,geos:a,o})}else{const a=this.geo(n.mesh);a.computeBoundingBox(),this.items.push({p:n,inst:Array.from({length:Math.max(...n.at.map(o=>o.length))},()=>this.mesh(a,this.mat(s,r)))}),n.at.forEach(o=>o.forEach(l=>e.union(a.boundingBox.clone().applyMatrix4(pn(l)))))}}this.time=0,this.cellBox=e.isEmpty()?null:e,this.cellAt(0),this.fit()}cellAt(t){const e=n=>{const s=t*n.length,r=Math.floor(s)%n.length,a=(r+1)%n.length;return[n[r],n[a],s-Math.floor(s),r]};for(const n of this.items){const{p:s}=n;if(n.boxes){const[r]=e(s.fluid);n.boxes.forEach((a,o)=>{const l=r[o];a.visible=!!l&&l[5]-l[4]>.05,a.visible&&a.matrix.makeTranslation((l[0]+l[1])/2,(l[2]+l[3])/2,(l[4]+l[5])/2).multiply(new Ht().makeScale(l[1]-l[0]-.05,l[3]-l[2],l[5]-l[4]))})}else if(n.cord){const[r]=e(s.cord),a=new Ip;for(let o=1;o<r.length;o++)a.add(new R1(new D(...r[o-1]),new D(...r[o])));n.cord.geometry.dispose(),n.cord.geometry=new Po(a,r.length*3,.45,6)}else if(n.list){const[r]=e(s.at);n.list.forEach((a,o)=>{a.visible=!!r[o],r[o]&&a.matrix.makeTranslation(...r[o])})}else if(n.geos)n.o.geometry=n.geos[Math.floor(t*n.geos.length)%n.geos.length];else{const[r,a,o]=e(s.at);n.inst.forEach((l,c)=>{l.visible=!!r[c],r[c]&&l.matrix.fromArray(r.length===a.length?r[c].map((h,d)=>h+(a[c][d]-h)*o):r[c])})}}this.dirty=this.shadows=!0}fit(){var a;this.root.updateMatrixWorld(!0);const t=this.cellBox&&this.cell?this.cellBox.clone():new Mn;if(!this.cell)for(const o of this.items)(a=o.o)!=null&&a.visible&&!o.side&&(o.o.updateMatrixWorld(!0),o.o.geometry.boundingBox||o.o.geometry.computeBoundingBox(),t.union(o.o.geometry.boundingBox.clone().applyMatrix4(o.o.matrix)));if(t.isEmpty())return;this.box=t;const e=t.getCenter(new D),n=t.getSize(new D),s=n.length()/2;this.floor.scale.set(s*14,s*14,1),this.floor.position.set(e.x,e.y,t.min.z-.2),this.sun.position.set(e.x-s*1.1,e.y-s*1.2,e.z+s*2.4),this.sun.target.position.copy(e);const r=this.sun.shadow.camera;r.left=r.bottom=-s*1.5,r.right=r.top=s*1.5,r.near=s*.3,r.far=s*6,r.updateProjectionMatrix(),this.frame()}frame(){const t=this.under?Math.min(this.h*.5,this.under.offsetHeight+26):0,e=this.under?70:0,n=Math.max(.3,1-(t+e)/this.h);this.cam.setViewOffset(this.w,this.h,0,(t-e)/2,this.w,this.h);const s=this.box,r=s.getCenter(new D),[a,o]=this.turn,l=this.held?this.cam.position.clone().sub(this.ctl.target).normalize():new D(a,o,this.up).normalize(),c=l.clone(),h=new D(0,0,1).cross(c).normalize(),d=c.clone().cross(h),f=Math.tan(this.cam.fov*Math.PI/360)*.9;let p=0;for(let _=0;_<8;_++){const g=new D(_&1?s.max.x:s.min.x,_&2?s.max.y:s.min.y,_&4?s.max.z:s.min.z).sub(r),m=g.dot(c);p=Math.max(p,m+Math.abs(g.dot(h))/(f*this.cam.aspect),m+Math.abs(g.dot(d))/(f*n))}this.ctl.target.copy(r),this.cam.position.copy(r).addScaledVector(l,p),this.cam.near=p/40,this.cam.far=p*12,this.cam.updateProjectionMatrix(),this.ctl.update(),this.dirty=!0}render(t){this.ctl.update(),this.cell&&(this.time=(this.time+t/7)%1,this.cellAt(this.time)),this.dirty&&(this.dirty=!1,this.shadows&&(this.r.shadowMap.needsUpdate=!0,this.shadows=!1),this.r.render(this.scene,this.cam))}}const U1=[{id:"enter",name:"Enter a word",ask:"Turn a word into bars that are in or out"},{id:"weigh",name:"Multiply",ask:"Let an input count for its weight, or not"},{id:"add",name:"Add up",ask:"Collect everything that arrives at one unit"},{id:"decide",name:"Decide",ask:"Enough? Then the next bar counts as 1"},{id:"pick",name:"Pick the word",ask:"Find the word with the highest total"},{id:"remember",name:"Remember",ask:"Bring back an earlier word (attention)"},{id:"chance",name:"Chance",ask:"Make the next poem different"}],Nn={lock:{name:"Locks",color:"#7A5AA6",full:!0,weigh:"pocket",add:"anyblock",decide:"slide",pick:"popout",enter:"card"},click:{name:"Clicks",color:"#1F7A8C",full:!0,weigh:"tooth",add:"star",decide:"cam",pick:"race"},ball:{name:"Balls",color:"#5B6770",full:!0,weigh:"hole",add:"column",decide:"finger",pick:"bail"},water:{name:"Water",color:"#2F7FD0",weigh:"cup",add:"tank",decide:"siphon",pick:"rocker"},force:{name:"Weights",color:"#8A6D3B",weigh:"puck",add:"beam",decide:"tip",pick:"rocker"},travel:{name:"Travel",color:"#3F7D4E",weigh:"step",add:"cord",decide:"magnet",pick:"rocker"}},jt=(i,t,e,n,s,r,a,o,l,c,h,d={})=>({id:i,slot:t,fam:[].concat(e),name:n,how:s,good:r,bad:a,print:o,work:l,build:c,proof:h,...d}),Do=[jt("card","enter","lock","Word cards","Teeth on the edge of a card push the bars that are 1. A ridge holds the card down.","Flat, loose parts only","A card per word, printed twice",5,4,5,"fit",{tile:["lock","card"]}),jt("key","enter",["click","ball","water","force","travel"],"Word keys","A flat key with teeth. One edge says “newest word”, the other “word before”.","Flat; quick to change the vocabulary","29 keys to keep in order",5,5,4,"fit",{tile:["key"]}),jt("drum","enter",["click","ball","water","force","travel"],"Word drums","The teeth of all words stand around one roller. Turn it until your word is on top.","Two parts replace 29 keys","Tall print; teeth must be cleaned of strings",4,5,5,"fit",{tile:["drum"]}),jt("pocket","weigh","lock","Pocket shapes","A tooth sits in a pocket. Its shape is the weight: open, blocked at 1, or blocked at 0.","All weights of a layer are one print","Only three weight values",5,4,5,"fit",{tile:["lock","combB"]}),jt("tooth","weigh","click","Teeth on a bar","A 1 is a tooth. Slide the bar and its teeth line up with the wheels, or miss them.","Each input and its weights are one flat part","A bar per input",5,5,4,"physics",{tile:["wheels",1,/^bar/]}),jt("hole","weigh","ball","Holes in a plate","A 1 is a hole that holds one steel ball. A slider opens the row if the input is 1.","One plate per layer; every ball is the same","Needs balls; look for empty holes before you open the gate",5,4,4,"physics",{tile:["balls",1,/^weights/],bought:"steel balls, 4.5 mm"}),jt("step","weigh","travel","Stepped tablet","A feeler sinks onto a step. The height of the step is the weight, so any value is possible.","Real-valued weights","Layer height rounds the value; a feeler per weight",4,3,2,"estimate",{cell:"stepCell",solo:!0}),jt("puck","weigh","force","Pucks on an arm","A puck hung further out pulls harder. The distance is the weight.","Real-valued weights; can also be negative","One loose puck per weight",4,3,1,"estimate",{cell:"beamCell"}),jt("cup","weigh","water","Measuring cups","The size of a cup is the weight. If the input is 1, it is emptied into the tank.","Real-valued weights","A drop stays behind in every cup",3,3,2,"estimate",{cell:"siphonCell",bought:"water"}),jt("anyblock","add","lock","Any block stops it","No adding at all: the bar slides only if every crossing lets it. That is a logical AND.","No error builds up, however many inputs","Cannot count, so the model needs more units",5,4,5,"fit",{tile:["lock","combB"]}),jt("star","add","click","Star wheel","Every tooth it rolls over clicks the wheel on by exactly one step. Rolling back undoes them all.","Exact, all printed, resets itself","Counts to 11, then starts again",4,5,3,"physics",{tile:["wheels",1,/^wheel/]}),jt("column","add","ball","Ball column","Balls roll down a lane and stack up. The height of the stack is the sum.","Exact; a whole layer adds in half a second","Tall machine; the slope must be over 12°",4,5,4,"physics",{tile:["balls",1,/^(register|block)/],bought:"steel balls, 4.5 mm"}),jt("beam","add","force","Balance beam","Every puck adds its pull to the beam.","Adds and decides in one part","Pivot friction hides small differences",4,3,2,"estimate",{cell:"beamCell"}),jt("tank","add","water","Water level","Pour everything into one tank. The level is the sum.","Adds any amounts, in any order","Channels under 5 mm clog with surface tension, so it gets big",2,4,3,"estimate",{cell:"siphonCell",bought:"water"}),jt("cord","add","travel","Cord over pulleys","Each slide takes up twice its travel of cord. The free end moves by the sum.","Full travel for every input, as in the Answering Machine","Cord is not printed; threading takes hours",4,4,1,"estimate",{cell:"cordCell",bought:"fishing line"}),jt("gears","add","travel","Pinions between racks","Each rack moves twice its input, less the rack before.","All printed, no loss of travel","Friction multiplies: about ten inputs at most",3,3,2,"estimate",{cell:"gearCell"}),jt("tree","add","travel","Whiffletree","The middle of a bar moves by the average of its ends. Bars on bars average everything.","Flat and simple","The average shrinks as inputs grow: under ten inputs only",5,2,3,"estimate",{cell:"treeCell"}),jt("slide","decide","lock","The bar itself","A bar that slid counts as 1. Its teeth are the inputs of the next comb.","No extra part","Needs a spring for every bar",5,4,5,"fit",{tile:["lock","combC"]}),jt("cam","decide","click","Notched disc","The edge of the wheel has a notch for “too few”. The next bar slips in, or is stopped.","The threshold is part of the wheel","A different wheel for every threshold",5,5,4,"fit",{tile:["wheels",1,/^wheel/]}),jt("finger","decide","ball","Finger on the stack","The next bar pokes the column at a fixed height and is stopped if a ball stands there.","Forgives 1.5 mm of error in height","One plate of floor heights sets every threshold",5,5,4,"physics",{tile:["balls",1,/^bias/]}),jt("tip","decide","force","Tipping beam","The beam falls to the heavier side and rests on a stop.","Free with the balance beam","Weak push; the next layer needs help",4,3,4,"estimate",{cell:"beamCell"}),jt("siphon","decide","water","Siphon","At the crest the siphon starts and empties the whole tank.","A sharp threshold that resets itself, no moving parts","Leaks at every seam; a slow fill can dribble over",2,4,4,"estimate",{cell:"siphonCell",bought:"water, sealant"}),jt("snap","decide","travel","Snap spring","Two bowed leaves jump to the other side once pushed past the middle.","One print, no assembly","Plastic creeps and tires after some thousand snaps",4,3,5,"estimate",{cell:"snapCell"}),jt("magnet","decide","travel","Magnet latch","Magnets at both ends pull the slide home once it is past the middle.","Never tires; crisp","Four magnets a unit, and each has to go in the right way round",4,4,2,"estimate",{cell:"magnetCell",bought:"disc magnets"}),jt("popout","pick","lock","Bars that slide","Pull the last comb. The words that are allowed next step back from the row.","Shows every good word at once","All of them count the same",5,4,5,"fit",{tile:["lock","combC"]}),jt("race","pick","click","Race to the flag","A plate clicks all word wheels on together. The first pointer to stand up wins.","Exact, and ties are easy to see","A few more strokes per word",4,5,4,"fit",{tile:["wheels",2,/^(finish|fingers)/]}),jt("bail","pick","ball","Falling bar","A bar comes down over all columns and lands on the tallest.","One part, one move","Must stay level across 28 columns",4,4,5,"fit",{tile:["balls",2,/^bail/]}),jt("rocker","pick",["water","force","travel"],"Rocker","Two heights push up the ends of a rocker. It points to the higher one.","Works with any height","One fewer rockers than words, in rounds",4,3,2,"estimate",{cell:"rockerCell"}),jt("slots","remember","any","One compartment per kind","Every word has a kind. Its card goes in the compartment of that kind, on top of the last one.","Attention for free: the newest of each kind is always at hand","Only finds the latest word of a kind",5,5,5,"fit",{tile:["memory"]}),jt("rail","remember",["click","ball","water","force","travel"],"Rail and finder","The poem lies on a rail. A finder slides back and drops into the first card with a hole on its track.","Closest to real attention","A card for every word of the poem",4,4,3,"fit",{tile:["rail"]}),jt("window","remember","any","Nothing","Only the last two words are known.","Nothing to print","The poem forgets who it is about",5,2,5,"physics",{none:!0}),jt("you","chance","any","You choose","When several words tie, take the one you like.","Nothing to print; the poem becomes yours","Not random",5,5,5,"physics",{none:!0}),jt("spinner","chance","any","Spinner","Spin to choose between tied words.","Two parts, fair","One more step",5,5,5,"fit",{cell:"spinnerCell"}),jt("scoop","chance","ball","Scoop of balls","Scatter a few extra balls over the word columns.","A real temperature: more balls, wilder words","Too many balls break the grammar",5,3,5,"fit",{cell:"spoonCell",bought:"steel balls, 4.5 mm"}),jt("galton","chance","any","Peg board","A ball falls through pegs. The compartment it lands in picks the word.","Lovely to watch","Favours the middle",5,4,5,"fit",{cell:"galtonCell",bought:"a steel ball, 4.5 mm"})],In=Object.fromEntries(Do.map(i=>[i.id,i])),Wp=(i,t)=>i.fam.includes("any")||i.fam.includes(t),yn=[{id:"lock",name:"Three combs",line:"Least assembly: four plates and a stack of cards",layers:["lock","lock"],pick:{enter:"card",remember:"slots",chance:"you"}},{id:"click",name:"Star wheels",line:"Counts exactly, everything printed",layers:["click","click"],pick:{enter:"drum",remember:"slots",chance:"spinner"}},{id:"ball",name:"Steel balls",line:"Fastest sum, most fun to watch",layers:["ball","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}},{id:"mixed",name:"Mixed",line:"Star wheels think, balls vote",layers:["click","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}}],tr={star:(i,t,e)=>e>.45?.25*Math.sqrt(i)*(e-.4)*8:0,column:(i,t,e)=>.012*Math.sqrt(i),anyblock:()=>0,beam:(i,t,e)=>Math.hypot(.03*Math.sqrt(i),.29*.3*1.8/40*(i+10)*(1+e*4)),tank:i=>.05*Math.sqrt(i),cord:(i,t,e)=>Math.hypot(Math.sqrt(t)*.58*e/9.5,.004*i),gears:(i,t,e)=>Math.sqrt(2*t)*.29*(e+.1)*2/9.5*(1+t/25),tree:(i,t,e)=>.29*e*1.4/(4.75/t)},Xp=i=>{if(i<1e-6)return 0;const t=.5/i/Math.SQRT2,e=1/(1+.3275911*t);return((((1.061405429*e-1.453152027)*e+1.421413741)*e-.284496736)*e+.254829592)*e*Math.exp(-t*t)},N1=(i,t)=>{for(let e=2;e<=400;e++)if(Xp(tr[i](e/2,e,t))>.001)return e-1;return 400},Uo=i=>{let t=i>>>0||1;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}};class I1{constructor(t){this.m=t,this.V=t.vocab.length,this.H=t.H,this.stop=t.vocab.indexOf(".")}recall(t){const e=this.m.Q[t.at(-1)];if(e<this.m.C){for(let n=t.length-2;n>=1;n--)if(this.m.K[t[n]]===e)return n}return-1}step(t,{sprinkle:e=0,miss:n=0,rng:s=Math.random}={}){const{m:r,V:a,H:o}=this,[l,c,h]=r.E,d=this.recall(t),f=d<0?a:t[d],p=t.at(-1),_=t.length>1?t.at(-2):a,g=(H,y,w)=>{const N=new Array(w).fill(0);return H.forEach((W,j)=>{if(y[j])for(let P=0;P<w;P++)W[P]&&!(n&&s()<n)&&N[P]++}),N},m=[...l[p],...c[_],...h[f]],u=g(r.W1,m,o),x=[...u.map((H,y)=>H>=r.th[y]?1:0),...h[f]],v=g(r.W2,x,a),b=new Array(a).fill(0);for(let H=0;H<e;H++)b[Math.floor(s()*a)]++;const R=v.map((H,y)=>H+r.c[y]+b[y]),T=Math.max(...R),C=R.flatMap((H,y)=>H===T?[y]:[]);return{cur:p,prev:_,rec:f,at:d,x:m,z:u,y:x,balls:v,extra:b,L:R,word:C[Math.floor(s()*C.length)],tie:C}}write(t={},e=24){const n=[this.V],s=[];for(;n.length<=e;){const r=this.step(n,t);if(s.push(r),n.push(r.word),r.word===this.stop)break}return{ctx:n,steps:s,words:n.slice(1).map(r=>this.m.vocab[r])}}}class $p extends I1{answers(t,e){const{K:n,Q:s}=this.m.attend;return s[t].every((r,a)=>r.every((o,l)=>o===0||e[a]!=null&&e[a]!==this.V&&n[e[a]][l]===o-1))}flat(t){var s;const e=t.at(-1),n=[];if((s=this.m.attend.Q[e])!=null&&s.flat().some(Boolean))for(let r=1;r<t.length-1;r++)this.answers(e,[t[r-1],t[r],t[r+1]])&&n.push(r);return n}closing(t,e){const n=this.m.attend&&t.length>this.m.attend.lines-7?[".","who","still"].map(s=>this.m.vocab.indexOf(s)).find(s=>e.includes(s)):null;return n==null?e:[n]}recall(t,e=Math.random){if(!this.m.attend)return super.recall(t);const n=this.flat(t);return n.length?n[Math.floor(e()*n.length)]:-1}bits(t,e,n=this.recall(t,e)){const s=n<0?this.V:t[n],r=t.at(-1),a=t.length>1?t.at(-2):this.V;return{at:n,rec:s,cur:r,prev:a,x:[...this.m.E[r],...this.m.E[a],...this.m.E[s]]}}step(t,{rng:e=Math.random,at:n}={}){var h;const{m:s}=this,r=this.bits(t,e,n),a=(d,f)=>d===1?f:d===2?!f:!1,o=Array.from({length:s.H},(d,f)=>r.x.some((p,_)=>a(s.W1[_][f],p))?0:1),l=s.vocab.map((d,f)=>o.some((p,_)=>a(s.W2[_][f],p))?0:1),c=l.flatMap((d,f)=>d?[f]:[]);return{...r,y:o,free:l,tie:c,...s.attend&&{words:t.slice(1),flat:this.flat(t),asks:!!((h=s.attend.Q[r.cur])!=null&&h.flat().some(Boolean))},word:c.length?c[Math.floor(e()*c.length)]:this.stop}}}const P0=i=>Math.sqrt(-2*Math.log(1-i()))*Math.cos(2*Math.PI*i()),pr=i=>new(i.kind==="lock"?$p:I1)(i);function O1(i,t,e,n,s){const r=e.remember==="window",a=i.recall;r&&(i.recall=()=>-1);let o=i.step(t,{rng:s,sprinkle:e.chance==="scoop"?3:0});if(r&&(i.recall=a),i.m.kind==="lock")return o;const l=tr[e.add1],c=tr[e.add2],h=i.m,d=h.W1.length,f=h.W2.length,p=o.z.map(R=>R+P0(s)*l(R,d,n)),_=[...p.map((R,T)=>R>h.th[T]-.5?1:0),...h.E[2][o.rec]],g=h.c.map((R,T)=>_.reduce((C,H,y)=>C+H*h.W2[y][T],0)),m=g.map((R,T)=>R+h.c[T]+o.extra[T]+P0(s)*c(R,f,n)),u=m.some(R=>Math.abs(R-Math.round(R))>.2),x=Math.max(...m),v=u?.15:.3,b=m.flatMap((R,T)=>R>x-v?[T]:[]);return{...o,y:_,balls:g,L:m.map(Math.round),tie:b,word:b[Math.floor(s()*b.length)]}}function qp(i,t,e,n=160){const s=pr(i),r=Uo(21);let a=0,o=0,l=0;const c=new Set;for(let h=0;h<n;h++){const d=[s.V];let f=!0;for(;d.length<26;){const p=O1(s,d,t,e,r),_=s.step(d,{rng:()=>0,at:s.m.attend&&p.at}).tie;if(a++,_.includes(p.word)?o++:f=!1,d.push(p.word),p.word===s.stop)break}f&&(l++,c.add(d.join()))}return{words:o/a,poems:l/n,distinct:c.size/n}}const He={pitch:7.3,bar:5.9,h:3.6,gap:.3,stroke:2.8,pull:3.6,tooth:1.3,slack:.25,play:.25,over:.1,back:.45,toothH:1.8,pocket:2.2,leaf:.5,springH:2,legs:12,legPitch:1.7,floor:2,bevel:.4,home:.25,bed:256};function Yp(i,t){const e=i.stroke,n=i.tooth/2+i.slack,s=e/2+n+i.over,r=-e-i.tooth/2-i.over,a=n+i.back;return[[-n,a,-s,s],[r,a,t===2?0:-s,t===1?0:s]]}const jp=i=>i.kind==="lock";function Kp(i){var s,r,a;const t=[],e=(s=i==null?void 0:i.vocab)==null?void 0:s.length,n=(o,l,c,h,d)=>{(!Array.isArray(o)||o.length!==l||o.some(f=>f.length!==c||f.some(p=>!Number.isInteger(p)||p<0||p>h)))&&t.push(`${d} must be ${l} rows of ${c} whole numbers from 0 to ${h}`)};if(!e)return["vocab must be a list of words"];if(i.vocab.includes(".")||t.push('vocab needs "." to end a poem'),i.H>0||t.push("H must be the number of hidden units"),(!Array.isArray(i.K)||i.K.length<e||!Array.isArray(i.Q)||i.Q.length!==e+1)&&t.push("K (kind of each word) and Q (kind each word asks for, one extra for START) are missing"),t.length)return t;if(jp(i))n(i.E,e+1,i.e,1,"E"),n(i.W1,3*i.e,i.H,2,"W1"),n(i.W2,i.H,e,2,"W2");else{if(!Array.isArray(i.e)||i.e.length!==3)return["e must be three code lengths"];i.e.forEach((l,c)=>{var h;return n((h=i.E)==null?void 0:h[c],e+1,l,1,`E[${c}]`)});const o=i.e[0]+i.e[1]+i.e[2];n(i.W1,o,i.H,1,"W1"),n(i.W2,i.H+i.e[2],e,1,"W2"),((r=i.th)==null?void 0:r.length)!==i.H&&t.push("th needs one threshold for each hidden unit"),((a=i.c)==null?void 0:a.length)!==e&&t.push("c needs one bias for each word")}return t}const Zp="starter",Jp=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],Qp=12,tm=[7,7,6],em=4,nm=[[[0,1,1,0,0,1,1],[1,1,1,0,1,1,1],[1,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,1,0,1,0,1],[0,1,0,1,0,0,1],[1,0,1,1,0,0,1],[0,0,1,1,0,1,1],[0,1,0,0,1,0,1],[1,1,0,0,0,0,1],[0,0,1,1,0,1,1],[1,0,1,0,1,0,0],[1,0,1,0,0,0,1],[1,1,0,0,0,0,0],[1,0,1,0,0,1,0],[1,0,0,1,0,0,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,1,0,1],[1,0,0,1,1,1,1],[1,0,0,1,1,0,1],[0,1,1,0,0,0,0],[0,1,0,1,1,0,0],[1,1,1,0,0,0,1],[1,0,0,1,1,0,0],[1,1,0,0,1,0,0],[1,1,0,0,1,0,1],[1,1,1,1,1,0,0]],[[0,1,0,0,1,0,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,0,1],[1,0,0,1,1,0,1],[1,0,0,0,1,1,0],[1,1,0,0,1,0,1],[0,1,1,1,0,1,1],[1,1,1,1,0,0,0],[0,1,0,1,0,1,1],[1,1,0,1,0,1,0],[0,0,1,0,0,0,0],[0,0,1,1,0,0,0],[0,0,1,1,0,0,0],[0,0,1,0,0,0,0],[0,1,1,0,0,1,1],[0,1,1,1,0,0,0],[0,1,0,1,0,1,0],[1,1,0,1,0,1,0],[1,0,1,1,0,0,0],[0,1,0,0,0,1,0],[1,1,0,1,1,0,0],[1,1,0,0,0,0,0],[1,0,0,1,0,1,1],[0,0,0,0,0,1,1]],[[1,1,1,0,1,1],[0,1,1,1,0,1],[0,1,0,0,1,1],[0,0,0,1,1,0],[1,0,0,1,0,1],[1,0,1,0,1,0],[0,1,0,0,1,0],[1,1,0,1,0,0],[0,1,0,1,1,0],[0,1,1,0,0,0],[0,0,0,0,1,1],[1,1,0,1,1,1],[0,0,0,0,1,0],[0,0,0,0,0,0],[1,1,0,0,0,0],[0,0,0,0,0,1],[0,1,0,1,1,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,1,0,1,0],[0,1,0,1,1,0],[0,0,0,1,0,0],[1,1,0,1,0,1],[1,0,1,0,0,0],[0,1,0,0,1,0],[1,0,1,0,1,1],[0,0,0,1,1,1],[1,0,1,1,0,1],[0,0,0,0,0,0]]],im=[[0,0,1,1,0,0,0,0,1,0,0,1],[1,1,1,1,0,0,1,1,0,1,0,1],[1,0,0,0,1,0,1,1,1,0,0,0],[0,0,0,1,0,1,0,0,0,1,1,0],[0,0,1,0,0,0,0,0,1,1,1,1],[0,0,1,0,0,1,0,0,0,1,0,0],[0,0,1,0,1,0,1,0,0,1,0,0],[0,1,0,0,1,1,0,0,0,0,0,0],[1,1,0,1,0,0,0,1,1,1,1,0],[1,0,0,0,0,1,1,0,0,1,1,1],[1,1,0,0,1,1,1,1,0,1,0,0],[0,0,1,1,1,1,1,0,1,1,0,0],[1,1,0,0,0,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,1,0],[0,0,1,0,1,1,0,0,0,1,1,1],[1,1,0,0,1,1,0,0,0,0,1,0],[1,1,0,1,0,0,0,0,0,1,1,0],[1,1,0,0,1,1,1,0,0,0,0,0],[0,1,0,1,1,0,1,0,0,0,0,0],[0,1,0,0,0,1,0,0,0,1,0,1]],sm=[4,3,3,3,2,3,4,3,2,5,3,3],rm=[[0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,1,0,1,1,0,0],[1,1,1,1,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1,1,0,1,1,0,1,0,0,1],[0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,1,1,1,1,1],[0,1,1,1,0,1,1,1,1,1,1,1,0,0,0,1,1,0,0,0,0,0,1,0,0,1,1,1],[1,1,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,1,1,1,1],[1,0,1,0,1,0,0,0,1,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,0,1,1],[0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,1,1,0,1],[1,1,1,1,1,1,0,1,0,0,0,1,1,0,0,1,1,1,1,0,0,0,1,0,1,1,0,1],[0,0,1,1,1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,1,1,0,0,1,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,1,1],[1,1,0,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,0,1,0,1,0,1,0],[0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0],[1,0,0,1,1,1,1,0,0,1,1,0,1,0,0,1,0,0,0,1,1,1,1,1,1,0,0,1],[1,0,0,0,0,0,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,1,0,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,1,1,1,0],[0,1,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,1,0,1],[0,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1,1,0,0,0,1,0,0,0,1,0,0,1],[0,1,1,0,1,0,0,1,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,0,1]],om=[3,2,2,2,1,2,2,3,2,2,2,3,3,4,4,0,0,1,0,2,3,2,1,4,0,2,2,0],am=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],lm=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],cm=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],No={lang:Zp,vocab:Jp,H:Qp,e:tm,C:em,E:nm,W1:im,th:sm,W2:rm,c:om,K:am,Q:lm,contexts:cm},hm="lock",um="starter",dm=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],fm=10,pm=7,mm=4,gm=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],_m=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],vm=[[1,1,0,0,1,0,1],[0,0,0,0,1,1,1],[1,1,1,1,1,0,1],[1,1,0,0,0,0,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,1],[0,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,0,0,0,0,1],[0,0,1,1,0,0,1],[0,0,0,0,0,1,1],[0,0,0,0,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,1,1,0],[1,0,0,0,1,0,0],[1,0,1,0,0,1,0],[1,1,1,0,0,1,0],[0,0,0,1,1,1,0],[0,0,0,1,1,1,0],[0,1,0,0,0,0,0],[0,0,1,0,1,0,0],[0,0,1,1,1,0,0],[0,1,1,0,1,1,0],[1,1,0,0,0,0,0],[1,1,0,1,1,1,0],[0,0,1,0,0,0,0],[1,1,1,0,1,1,0],[0,0,1,0,1,0,1],[1,0,0,1,1,1,0]],xm=[[1,0,1,2,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[2,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,1,0,0,0],[0,0,0,2,0,0,0,0,0,2],[0,0,0,0,0,0,0,2,0,0],[0,2,0,0,0,0,1,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,2,0,0,0],[0,0,0,0,1,1,1,1,0,1],[0,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,1,0,0],[1,0,0,0,0,0,0,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,0,0,0,2,0],[0,0,0,0,0,0,1,0,0,0]],Mm=[[0,0,1,0,0,1,1,0,0,1,0,0,2,0,0,1,0,0,1,0,0,2,0,0,0,0,0,0],[0,0,1,0,0,1,1,0,1,1,1,0,0,0,0,2,2,2,2,0,0,0,1,0,2,0,0,1],[0,0,1,1,0,0,0,0,1,1,0,0,0,2,2,0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,2,1,0],[0,1,0,1,0,0,1,0,1,0,1,2,0,0,0,0,0,0,0,2,2,2,0,1,0,0,1,1],[2,2,2,0,0,2,2,0,2,2,2,1,1,1,1,0,0,0,0,1,0,0,1,1,2,0,1,1],[2,0,0,1,0,0,0,2,0,0,0,2,2,2,2,0,0,0,0,0,0,0,1,2,1,0,0,0],[0,2,0,0,1,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,1,0,0],[0,2,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1,1,0,2,0,0,2,1],[2,0,2,2,2,0,1,1,1,1,1,0,2,0,0,0,0,0,2,1,0,0,2,0,0,1,0,0]],ym=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],Io={kind:hm,lang:um,vocab:dm,H:fm,e:pm,C:mm,K:gm,Q:_m,E:vm,W1:xm,W2:Mm,contexts:ym},bm=[6.746,4.806,1.835,1.216,.749,.749,4.241,.853,2.873,.477,1.41,1.528,2.542,1.216,1.216,1.516,1.922,1.922,4.734,1.753,1.102,.812,1.655,1.582,3.021,.892,1.346,1.335,3.7,2.278,.584,1.695,1.049,1.402,1.82,1.132,.958,1.312,1.041,1.731,1.393,1.241,1.795,2.916,2.203,2.203,1.632,1.926,1.926,1.789,1.363,.934,1.565,1.652,1.641,2.031,.981,2.165,2.165,1.78,1.506,.831,1.21,4.111,1.142,3.141,1.886,2.063,.444,1.841,1.197,1.511,1.511,3.258,1.063,2.215,.84,.408,1.204,.729,1.377,.958,1.689,.812,1.112,1.329,1.783,2.338,2.338,.289,1.306,.798,1.46,1.462,.831,1.363,1.407,2.522,2.522,1.86,1.457,1.457,1.115,1.197,1.197,1.473,1.742,1.866,2.083,2.083,1.57,.675,1.349,1.426,1.808,2.564,.453,1.835,1.455,1.045,1.776,1.3,1.312,2.337,.261,1.295,.749,1.139,1.172,.275,1.81,1.194,.871,.628,.849,1.377,1.332,1.194,1.194,1.833,1.452,1.62,1.62,1.61,1.219,1.188,.697,1.613,1.268,1.268,1.78,1.256,.858,1.657,1.596,2.573,.95,2.33,.812,1.733,1.045,.875,1.704,1.538,.359,1.57,.875,.326,1.746,1.262,1.358,1.639,1.204,1.768,1.785,.958,.993,1.639,1.47,1.03,.515,1.088,.905,1.213,1.204,.515,1.814,1.142,1.155,1.155,1.155,.359,1.332,.769,1.695,1.711,.84,1.023,1.295,1.253,1.47,1.312,1.823,2.222,2.222,1.673,1.872,1.872,.485,1.498,.875,.195,1.338,1.253,1.253,1.363,1.428,1.428,.686,.686,.597,1.68,1.139,.892,1.241,1.61,1.511,.84,1.412,1.82,.469,1.797,1.473,.389,.88,1.292,.469,1.142,.946,.739,1.496,1.541,.875,.954,.427,1.431,1.102,1.835,1.818,.871,.844,.744,1.533,1.48,.764,1.324,.723,.275,1.168,1.802,1.001,.862,1.159,.812,1.582,.551,.88,.918,1.241,.985,1.312,.578,.302,.564,1.418,1.034,.88,.408,.515,.23,.866,.88,1.259,1.059,.84,.798,.88,.261,.444,.453,.922,.723,.95,.38,1.056,.603,.564,1.056,1.056,.897,.485,.954,1.28,1.28,1.326,1.326,.68,.793,.769,.551,1.503,.954,.966,.38,.669,.669,.544,.844,.901,1.122,.289,.669,.858,.399,1.056,.985,.793,.584,.314,.93,.337,.897,.399,.918,.974,.418,.603,.444,1.088,.337,1.283,.477,.289,.508,.469,.337,.469,.723,.469,.485,.359,.537,.901,.64,.749,.523,.871,.23,.508,.634,.23,.337,1.197,1.188,.564,.93,.261,.789,.261,.544,.174,.774,.389,.369,.314,.5,.628,.485,.444,.616,.213,.23,.389,.408,.261,.261,.485,.571,.435,1.027,.469,.551,1.012,.337,.418,.326,.302,.408,.195,.95,.544,.213,.314,.461,.584,.261,.261,.246,.348,.38,.551,.23,.275,.337,.213,.261,.314,.348,.359,.302,.493,.246,.723,.326,.195,.195,.435,.469,.275,.123,.408,.246,.337,.326,.302,.151,.53,.275,.359,.5,.515,.359,.151,.289,.174,.174,.337,.348,.389,.461,.314,.246,.195,.289,.213,.246,.461,.246,.174,.348,.289,.337,.289,.289,.261,.289,.314,.174,.389,.289,.275,.289,.302,.348,.261,.195,.213,.246,.195,.174,.23,.23,.289,.174,.246,.213,.174,.23,.174,.123,.174,.213,.246,.151,.195,.151,.123,.151,.123],Sm="bard",Em=["crow","frog","fox","moth","child","ghost","monk","cat","owl","moon","wind","snow","rain","fire","star","bell","mist","leaf","hill","sea","road","field","roof","pond","temple","gray","pale","small","quiet","last","white","lost","sleeps","sings","waits","listens","calls","wanders","falls","burns","fades","drifts","rises","turns","rings","the","a","no","over","under","in","dreams","of",",","—","."],wm=46,Tm=[9,9,10],Am=4,Cm=[[[0,0,1,0,1,1,1,0,0],[1,1,1,0,0,1,0,0,1],[0,1,1,0,1,1,1,1,0],[1,1,0,0,0,1,1,0,1],[1,1,1,1,0,1,0,0,0],[1,0,1,0,1,1,1,0,0],[0,1,1,1,1,1,0,0,1],[1,1,1,0,1,1,0,0,0],[0,0,1,0,1,1,0,0,0],[0,0,1,1,0,1,0,1,1],[0,0,0,1,1,0,1,1,1],[0,0,1,1,0,0,1,1,1],[0,0,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,1],[0,1,0,0,0,1,1,1,1],[1,0,1,0,0,0,0,1,1],[0,1,1,0,1,0,0,1,1],[1,0,0,0,1,0,1,1,1],[1,1,0,1,0,0,1,0,1],[0,1,0,1,1,0,1,0,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,0,0,1,0,1],[1,1,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0],[1,1,0,1,0,0,0,1,0],[0,1,0,1,0,1,0,0,0],[0,0,0,0,1,1,1,1,0],[0,0,1,0,0,0,1,1,0],[0,1,1,1,0,0,0,0,0],[1,0,0,1,0,1,1,0,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[1,1,0,0,0,0,0,1,1],[0,1,0,0,0,1,0,1,0],[1,1,1,0,0,0,0,1,0],[1,0,1,1,0,0,0,1,1],[0,1,1,0,0,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,1,1,0,1,0,0,0,1],[0,0,0,1,0,0,0,0,0],[1,0,1,0,0,0,0,0,0],[0,0,1,1,0,0,0,0,0],[1,0,1,1,0,0,1,0,0],[1,1,0,1,0,0,1,0,0],[0,1,0,1,0,0,1,1,0],[0,1,1,0,0,1,1,1,0],[0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,1,1],[1,0,0,1,1,0,1,1,0],[1,1,0,1,1,0,1,1,1],[1,1,0,1,1,0,0,1,0]],[[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,0,1,1,1,1,0,1,1],[0,1,0,0,1,0,1,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,1,1,1,0,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[1,1,1,0,0,1,0,0,1],[1,1,0,0,1,1,1,0,0],[0,1,1,0,1,1,1,1,1],[1,0,1,1,0,1,0,0,0],[1,0,1,0,0,1,1,1,0],[1,1,0,0,1,1,0,1,1],[0,1,1,1,0,1,0,1,1],[0,0,0,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,0,0,1,1,0,0],[0,0,0,1,1,1,0,1,0],[0,0,0,0,0,1,1,0,1],[1,0,0,1,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0],[0,1,1,0,0,0,1,0,0],[1,0,1,0,0,1,0,0,1],[1,1,1,0,0,0,0,1,0],[0,0,1,1,0,1,0,0,0],[1,0,0,0,0,1,1,0,1],[1,0,0,1,0,1,0,1,1],[0,0,1,1,0,1,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,1,0,1,0,0,0,1],[1,0,0,0,1,0,0,1,1],[0,0,0,1,1,1,0,0,1],[0,1,1,1,0,1,0,1,0],[1,1,0,1,1,0,0,0,0],[1,0,1,1,0,1,1,0,0],[0,1,0,1,0,0,1,1,0],[0,0,1,0,1,0,1,1,0],[0,1,1,0,0,0,0,1,0]],[[0,0,1,1,0,0,0,0,0,0],[0,0,0,1,1,0,1,0,0,0],[1,0,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,1,0],[1,0,0,0,1,0,0,0,0,1],[0,0,1,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,0,0],[1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,0,0],[0,0,1,1,0,1,0,0,0,1],[0,1,0,1,1,0,0,0,0,0],[0,0,1,0,1,0,1,1,1,0],[1,1,1,0,0,0,1,0,0,0],[1,0,1,0,0,0,1,0,1,0],[1,0,0,0,0,0,0,1,0,1],[0,1,0,1,0,0,1,1,0,0],[1,0,1,0,1,1,0,0,0,0],[1,0,1,0,0,0,0,1,1,0],[1,0,0,0,0,1,1,0,0,1],[0,0,1,1,0,1,1,0,0,1],[0,0,0,1,0,0,0,1,1,0],[0,1,1,0,0,1,1,1,0,1],[0,0,1,0,0,0,0,1,1,0],[1,0,0,1,0,0,0,1,0,0],[0,0,1,1,0,1,0,0,1,1],[1,1,0,0,0,0,0,0,0,0],[1,0,1,1,0,1,0,0,1,0],[1,1,0,0,0,0,0,0,0,0],[0,0,1,0,1,0,0,1,0,1],[0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,1,1,0,1,1],[0,1,0,0,0,0,1,1,1,1],[0,0,1,1,0,1,0,1,0,1],[1,0,1,0,0,0,0,0,0,1],[1,0,1,1,1,0,1,0,0,1],[0,0,1,1,0,1,1,1,1,1],[1,0,1,0,0,0,1,0,0,0],[1,0,0,0,1,0,0,1,1,0],[0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,0,0,1],[0,0,1,0,1,1,0,0,0,0],[1,1,1,1,1,0,0,1,1,1],[0,0,0,0,1,1,0,0,1,0],[0,0,0,1,0,0,0,0,0,1],[0,0,0,1,0,0,0,0,0,1],[0,0,1,0,0,1,1,1,1,1],[0,1,0,1,0,0,1,0,0,0],[1,0,0,0,1,0,0,0,0,1],[1,1,0,1,1,0,0,0,1,0],[1,0,1,0,0,1,0,1,0,0],[1,1,1,1,1,1,0,0,1,0],[0,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,0,1,1,1,0],[0,0,0,0,1,0,0,0,1,0],[0,0,0,0,0,0,0,0,0,0]]],Rm=[[1,1,0,1,0,0,1,0,1,0,0,1,0,0,0,1,1,0,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,1,0,1,0,1,1],[1,1,0,1,0,0,0,1,1,0,1,1,0,1,0,1,1,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,1,1],[1,0,0,1,1,0,0,1,1,1,0,1,0,0,1,0,1,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0,0,1,0],[1,1,0,1,0,1,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0],[1,1,1,0,0,0,0,1,1,0,0,1,0,1,1,1,1,1,0,0,1,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0,1,1,0,0],[1,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,1,1,0,0,1,0,0,0,1,0,1],[1,0,1,1,0,0,0,0,0,1,1,0,1,0,0,1,1,0,0,1,1,0,1,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1],[1,1,1,0,1,0,1,0,0,0,0,0,0,1,1,1,0,1,1,0,0,1,1,1,1,1,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,1,1,0,1,1],[0,1,0,0,1,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1,1,1,1,0,1,0,0,0,1,1],[0,1,0,0,1,1,1,1,0,1,0,0,1,1,0,1,0,1,1,0,1,1,0,0,0,1,1,1,0,0,1,0,1,1,1,0,1,0,1,1,0,0,1,0,0,1],[0,1,0,1,1,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,1,1,1,1,0,0,1,0,1,0,0,0,0,1],[0,0,0,0,0,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,1,1,0,0],[0,1,0,1,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,1,0,1,1,0,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,1],[0,0,0,0,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,0,1,0,0,0,1,1,0,0,0,0,1,1,1,0,1,1,1,0,0,0,0,1,0,0],[0,1,0,1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,0,0,0,1,1,1,0,0,1,0,1,1,1,1,0,0,0,1,1,1,0,1,0,1,0,1,0,0],[0,0,0,0,1,1,0,0,0,1,1,0,0,1,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,1,0,0,0,0,1,0,0,0,1,1,0,1,1,0,0,0],[1,0,1,0,1,1,0,0,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,0,1,0,0,1,1,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0],[1,0,0,1,0,1,0,1,0,1,1,1,0,0,0,1,0,1,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0,1,0,1,1,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,0,1,1,1,0,0,0,1],[0,1,0,0,1,0,0,1,1,1,0,0,1,0,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,1],[0,1,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,1,1,0,0,1,1,0,0,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0],[0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,1,1,0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0],[1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,1,1,0,0,1,1]],Pm=[4,7,2,5,4,4,4,4,4,8,4,5,3,5,3,4,3,5,3,3,121,5,43,3,5,4,4,12,4,4,4,3,4,4,4,4,4,4,6,5,3,4,5,3,3,5],Lm=[[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,1,1,0,1,0,1,1,1,1,1,1,0,0,0,1,1,1,1,1,0],[0,1,0,1,1,1,0,0,0,1,1,0,1,0,1,0,1,0,1,1,1,0,0,0,1,1,0,1,1,0,1,1,1,0,0,0,0,1,0,0,1,1,1,0,0,1,1,1,1,0,1,1,0,0,1,1],[1,0,1,0,0,0,1,0,0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1],[1,0,1,1,0,1,1,1,1,0,1,0,1,1,1,1,0,1,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,1,1,0,0,1,1,0,0,1,0,0,0,1,1,1,0,1,0,1,0,0,1,1],[0,0,1,0,0,0,1,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,1,0,1,0,1,1,1,1],[0,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,1,0,1,1,0,1,1],[1,1,0,1,1,1,0,1,1,1,1,0,0,1,1,1,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,0,1,1],[0,1,0,0,0,0,0,0,0,1,0,0,1,0,1,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,0],[0,1,0,0,0,1,1,0,0,0,0,1,0,1,1,0,0,0,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,1,0,1,0,1,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0,1,1,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,1,1,0,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0],[0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,0,1,0,0,1,1,1,0,0,0,0,1],[0,0,0,0,0,0,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,1,0,1,1,1,1,0,0,1,0,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,1],[0,0,1,1,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,1,1,1,1,1,0,0,0,0,1,0,1,0],[0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,0,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1],[1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,0,0,1,1,0,1,0,1,0,1,0,0,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1],[0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,1,0,0,0,0,1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,1,0,1,1,1,0,1,1,1,1],[0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0],[1,1,0,1,1,1,0,1,1,0,0,0,1,1,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,1,1,0,1,1,0,0,0,1,0,0,1,1,0,0,1,0],[0,1,1,0,1,0,0,0,1,0,0,1,0,1,0,0,0,1,1,0,1,1,0,1,1,0,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,1,0,1,1,1,0,1],[0,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,0,0,1,1,0,1,0,1,0,0,1,1,1,0,0,0,0,1,1,1,0,0,1,0,1,0,1,0,1,0,0,1,0,1,0,1,1,1,1],[1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,0,0,1,1,0,0,1],[1,0,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,1,0,1,0,1,0,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,0,1,0,0,1,1,0,0,0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,1,0,1],[1,1,0,1,0,0,0,0,0,1,0,1,1,1,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,0,1,1,1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,1,0,0,1,1,1,1,1,1,1,0,1,1,0,0,1,1,1,0,0,0,1,0,1,0,1,0,1,1,0,0,1,0,0,1,1,0,1,0,1,1,0,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,1,0,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1],[1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,1,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,1,0,1,0,0,0,1,1,0,1,0],[1,0,1,1,0,1,0,0,1,1,1,0,1,1,1,1,1,1,0,0,0,0,1,0,0,1,1,0,1,1,1,0,1,1,1,1,0,0,1,0,0,0,0,0,1,1,1,1,0,0,0,1,1,0,1,0],[0,1,0,1,1,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,1,0,1,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1],[0,0,0,1,0,0,0,1,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,0,0,1,1,1,1,0,1,0,1,1,0,1,0,0,1,1,0,1,0,0,0,1,0,0,1,1,1,0,1,1,1,0,0,1,0,1,0,1,0,1,0,1,1,0,1,1,0,0],[1,0,0,0,0,0,0,0,0,1,1,0,1,1,1,1,0,1,0,0,0,0,1,0,0,0,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1,1],[0,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,1,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,0,1,1,0],[1,0,0,1,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,1,1],[1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,1,1,0,1,0,1,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,0,1,1,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,1,1,1,1,0,0,0,1,0,1,0,0,0,1,1,1],[0,0,1,1,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,1],[0,0,1,0,1,0,0,1,0,0,0,0,1,1,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,1,1,0,0,0,0,0,1,0,1,0,0,1,0,1,1,0,1,1,0,1,0,1,0,1],[0,1,0,0,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,1,0,1,0,1,1,0,1,0,0,0,1,0,0,1,0,1,1,1,1,1,1,0,0,0,1],[0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,0,0],[1,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,0,1,1,0,0,1,1,0,0,0,1,1,1,1,1,0,1,1,0,0,0,0],[0,1,0,0,0,0,0,0,1,0,1,0,0,1,0,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,0,0,1,1,0,0,1,1,1,0,0,1,0,1,0,1],[0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,1],[0,1,0,1,0,0,0,0,1,1,0,1,1,1,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,1,1,1,0,0,1],[0,0,0,1,0,0,1,0,0,0,0,1,0,1,1,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,1,1,0,0,0,1,1,1,1,1,0,0,1,1,1,0,1,1,1,1,0,1,0,0,1,1],[0,0,1,1,0,1,0,1,0,0,1,1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,1,0,0,0,0,1],[0,0,0,0,1,1,0,0,0,1,0,1,1,0,1,0,0,0,1,1,0,1,1,0,0,1,0,1,0,0,0,0,1,1,0,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,0,1,1,0,0,1]],Dm=[6,7,6,6,6,6,7,7,6,5,3,6,3,7,5,2,5,1,5,5,7,6,6,5,4,9,9,10,9,9,9,10,3,3,3,4,5,2,4,3,4,1,4,1,5,2,3,1,6,6,7,2,2,6,2,2],Um=[3,3,3,3,3,3,3,1,3,0,0,1,0,0,0,0,0,0,1,2,2,2,2,0,0,3,1,3,1,0,0,0,1,1,1,2,1,0,2,1,2,2,1,2,1,1,1,2,0,2,2,2,0,0,1,3,2],Nm=[0,4,4,0,1,4,4,3,0,4,4,4,4,4,4,4,4,4,0,3,4,4,4,0,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,4,4,4,4,4,4,3,4,4,4,4,4,4,0,3,4,4,4],Im={"0.0":{perfect:1,distinct:.932},"0.1":{perfect:.863,distinct:.975,recall:.03,grammar:.052,sense:.044},"0.2":{perfect:.795,distinct:.978,recall:.036,grammar:.092,sense:.068}},Om=[[[56,56,56],[45,46]],[[45,56,56],[25,26,27,28,29,30,31]],[[30,45,56],[2,3,5,7]],[[7,30,56],[32,34,35]],[[32,7,30],[53]],[[53,32,56],[48,49,50]],[[48,53,56],[45]],[[45,48,56],[20,22]],[[20,45,56],[45,46,47]],[[45,20,56],[10,12,17]],[[17,45,56],[38,41,43]],[[43,17,56],[54]],[[54,43,56],[45]],[[45,54,56],[7]],[[7,45,56],[32,34,35,51]],[[51,7,56],[52]],[[52,51,17],[17]],[[17,52,56],[55]],[[46,56,56],[25,26,27,28,29,30,31]],[[25,46,56],[0,1,6,7,8]],[[0,25,56],[34,36]],[[34,0,56],[53]],[[53,34,0],[48,50]],[[45,48,0],[20,21]],[[21,45,56],[45,46,47]],[[45,21,0],[11,13,16]],[[11,45,56],[38,41]],[[38,11,56],[54]],[[54,38,56],[45]],[[45,54,0],[0]],[[0,45,48],[34,36,51]],[[51,0,56],[52]],[[52,51,48],[11]],[[11,52,56],[55]],[[28,46,56],[1,2,4,6,8]],[[6,28,56],[33,34,35]],[[35,6,56],[53]],[[53,35,6],[48,49,50]],[[45,48,6],[18]],[[18,45,48],[45,46,47]],[[47,18,56],[9,10,13,14]],[[13,47,56],[39,40]],[[40,13,56],[54]],[[54,40,56],[45]],[[45,54,6],[6]],[[6,45,56],[33,34,35,51]],[[51,6,56],[52]],[[52,51,13],[13]],[[13,52,56],[55]],[[29,46,56],[0,2,6]],[[0,29,29],[34,36]],[[36,0,29],[53]],[[53,36,0],[48,50]],[[47,20,56],[10,12,17]],[[10,47,56],[38,43]],[[43,10,56],[54]],[[0,45,10],[34,36,51]],[[52,51,10],[10]],[[10,52,56],[55]],[[29,45,56],[0,2,6]],[[6,29,56],[33,34,35]],[[33,6,29],[53]],[[53,33,6],[48,49,50]],[[50,53,56],[45]],[[45,50,6],[24]],[[24,45,56],[45,46,47]],[[47,24,56],[10,15,17]],[[38,10,56],[54]],[[35,6,10],[55]],[[28,45,56],[1,2,4,6,8]],[[8,28,56],[35,36]],[[36,8,56],[53]],[[53,36,8],[48,49,50]],[[49,53,56],[45]],[[45,49,8],[24]],[[45,54,8],[8]],[[8,45,10],[35,36,51]],[[36,8,10],[55]],[[2,28,56],[34,35,37]],[[35,2,56],[53]],[[53,35,2],[48,49,50]],[[45,49,2],[18]],[[18,45,53],[45,46,47]],[[45,18,2],[9,10,13,14]],[[9,45,56],[40,42]],[[42,9,56],[54]],[[54,42,56],[45]],[[45,54,2],[2]],[[2,45,56],[34,35,37,51]],[[35,2,9],[55]],[[5,30,56],[34,36,37]],[[34,5,30],[53]],[[53,34,5],[48,49,50]],[[45,48,5],[19,20]],[[45,20,5],[10,12,17]],[[12,45,56],[38,40]],[[38,12,56],[54]],[[45,54,5],[5]],[[5,45,56],[34,36,37,51]],[[51,5,56],[52]],[[52,51,12],[12]],[[12,52,56],[55]],[[1,28,56],[32,33,36]],[[32,1,56],[53]],[[53,32,1],[48,50]],[[45,48,1],[21,23]],[[46,21,56],[13]],[[13,46,56],[39,40]],[[45,54,1],[1]],[[1,45,56],[32,33,36,51]],[[51,1,56],[52]],[[34,2,56],[53]],[[53,34,2],[48,49,50]],[[46,18,56],[9,10,13,14]],[[39,13,56],[54]],[[54,39,56],[45]],[[34,2,13],[55]],[[31,45,56],[0,4,5]],[[0,31,31],[34,36]],[[34,0,31],[53]],[[47,21,56],[11,13,16]],[[11,47,56],[38,41]],[[41,11,56],[54]],[[54,41,56],[45]],[[34,0,48],[55]],[[45,50,2],[20,21]],[[45,21,2],[11,13,16]],[[16,45,56],[41,42]],[[41,16,56],[54]],[[34,2,16],[55]],[[27,45,56],[1,3,4,7]],[[7,27,27],[32,34,35]],[[34,7,56],[53]],[[53,34,27],[48,49,50]],[[45,48,27],[20,22]],[[12,47,56],[38,40]],[[40,12,56],[54]],[[45,54,27],[7]],[[7,45,27],[32,34,35,51]],[[26,46,56],[3,5,8]],[[8,26,56],[35,36]],[[35,8,56],[53]],[[53,35,8],[48,49,50]],[[45,50,8],[21,24]],[[16,47,56],[41,42]],[[42,16,56],[54]],[[8,45,16],[35,36,51]],[[51,8,56],[52]],[[52,51,16],[16]],[[16,52,56],[55]],[[30,46,56],[2,3,5,7]],[[3,30,30],[32,37]],[[37,3,30],[53]],[[53,37,3],[48,49,50]],[[45,49,3],[22,24]],[[22,45,56],[45,46,47]],[[45,22,3],[11,12,14]],[[45,54,3],[3]],[[3,45,12],[32,37,51]],[[51,3,56],[52]],[[23,45,48],[45,46,47]],[[46,23,56],[9,17]],[[17,46,56],[38,41,43]],[[41,17,56],[54]],[[36,1,17],[55]],[[45,49,6],[18,24]],[[45,18,6],[9,10,13,14]],[[35,6,9],[55]],[[27,46,56],[1,3,4,7]],[[3,27,56],[32,37]],[[32,3,56],[53]],[[53,32,3],[48,49,50]],[[45,50,3],[24]],[[46,24,56],[10,15,17]],[[10,46,56],[38,43]],[[3,45,10],[32,37,51]],[[34,0,29],[53]],[[45,50,0],[20,21]],[[17,47,56],[38,41,43]],[[0,45,17],[34,36,51]],[[34,0,17],[55]],[[45,48,8],[21]],[[45,21,8],[11,13,16]],[[13,45,56],[39,40]],[[8,45,13],[35,36,51]],[[36,8,13],[55]],[[26,45,56],[3,5,8]],[[1,25,56],[32,33,36]],[[33,1,56],[53]],[[53,33,1],[48,50]],[[9,46,56],[40,42]],[[33,1,9],[55]],[[2,30,56],[34,35,37]],[[35,2,30],[53]],[[45,48,2],[18,20,21]],[[51,2,56],[52]],[[4,27,46],[32,33,35]],[[35,4,56],[53]],[[53,35,4],[48,49,50]],[[45,49,4],[18,22]],[[47,22,56],[11,12,14]],[[14,47,56],[38,39]],[[38,14,56],[54]],[[45,54,4],[4]],[[4,45,45],[32,33,35,51]],[[51,4,56],[52]],[[52,51,14],[14]],[[14,52,56],[55]],[[37,3,10],[55]],[[2,29,56],[34,35,37]],[[34,2,29],[53]],[[37,2,48],[55]],[[1,27,56],[32,33,36]],[[36,1,56],[53]],[[53,36,1],[48,50]],[[40,9,56],[54]],[[52,51,9],[9]],[[9,52,56],[55]],[[35,7,30],[53]],[[53,35,56],[48,49,50]],[[45,50,56],[20]],[[46,20,56],[10,17]],[[4,28,28],[32,33,35]],[[33,4,56],[53]],[[53,33,4],[48,49,50]],[[45,48,4],[18,19,22]],[[5,26,56],[34,36,37]],[[36,5,56],[53]],[[53,36,5],[48,49,50]],[[45,50,5],[19,20,24]],[[34,5,10],[55]],[[25,45,56],[0,1,6,7,8]],[[45,50,1],[21,23]],[[33,1,13],[55]],[[34,6,29],[53]],[[53,34,6],[48,49,50]],[[33,6,10],[55]],[[6,25,56],[33,34,35]],[[34,6,56],[53]],[[37,5,30],[53]],[[53,37,5],[48,49,50]],[[5,31,56],[34,36,37]],[[36,5,31],[53]],[[45,49,5],[24]],[[36,5,17],[55]],[[19,45,5],[45,46,47]],[[46,19,56],[9,14]],[[14,46,56],[38,39]],[[39,14,56],[54]],[[34,5,31],[53]],[[45,19,5],[9,14,16]],[[36,0,56],[53]],[[38,17,56],[54]],[[46,22,56],[14]],[[37,2,30],[53]],[[53,37,2],[48,49,50]],[[45,20,2],[10,12,17]],[[34,2,12],[55]],[[8,25,56],[35,36]],[[31,46,56],[0,4,5]],[[4,31,46],[32,33,35]],[[33,4,31],[53]],[[0,45,13],[34,36,51]],[[45,24,5],[10,15,17]],[[10,45,56],[38,43]],[[37,5,10],[55]],[[35,2,29],[53]],[[37,5,56],[53]],[[14,45,56],[38,39]],[[32,4,56],[53]],[[53,32,4],[48,49,50]],[[8,45,53],[35,36,51]],[[36,8,53],[55]],[[35,8,13],[55]],[[37,3,56],[53]],[[23,45,53],[45,46,47]],[[47,23,56],[9,12,17]],[[32,1,17],[55]],[[8,45,48],[35,36,51]],[[35,8,48],[55]],[[32,4,31],[53]],[[45,50,4],[19]],[[19,45,4],[45,46,47]],[[4,31,45],[32,33,35]],[[37,2,29],[53]],[[0,45,16],[34,36,51]],[[33,6,56],[53]],[[35,4,10],[55]],[[36,1,13],[55]],[[35,8,10],[55]],[[37,5,31],[53]],[[0,45,12],[34,36,51]],[[45,20,0],[10,12,17]],[[36,0,12],[55]],[[7,25,25],[32,34,35]],[[53,34,25],[48,49,50]],[[45,49,25],[22]],[[45,54,25],[7]],[[7,45,25],[32,34,35,51]],[[8,45,17],[35,36,51]],[[35,8,17],[55]],[[15,46,56],[40,44]],[[44,15,56],[54]],[[54,44,56],[45]],[[52,51,15],[15]],[[15,52,56],[55]],[[37,2,56],[53]],[[35,4,31],[53]],[[45,22,4],[11,12,14]],[[33,4,14],[55]],[[3,26,56],[32,37]],[[45,24,3],[10,15,17]],[[3,45,17],[32,37,51]],[[36,0,16],[55]],[[34,7,30],[53]],[[53,34,56],[48,49,50]],[[36,5,10],[55]],[[45,24,8],[10,15,17]],[[4,27,45],[32,33,35]],[[15,47,56],[40,44]],[[34,5,15],[55]],[[45,18,4],[9,10,13,14]],[[34,5,56],[53]],[[37,2,10],[55]],[[15,45,56],[40,44]],[[35,7,56],[53]],[[53,35,27],[48,49,50]],[[45,50,27],[20]],[[32,7,17],[55]],[[8,45,15],[35,36,51]],[[33,6,13],[55]],[[35,6,29],[53]],[[32,3,10],[55]],[[32,3,30],[53]],[[3,45,15],[32,37,51]],[[33,6,15],[55]],[[45,49,27],[22]],[[32,7,14],[55]],[[47,19,56],[9,14,16]],[[36,5,14],[55]],[[40,15,56],[54]],[[35,8,15],[55]],[[35,7,10],[55]],[[37,3,17],[55]],[[32,3,15],[55]],[[33,6,14],[55]],[[36,8,15],[55]],[[45,19,4],[9,14,16]],[[34,6,10],[55]],[[45,50,25],[20]],[[32,7,12],[55]],[[34,0,13],[55]],[[32,7,56],[53]],[[53,32,25],[48,49,50]],[[45,48,25],[20,22]],[[45,22,25],[11,12,14]],[[45,21,1],[11,13,16]],[[32,1,16],[55]],[[36,0,13],[55]],[[53,32,27],[48,49,50]],[[34,7,17],[55]],[[35,8,16],[55]],[[45,48,3],[22]],[[3,45,14],[32,37,51]],[[0,45,53],[34,36,51]],[[52,51,53],[11]],[[35,8,53],[55]],[[45,23,1],[9,12,17]],[[36,1,12],[55]],[[34,0,10],[55]],[[34,2,48],[55]],[[34,2,30],[53]],[[35,2,14],[55]],[[33,4,9],[55]],[[37,2,17],[55]],[[34,5,17],[55]],[[45,49,56],[22]],[[34,7,14],[55]],[[36,8,17],[55]],[[32,4,14],[55]],[[35,4,12],[55]],[[34,6,13],[55]],[[35,2,17],[55]],[[32,3,12],[55]],[[36,0,53],[55]],[[37,5,12],[55]],[[32,3,17],[55]],[[37,3,14],[55]],[[45,20,27],[10,12,17]],[[9,47,56],[40,42]],[[32,1,13],[55]],[[32,3,14],[55]],[[36,0,31],[53]],[[33,6,9],[55]],[[37,3,15],[55]],[[34,0,16],[55]],[[36,1,9],[55]],[[45,20,25],[10,12,17]],[[35,4,16],[55]],[[45,24,6],[10,15,17]],[[3,45,53],[32,37,51]],[[37,3,53],[55]],[[35,4,9],[55]],[[36,0,10],[55]],[[53,35,25],[48,49,50]],[[36,0,48],[55]],[[33,4,12],[55]],[[35,2,16],[55]],[[34,0,12],[55]],[[35,7,12],[55]],[[35,4,14],[55]],[[35,2,53],[55]],[[34,2,14],[55]],[[37,5,9],[55]],[[35,7,53],[55]],[[33,1,12],[55]],[[37,5,14],[55]],[[34,6,17],[55]],[[33,1,17],[55]],[[34,2,17],[55]],[[37,5,17],[55]],[[37,2,16],[55]],[[36,5,30],[53]],[[34,5,14],[55]],[[35,7,48],[55]],[[32,1,12],[55]],[[36,0,17],[55]],[[45,22,56],[11,12,14]],[[35,6,13],[55]],[[32,7,48],[55]],[[35,2,10],[55]],[[36,8,48],[55]],[[34,6,15],[55]],[[35,6,14],[55]],[[34,6,9],[55]],[[32,1,53],[55]],[[45,22,27],[11,12,14]],[[35,6,17],[55]],[[35,6,15],[55]],[[35,2,13],[55]],[[3,45,48],[32,37,51]],[[32,4,9],[55]],[[33,4,53],[55]],[[34,2,9],[55]],[[35,4,48],[55]],[[37,2,53],[55]],[[32,1,9],[55]],[[37,3,12],[55]],[[34,2,10],[55]],[[35,7,14],[55]],[[36,5,12],[55]],[[32,7,10],[55]],[[34,7,53],[55]],[[36,5,16],[55]],[[33,4,13],[55]],[[33,1,16],[55]],[[37,2,13],[55]],[[34,5,12],[55]],[[32,4,12],[55]],[[33,6,17],[55]],[[34,5,9],[55]],[[34,7,12],[55]],[[35,4,13],[55]],[[32,4,10],[55]],[[35,7,17],[55]],[[34,0,53],[55]],[[36,5,15],[55]],[[32,1,48],[55]],[[36,5,9],[55]],[[32,3,53],[55]],[[34,5,16],[55]],[[36,8,16],[55]],[[37,5,16],[55]],[[34,7,10],[55]],[[33,4,10],[55]],[[33,4,16],[55]],[[32,4,13],[55]],[[37,2,9],[55]],[[35,2,12],[55]],[[32,4,16],[55]],[[32,7,53],[55]],[[37,2,14],[55]],[[37,5,15],[55]],[[34,2,53],[55]],[[33,1,53],[55]],[[32,3,48],[55]],[[37,2,12],[55]],[[37,3,48],[55]],[[35,4,53],[55]],[[34,7,48],[55]],[[33,4,48],[55]],[[34,6,14],[55]],[[36,1,16],[55]],[[36,1,48],[55]],[[36,1,53],[55]],[[35,2,48],[55]],[[32,4,48],[55]],[[33,1,48],[55]],[[32,4,53],[55]]],Fm={cw:bm,lang:Sm,vocab:Em,H:wm,e:Tm,C:Am,E:Cm,W1:Rm,th:Pm,W2:Lm,c:Dm,K:Um,Q:Nm,report:Im,contexts:Om},km="tiny",Bm=["moon","fox","sings","."],zm=4,Hm=4,Gm=[0,0,1,3],Vm=[4,4,4,4,4],Wm=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],Xm=[2,2,2],$m=[[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]]],qm=[2,1,1,2],Ym=[[1,1,1,1],[1,1,1,1],[0,0,0,0],[0,1,0,0],[0,0,0,1],[0,1,1,1]],jm=[[1,0,0,1],[0,0,1,1],[0,0,1,1],[0,1,0,1],[0,0,1,1],[0,1,1,1]],Km=[2,2,1,0],xo={lang:km,vocab:Bm,H:zm,C:Hm,K:Gm,Q:Vm,contexts:Wm,e:Xm,E:$m,th:qm,W1:Ym,W2:jm,c:Km},Zm="tiny",Jm="lock",Qm=["moon","fox","sings","."],t2=4,e2=4,n2=[0,0,1,3],i2=[4,4,4,4,4],s2=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],r2=2,o2=[[0,1],[1,0],[1,1],[0,0],[0,0]],a2=[[2,1,2,1],[0,1,2,2],[1,0,0,0],[0,0,0,0],[0,0,0,0],[1,1,0,1]],l2=[[1,0,0,0],[0,2,1,0],[0,0,1,2],[1,0,0,0]],kn={lang:Zm,kind:Jm,vocab:Qm,H:t2,C:e2,K:n2,Q:i2,contexts:s2,e:r2,E:o2,W1:a2,W2:l2},c2="lock",h2="voice-gloomy",u2="gloomy",d2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],f2=20,p2=9,m2=4,g2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],_2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],v2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],x2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],M2=[[0,1,0,0,1,0,1,2,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,0,1,0,0,0,0,2,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,1,0,0,0,0,0,0,2,2],[0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,1,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0],[0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,2,2,0,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,1,1,0,0,0,0],[0,2,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,2,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,1,0,0,0],[2,0,1,2,0,1,0,0,2,2,2,0,0,0,0,1,1,1,1,1,1,0,1,0,1,0,0,0],[1,0,1,0,0,1,0,1,2,2,2,1,1,1,1,1,1,1,1,1,2,2,2,2,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,0,0,0,0,0],[1,0,2,2,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0]],y2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],b2=[[[28,28,28],[0]],[[0,28,28],[8,9,10]],[[9,0,28],[15,16,17,19]],[[16,9,28],[23]],[[23,16,28],[26]],[[26,23,28],[2]],[[2,26,28],[3,11,12,13,14]],[[3,2,16],[20,22]],[[20,3,3],[7]],[[7,20,28],[26]],[[26,7,3],[0]],[[0,26,16],[8,9,10]],[[8,0,3],[12,14]],[[12,8,3],[21]],[[21,12,12],[26]],[[26,21,12],[5]],[[5,26,28],[0]],[[0,5,16],[16]],[[16,0,12],[23]],[[23,16,12],[27]],[[14,8,3],[21,22]],[[22,14,14],[26]],[[26,22,14],[5]],[[16,0,14],[23]],[[23,16,14],[27]],[[21,14,14],[26]],[[26,21,14],[5]],[[10,0,3],[11,13]],[[13,10,3],[21,23]],[[23,13,13],[26]],[[26,23,13],[5]],[[16,0,13],[23]],[[23,16,13],[27]],[[21,13,13],[26]],[[26,21,13],[5]],[[11,10,3],[21]],[[21,11,11],[26]],[[26,21,11],[5]],[[16,0,11],[23]],[[23,16,11],[27]],[[9,0,3],[11,14]],[[11,9,3],[21]],[[14,9,3],[21,22]],[[22,3,3],[7]],[[7,22,28],[26]],[[11,2,28],[20]],[[20,11,11],[7]],[[26,7,11],[0]],[[8,0,11],[12,14]],[[12,8,11],[21,24]],[[24,12,12],[26]],[[26,24,12],[5]],[[14,8,11],[21,22]],[[10,0,11],[11,13]],[[13,10,11],[21,23]],[[11,10,11],[21]],[[9,0,11],[11,14]],[[11,9,11],[21]],[[14,9,11],[21,22]],[[12,2,28],[20]],[[20,12,12],[7]],[[26,7,12],[0]],[[8,0,12],[12,14]],[[12,8,12],[21]],[[14,8,12],[21,22]],[[10,0,12],[11,13]],[[13,10,12],[21,23]],[[11,10,12],[21]],[[9,0,12],[11,14]],[[11,9,12],[21]],[[14,9,12],[21,22]],[[13,2,28],[20]],[[20,13,13],[7]],[[26,7,13],[0]],[[8,0,13],[12,14]],[[12,8,13],[21,24]],[[14,8,13],[21,22]],[[10,0,13],[11,13]],[[13,10,13],[21,23]],[[11,10,13],[21,24]],[[24,11,11],[26]],[[26,24,11],[5]],[[9,0,13],[11,14]],[[11,9,13],[21,24]],[[14,9,13],[21,22]],[[14,2,28],[20]],[[20,14,14],[7]],[[26,7,14],[0]],[[8,0,14],[12,14]],[[12,8,14],[21]],[[14,8,14],[21,22]],[[10,0,14],[11,13]],[[13,10,14],[21,23]],[[11,10,14],[21]],[[9,0,14],[11,14]],[[11,9,14],[21]],[[14,9,14],[21,22]],[[10,0,28],[15,16,17,18]],[[16,10,28],[23]],[[17,9,28],[23]],[[23,17,28],[26]],[[3,2,17],[20,22]],[[0,26,17],[8,9,10]],[[0,5,17],[17]],[[17,0,12],[23]],[[23,17,12],[27]],[[17,0,14],[23]],[[23,17,14],[27]],[[17,0,13],[23]],[[23,17,13],[27]],[[17,0,11],[23]],[[23,17,11],[27]],[[17,10,28],[23]],[[8,0,28],[15,18,19]],[[15,8,28],[22]],[[22,15,28],[26]],[[26,22,28],[2]],[[3,2,15],[20]],[[0,26,15],[8,9,10]],[[0,5,15],[15]],[[15,0,12],[22,23]],[[22,15,12],[27]],[[23,15,12],[27]],[[15,0,14],[22,23]],[[22,15,14],[27]],[[23,15,14],[27]],[[15,0,13],[22,23]],[[22,15,13],[27]],[[23,15,13],[27]],[[15,0,11],[22,23]],[[22,15,11],[27]],[[23,15,11],[27]],[[15,9,28],[22]],[[15,10,28],[23]],[[23,15,28],[26]],[[18,8,28],[22]],[[22,18,28],[26]],[[3,2,18],[20]],[[0,26,18],[8,9,10]],[[0,5,18],[18]],[[18,0,12],[22]],[[22,18,12],[27]],[[18,0,14],[22]],[[22,18,14],[27]],[[18,0,13],[22]],[[22,18,13],[27]],[[18,0,11],[22]],[[22,18,11],[27]],[[18,10,28],[22]],[[19,9,28],[22]],[[22,19,28],[26]],[[3,2,19],[20,24]],[[0,26,19],[8,9,10]],[[0,5,19],[19]],[[19,0,12],[22]],[[22,19,12],[27]],[[19,0,14],[22]],[[22,19,14],[27]],[[19,0,13],[22]],[[22,19,13],[27]],[[19,0,11],[22]],[[22,19,11],[27]],[[24,3,3],[7]],[[7,24,28],[26]],[[19,8,28],[22]]],S2={kind:c2,lang:h2,voice:u2,vocab:d2,H:f2,e:p2,C:m2,K:g2,Q:_2,E:v2,W1:x2,W2:M2,teeth:y2,contexts:b2},E2="lock",w2="voice-silly",T2="silly",A2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],C2=20,R2=9,P2=4,L2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],D2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],U2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],N2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],I2=[[0,0,0,0,2,2,1,2,2,0,0,1,1,0,1,1,1,1,1,1,0,0,0,2,0,0,2,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,1,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,2,0,0,0,2,0,0,0],[2,2,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,1,1,2,2,2,0,2,2,0,0],[0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,1,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,0,0,0,1,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,0,0,0,0,1,1],[0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,2,2,1,0],[1,1,0,1,0,0,0,0,0,1,1,1,1,1,1,0,2,0,0,0,1,1,1,0,1,1,0,2],[0,1,0,0,0,2,0,0,2,0,0,1,1,0,0,0,0,1,1,1,0,0,0,2,0,0,0,0],[0,0,0,1,2,0,0,1,0,2,2,0,0,0,0,2,2,2,0,0,0,2,0,0,0,2,0,0],[1,0,1,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,2,2,0,0,2,0,1],[0,1,2,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,0,1,1,0,0,0,0,0]],O2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],F2=[[[28,28,28],[6]],[[6,28,28],[20,21,22,24,25]],[[20,6,28],[4]],[[4,20,28],[0]],[[0,4,28],[15,16,17,18,19]],[[15,0,28],[26]],[[26,15,28],[1]],[[1,26,28],[9,10,11,12,13,14]],[[11,1,28],[26]],[[26,11,11],[6]],[[6,26,20],[20,24]],[[20,6,11],[7]],[[7,20,28],[26]],[[26,7,11],[0,2]],[[0,26,15],[15]],[[15,0,11],[27]],[[2,26,11],[3]],[[3,2,15],[27]],[[24,6,11],[1]],[[1,24,11],[11]],[[11,1,11],[7]],[[7,11,28],[26]],[[10,1,28],[11,12,13,14]],[[11,10,28],[26]],[[9,1,28],[11,12,14]],[[11,9,28],[26]],[[12,1,28],[26]],[[26,12,12],[6]],[[20,6,12],[7]],[[26,7,12],[0,2]],[[15,0,12],[27]],[[2,26,12],[3]],[[24,6,12],[1]],[[1,24,12],[12]],[[12,1,12],[7]],[[7,12,28],[26]],[[12,10,28],[26]],[[12,9,28],[26]],[[13,1,28],[26]],[[26,13,13],[6]],[[20,6,13],[7]],[[26,7,13],[0,2]],[[15,0,13],[27]],[[2,26,13],[3]],[[24,6,13],[1]],[[1,24,13],[13]],[[13,1,13],[7]],[[7,13,28],[26]],[[13,10,28],[26]],[[14,1,28],[26]],[[26,14,14],[6]],[[20,6,14],[7]],[[26,7,14],[0,2]],[[15,0,14],[27]],[[2,26,14],[3]],[[24,6,14],[1]],[[1,24,14],[14]],[[14,1,14],[7]],[[7,14,28],[26]],[[14,10,28],[26]],[[14,9,28],[26]],[[16,0,28],[26]],[[26,16,28],[1]],[[0,26,16],[16]],[[16,0,11],[27]],[[3,2,16],[27]],[[16,0,12],[27]],[[16,0,13],[27]],[[16,0,14],[27]],[[17,0,28],[26]],[[26,17,28],[1]],[[0,26,17],[17]],[[17,0,11],[27]],[[3,2,17],[27]],[[17,0,12],[27]],[[17,0,13],[27]],[[17,0,14],[27]],[[18,0,28],[26]],[[26,18,28],[1]],[[0,26,18],[18]],[[18,0,11],[27]],[[3,2,18],[27]],[[18,0,12],[27]],[[18,0,13],[27]],[[18,0,14],[27]],[[19,0,28],[26]],[[26,19,28],[1]],[[0,26,19],[19]],[[19,0,11],[27]],[[3,2,19],[27]],[[19,0,12],[27]],[[19,0,13],[27]],[[19,0,14],[27]],[[21,6,28],[4]],[[4,21,28],[0]],[[6,26,21],[21,25]],[[21,6,11],[7]],[[7,21,28],[26]],[[25,6,11],[1]],[[1,25,11],[11]],[[21,6,12],[7]],[[25,6,12],[1]],[[1,25,12],[12]],[[21,6,13],[7]],[[25,6,13],[1]],[[1,25,13],[13]],[[21,6,14],[7]],[[25,6,14],[1]],[[1,25,14],[14]],[[22,6,28],[4]],[[4,22,28],[0]],[[6,26,22],[22,24]],[[22,6,11],[7]],[[7,22,28],[26]],[[22,6,12],[7]],[[22,6,13],[7]],[[22,6,14],[7]],[[24,6,28],[0]],[[0,24,28],[15,17,18,19]],[[6,26,24],[24,25]],[[25,6,28],[0]],[[0,25,28],[15,17,18,19]],[[6,26,25],[24,25]]],k2={kind:E2,lang:w2,voice:T2,vocab:A2,H:C2,e:R2,C:P2,K:L2,Q:D2,E:U2,W1:N2,W2:I2,teeth:O2,contexts:F2},B2="lock",z2="voice-haiku",H2="haiku",G2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],V2=20,W2=9,X2=4,$2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],q2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],Y2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],j2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],K2=[[0,0,1,0,0,0,0,0,1,1,0,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,2,2],[0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,1,0],[0,0,0,0,0,2,0,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1],[0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,1,0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,2,0,2,0,0,0,0,1,1,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0],[2,0,2,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,2],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,2,1,0,2,0,0,0,2,2,2,2,1,1,1,1,1,0,0,0,0,0,0,1,0],[0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,1,1,0,0,2,2,2,0,0,0,1,0],[0,0,1,0,1,0,2,0,1,1,1,1,0,1,0,0,0,1,0,0,0,0,0,0,2,2,0,1],[0,0,0,0,1,0,0,1,0,0,2,0,0,0,0,2,0,0,1,1,0,0,0,2,0,0,1,0],[1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,1,1,1,0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1],[1,2,1,2,0,0,0,1,1,1,0,0,0,0,0,0,1,1,0,1,0,0,0,2,0,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],Z2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],J2=[[[28,28,28],[0,2,16,17]],[[0,28,28],[8,9,10]],[[9,0,28],[16,17]],[[16,9,28],[26]],[[26,16,28],[1,3]],[[1,26,28],[10,11,12,13,14]],[[11,1,28],[4]],[[4,11,16],[0]],[[0,4,16],[18,19]],[[18,0,11],[26]],[[26,18,11],[2,7]],[[2,26,11],[11]],[[11,2,11],[7]],[[7,11,28],[27]],[[7,26,28],[0]],[[0,7,18],[15,16,17]],[[16,0,11],[27]],[[17,0,11],[27]],[[15,0,11],[27]],[[19,0,11],[26]],[[26,19,11],[2]],[[3,26,16],[8,10,11,12,13,14]],[[11,3,3],[4]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,21,22]],[[21,5,11],[26]],[[26,21,11],[7]],[[0,7,16],[15,17]],[[22,5,11],[26]],[[26,22,11],[7]],[[20,5,11],[26]],[[26,20,11],[7]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[8,3,3],[11,12,14]],[[11,8,3],[5]],[[12,1,28],[4]],[[4,12,16],[0]],[[18,0,12],[26]],[[26,18,12],[2,7]],[[2,26,12],[12]],[[12,2,12],[7]],[[7,12,28],[27]],[[16,0,12],[27]],[[17,0,12],[27]],[[15,0,12],[27]],[[19,0,12],[26]],[[26,19,12],[2]],[[12,3,3],[4]],[[12,10,28],[5]],[[5,12,28],[20,21,22]],[[21,5,12],[26]],[[26,21,12],[7]],[[22,5,12],[26]],[[26,22,12],[7]],[[20,5,12],[26]],[[26,20,12],[7]],[[12,10,3],[5]],[[12,8,3],[5]],[[13,1,28],[4]],[[4,13,16],[0]],[[18,0,13],[26]],[[26,18,13],[2,7]],[[2,26,13],[13]],[[13,2,13],[7]],[[7,13,28],[27]],[[16,0,13],[27]],[[17,0,13],[27]],[[15,0,13],[27]],[[19,0,13],[26]],[[26,19,13],[2]],[[13,3,3],[4]],[[13,10,28],[5]],[[5,13,28],[20,21,22]],[[21,5,13],[26]],[[26,21,13],[7]],[[22,5,13],[26]],[[26,22,13],[7]],[[20,5,13],[26]],[[26,20,13],[7]],[[13,10,3],[5]],[[14,1,28],[4]],[[4,14,16],[0]],[[18,0,14],[26]],[[26,18,14],[2,7]],[[2,26,14],[14]],[[14,2,14],[7]],[[7,14,28],[27]],[[16,0,14],[27]],[[17,0,14],[27]],[[15,0,14],[27]],[[19,0,14],[26]],[[26,19,14],[2]],[[14,3,3],[4]],[[14,10,28],[5]],[[5,14,28],[20,21,22]],[[21,5,14],[26]],[[26,21,14],[7]],[[22,5,14],[26]],[[26,22,14],[7]],[[20,5,14],[26]],[[26,20,14],[7]],[[14,10,3],[5]],[[14,8,3],[5]],[[10,0,28],[16]],[[16,10,28],[26]],[[16,28,28],[23]],[[23,16,28],[7]],[[7,23,28],[26]],[[26,7,28],[1,3]],[[17,9,28],[26]],[[26,17,28],[1,3]],[[4,11,17],[0]],[[0,4,17],[18,19]],[[3,26,17],[8,10,11,12,13,14]],[[0,7,17],[15,16]],[[4,12,17],[0]],[[4,13,17],[0]],[[4,14,17],[0]],[[8,0,28],[17,18]],[[17,8,28],[26]],[[17,28,28],[23]],[[23,17,28],[7]],[[18,8,28],[26]],[[26,18,28],[1,3]],[[4,11,18],[0,8,9]],[[0,4,18],[18]],[[9,4,11],[16]],[[16,9,11],[26]],[[26,16,11],[2,7]],[[8,4,11],[17]],[[17,8,11],[26]],[[26,17,11],[2,7]],[[3,26,18],[8,10,11,12,13,14]],[[4,12,18],[0,8,9]],[[9,4,12],[16]],[[16,9,12],[26]],[[26,16,12],[2,7]],[[8,4,12],[17]],[[17,8,12],[26]],[[26,17,12],[2,7]],[[4,13,18],[0,8,9]],[[9,4,13],[16]],[[16,9,13],[26]],[[26,16,13],[2,7]],[[8,4,13],[17]],[[17,8,13],[26]],[[26,17,13],[2,7]],[[4,14,18],[0,8,9]],[[9,4,14],[16]],[[16,9,14],[26]],[[26,16,14],[2,7]],[[8,4,14],[17]],[[17,8,14],[26]],[[26,17,14],[2,7]],[[2,28,28],[15]],[[15,2,28],[7]],[[7,15,28],[26]],[[4,11,15],[0,8,9]],[[0,4,15],[18,19]],[[3,26,15],[8,10,11,12,13,14]],[[0,7,15],[15,17]],[[4,12,15],[0,8,9]],[[4,13,15],[0,8,9]],[[4,14,15],[0,8,9]]],Q2={kind:B2,lang:z2,voice:H2,vocab:G2,H:V2,e:W2,C:X2,K:$2,Q:q2,E:Y2,W1:j2,W2:K2,teeth:Z2,contexts:J2},tg="lock",eg="voice-lullaby",ng="lullaby",ig=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],sg=20,rg=9,og=4,ag=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],lg=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],cg=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],hg=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],ug=[[0,0,0,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1,2,0],[1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0],[0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0],[1,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,1,0,1,0,0,0,0,2],[2,2,0,2,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,2,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,1,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,0,0,0,0,0,0],[0,0,0,0,2,0,2,0,2,2,0,1,1,1,1,0,0,0,0,0,0,0,0,0,2,2,1,0],[1,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,1,0,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,2,1,1,1,1,2,2,2,2,2,1,0,0,0,0,0,1,0],[1,1,1,1,0,2,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,2,0,2,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,2,0,0,0,0],[1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0]],dg=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],fg=[[[28,28,28],[0]],[[0,28,28],[15,16,17,18,19]],[[15,0,28],[22,23]],[[22,15,28],[26]],[[26,22,28],[1,3]],[[1,26,28],[10]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,22,24]],[[20,5,11],[26]],[[26,20,11],[0]],[[0,26,15],[10]],[[10,0,11],[11]],[[11,10,11],[21]],[[21,11,11],[26]],[[26,21,11],[7]],[[7,26,28],[0,2]],[[0,7,15],[15]],[[15,0,11],[21]],[[21,15,11],[27]],[[2,7,11],[3]],[[3,2,15],[20]],[[20,3,3],[27]],[[22,5,11],[26]],[[26,22,11],[0]],[[24,5,11],[26]],[[26,24,11],[0]],[[12,10,28],[5]],[[5,12,28],[20,22,24]],[[20,5,12],[26]],[[26,20,12],[0]],[[10,0,12],[12]],[[12,10,12],[21]],[[21,12,12],[26]],[[26,21,12],[7]],[[15,0,12],[21]],[[21,15,12],[27]],[[2,7,12],[3]],[[22,5,12],[26]],[[26,22,12],[0]],[[24,5,12],[26]],[[26,24,12],[0]],[[13,10,28],[5]],[[5,13,28],[20,22,24]],[[20,5,13],[26]],[[26,20,13],[0]],[[10,0,13],[13]],[[13,10,13],[21]],[[21,13,13],[26]],[[26,21,13],[7]],[[15,0,13],[21]],[[21,15,13],[27]],[[2,7,13],[3]],[[22,5,13],[26]],[[26,22,13],[0]],[[24,5,13],[26]],[[26,24,13],[0]],[[14,10,28],[5]],[[5,14,28],[20,22,24]],[[20,5,14],[26]],[[26,20,14],[0]],[[10,0,14],[14]],[[14,10,14],[21]],[[21,14,14],[26]],[[26,21,14],[7]],[[15,0,14],[21]],[[21,15,14],[27]],[[2,7,14],[3]],[[22,5,14],[26]],[[26,22,14],[0]],[[24,5,14],[26]],[[26,24,14],[0]],[[3,26,15],[10]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[12,10,3],[5]],[[13,10,3],[5]],[[14,10,3],[5]],[[23,15,28],[26]],[[26,23,28],[1,3]],[[16,0,28],[20,23]],[[23,16,28],[26]],[[0,26,16],[10]],[[0,7,16],[16]],[[16,0,11],[21]],[[21,16,11],[27]],[[3,2,16],[20]],[[16,0,12],[21]],[[21,16,12],[27]],[[16,0,13],[21]],[[21,16,13],[27]],[[16,0,14],[21]],[[21,16,14],[27]],[[3,26,16],[10]],[[20,16,28],[26]],[[26,20,28],[1,3]],[[17,0,28],[22,23]],[[23,17,28],[26]],[[0,26,17],[10]],[[0,7,17],[17]],[[17,0,11],[21]],[[21,17,11],[27]],[[3,2,17],[20]],[[17,0,12],[21]],[[21,17,12],[27]],[[17,0,13],[21]],[[21,17,13],[27]],[[17,0,14],[21]],[[21,17,14],[27]],[[3,26,17],[10]],[[22,17,28],[26]],[[18,0,28],[22]],[[22,18,28],[26]],[[0,26,18],[10]],[[0,7,18],[18]],[[18,0,11],[21]],[[21,18,11],[27]],[[3,2,18],[20]],[[18,0,12],[21]],[[21,18,12],[27]],[[18,0,13],[21]],[[21,18,13],[27]],[[18,0,14],[21]],[[21,18,14],[27]],[[3,26,18],[10]],[[19,0,28],[20,22]],[[22,19,28],[26]],[[0,26,19],[10]],[[0,7,19],[19]],[[19,0,11],[21]],[[21,19,11],[27]],[[3,2,19],[20]],[[19,0,12],[21]],[[21,19,12],[27]],[[19,0,13],[21]],[[21,19,13],[27]],[[19,0,14],[21]],[[21,19,14],[27]],[[3,26,19],[10]],[[20,19,28],[26]]],pg={kind:tg,lang:eg,voice:ng,vocab:ig,H:sg,e:rg,C:og,K:ag,Q:lg,E:cg,W1:hg,W2:ug,teeth:dg,contexts:fg},mg="lock",gg="real28",_g=["and","is","the","this","i","that","it","of","not","all","what","love","for","but","know","was","life","day","world","god","death","night","soul","time","king","heart","face","."],vg=20,xg=9,Mg=4,yg=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],bg=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],Sg=[[0,1,1,0,1,1,1,0,1],[0,1,0,1,0,1,1,0,0],[0,0,0,1,1,1,0,0,0],[1,1,1,0,1,1,1,1,0],[1,1,0,0,1,1,0,0,0],[1,1,1,1,1,1,1,0,0],[1,1,1,0,1,1,0,0,0],[0,1,0,1,1,1,1,0,1],[0,1,0,0,1,1,1,1,1],[1,0,0,0,0,1,1,1,0],[0,0,0,0,1,1,1,1,0],[0,0,0,0,0,1,0,1,0],[0,0,0,0,1,1,1,0,1],[1,0,1,1,1,1,1,0,1],[1,0,0,0,0,1,1,0,1],[1,1,0,0,1,1,1,0,1],[1,0,0,1,1,0,0,0,0],[1,1,0,1,0,0,0,0,1],[1,1,0,1,1,1,0,1,1],[1,0,0,0,0,0,0,1,0],[1,1,1,0,0,0,1,1,1],[0,0,0,0,0,0,1,0,1],[0,0,1,0,0,1,0,1,0],[1,1,1,0,0,0,0,0,1],[0,1,1,0,0,1,0,1,0],[1,0,1,1,0,1,0,1,1],[0,1,1,1,1,0,0,0,1],[0,1,1,0,1,0,0,1,0],[0,0,1,0,0,1,1,0,1]],Eg=[[0,2,0,1,0,0,0,1,0,0,2,2,0,1,0,2,0,1,0,0],[0,2,0,0,0,0,1,2,0,1,0,1,0,0,0,2,2,0,0,1],[0,0,1,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,1,0,0,0,0,1,1,0,0,2,0,1,1,0,1],[2,2,0,2,1,2,1,0,1,0,0,1,1,2,0,0,0,0,0,1],[2,0,2,2,2,2,0,0,0,0,2,2,0,2,0,0,0,2,2,0],[0,0,0,0,0,0,0,0,0,1,0,0,0,2,2,0,2,2,2,2],[0,1,1,1,0,0,0,0,0,0,0,2,1,2,1,0,2,1,0,0],[1,0,0,0,1,1,0,2,0,1,1,0,2,0,0,2,0,2,0,1],[0,0,0,0,2,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,2,0,0,0,0,2,0,0,0,0,1,2,1,0,0,2],[0,0,0,0,0,0,0,0,1,0,0,2,0,0,2,0,1,0,0,0],[0,0,0,0,0,1,1,0,0,2,0,0,0,0,1,0,0,0,0,1],[0,0,0,0,0,1,0,0,0,0,0,2,0,2,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,2,0,1,0,0,2,2,0,2,0,2],[0,0,0,0,1,0,2,0,0,2,0,0,0,0,2,0,0,0,0,2],[0,0,0,0,1,1,0,0,0,1,0,2,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],wg=[[1,0,0,1,0,1,0,0,1,0,0,0,1,0,0,2,0,0,2,0,1,0,0,2,2,2,2,0],[1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,1,1,1,0,1,1,1,1,0],[1,1,0,0,0,0,0,1,0,0,1,2,1,0,2,0,2,0,0,0,0,0,2,0,2,0,2,0],[0,1,0,0,1,0,1,0,1,0,0,0,1,0,1,1,0,2,0,2,0,2,2,0,2,2,0,1],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,1,1,1,0,0,0,0],[0,0,0,1,0,1,1,0,0,1,1,0,1,1,0,0,0,0,1,0,0,1,1,0,1,0,0,1],[0,1,0,1,0,0,0,0,1,0,0,1,0,2,0,0,1,1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,0,0,1,0,1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,1,1,0],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1,0],[1,1,1,0,0,1,0,1,1,1,0,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,0],[0,1,1,1,0,0,0,1,0,1,1,1,0,0,0,0,1,1,0,1,1,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,1,0,1,1,0],[1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,1,1,0,0,0,1,1,0,1],[1,1,0,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,0],[1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,1,1,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,1,0,0,0,0,2,0,0,1,1,1,0,1,1,1,1,1,1,1,1],[0,0,2,2,2,2,2,0,2,2,2,0,2,0,1,0,0,0,0,0,2,1,1,0,0,1,0,0],[0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,1,1,1,1,1,0,0,0,1,1,1,1,0]],Tg=[[[0,1,28],[2,3,4,5,7,9,10,12]],[[0,3,28],[2,3,4,5,7,9,10,12]],[[0,4,28],[2,3,4,5,7,9,10,12]],[[0,5,28],[2,3,4,5,7,9,10,12]],[[0,6,28],[2,3,4,5,7,9,10,12]],[[0,7,28],[2,3,4,5,7,9,10,12]],[[0,8,28],[2,3,4,5,7,9,10,12]],[[0,9,28],[2,3,4,5,7,9,10,12]],[[0,10,28],[2,3,4,5,7,9,10,12]],[[0,11,28],[2,3,4,5,7,9,10,12]],[[0,12,28],[2,3,4,5,7,9,10,12]],[[0,13,28],[2,3,4,5,7,9,10,12]],[[0,14,28],[2,3,4,5,7,9,10,12]],[[0,15,28],[2,3,4,5,7,9,10,12]],[[0,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,18,28],[2,3,4,5,7,9,10,12]],[[0,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,22,28],[2,3,4,5,7,9,10,12]],[[0,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,24,28],[2,3,4,5,7,9,10,12]],[[0,25,28],[2,3,4,5,7,9,10,12]],[[0,26,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,28,28],[2,3,4,5,7,9,10,12]],[[1,0,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,2,28],[2,3,5,6,8,11,16,20,27]],[[1,3,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,4,28],[2,3,5,8,27]],[[1,5,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,6,28],[2,3,5,8,27]],[[1,8,28],[2,3,5,6,8,11,16,20,27]],[[1,9,28],[2,3,5,6,8,11,16,20,27]],[[1,10,28],[2,3,5,6,8,11,16,20,27]],[[1,11,28],[2,3,5,6,8,11,16,20,27]],[[1,12,28],[2,3,5,6,8,11,16,20,27]],[[1,13,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,14,28],[2,3,5,6,8,11,16,20,27]],[[1,16,28],[2,3,5,6,8,11,16,20,27]],[[1,17,28],[2,3,5,8,27]],[[1,18,28],[2,3,5,6,8,11,16,20,27]],[[1,19,28],[2,3,5,6,8,11,16,20,27]],[[1,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,21,28],[2,3,5,6,8,11,16,20,27]],[[1,22,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,23,28],[2,3,5,8,27]],[[1,24,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,25,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,26,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,28,28],[2,3,4,5,6,8,9]],[[2,0,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,1,28],[17,18,19,21,22,23,24,25]],[[2,2,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,3,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,4,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,5,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,6,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,7,28],[17,18,19,21,22,23,24,25]],[[2,8,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,9,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,10,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,11,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,12,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,13,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,14,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,15,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,16,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,17,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,18,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,19,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,20,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,21,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,22,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,23,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,24,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,25,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,26,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,28,28],[11,16,17,18,19,21,22,23,24,25,26]],[[3,0,28],[1,2,4,15,18,27]],[[3,1,28],[1,2,4,15,18,27]],[[3,3,28],[1,2,4,15,18,27]],[[3,4,28],[1,2,4,15,18,27]],[[3,5,28],[1,2,4,15,18,27]],[[3,6,28],[1,2,4,15,18,27]],[[3,7,28],[1,2,4,15,18,27]],[[3,8,28],[1,2,4,15,18,27]],[[3,9,28],[1,2,4,15,18,27]],[[3,10,28],[1,2,4,15,18,27]],[[3,11,28],[1,2,4,15,18,27]],[[3,12,28],[1,2,27]],[[3,13,28],[1,2,4,15,18,27]],[[3,14,28],[1,2,27]],[[3,15,28],[1,2,4,15,18,27]],[[3,16,28],[1,2,4,15,18,27]],[[3,17,28],[1,2,4,15,18,27]],[[3,18,28],[1,2,4,15,18,27]],[[3,19,28],[1,2,4,15,18,27]],[[3,22,28],[1,2,4,15,18,27]],[[3,23,28],[1,2,4,15,18,27]],[[3,25,28],[1,2,4,15,18,27]],[[3,28,28],[1,2,4,15]],[[4,0,28],[11,14,15,27]],[[4,1,28],[11,14,15,27]],[[4,3,28],[11,14,15,27]],[[4,4,28],[11,14,15,27]],[[4,5,28],[11,14,15,27]],[[4,6,28],[11,14,15,27]],[[4,7,28],[11,14,15,27]],[[4,8,28],[11,14,15,27]],[[4,9,28],[11,14,15,27]],[[4,10,28],[11,14,15,27]],[[4,11,28],[11,14,15,27]],[[4,12,28],[11,14,15,27]],[[4,13,28],[11,14,15,27]],[[4,14,28],[11,14,15,27]],[[4,15,28],[11,14,15,27]],[[4,16,28],[11,14,15,27]],[[4,17,28],[11,14,15,27]],[[4,18,28],[11,14,15,27]],[[4,19,28],[11,14,15,27]],[[4,20,28],[11,14,15,27]],[[4,21,28],[11,14,15,27]],[[4,22,28],[11,14,15,27]],[[4,23,28],[11,14,15,27]],[[4,24,28],[11,14,15,27]],[[4,25,28],[11,14,15,27]],[[4,28,28],[11,14,15]],[[5,0,28],[1,2,4,6,7,9,15,27]],[[5,1,28],[1,2,4,6,7,9,15,27]],[[5,3,28],[1,2,4,6,7,9,15,27]],[[5,4,28],[1,2,4,6,7,9,15,27]],[[5,5,28],[1,2,4,6,7,9,15,27]],[[5,6,28],[1,2,4,6,7,9,15,27]],[[5,7,28],[1,2,4,6,7,9,15,27]],[[5,8,28],[1,2,4,6,7,9,15,27]],[[5,9,28],[1,2,4,6,7,9,15,27]],[[5,10,28],[1,2,4,6,7,9,15,27]],[[5,11,28],[1,2,4,6,7,9,15,27]],[[5,12,28],[1,2,4,6,7,9,15,27]],[[5,13,28],[1,2,4,6,7,9,15,27]],[[5,14,28],[1,2,4,6,7,9,15,27]],[[5,15,28],[1,2,4,6,7,9,15,27]],[[5,16,28],[1,2,4,6,7,9,15,27]],[[5,17,28],[1,2,4,6,7,9,15,27]],[[5,18,28],[1,2,4,6,7,9,15,27]],[[5,19,28],[1,2,4,6,7,9,15,27]],[[5,20,28],[1,2,4,6,7,9,15,27]],[[5,21,28],[1,2,4,6,7,9,15,27]],[[5,22,28],[1,2,4,6,7,9,15,27]],[[5,23,28],[1,2,4,6,7,9,15,27]],[[5,24,28],[1,2,4,6,7,9,15,27]],[[5,25,28],[1,2,4,6,7,9,15,27]],[[5,26,28],[1,2,4,6,7,9,15,27]],[[5,28,28],[1,2,4,6,7,9,15]],[[6,0,28],[1,15,27]],[[6,1,28],[1,15,27]],[[6,2,28],[1,15,27]],[[6,3,28],[1,15,27]],[[6,4,28],[1,15,27]],[[6,5,28],[1,15,27]],[[6,6,28],[1,15,27]],[[6,7,28],[1,15,27]],[[6,8,28],[1,15,27]],[[6,9,28],[1,15,27]],[[6,10,28],[1,15,27]],[[6,11,28],[1,15,27]],[[6,12,28],[1,15,27]],[[6,13,28],[1,15,27]],[[6,14,28],[1,15,27]],[[6,15,28],[1,15,27]],[[6,16,28],[1,15,27]],[[6,17,28],[1,15,27]],[[6,18,28],[1,15,27]],[[6,19,28],[1,15,27]],[[6,21,28],[1,15,27]],[[6,22,28],[1,15,27]],[[6,23,28],[1,15,27]],[[6,24,28],[1,15,27]],[[6,25,28],[1,15,27]],[[6,26,28],[1,15,27]],[[6,28,28],[1,15]],[[7,0,28],[2,3,5,9,11,16,19]],[[7,1,28],[2,3,5,9,11,16,19]],[[7,3,28],[2,3,5,9,11,16,19]],[[7,4,28],[2,3,5,9,11,16,19]],[[7,5,28],[2,3,5,9,11,16,19]],[[7,6,28],[2,3,5,9,11,16,19]],[[7,8,28],[2,3,5,9,11,16,19]],[[7,9,28],[2,3,5,9,11,16,19]],[[7,10,28],[2,3,5,9,11,16,19]],[[7,11,28],[2,3,5,9,11,16,19]],[[7,12,28],[2,3,5,9,11,16,19]],[[7,13,28],[2,3,5,9,11,16,19]],[[7,14,28],[2,3,5,9,11,16,19]],[[7,15,28],[2,3,5,9,11,16,19]],[[7,16,28],[2,3,5,9,11,16,17,19,20]],[[7,17,28],[2,3,5,9,11,16,17,19,20]],[[7,18,28],[2,3,5,9,11,16,19]],[[7,19,28],[2,3,5,9,11,16,17,19,20]],[[7,20,28],[2,3,5,9,11,16,17,19,20]],[[7,21,28],[2,3,5,9,11,16,17,19,20]],[[7,22,28],[2,3,5,9,11,16,19]],[[7,23,28],[2,3,5,9,11,16,17,19,20]],[[7,24,28],[2,3,5,9,11,16,19]],[[7,25,28],[2,3,5,9,11,16,19]],[[7,26,28],[2,3,5,9,11,16,17,19,20]],[[7,28,28],[2,3,5,9]],[[8,0,28],[2,3,4,7,10,12,27]],[[8,1,28],[2,3,4,5,7,9,10,12,27]],[[8,2,28],[2,3,4,7,10,12,27]],[[8,3,28],[2,3,4,7,10,12,27]],[[8,4,28],[2,3,4,7,10,12,27]],[[8,5,28],[2,3,4,7,10,12,27]],[[8,6,28],[2,3,4,7,10,12,27]],[[8,8,28],[2,3,4,7,10,12,27]],[[8,10,28],[2,3,4,7,10,12,27]],[[8,11,28],[2,3,4,5,7,9,10,12,27]],[[8,12,28],[2,10,27]],[[8,13,28],[2,3,4,7,10,12,27]],[[8,14,28],[2,10,27]],[[8,15,28],[2,3,4,7,10,12,27]],[[8,18,28],[2,3,4,7,10,12,27]],[[8,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,21,28],[1,2,10,27]],[[8,22,28],[2,3,4,5,7,9,10,12,27]],[[8,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,25,28],[2,3,4,5,7,9,10,12,27]],[[8,26,28],[1,2,3,4,6,7,8,10,12,20,27]],[[8,28,28],[2,3,4,5,7,9,10,12,27]],[[9,0,28],[1,2,5,27]],[[9,1,28],[2,3,5,27]],[[9,2,28],[2,3,5,27]],[[9,3,28],[1,2,5,27]],[[9,4,28],[2,3,5,27]],[[9,5,28],[1,2,3,4,5,12,27]],[[9,6,28],[2,3,5,12,27]],[[9,7,28],[2,3,5,27]],[[9,8,28],[2,5,27]],[[9,9,28],[2,3,5,27]],[[9,10,28],[2,3,5,27]],[[9,11,28],[2,3,5,27]],[[9,12,28],[2,3,5,27]],[[9,13,28],[1,2,3,4,5,12,27]],[[9,14,28],[2,3,5,27]],[[9,15,28],[2,5,27]],[[9,17,28],[2,3,5,27]],[[9,18,28],[2,3,5,27]],[[9,19,28],[2,3,5,27]],[[9,20,28],[1,2,3,4,5,12,27]],[[9,21,28],[2,3,5,27]],[[9,23,28],[2,3,5,12,27]],[[9,25,28],[1,2,3,4,5,12,27]],[[9,26,28],[1,2,3,4,5,12,27]],[[9,28,28],[1,2,3,4,5,12,27]],[[10,0,28],[1,2,4,6,7,10,15,27]],[[10,1,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,2,28],[1,2,4,6,7,10,15,27]],[[10,4,28],[1,2,4,6,7,10,15,27]],[[10,5,28],[1,2,4,6,7,10,15,27]],[[10,6,28],[1,2,4,6,7,10,15,27]],[[10,7,28],[1,2,4,6,7,10,15,27]],[[10,8,28],[1,2,4,6,7,10,15,27]],[[10,9,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,10,28],[1,2,4,6,7,10,15,27]],[[10,11,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,12,28],[1,2,4,6,7,10,15,27]],[[10,13,28],[1,2,4,6,7,10,15,27]],[[10,14,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,15,28],[1,2,4,6,7,10,15,27]],[[10,16,28],[1,2,4,6,7,10,15,27]],[[10,18,28],[1,2,4,6,7,10,15,27]],[[10,20,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,22,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,23,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,24,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,26,28],[1,2,4,6,7,10,15,27]],[[10,28,28],[1,2,4,7,15,23]],[[11,0,28],[0,1,7,27]],[[11,1,28],[27]],[[11,2,28],[7,27]],[[11,3,28],[0,1,7,27]],[[11,4,28],[27]],[[11,5,28],[0,1,7,27]],[[11,6,28],[0,27]],[[11,7,28],[27]],[[11,8,28],[7,27]],[[11,9,28],[7,27]],[[11,10,28],[7,27]],[[11,11,28],[7,27]],[[11,12,28],[7,27]],[[11,13,28],[0,1,7,27]],[[11,14,28],[7,27]],[[11,15,28],[7,27]],[[11,16,28],[7,27]],[[11,19,28],[7,27]],[[11,22,28],[0,1,7,27]],[[11,23,28],[0,27]],[[11,25,28],[0,1,7,27]],[[11,28,28],[0,1,7,27]],[[12,0,28],[2,3,4,5,6,9,11]],[[12,1,28],[2,3,4,5,6,9,11]],[[12,3,28],[2,3,4,5,6,9,11]],[[12,4,28],[2,3,4,5,6,9,11]],[[12,5,28],[2,3,4,5,6,9,11]],[[12,6,28],[2,3,4,5,6,9,11]],[[12,7,28],[2,3,4,5,6,9,11]],[[12,8,28],[2,3,4,5,6,9,11]],[[12,9,28],[2,3,4,5,6,9,11]],[[12,10,28],[2,3,4,5,6,9,11]],[[12,11,28],[2,3,4,5,6,9,11]],[[12,13,28],[2,3,4,5,6,9,11]],[[12,14,28],[2,3,4,5,6,9,11]],[[12,15,28],[2,3,4,5,6,9,11]],[[12,16,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,17,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,18,28],[2,3,4,5,6,9,11]],[[12,19,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,21,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,22,28],[2,3,4,5,6,9,11]],[[12,23,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,24,28],[2,3,4,5,6,9,11]],[[12,25,28],[2,3,4,5,6,9,11]],[[12,28,28],[2,3,4,5,6,9,11]],[[13,0,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,1,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,2,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,3,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,4,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,5,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,6,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,7,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,8,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,9,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,10,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,11,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,12,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,13,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,14,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,15,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,22,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,24,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,25,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,28,28],[1,2,3,4,5,6,7,8,9,10,12]],[[14,0,28],[4,5,6,8,27]],[[14,3,28],[4,5,6,8,27]],[[14,4,28],[5,6,8,27]],[[14,5,28],[4,5,6,8,27]],[[14,6,28],[4,5,6,8,27]],[[14,8,28],[5,6,8,27]],[[14,9,28],[5,6,8,27]],[[14,10,28],[5,6,8,27]],[[14,11,28],[5,6,8,27]],[[14,12,28],[5,6,8,27]],[[14,13,28],[4,5,6,8,27]],[[14,15,28],[5,6,8,27]],[[14,28,28],[4,5,6,8,27]],[[15,0,28],[2,8,9,27]],[[15,3,28],[2,8,9,27]],[[15,4,28],[2,8,9,27]],[[15,5,28],[2,8,9,27]],[[15,6,28],[2,8,9,27]],[[15,7,28],[2,8,9,27]],[[15,8,28],[2,8,9,27]],[[15,9,28],[2,3,4,5,6,8,9,11,27]],[[15,10,28],[2,3,4,5,6,8,9,11,27]],[[15,11,28],[2,3,4,5,6,8,9,11,27]],[[15,12,28],[2,3,4,5,6,8,9,11,27]],[[15,13,28],[2,3,4,5,6,8,9,11,27]],[[15,14,28],[2,3,4,5,6,8,9,11,27]],[[15,16,28],[2,3,4,5,6,8,9,11,27]],[[15,17,28],[2,3,4,5,6,8,9,11,27]],[[15,18,28],[2,8,9,27]],[[15,19,28],[2,3,4,5,6,8,9,11,27]],[[15,20,28],[2,3,4,5,6,8,9,11,27]],[[15,21,28],[2,3,4,5,6,8,9,11,27]],[[15,22,28],[2,3,4,5,6,8,9,11,27]],[[15,23,28],[2,3,4,5,6,8,9,11,27]],[[15,24,28],[2,8,9,27]],[[15,25,28],[2,3,4,5,6,8,9,11,27]],[[15,26,28],[2,3,4,5,6,8,9,11,27]],[[15,28,28],[2,3,4,5,6,8,9,11,27]],[[16,0,28],[0,1,7,27]],[[16,1,28],[0,27]],[[16,2,28],[0,1,7,27]],[[16,3,28],[0,1,7,27]],[[16,4,28],[0,1,7,27]],[[16,5,28],[0,1,7,27]],[[16,7,28],[0,27]],[[16,8,28],[0,1,7,27]],[[16,9,28],[0,1,7,27]],[[16,10,28],[0,1,7,27]],[[16,11,28],[0,1,7,27]],[[16,12,28],[0,1,7,27]],[[16,13,28],[0,1,7,27]],[[16,15,28],[0,1,7,27]],[[16,16,28],[0,1,7,27]],[[16,20,28],[0,1,7,27]],[[16,28,28],[0,1,7,27]],[[17,0,28],[27]],[[17,1,28],[27]],[[17,2,28],[27]],[[17,3,28],[27]],[[17,5,28],[27]],[[17,6,28],[27]],[[17,7,28],[27]],[[17,8,28],[27]],[[17,9,28],[27]],[[17,10,28],[27]],[[17,12,28],[27]],[[17,13,28],[0,27]],[[17,15,28],[27]],[[17,17,28],[27]],[[17,28,28],[0,27]],[[18,0,28],[27]],[[18,2,28],[0,1,7,27]],[[18,3,28],[27]],[[18,5,28],[27]],[[18,10,28],[0,1,7,27]],[[18,28,28],[0,1,7,27]],[[19,0,28],[0,1,7,27]],[[19,1,28],[27]],[[19,2,28],[7,27]],[[19,3,28],[0,1,7,27]],[[19,4,28],[7,27]],[[19,5,28],[0,1,7,27]],[[19,6,28],[0,1,7,27]],[[19,7,28],[27]],[[19,8,28],[7,27]],[[19,10,28],[7,27]],[[19,11,28],[7,27]],[[19,12,28],[7,27]],[[19,13,28],[0,1,7,27]],[[19,14,28],[7,27]],[[19,15,28],[7,27]],[[19,19,28],[7,27]],[[19,28,28],[0,1,7,27]],[[20,0,28],[27]],[[20,1,28],[27]],[[20,2,28],[7,27]],[[20,3,28],[27]],[[20,5,28],[27]],[[20,6,28],[27]],[[20,7,28],[27]],[[20,8,28],[27]],[[20,9,28],[7,27]],[[20,10,28],[7,27]],[[20,11,28],[7,27]],[[20,12,28],[27]],[[20,13,28],[0,1,7,27]],[[20,15,28],[27]],[[20,16,28],[7,27]],[[20,20,28],[0,1,7,27]],[[20,23,28],[0,1,7,27]],[[20,24,28],[27]],[[20,28,28],[0,1,7,27]],[[21,0,28],[0,27]],[[21,1,28],[27]],[[21,2,28],[27]],[[21,3,28],[0,27]],[[21,5,28],[0,27]],[[21,6,28],[0,27]],[[21,7,28],[27]],[[21,8,28],[27]],[[21,9,28],[27]],[[21,12,28],[27]],[[21,13,28],[0,27]],[[21,15,28],[27]],[[21,17,28],[27]],[[21,28,28],[0,27]],[[22,0,28],[0,7,27]],[[22,2,28],[7,27]],[[22,3,28],[0,7,27]],[[22,5,28],[0,1,7,27]],[[22,7,28],[27]],[[22,10,28],[7,27]],[[22,12,28],[7,27]],[[22,13,28],[0,1,7,27]],[[22,22,28],[0,1,7,27]],[[22,25,28],[0,1,7,27]],[[22,28,28],[0,7,27]],[[23,0,28],[27]],[[23,1,28],[27]],[[23,2,28],[7,27]],[[23,3,28],[27]],[[23,4,28],[27]],[[23,5,28],[27]],[[23,7,28],[27]],[[23,8,28],[27]],[[23,9,28],[7,27]],[[23,10,28],[7,27]],[[23,12,28],[7,27]],[[23,13,28],[0,1,7,27]],[[23,15,28],[27]],[[23,16,28],[7,27]],[[23,17,28],[7,27]],[[23,21,28],[7,27]],[[23,23,28],[0,1,7,27]],[[23,28,28],[0,1,7,27]],[[24,0,28],[0,1,7,27]],[[24,1,28],[7,27]],[[24,2,28],[7,27]],[[24,3,28],[0,1,7,27]],[[24,5,28],[0,1,7,27]],[[24,7,28],[7,27]],[[24,8,28],[7,27]],[[24,12,28],[7,27]],[[24,15,28],[7,27]],[[24,28,28],[0,1,7,27]],[[25,0,28],[0,7,27]],[[25,1,28],[7,27]],[[25,2,28],[7,27]],[[25,3,28],[0,7,27]],[[25,5,28],[0,1,7,27]],[[25,6,28],[0,1,7,27]],[[25,7,28],[7,27]],[[25,8,28],[7,27]],[[25,9,28],[7,27]],[[25,10,28],[7,27]],[[25,12,28],[7,27]],[[25,13,28],[0,1,7,27]],[[25,25,28],[0,1,7,27]],[[25,28,28],[0,7,27]],[[26,0,28],[7,27]],[[26,1,28],[7,27]],[[26,2,28],[7,27]],[[26,3,28],[7,27]],[[26,4,28],[7,27]],[[26,5,28],[7,27]],[[26,6,28],[7,27]],[[26,7,28],[7,27]],[[26,8,28],[7,27]],[[26,9,28],[7,27]],[[26,10,28],[7,27]],[[26,12,28],[7,27]],[[26,28,28],[7,27]],[[28,28,28],[0,2,4,5,6,7,9,10,12,13]]],Ag={kind:mg,lang:gg,vocab:_g,H:vg,e:xg,C:Mg,K:yg,Q:bg,E:Sg,W1:Eg,W2:wg,contexts:Tg},Cg="lock",Rg="attention",Pg=["old","gray","small","pale","lost","quiet","fox","crow","moth","owl","hare","wolf","frog","sleeps","sings","waits","falls","fades","calls","burns","drifts","and","while","but","still","the","who","."],Lg=20,Dg=7,Ug=0,Ng=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],Ig=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],Og=[[1,0,0,1,1,1,0],[1,0,0,1,1,0,0],[1,0,0,1,0,1,0],[1,0,0,1,1,0,0],[1,0,0,1,0,1,0],[1,0,0,1,1,1,0],[0,1,1,1,0,0,0],[0,1,1,1,1,0,1],[0,1,1,1,1,1,0],[1,1,1,1,1,0,0],[1,1,1,1,0,1,1],[1,1,1,1,1,0,1],[1,1,1,1,1,1,0],[1,0,1,1,1,1,0],[0,0,1,1,1,0,0],[1,0,1,1,1,0,0],[0,0,1,1,0,0,1],[1,0,1,1,0,0,0],[1,0,1,1,1,0,1],[1,0,1,1,0,1,1],[0,0,1,1,1,1,0],[0,1,1,0,1,0,1],[1,1,1,0,1,0,0],[0,1,1,0,1,1,1],[1,0,0,1,1,0,0],[0,0,0,1,0,1,0],[1,0,1,0,1,0,0],[1,1,0,0,1,1,1],[1,0,1,0,1,1,1]],Fg=[[0,0,0,0,0,0,0,2,0,1,0,1,0,0,0,0,1,0,2,2],[0,0,2,0,1,0,0,0,0,2,0,0,0,0,0,0,2,0,0,0],[0,0,1,2,0,2,0,0,0,1,0,2,2,0,2,0,0,2,2,2],[0,0,1,0,2,0,0,2,2,2,2,2,2,0,1,0,0,0,0,2],[0,0,0,0,0,0,0,0,0,1,1,2,0,0,2,0,0,0,2,2],[0,0,2,0,0,0,0,2,0,0,2,0,1,0,0,0,0,0,0,1],[0,0,0,0,0,0,0,1,0,2,2,0,1,0,1,0,1,0,1,1],[0,0,1,0,0,0,0,0,0,0,2,0,2,0,0,0,1,0,0,2],[1,1,2,0,2,0,1,1,0,0,0,0,0,1,2,1,2,0,0,0],[0,0,0,0,2,0,0,1,2,0,1,1,1,0,1,0,1,2,0,1],[0,0,1,2,2,2,0,0,2,1,2,2,0,0,1,0,0,0,0,2],[0,0,2,0,0,0,0,0,0,1,0,0,0,0,2,0,0,0,2,0],[0,0,2,0,0,0,0,0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,1,0,0,0,0,0,0,1,1,1,1,0,2,0,0,0,1,0],[0,0,1,0,0,0,0,2,0,1,0,2,0,1,1,2,2,2,0,2],[0,0,0,1,0,1,0,1,0,0,0,1,0,0,0,0,2,1,1,0],[2,0,1,0,0,0,2,0,0,0,0,2,0,2,2,2,2,2,1,0],[0,2,0,0,0,0,2,0,2,2,1,0,0,2,1,2,2,1,2,0],[0,0,2,0,0,2,0,0,0,1,0,0,2,0,2,2,2,0,0,2],[1,0,1,0,0,0,2,2,0,1,0,2,0,0,1,0,2,0,0,0],[1,2,2,0,0,0,0,0,0,1,0,0,0,0,0,0,1,2,0,2]],kg=[[0,0,0,1,0,0,0,1,1,0,1,1,1,1,0,0,1,0,1,1,1,0,0,1,1,0,0,0],[0,1,0,0,1,1,1,0,1,1,0,0,1,1,0,1,0,1,0,0,1,0,0,1,0,0,1,0],[1,1,0,1,0,0,0,1,0,0,0,1,0,1,1,1,0,0,0,0,1,1,0,0,0,1,0,1],[0,0,0,0,0,0,1,1,0,1,1,1,1,2,2,0,2,2,2,2,0,0,0,0,0,1,0,2],[0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,2,2,2,2,1,2,0],[0,0,0,0,0,0,1,0,1,1,0,0,0,0,2,2,0,0,0,0,2,1,1,1,1,1,1,0],[1,1,0,1,0,0,1,1,0,1,0,1,0,0,1,1,1,1,1,0,0,0,1,0,0,0,1,0],[0,0,0,0,0,0,1,0,1,0,1,0,1,1,0,0,1,0,0,0,0,1,1,1,1,1,0,0],[1,1,1,0,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,2,0,2],[1,1,1,0,0,1,1,1,1,0,0,1,1,0,1,1,0,0,1,1,1,0,0,1,0,1,0,0],[1,0,1,1,0,1,1,0,1,0,0,0,1,0,0,0,0,1,0,0,0,1,1,1,0,1,0,0],[0,0,1,1,1,0,0,0,1,0,1,1,1,1,0,0,0,0,0,0,0,0,1,1,0,0,0,0],[0,0,0,1,1,1,1,0,1,1,0,1,1,0,0,0,0,1,0,0,1,1,0,1,1,1,0,0],[0,1,1,0,0,1,0,0,0,1,1,1,1,1,0,1,0,1,1,1,0,0,0,1,1,0,0,0],[1,0,1,0,1,0,1,0,0,0,1,0,1,1,1,0,0,0,0,1,1,0,1,1,1,0,1,0],[1,0,1,0,0,1,1,1,1,0,1,0,0,0,1,0,1,1,0,1,1,0,0,1,0,0,1,0],[0,0,0,1,0,1,0,1,1,0,0,0,1,0,0,1,1,1,0,1,0,1,1,0,0,1,0,1],[2,2,2,2,2,2,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,1,1,1],[0,0,0,0,0,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0],[1,0,0,1,0,0,0,1,1,0,1,0,1,0,0,0,0,0,0,1,0,0,0,1,1,0,0,0]],Bg={d:5,K:[[1,1,1,1,0],[1,1,0,1,0],[1,1,0,1,0],[1,1,0,1,0],[1,1,1,1,0],[1,1,0,1,0],[0,0,1,1,0],[1,0,1,1,0],[1,0,1,1,1],[0,0,0,1,1],[1,0,0,1,1],[0,0,1,1,1],[0,0,0,1,0],[0,1,0,0,1],[1,1,0,0,0],[1,1,0,1,1],[0,1,0,1,0],[1,1,1,0,1],[0,0,1,0,1],[1,1,1,1,0],[0,1,1,1,1],[1,1,0,0,1],[1,1,0,0,1],[1,1,0,0,1],[1,1,0,1,1],[0,1,1,0,0],[1,1,0,0,1],[1,0,0,1,0]],Q:[[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[1,0,2,2,1],[0,0,0,0,0],[0,0,0,0,0]],[[2,1,2,2,1],[0,0,0,0,0],[0,0,0,0,0]],[[2,1,2,0,2],[0,0,0,0,0],[0,0,0,0,0]],[[1,1,1,2,2],[0,0,0,0,0],[0,0,0,0,0]],[[2,1,1,0,2],[0,0,0,0,0],[0,0,1,0,0]],[[1,1,2,2,2],[0,0,0,0,0],[0,0,0,0,0]],[[1,1,1,2,1],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,2,0],[1,2,0,1,0]],[[0,0,0,0,0],[0,0,0,2,0],[0,0,0,1,1]],[[0,0,0,2,0],[0,0,0,2,0],[2,2,0,2,2]],[[0,0,0,0,0],[0,0,0,2,0],[1,2,0,0,1]],[[0,0,0,0,0],[0,0,0,2,0],[0,2,2,1,0]],[[0,0,0,0,0],[0,0,0,2,0],[1,0,2,1,0]],[[0,0,0,0,0],[0,0,0,2,0],[0,2,2,0,1]],[[0,0,0,0,0],[0,0,0,2,0],[1,2,2,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,1,0,2,0],[0,0,0,0,0],[0,2,0,2,0]],[[0,0,0,2,0],[0,1,0,2,0],[0,0,0,0,0]],[[0,1,0,2,0],[0,0,0,0,0],[0,0,0,0,0]],[[0,0,0,0,0],[0,0,0,0,0],[0,0,0,0,0]]],lines:24,cards:[2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,2,1,1,3],strips:[2,2,2,2,2,2,3,3,3,3,3,3,3,3,3,3,3,3,3,3,3,2,2,2,2,2,1,0]},zg={dev:{loss:1.330177104738548,offered:.9262977140685236,size:4.457761850464245,"recall loss":.06634055763774868,"recall exact":.9451266464032421},test:{loss:1.3402345591295939,offered:.9229154204918815,size:4.461369286017702,"recall loss":.06465350245176682,"recall exact":.9462786353357585},new:{loss:2.065124857379794,offered:.8383906643032569,size:4.5674478032747166,"recall loss":1.4061641689263797,"recall exact":.8115113547376663}},Hg=["fox","owl","wolf","sings","falls","the"],Gg=[["No looking back","0 %","0 %"],["A memory I picked by hand: last creature, last verb","18 %","0 %"],["Learned attention","95 %","81 %"]],er={kind:Cg,lang:Rg,vocab:Pg,H:Lg,e:Dg,C:Ug,K:Ng,Q:Ig,E:Og,W1:Fg,W2:kg,attend:Bg,scores:zg,show:Hg,compare:Gg},Vg={A:1.86,B:1.14,C:1.45},L0={B:1.43,C:2.06},Wg={PLA:.2824,PETG:.1883},D0=2.6,no=.00981,Ci=(i,t,e)=>Math.max(t,Math.min(e,i)),U0=(i,t)=>i===1?!!t:i===2?!t:!1;class F1{constructor(t,e={}){this.m=t,this.V=t.vocab.length,this.words=[this.V,this.V,this.V],this.o={mu:.3,drag:0,grow:0,mat:"PLA",leaf:.5,...e},this.reset()}reset(){const t=this.m,e=n=>new Float64Array(n);this.x={A:e(t.W1.length),B:e(t.H),C:e(this.V)},this.S={B:0,C:0},this.hand={B:null,C:null},this.card=-6,this.cardTo=-6,this.load={A:e(t.W1.length),B:e(t.H)},this.blocked={B:[],C:[]}}set(t){Object.assign(this.o,t)}logic(t=this.words){const e=this.m,n=t.flatMap(r=>e.E[r]),s=Array.from({length:e.H},(r,a)=>n.some((o,l)=>U0(e.W1[l][a],o))?0:1);return{x:n,y:s,f:e.vocab.map((r,a)=>s.some((o,l)=>U0(e.W2[l][a],o))?0:1)}}get size(){const t=He,e=this.o.grow;return{T:t.tooth/2+e,slack:t.slack-2*e,back:t.slack+t.back-2*e,free:t.stroke+t.over-2*e,play:t.play-2*e,k:Wg[this.o.mat]*(this.o.leaf/.5)**3}}get wedged(){const t=this.size;return t.play<0||t.slack<0}friction(t){return this.o.mu*Vg[t]*no+this.o.drag}step(t){const e=Math.max(1,Math.ceil(t/.004));for(let n=0;n<e;n++)this.sub(t/e)}sub(t){const{x:e,S:n,hand:s,m:r}=this,{k:a,slack:o,back:l,play:c}=this.size,h=He,d=1-Math.exp(-t/.025),f=this.wedged;for(const g of["B","C"]){const m=e[g].length;let u=s[g];if(u===null){let x=0;for(const b of e[g])x+=a*(b-n[g]);const v=this.o.mu*L0[g]*no;u=Math.abs(x)>v?n[g]+(x-Math.sign(x)*v)/(m*a):n[g],n[g]+=(u-n[g])*d}else n[g]+=Ci(u-n[g],-14*t,14*t);n[g]=Ci(n[g],-.24,h.pull+.15)}this.load.A.fill(0),this.load.B.fill(0),this.upper("B","A",r.W1,d,f),this.upper("C","B",r.W2,d,f),this.card+=Ci(this.cardTo-this.card,-30*t,30*t);const p=this.words.flatMap(g=>r.E[g]),_=[];for(let g=0;g<e.A.length;g++){const m=this.friction("A")+2*this.o.mu*this.load.A[g],u=m/a;let x=Ci(e.A[g],-u,u),v=a*Math.abs(e.A[g]);p[g]&&this.card>x&&(x=this.card,v=9),f&&v<9&&(x=e.A[g]);const b=this.under("A",g,x,v);p[g]&&this.card>b+.05&&_.push(b),e.A[g]+=(b-e.A[g])*(v===9?1:d)}_.length&&(this.card=Math.min(this.card,Math.min(..._)+.05)),this.cardStuck=_.length>0}upper(t,e,n,s,r){const{x:a,S:o}=this,{T:l,slack:c,back:h,free:d,play:f,k:p}=this.size,_=this.o.grow,g=He.stroke/2,m=this.friction(t),u=this.blocked[t]=[];for(let x=0;x<a[t].length;x++){const v=a[t][x];let b=-f,R=f,T=-1,C=!1;for(let P=0;P<n.length;P++){const I=n[P][x];if(!I)continue;C=!0;const G=a[e][P]-g;I===1?b=Math.max(b,G+l+_):R=Math.min(R,G-l-_),T<0&&(I===1?G+l+_>f:G-l-_<-f)&&(T=P)}T<0&&b>R+1e-9&&(T=n.findIndex(P=>P[x]));const H=v>c+f+1e-6,y=T>=0&&!H?c+f:C||t==="B"?d+f:9,w=p*(o[t]-v),N=m+(t==="B"?2*this.o.mu*this.load.B[x]:0),W=N/p;let j=Ci(v,o[t]-W,o[t]+W);r&&(j=v),j=Ci(j,-h-f,y),T>=0&&!H&&o[t]-W>y&&(u.push(x),this.load[e][T]+=w),a[t][x]=v+(t==="B"?this.under("B",x,j,Math.abs(w))-v:j-v)*s}}under(t,e,n,s){const r=t==="A"?"B":"C",a=t==="A"?this.m.W1[e]:this.m.W2[e],o=this.x[r],{T:l,slack:c,play:h}=this.size,d=this.o.grow,f=He.stroke/2,p=this.x[t][e];if(Math.abs(n-p)<1e-6)return n;for(let _=0;_<o.length;_++){if(!a[_]||o[_]<=c+.9*h)continue;const g=a[_]===1?f-l-d+h:f+l+d-h;(a[_]===1?n>g&&p<=g+.02:n<g&&p>=g-.02)&&(this.hand[r]===null&&o[_]<=c+h+He.bevel-.05&&s>2*this.friction(r)*1.9?o[_]=c+.9*h:n=g)}return n}force(t){const{k:e}=this.size,n=this.friction(t);if(this.hand[t]===null)return 0;let s=0;for(const r of this.x[t])s+=e*(this.S[t]-r);return Math.abs(s)+n*.5+this.o.mu*L0[t]*no}wrong(){const{x:t,y:e,f:n}=this.logic(),s=He.pull-.1,r=this.cardTo>0,a={A:[],B:[],C:[]},o=(l,c,h)=>this.x[l].forEach((d,f)=>{(h==="out"?c[f]?d<(l==="C"?1.5:2.05):d>1:Math.abs(d)>(l==="A"?.5:.45))&&a[l].push(f)});return this.card>D0-.05||this.cardStuck?o("A",t,"out"):!r&&this.card<-5&&o("A",t,"in"),this.S.B>s?o("B",e,"out"):this.S.B<.1&&o("B",e,"in"),this.S.C>s?o("C",n,"out"):this.S.C<.1&&o("C",n,"in"),a}static moves(t="push"){const e=n=>t==="push"?[[s=>{s.hand[n]=-.4},.7],[s=>{s.hand[n]=null},.25]]:[[s=>{s.hand[n]=null},.9]];return[["Drop in the cards. They push the input bars",[[n=>{n.cardTo=D0},.7]]],["Pull comb B and hold it",[[n=>{n.hand.B=He.pull},.8]]],["Pull comb C and hold it",[[n=>{n.hand.C=He.pull},.9]]],[t==="push"?"Push comb C home":"Let go of comb C",e("C")],[t==="push"?"Push comb B home":"Let go of comb B",e("B")],["Take the cards out",[[n=>{n.cardTo=-6},.8]]]]}}const Oo={...He,over2:.6,mid:1.4,thin:.9,stiff:.8,c1:.3,c2:.85,c3:.45,c4:.9,loose:{A:1,B:.5,C:.9,D:.55,G:.4,L:.22},fit:.15},k1=(i,t)=>t==="write"||t==="gate"||t==="hold"?[i.tooth/2,i.thin/2]:t==="door"?[i.thin/2,i.tooth/2]:[i.tooth/2,i.tooth/2];function Xg(i,t){const e=i.stroke,[n,s]=k1(i,t),r=n+i.slack,a=e/2+s+i.slack+i.over,o=-e-n-i.over,l=r+i.back,c=e/2+s+i.over;if(t==="open")return Yp(i,0);if(t==="not1")return[[-r,l,-a,a],[o,l,-a,s]];if(t==="not0")return[[-r,l,-a,a],[o,l,-s,a]];if(t==="read")return[[-(i.mid+n),l,-a,a],[o,l,-a,-e/2+s+i.slack]];if(t==="write")return[[-(i.mid+n),l,-a,c],[o,l,-a,-e/2+s+i.c1],[o,l,e/2-s-i.c4,c]];if(t==="gate")return[[o-i.back,-i.mid+n,-a,c],[o-i.back,l,-a,-e/2+s+i.c2],[o-i.back,l,e/2-s-i.c3,c]];if(t==="hold"){const h=2*i.loose.G+.15,d=-i.pull-n-h,f=n+i.over2+h;return[[d,-i.mid+n,-a,c],[d,f,-a,-e/2+s+i.c2],[d,f,e/2-s-i.c3,c]]}if(t==="door"){const h=i.bar/2+.3;return[[o,l,-h,-e/2+s+i.slack],[-n-i.c2,l,-h,h],[o,-e+n+i.c3,-h,h]]}throw new Error("no such pocket "+t)}function Fo(i){const t=i.V,e=i.regs.map((a,o)=>({...a,k:o,set:new Set(a.writes)})),n=[];for(const a of e)for(let o=0;o<a.bits;o++)n.push({reg:a.k,code:a.tap+o});for(let a=0;a<i.noise;a++)n.push({reg:-1,noise:a});const s=[],r=n.length;for(let a=0;a<r;a++)for(let o=0;o<i.H;o++)s.push(["A",a,"B",o,["open","not1","not0"][i.W1[a][o]]]);for(let a=0;a<i.H;a++)for(let o=0;o<t;o++)i.W2[a][o]&&s.push(["B",a,"C",o,["open","not1","not0"][i.W2[a][o]]]);n.forEach((a,o)=>{a.reg>=0?s.push(["A",o,"D",a.code,"write"]):i.mute>=0&&s.push(["A",o,"D",i.mute,"read"]),s.push(["A",o,"G",Math.max(0,a.reg),a.reg>0?"gate":"hold"])});for(let a=0;a<t;a++){for(let o=0;o<i.e;o++)i.E[a][o]&&s.push(["D",o,"C",a,"read"]);for(const o of e)o.set.has(a)||s.push(["G",o.k,"C",a,"read"]);s.push(["L",0,"C",a,"door"])}return{V:t,R:r,H:i.H,e:i.e,G:e.length,regs:e,cols:n,X:s,count:{A:r,B:i.H,C:t,D:i.e,G:e.length,L:1}}}const B1=["B+","C+","L+","C-","B-","G+","D+","A+","G-","A-","D-","L-"];function $g(i,t=B1,e=.72){const n=360/t.length,s=n*e/2,r={};return t.forEach((o,l)=>{var c;return(r[c=o[0]]??(r[c]=[])).push([n*(l+.5),o[1]==="+"])}),{step:n,half:s,at:(o,l)=>{const c=(o==="L"?0:-i.over2)-i.loose[o],h=(o==="L"?i.stroke:i.pull)+i.loose[o];if(!r[o])return o==="L"?0:-i.over2;let d=null;for(const[p,_]of r[o]){const g=(l-p+540)%360-180;if(Math.abs(g)<s){const m=(g+s)/(2*s),u=.5-.5*Math.cos(Math.PI*m);return c+(h-c)*(_?u:1-u)}}let f=1e9;for(const[p,_]of r[o]){const g=((l-p)%360+360)%360;g<f&&(f=g,d=_)}return d?h:c},moves:t,tracks:Object.keys(r)}}const N0=i=>{const t=[...new Set(i.flatMap(n=>[n[0],n[1]]))].sort((n,s)=>n-s),e=[];for(let n=0;n+1<t.length;n++){const s=(t[n]+t[n+1])/2,r=i.filter(o=>o[0]<=s&&o[1]>=s).map(o=>[o[2],o[3]]).sort((o,l)=>o[0]-l[0]),a=[];for(const o of r)a.length&&o[0]<=a.at(-1)[1]+1e-9?a.at(-1)[1]=Math.max(a.at(-1)[1],o[1]):a.push([...o]);e.push([t[n],t[n+1],a])}return e},qg=i=>i.map(([t,e,n,s])=>[n,s,t,e]);function Hs(i,t,e,n,s){let r=-99,a=99;if(t-n<i[0][0]-1e-6||t+n>i.at(-1)[1]+1e-6)return null;for(const[o,l,c]of i){if(t+n<=o+1e-6||t-n>=l-1e-6)continue;const h=c.find(d=>e-s>=d[0]-1e-6&&e+s<=d[1]+1e-6);if(!h)return null;r=Math.max(r,h[0]+s),a=Math.min(a,h[1]-s)}return[r,a]}class Yg{constructor(t,e={}){this.m=t,this.o=e;const n=this.L={...Oo,...e.L},s=this.P=Fo(t),r=this.rng=e.rng||Uo(e.seed||5),a=e.play||0,o=(e.fat||0)/2;this.cam=$g(n,e.moves||B1),this.shapes={};for(const l of["open","not1","not0","read","write","gate","hold","door"]){const c=Xg(n,l);this.shapes[l]=[N0(qg(c)),N0(c),...k1(n,l).map(h=>h+o)]}this.pos={},this.side={},this.at={};for(const[l,c]of Object.entries(s.count))this.pos[l]=new Float64Array(c),this.side[l]=Float64Array.from({length:c},()=>(r()*2-1)*a),this.at[l]=Array.from({length:c},()=>[]);for(const l of s.X)this.at[l[0]][l[1]].push([l,0]),this.at[l[2]][l[3]].push([l,1]);this.noise=new Array(t.noise).fill(0),this.angle=0,this.jams=[],this.load={},this.log=null,this.held=-1,this.pos.A.fill(0),this.spine={},this.drive={},this.back={};for(const l of"ABCDGL")this.back[l]=typeof e.back=="object"?e.back[l]||0:n.loose[l]*(e.back??1);this.set(0)}set(t){var e,n;for(const s of["A","B","C","D","G","L"])this.drive[s]=this.cam.at(s,t-(((e=this.o.late)==null?void 0:e[s])||0))-(((n=this.o.lost)==null?void 0:n[s])||0),this.settle(s)}settle(t){const e=this.drive[t],n=this.cam.tracks.includes(t)?this.back[t]:0,s=Array.from(this.pos[t]).slice(t==="G"?1:0),r=t==="L"?this.spine.L??0:s.length?s.reduce((o,l)=>o+l,0)/s.length:this.spine[t]??e,a=this.spine[t];return this.spine[t]=Math.min(e+n,Math.max(e-n,r)),Math.abs(this.spine[t]-(a??1e9))>.001}range(t,e){let n=-99,s=99;const{pos:r,side:a,L:o}=this,l=r[t][e];for(const[[c,h,d,f,p],_]of this.at[t][e]){const g=a[c][h]-r[d][f],m=r[c][h]-o.stroke/2-a[d][f],[u,x,v,b]=this.shapes[p],R=_?Hs(u,m,g,b,v):Hs(x,g,m,v,b);if(!R)return this.jams.push(`${this.angle}°: ${c}${h} and ${d}${f} do not fit (${p})`),[l,l];_?(n=Math.max(n,a[c][h]-R[1]),s=Math.min(s,a[c][h]-R[0])):(n=Math.max(n,R[0]+o.stroke/2+a[d][f]),s=Math.min(s,R[1]+o.stroke/2+a[d][f]))}return[n,s]}move(t,e){const{L:n,o:s}=this,r=this.pos[t],a=(s.lag||0)+(s.mu?s.mu*(this.load[t+e]||0)/this.rate(t):0);let o=this.spine[t];t==="A"&&this.P.cols[e].reg<0&&!this.noise[this.P.cols[e].noise]&&(o=Math.min(o,this.o.near??.6)),t==="C"&&this.held===e&&(o=Math.max(o,n.stroke-.3));const l=t==="L"||t==="G"&&e===0;if(l||(o=Math.max(0,o)),!l&&Math.abs(o-r[e])<=a*(o===0&&this.spine[t]<-n.over2/2?0:1)||(!l&&a&&(o-=Math.sign(o-r[e])*a*(o===0&&this.spine[t]<-n.over2/2?0:1)),Math.abs(o-r[e])<1e-9))return!1;const[c,h]=this.range(t,e),d=Math.min(h,Math.max(c,o));l&&Math.abs(d-o)>.02&&this.jams.push(`${this.angle}°: ${t}${e} is driven but stuck at ${d.toFixed(2)} instead of ${o.toFixed(2)}`);const f=Math.abs(d-r[e])>1e-9;return r[e]=d,f}rate(t){return t==="G"?(this.L.stiff/this.L.leaf)**3:1}press(){const t=this.load={},{pos:e,side:n,L:s}=this;if(this.o.mu)for(const r of"ABCDG")for(let a=r==="G"?1:0;a<e[r].length;a++){const o=(this.spine[r]-e[r][a])*this.rate(r),l=e[r][a],c=[];if(!(Math.abs(o)<.02||o<0&&l<.01)){for(const[[h,d,f,p,_],g]of this.at[r][a]){const m=n[h][d]-e[f][p],u=e[h][d]-s.stroke/2-n[f][p],[x,v,b,R]=this.shapes[_],T=g?Hs(x,u,m,R,b):Hs(v,m,u,b,R);if(!T)continue;const C=g?n[h][d]-T[o>0?0:1]:T[o>0?1:0]+s.stroke/2+n[f][p];Math.abs(C-l)<.02&&c.push(g?h+d:f+p)}for(const h of c)t[h]=(t[h]||0)+Math.abs(o)/c.length}}}turn(t,e=1){var s;const n=Object.entries(this.P.count).flatMap(([r,a])=>Array.from({length:a},(o,l)=>[r,l]));for(;this.angle<t-1e-9;){if(this.angle=Math.min(t,this.angle+e),this.set(this.angle%360),this.press(),this.jams.length>20)return;for(let r=n.length-1;r>0;r--){const a=Math.floor(this.rng()*(r+1));[n[r],n[a]]=[n[a],n[r]]}for(let r=0;r<12;r++){let a=!1;for(const[o,l]of n)this.move(o,l)&&(a=!0);for(const o of"ABCDG")this.settle(o)&&(a=!0);if(!a)break}(s=this.log)==null||s.call(this,this)}}bit(t){return Array.from(this.pos[t],e=>e>this.L.mid?1:0)}force(t,e){return t==="L"?0:Array.from(this.pos[t]).reduce((n,s)=>n+e*this.rate(t)*(this.spine[t]-s),0)}}class jg{constructor(t){this.m=t,this.P=Fo(t),this.start=t.regs.map(()=>t.V)}inputs(t,e){const n=this.m.mute>=0&&!this.m.E[t[0]][this.m.mute];return this.P.cols.map(s=>s.reg<0?n?0:e[s.noise]:this.m.E[t[s.reg]][s.code])}step(t,e){const{m:n}=this,s=this.inputs(t,e),r=(l,c)=>l===1?c:l===2?!c:!1,a=Array.from({length:n.H},(l,c)=>s.some((h,d)=>r(n.W1[d][c],h))?0:1),o=Array.from({length:n.V},(l,c)=>a.some((h,d)=>r(n.W2[d][c],h))?0:1);return{x:s,y:a,free:o,words:o.flatMap((l,c)=>l?[c]:[])}}next(t,e){return t.map((n,s)=>this.P.regs[s].set.has(e)?e:n)}}function us(i){const t=i.vocab.split(" "),e=n=>n.split(" ").map(s=>[...s].map(Number));return{kind:"crank",vocab:t,V:t.length-1,H:i.H,e:i.e,noise:i.noise,mute:i.mute??-1,patterns:i.patterns.map(n=>Array.from({length:i.noise},(s,r)=>n>>r&1)),regs:i.regs.map(n=>({...n,writes:n.writes.split(" ").map(s=>t.indexOf(s))})),E:e(i.E),W1:e(i.W1),W2:e(i.W2)}}const Kg=us({vocab:"fox moon sings to .",e:3,H:6,noise:1,patterns:[0,1],regs:[{name:"newest word",writes:"fox moon sings to .",tap:0,bits:3},{name:"who",writes:"fox moon .",tap:0,bits:1},{name:"place",writes:"to .",tap:2,bits:1}],E:"011 111 101 001 000",W1:"000000 101021 221001 020100 121200 001002",W2:"1110 0111 1011 1011 1101 0111"});us({vocab:"fox moon sings to .",e:3,H:5,noise:0,patterns:[0],regs:[{name:"newest word",writes:"fox moon sings to .",tap:0,bits:3},{name:"who",writes:"fox moon .",tap:0,bits:1},{name:"place",writes:"to .",tap:2,bits:1}],E:"111 011 001 001 000",W1:"10000 10120 20122 01002 12002",W2:"1110 0111 0011 1101 1011"});us({vocab:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",e:6,H:20,noise:4,patterns:[3,5,9,6,10,12],regs:[{name:"newest word",writes:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",tap:0,bits:6},{name:"creature",writes:"crow frog fox moth ghost cat . of",tap:0,bits:4},{name:"weather",writes:"moon rain snow star wind .",tap:0,bits:5}],E:"110000 101000 100100 011000 010100 001100 010011 001110 111010 001011 011110 001111 011010 011110 101010 001101 001101 011101 011101 011001 011001 011001 111111 000110 010101 000010 000111 000000",W1:"00022220000011001000 00022001000000002000 00002001021000000000 02022000000110002002 22200020202020200010 00022021100002000102 00010000000100010000 00001000000100010000 00000100000100010000 00000010000000010000 01000000000000010000 00100001000200000000 01000002200000000000 01100002000010000000 11100022200000100002 10200000000000000000 00000000000000000000 01000000000000200000 00000000000000000000",W2:"101100111000011000100110111 010010010101010110011100011 010011001111100011000110010 111000000000000000100100010 100110000000000110111000001 010101010010000100001011001 001011001001001010000000000 000101100110100000001010000 110111100001010100000010101 000000111110000001001110010 110111000000011001011000011 010000010101100000110100111 110001010010001000100011111 001110111111111110100000100 000001101010101101000010001 000000001000000111111101110 100010100100000100000010000 001000000001111010100001111 110111111110100000011101000 000000100001111111110101101"});us({vocab:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",e:6,H:18,noise:0,patterns:[0],regs:[{name:"newest word",writes:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",tap:0,bits:6},{name:"creature",writes:"crow frog fox moth ghost cat . of",tap:0,bits:4},{name:"weather",writes:"moon rain snow star wind .",tap:0,bits:5}],E:"100100 101000 110100 111100 110000 101100 110010 001010 000110 010110 011010 010111 011101 000111 100101 100011 100011 110011 100011 110001 100001 110001 111111 011001 011011 001001 000011 000000",W1:"000000000022120100 000000000000002100 002201020000000000 000010000202020000 100000002000022000 010020000000000000 000000100000100012 002000000000001000 000000000001020000 000100020000000000 000000000000000010 000000000000100020 000000000000000101 000000100000000000 000000002000020001",W2:"010000000001111000001101010 111111010000100000000000011 100001000000100010100000000 101001000000000001000111001 111111000000000111111100100 000000101101111100000000010 000000001100000101101101110 010010000000011000100110001 000000111111111111100001101 000000010100000000001010010 000000111110000000010011000 010101000010000010000100001 000000100110000010010100011 101000000001000100100010110 001110100000000000000001000 100010010010000000001100001 010000111000000011110100000 000000000000000000000010100"});const z1=us({vocab:"the one no this old pale small lost gray wild quiet slow fox crow moth owl hare wolf frog heron rain snow wind dusk sleeps, waits, sings, falls, fades, calls, burns, drifts, dreams_of follows becomes remembers . ∅",e:6,H:20,noise:3,patterns:[0,4,2,6,1,5,3,7],mute:0,regs:[{name:"newest word",writes:"the one no this old pale small lost gray wild quiet slow fox crow moth owl hare wolf frog heron rain snow wind dusk sleeps, waits, sings, falls, fades, calls, burns, drifts, dreams_of follows becomes remembers . ∅",tap:0,bits:3},{name:"who",writes:"fox crow moth owl hare wolf frog heron dreams_of follows becomes remembers . ∅",tap:2,bits:4},{name:"weather",writes:"rain snow wind dusk . ∅",tap:2,bits:3}],E:"011000 011010 011100 011110 110000 110001 110010 110011 110100 110101 110110 110111 101000 101001 101010 101011 101100 101101 101110 101111 111000 111010 111100 111110 100000 100001 100010 100011 100100 100101 100110 100111 010000 010010 010100 010110 100000 000000",W1:"01000101000020012120 02000222021020000010 00220000010101220000 00000010110020020020 02000000000000000100 00120000000000000000 00000101100000020000 00000002211000020020 00000102010000000000 00000020100000000000 20001001000000011102 20002000000000011101 01110101000102210000",W2:"1110111111001111110011101111110011100 0000000000001111000000000000000000000 1111111111110011001111110101010100000 1111111111111100110011110101010100000 1011110011111100111110111100111110110 0000000000000101010100111010101011111 1111101010101111111110101111111111110 0000000000000101010111001010101011111 1111101010101111111101011111111111110 1111111111110000000011110000000000000 1111000000001111111111110000000011111 0000010101010101010100001111111111111 1111111111111111111100000000000011111 0000101010101010101000001111111111111 1111111111110000000011111010101000000 0000000000001010101000001010101011111 0111001111110011111101110011111101110 0000001111110000111100000000000000000 0000111111111111111111111111111100001 1101111100111111001111011111001111010"});function H1(i,t={}){const e={...Oo,...t},n=Fo(i),s=e.pitch,r=e.legs*e.legPitch+1.4,a={L:e,P:n,p:s,spring:r,spine:7,X:Math.max(n.R,n.V)*s,Y:i.H*s};a.rowD=p=>-(p+.5)*s,a.rowG=p=>-(i.e+p+.5)*s,a.rowL=-(i.e+n.G+.5)*s,a.yA=-(i.e+n.G)*s-.7,a.yC=a.rowL-s/2-5,a.zA=e.floor+.2,a.zB=a.zA+e.h+e.gap,a.zC=a.zB+e.h+e.gap,a.zP=a.zC+e.h+1,a.hub={A:a.zP-.35,C:a.zC+e.h+11},a.xs=a.X+3+r,a.ys=a.Y+3+r,a.xEnd=-4,a.yc=6;const o=11.7,l=20;a.tower=6,a.xB=a.xs+4,a.xc=a.xB+3*o+l,a.reach={L:l,G:l+o,D:l+2*o,B:l+3*o};const c=(p,_,g)=>{const m=[p*s/2,a.ys+a.spine+4+a.mid0],u=[(m[0]+a.xc)/2,m[1]+_];return{nose:m,pivot:u,pin:[a.xc,a.yc+g]}};a.mid0=(e.pull-e.over2)/2,a.lever={C:c(n.V,19,a.reach.B+12),A:c(n.R,0,Math.max(a.reach.B+29,a.ys+10-a.yc))},a.tilt=(p,_)=>{const{nose:g,pivot:m}=a.lever[p],u=m[0]-g[0],x=m[1]-g[1];let v=0;for(let b=0;b<6;b++)v-=(-u*Math.sin(v)-x*Math.cos(v)+x-(_-a.mid0))/(-u*Math.cos(v)+x*Math.sin(v));return v},a.follow=(p,_)=>{if(a.reach[p])return[-a.reach[p]+_,0];const{pivot:g,pin:m}=a.lever[p],u=a.tilt(p,_),x=m[0]-g[0],v=m[1]-g[1];return[g[0]+x*Math.cos(u)-v*Math.sin(u)-a.xc,g[1]+x*Math.sin(u)+v*Math.cos(u)-a.yc]},a.knob=Math.hypot(a.lever.A.pin[0]-a.xc,a.lever.A.pin[1]-a.yc)+9,a.disc=a.knob+5,a.rail={B:[a.xs+4.4,a.xs+28,(a.yc+6.5+a.Y)/2],D:[a.xs+4.4,a.xs+15,-i.e*s+4.4],G:[a.xs+4.4,a.xs+26,-(i.e+n.G)*s+4.4]};const h=p=>Math.abs(p+.5-i.noise/2),d=Array.from({length:i.noise},(p,_)=>_).sort((p,_)=>h(p)-h(_)||p-_);a.ring=p=>9+6.2*d.indexOf(p);const f=9+6.2*(i.noise-1);return a.yN=a.yC-12.5-(i.noise?f:0),a.xN=(n.R-i.noise/2)*s,a.nr=i.noise?f+6.5:0,a.core=a.X>120,a.box=a.core?[-7,a.xs+13,i.noise?a.yN-8:a.yC-3,a.ys+13]:[Math.min(-7,a.xN-a.nr),a.xc+a.disc+1,i.noise?a.yN-8:a.yC-3,a.lever.C.pivot[1]+8],a}const Zg=Math.PI/180,G1={...Oo.loose,B:.85,D:.85,L:.5},Jg={mod:2,wheel:82,mid:48,long:104,lugGap:.1,sheet:3.2,key:1.8};function Qg(i=z1,t={}){const e=H1(i,{...t,loose:{...G1,...t.loose}}),n={...Jg,...t},{p:s}=e;if(!e.core)throw new Error("this drive is for the wide machine");e.Q=n;const r=(x,v)=>Math.sqrt(x*x-v*v);e.E=[e.xs+15+r(60,38),-30];const a=e.ys+18;e.N=[92,a+r(72,36)];const o=(x,v)=>[-r(x,v-e.E[1]),v-e.E[1]];e.pin={D:o(36,-24),G:o(48,e.rowG(0)),B:o(60,e.E[1]+38),L:o(72,e.rowL),C:[36,-r(72,36)],A:[-32,-r(60,32)]},e.wheelOf=x=>x==="A"||x==="C"?"N":"E",e.pinAt=x=>e.pin[x].map((v,b)=>v+e[e.wheelOf(x)][b]),e.follow=(x,v)=>e.wheelOf(x)==="N"?[e.pin[x][0],e.pin[x][1]+v]:[e.pin[x][0]+v,e.pin[x][1]];const l=n.wheel,c=l+n.mid;e.M=[e.E[0]+10,e.E[1]+r(c,10)];const h=l+n.long,d=n.mid+n.long,f=e.M[0]-e.N[0],p=e.M[1]-e.N[1],_=Math.hypot(f,p),g=(h*h-d*d+_*_)/(2*_),m=Math.sqrt(h*h-g*g);e.F=[e.N[0]+(g*f-m*p)/_,e.N[1]+(g*p+m*f)/_];const u=(x,v,b,R,T)=>{const C=Math.atan2(R[1]-x[1],R[0]-x[0])/Zg,H=(C-b)*v/360,y=H-Math.floor(H);return C+180+(y+.5)*360/T};return e.phase={N:0},e.phase.F=u(e.N,l,0,e.F,n.long),e.phase.M=u(e.F,n.long,e.phase.F,e.M,n.mid),e.phase.E=u(e.M,n.mid,e.phase.M,e.E,l),e.turn={E:x=>x,M:x=>-x*l/n.mid,F:x=>x*l/n.long,N:x=>-x},e.wordsIn=I0(i.V,4),e.barsIn=I0(i.H,4),e.regs=e.P.R-i.noise,e.seam=[28.5*s,13.5*s],e}const I0=(i,t)=>Array.from({length:t},(e,n)=>[Math.round(n*i/t),Math.round((n+1)*i/t)]),dt=i=>document.querySelector(i),rs=i=>String(i).replace(/[<>&"]/g,t=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"})[t]),O0=i=>i>.9995?"100 %":(i*100).toFixed(1)+" %",nr={lock:"lock",click:"wheels",ball:"balls"},os=matchMedia("(prefers-reduced-motion: reduce)").matches,V1=new Worker(new URL(""+new URL("worker-Ckz20wvH.js",import.meta.url).href,import.meta.url),{type:"module"}),Mo=new Map;let F0=0;V1.onmessage=({data:i})=>{const[t,e]=Mo.get(i.n);Mo.delete(i.n),i.error?e(new Error(i.error)):t(i.r)};const Oe=(i,t)=>new Promise((e,n)=>{Mo.set(++F0,[e,n]),V1.postMessage({n:F0,job:i,args:t})}),J={fam:["lock","lock"],pick:{weigh1:"pocket",add1:"anyblock",decide1:"slide",weigh2:"pocket",add2:"anyblock",pick2:"popout",enter:"card",remember:"slots",chance:"you"},play:.2,set:{gap:.3,ball:4.5},own:null,poet:"fox"},ko=[["fox","Lost fox","The smallest board, 972 poems",Io],["gloomy","Gloomy","Voice comb 1 of 4",S2],["silly","Silly","Voice comb 2 of 4",k2],["haiku","Haiku","Voice comb 3 of 4",Q2],["lullaby","Lullaby","Voice comb 4 of 4",pg],["real","Real poems","Learned from old books, rougher",Ag],["attention","Looks back","Learned attention, on a rack",er]].map(([i,t,e,n])=>({id:i,name:t,line:e,m:n})),t_=()=>ko.find(i=>i.id===J.poet);let de="build",Bn=null,Qe=null,on="";const ve=()=>J.own&&J.own.kind==="lock"==(J.fam[0]==="lock")?J.own:J.fam[0]==="lock"?t_().m:No,Bo=()=>J.fam.every(i=>Nn[i].full),e_=()=>({entry:J.pick.enter==="key"?"keys":"drums",memory:J.pick.remember==="rail"?"rail":"slots"}),ki=[["weigh1","add1","decide1"],["weigh2","add2","pick2"]],W1=i=>U1.find(t=>t.id===i.replace(/\d$/,""));function gn(i,t){J.fam[i]=t;for(const e of ki[i])J.pick[e]=Nn[t][e.replace(/\d$/,"")]}function n_(i,t){const e=In[t],n=[],s={...J.pick};[...J.fam];const r=ki.findIndex(o=>o.includes(i));if(r>=0)Wp(e,J.fam[r])||gn(r,e.fam[0]),J.pick[i]=t,J.fam[r]==="lock"&&J.fam[1-r]!=="lock"&&gn(1-r,"lock"),J.fam[r]!=="lock"&&J.fam[1-r]==="lock"&&gn(1-r,Nn[J.fam[r]].full?J.fam[r]:"click");else if(J.pick[i]=t,e.fam.includes("lock")&&J.fam[0]!=="lock"&&!e.fam.includes("any")&&(gn(0,"lock"),gn(1,"lock")),!e.fam.includes("any")&&!e.fam.includes("lock")&&J.fam[0]==="lock"){const o=e.fam[0];gn(0,o),gn(1,o)}const a=o=>o.fam.includes("any")||J.fam.some(l=>o.fam.includes(l));for(const[o,l]of[["enter",J.fam[0]==="lock"?"card":"drum"],["remember","slots"],["chance","spinner"]])o!==i&&!a(In[J.pick[o]])&&(J.pick[o]=l);for(const o in J.pick)o!==i&&J.pick[o]!==s[o]&&n.push(In[J.pick[o]].name.toLowerCase());on=n.length?`“${e.name}” needs other partners. Also changed to: ${[...new Set(n)].join(", ")}.`:"",ii()}function zo(i){i.layers.forEach((t,e)=>gn(e,t)),Object.assign(J.pick,i.pick),on="",ii()}const ce=new D1(dt("#view"),{up:.95,under:dt("#desk")});let Ie=0;async function ii(){if(document.body.classList.toggle("live",de==="physics"||de==="crank"),ie=Kt=null,de==="physics")return o_();if(de==="crank")return Z1();const i=++Ie;zn(),Go(),document.body.classList.add("busy"),Gn(),Qe=null,Bn=null;try{let t;if(Bo()){if(t=await Oe("machine",{id:"main",model:ve(),kinds:J.fam.map(e=>nr[e]),how:e_(),settings:J.set}),i!==Ie)return;ce.machine(t),Bn=t,Qe=t.info}else{const e=Nn[J.fam[0]].full?1:0,n=ki[e].map(r=>In[J.pick[r]]),s=n[1].cell?n[1]:n.find(r=>r.cell);if(t=await Oe("cell",{id:"main",name:s.cell}),i!==Ie)return;ce.sample(t),on=""}Ho(null)}catch(t){i===Ie&&(on=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"),Gn())}let Xe=[],Cn=null,ir=new Set,Bi=0,Ws=!1,i_=Math.random;function k0(){if(J.fam[0]==="lock")return[...Cn!=null&&Cn.asks&&Cn.words.length>1?[["look",{look:1},`Attention: step the “${ve().vocab[Cn.cur]}” card up the poem. Its pins ask a question, and it lies flat on every line that answers`,Math.min(3.2,.5+.28*(Cn.words.length-1))]]:[],["key",{key:1},"Drop in the cards: newest word, the word before, the remembered word",.9],["cards",{push1:1},"Their teeth push the input bars that are 1",.8],["b",{add1:1},"Pull comb B. Only bars that meet no tooth can follow",1.3],["c",{pick:1},"Pull comb C. The words that step back are the ones allowed next",1.3]];const i=[["key",{key:1},J.pick.enter==="key"?"Put in the keys":"Turn the drums to the last two words",1],...J.fam.includes("ball")?[["shoe",{shoe:1},"Slide the feed shoe over the plate: a ball drops into every hole",1.6]]:[],["push1",{push1:1},"Push the input bars. Teeth stop each bar that is 1 (orange)",.8]];return i.push(J.fam[0]==="ball"?["add1",{add1:1},"Open the first gate: the balls roll down and stack up",1.9]:["add1",{add1:1},"Roll the first carriage: every tooth clicks a wheel on by one",1.9],["push2",{push2:1},"Units that reached their threshold stop the next bars",.9]),J.fam[0]==="click"&&i.push(["back",{add1:0},"Roll the first carriage back: its wheels undo their clicks",1]),i.push(J.fam[1]==="ball"?["add2",{add2:1},"Open the second gate: one column for each word",1.9]:["add2",{add2:1},"Roll the second carriage: one wheel for each word",1.9],["pick",{pick:1},J.fam[1]==="ball"?"Let the bar fall: it lands on the highest column":"Lower the plate: all wheels click on together, the first flag wins",1.1]),i}const sr=i=>{Object.assign(ce.pose,i),ce.update()},mr=()=>({...Lo,look:0,key:0,reset:0});function Ho(i){Cn=i,ce.last=ce.step,Bn&&ce.show(i,ve())}const s_=(i,t,e)=>new Promise(n=>{const s=Object.fromEntries(Object.keys(i).map(o=>[o,ce.pose[o]])),r=performance.now(),a=o=>{if(e!==Bi)return n(!1);const l=Math.min(1,(o-r)/t/1e3);sr(Object.fromEntries(Object.keys(i).map(c=>[c,s[c]+(i[c]-s[c])*l]))),l<1?requestAnimationFrame(a):n(!0)};requestAnimationFrame(a)}),yo=(i,t)=>new Promise(e=>setTimeout(()=>e(t===Bi),i*1e3));function zn(){Bi++,Ws=!1,dt("#auto").textContent="Write a poem"}function Go(){Xe=[ve().vocab.length],ir=new Set,Cn=null,ce.last=null,dt("#choice").innerHTML="",dt("#phase").textContent="",Object.assign(ce.pose,mr(),{key:0}),Bn&&Ho(null),Vo()}const Qn=()=>Xe.length>1&&(Xe.at(-1)===ve().vocab.indexOf(".")||Xe.length>25);function Vo(i){const t=ve().vocab,e=Xe.slice(1).map((n,s)=>`${t[n].match(/^[.,]$/)?"":" "}<span class="${i&&s===Xe.length-2?"new":""} ${ir.has(s+1)?"bad":""}">${rs(t[n])}</span>`).join("");dt("#poem").innerHTML=e||"<i>Press “Next word” to begin.</i>",dt("#next").disabled=Qn(),dt("#auto").disabled=!1}let rr=null;async function X1(i){if(Qn())return;const t=++Bi,e=pr(ve()),n=O1(e,Xe,J.pick,J.play,i_),s=dt("#quick").checked||os,r=dt("#choice");if(r.innerHTML="",rr=null,dt("#next").disabled=!0,Bn){ce.pose.reset=0,Object.assign(ce.pose,mr()),Ho(n),ce.explode&&sr({});const c=i?.55:1;if(s)dt("#phase").textContent="",sr(Object.assign({},...k0().map(h=>h[1])));else for(const[,h,d,f]of k0())if(dt("#phase").textContent=d,!await s_(h,f*c,t)||!await yo(.18*c,t))return}else if(dt("#phase").textContent="",!s&&!await yo(.35,t))return;let a=n.word;const o=ve().vocab,l=e.step(Xe,{rng:()=>0,at:ve().attend&&n.at}).tie;if(ve().attend&&(n.tie=e.closing(Xe,n.tie),n.tie.includes(a)||(a=n.tie[0])),n.tie.length>1&&!i&&J.pick.chance==="you"){if(dt("#phase").textContent=`${n.tie.length} words are equally good`,r.innerHTML="<span>Choose one:</span>"+n.tie.map(c=>`<button data-w="${c}">${rs(o[c])}</button>`).join(""),a=await new Promise(c=>{rr=c}),t!==Bi)return;r.innerHTML=""}else s||(dt("#phase").textContent=n.tie.length>1?`${n.tie.map(c=>o[c]).slice(0,7).join(", ")}: ${J.pick.chance==="spinner"?"the spinner":J.pick.chance==="galton"?"the peg board":"chance"} picks “${o[a]}”`:`Only one word fits: “${o[a]}”`);return l.includes(a)||ir.add(Xe.length),Xe.push(a),Vo(!0),i||dt("#next").focus({preventScroll:!0}),Qn()&&(dt("#phase").textContent=ir.size?"Done. Underlined words are slips of the mechanism.":"Done.",zn()),t}async function r_(){if(Ws)return zn();(Qn()||!Xe.length)&&Go(),Ws=!0,dt("#auto").textContent="Pause";const i=()=>dt("#quick").checked||os;for(;Ws&&!Qn();){const t=await X1(!0);if(!t||t!==Bi||Qn()||!await yo(i()?.22:.5,t))break}Qn()&&zn(),Vo(!0)}dt("#next").onclick=()=>{zn(),X1(!1)};dt("#auto").onclick=r_;dt("#new").onclick=()=>{zn(),Go(),sr(mr())};dt("#choice").onclick=i=>{const t=i.target.closest("button");t&&rr&&rr(+t.dataset.w)};dt("#apart input").oninput=i=>{ce.explode=+i.target.value,ce.update(),ce.fit()};let ie=null;const On={mu:.3,drag:0,grow:0,leaf:.5,mat:"PLA"},or={how:"push"};async function o_(){const i=++Ie;zn(),document.body.classList.add("busy","live"),Qe=null,Bn=null,ie=null,Gn();try{const t=await Oe("machine",{id:"live",model:kn,kinds:["lock","lock"],how:{},settings:{}});if(i!==Ie)return;const e=new F1(kn,On);e.words=[2,1,4],ie={c:e,queue:[],count:[0,0],t:0},a_(),ce.machine(t)}catch(t){i===Ie&&(on=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"))}function a_(){const{c:i}=ie,t=[...kn.vocab.map(n=>n==="."?"full stop":n),"START"],e=n=>`<select data-card="${n}" aria-label="${["Newest word","Word before"][n]}">${t.map((s,r)=>`<option value="${r}" ${i.words[n]===r?"selected":""}>${rs(s)}</option>`).join("")}</select>`;dt("#hands").innerHTML=`<div class="row"><label for="hc">Cards ${e(0)} ${e(1)}</label><input id="hc" type="range" min="-6" max="2.6" step=".1" value="-6"><button data-free="card">Take out</button></div><div class="row"><label for="hB">Pull comb B</label><input id="hB" type="range" min="0" max="${He.pull}" step=".05" value="0"><button data-free="B">Let go</button></div><div class="row"><label for="hC">Pull comb C</label><input id="hC" type="range" min="0" max="${He.pull}" step=".05" value="0"><button data-free="C">Let go</button></div><div class="acts"><button class="main" id="cycle">Do one word for me</button><button id="ten">Do ten</button><button id="clean">Reset all bars</button></div>`}const bo=()=>{ie.queue=[],ie.auto=!1};function B0(i){const{c:t}=ie;ie.queue.push([()=>{i&&(t.words=i,document.querySelectorAll("[data-card]").forEach((e,n)=>{e.value=i[n]}))},0]),F1.moves(or.how).forEach(([e,n],s)=>{n.forEach(([r,a],o)=>ie.queue.push([()=>{o||(ie.text=e),r(t)},a])),s===2&&ie.queue.push([()=>{const r=t.wrong(),a=!r.B.length&&!r.C.length;ie.count[a?0:1]++,ie.said=`${$1(t)}. ${a?"Right":"Wrong: the weights say "+Wo(t.logic().f)}`},.8])})}const Wo=i=>[...i].flatMap((t,e)=>t?[kn.vocab[e]==="."?"full stop":kn.vocab[e]]:[]).join(" or ")||"nothing",$1=i=>"It offers "+Wo(i.x.C.map(t=>t>1.5?1:0));function l_(i){const t=ie,{c:e}=t;if(t.queue.length){for(t.t-=i;t.t<=0&&t.queue.length;){const[l,c]=t.queue.shift();l(),t.t+=c}t.queue.length||(t.t=0,t.text="")}else t.t=0;if(e.set(On),e.step(i),ce.lockLive(e),(t.k=(t.k||0)+1)%6)return;const n=e.wrong(),s=He.pull-.1,r=n.A.length+n.B.length+n.C.length,a=e.S.C>s?`${$1(e)}. ${n.B.length||n.C.length?"Wrong: the weights say "+Wo(e.logic().f):"Right"}`:e.wedged?"The bars are wider than their channels: nothing moves":e.cardStuck?"A card will not go in: a bar is caught":r?`${r} bar${r>1?"s are":" is"} not where it should be (red)`:t.text||"Every bar is where it should be";dt("#phase").textContent=a;const o=dt("#gauge");if(o&&(o.innerHTML=`<dt>Pull on comb B</dt><dd>${e.force("B").toFixed(1)} N</dd><dt>Pull on comb C</dt><dd>${e.force("C").toFixed(1)} N</dd><dt>Bar furthest from home</dt><dd>${e.S.B<.1&&e.S.C<.1&&e.hand.B===null?Math.max(...[...e.x.B,...e.x.C].map(Math.abs)).toFixed(2)+" mm":"in use"}</dd><dt>Words right</dt><dd>${t.count[0]} of ${t.count[0]+t.count[1]}</dd>`),t.queue.length)for(const[l,c]of[["hc",e.card],["hB",e.S.B],["hC",e.S.C]])dt("#"+l).value=c}dt("#hands").addEventListener("input",i=>{const t=ie==null?void 0:ie.c;if(!t)return;bo();const{id:e,value:n}=i.target;e==="hc"?t.cardTo=+n:e==="hB"||e==="hC"?t.hand[e[1]]=+n:i.target.dataset.card&&(t.words=[...t.words],t.words[+i.target.dataset.card]=+n)});dt("#hands").addEventListener("click",i=>{const t=i.target.closest("button"),e=ie==null?void 0:ie.c;if(!t||!e)return;const n=t.dataset.free;if(n)bo(),n==="card"?(e.cardTo=-6,dt("#hc").value=-6):(e.hand[n]=null,dt("#h"+n).value=0);else if(t.id==="clean"){bo(),e.reset(),ie.count=[0,0];for(const[s,r]of[["hc",-6],["hB",0],["hC",0]])dt("#"+s).value=r}else if(t.id==="cycle")B0();else for(let s=0;s<10;s++)B0([Math.floor(Math.random()*5),Math.floor(Math.random()*5),4])});const q1=[["mu","Friction",.1,1.5,.05,i=>i.toFixed(2)],["drag","Rough sides",0,.5,.01,i=>i.toFixed(2)+" N"],["grow","Printed too fat",-.15,.15,.005,i=>(i*1e3).toFixed(0)+" µm"],["leaf","Spring leaf",.35,.65,.01,i=>i.toFixed(2)+" mm"]];function c_(){return`<p>Nothing here follows a script. Springs, friction and teeth decide where every bar goes. Pull the combs yourself in the panel under the machine, then make the print worse and see what fails first.</p>
  <h2>How well did it print?</h2>${q1.map(([i,t,e,n,s,r])=>`<div class="row"><label for="p-${i}">${t}</label><input id="p-${i}" data-ph="${i}" type="range" min="${e}" max="${n}" step="${s}" value="${On[i]}"><output>${r(On[i])}</output></div>`).join("")}
  <div class="row"><label for="p-mat">Plastic</label><select id="p-mat" data-ph="mat">${["PLA","PETG"].map(i=>`<option ${On.mat===i?"selected":""}>${i}</option>`).join("")}</select><span></span></div>
  <div class="row"><label for="p-how">After a word</label><select id="p-how" data-ph="how"><option value="push" ${or.how==="push"?"selected":""}>Push the combs home</option><option value="let go" ${or.how==="let go"?"selected":""}>Only let go</option></select><span></span></div>
  <h2>Now</h2><dl id="gauge"></dl>
  <h2>What this is</h2><p>Each bar and each pulled spine moves on its own under spring force, friction and contact with the teeth it meets. “Printed too fat” counts per side. “Rough sides” is extra drag on every bar, for strings and blobs.</p><p class="soft">Bars cannot tip, climb over teeth, bend or warp in this view. A slower simulation with full contacts covers tipping and climbing; the two are compared in <code>tools/check-physics.mjs</code>. With “Only let go” this view is too kind: in the full simulation a spine also twists and catches. Friction values are guesses until somebody prints one.</p>`}dt("#panel").addEventListener("input",i=>{var e;const t=(e=i.target.dataset)==null?void 0:e.ph;!t||!ie||(t==="how"?or.how=i.target.value:t==="mat"?On.mat=i.target.value:(On[t]=+i.target.value,i.target.nextElementSibling.textContent=q1.find(n=>n[0]===t)[5](On[t])),ie.count=[0,0])});let Kt=null;const si={play:.1,fat:0,mu:.3},h_={big:[z1,Qg],small:[Kg,H1]};let Hn="big",Pe,Y1,ns,j1;const K1=i=>{Hn=i;const[t,e]=h_[i];Pe=t,Y1=e(t),ns=new jg(t),j1=2*Math.PI/(t.patterns.length*Math.floor(8/t.patterns.length))};K1("big");const u_=i=>i===Pe.V||Pe.vocab[i]===".",io=i=>i.join(" ").replaceAll("_"," ").replace(/ \./g,"."),d_=["Pull comb B: it reads the memory","Pull comb C: one word can move, and does","Shut the door: it holds the word","Let comb C go","Let comb B go","Open the gates of the memories this word may write","Pull the code bars: they read the word","Pull comb A: the memory copies the code","Shut the gates: the word is stored","Let comb A go","Let the code bars go","Open the door"],f_=()=>new Yg(Pe,{L:Hn==="big"?{loose:G1}:{},play:si.play,fat:si.fat,mu:si.mu,lag:.1,rng:Uo(Math.floor(Math.random()*1e6))});function ar(i=!1){Object.assign(Kt,{sim:f_(),st:ns.start,want:null,line:[],told:"",bad:"",goal:0,spun:!0,pat:0,disc:0,run:i,was:-1}),Kt.sim.noise=Pe.patterns[0]}async function Z1(){const i=++Ie;zn(),document.body.classList.add("busy"),Qe=null,Bn=null,Gn();try{const t=await Oe("crank",{id:"crank",big:Hn==="big"});if(i!==Ie)return;Kt={info:t.info,poems:[]},ar(),dt("#hands").innerHTML='<p id="verse" class="verse"></p><div class="row"><label for="kr">Turn the crank</label><input id="kr" type="range" min="0" max="360" step="1" value="0"><output id="deg">0°</output></div><div class="acts"><button class="main" id="k1">One word</button><button id="kgo">Keep turning</button><button id="k0">Start again</button></div>',ce.crankParts(t,Y1),Gn()}catch(t){i===Ie&&(dt("#phase").textContent=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"))}function p_(i){var o;const t=Kt,{sim:e}=t;if(!e)return;if(t.run&&!t.bad&&(t.goal=Math.max(t.goal,e.angle+5)),t.owed=e.angle<t.goal&&!t.bad?Math.min(40,(t.owed||0)+(t.grip==null?75:300)*i):0,e.angle<t.goal&&!t.bad){const l=Math.min(Math.ceil(t.goal),e.angle+Math.floor(t.owed));for(let c=Math.floor(e.angle)+1;c<=l+1e-6;c++){t.owed--,e.turn(c);const h=c%360;if(h===75){const d=ns.step(t.st,Pe.patterns[t.pat]),f=e.bit("C").flatMap((p,_)=>p?[_]:[]);if(t.v=f[0]??Pe.V,f.join()!==d.words.join()){t.bad="Wrong word: the weights say "+(d.words.map(p=>Pe.vocab[p]).join(" or ")||"the end");break}t.line.push(Pe.vocab[t.v]),u_(t.v)&&(t.poems.push(io(t.line)),t.line=[])}if(h===185&&(t.pat=Math.floor(Math.random()*Pe.patterns.length),t.spin=t.pat*j1+2*Math.PI*(1+Math.floor(t.disc/2/Math.PI)),e.noise=Pe.patterns[t.pat]),h===0&&(t.st=ns.next(t.st,t.v),e.bit("A").join()!==ns.inputs(t.st,Pe.patterns[t.pat]).join()&&(t.bad="The memory holds the wrong word")),e.jams.length&&(t.bad="Jammed: a tooth is not where its pocket is"),t.bad)break}}t.spin!=null&&(t.disc=Math.min(t.spin,t.disc+i*14),t.disc>=t.spin&&(t.disc=t.spin,t.spin=null)),ce.crankLive(e,t.disc);const n=e.angle%360,s=e.angle>0;t.grip==null&&(dt("#kr").value=n),dt("#deg").textContent=Math.round(n)+"°";const r=t.bad||(s?n>180&&n<212&&t.spin!=null?Hn==="big"&&!((o=Pe.E[t.v])!=null&&o[Pe.mute])?"The disc is locked out: the next word must come from memory":"Spin the small red disc: chance for the next word":d_[Math.min(11,Math.floor(n/30))]:"Turn the crank. Everything else happens by itself, except spinning the small disc");dt("#phase").textContent!==r&&(dt("#phase").textContent=r);const a=Hn==="big"?(t.line.length?io(t.line):t.poems.at(-1)||"").replace(/, /g,`,
`):[...t.poems.slice(-2),io(t.line)].filter(Boolean).join(" ");t.told!==a&&(t.told=a,dt("#verse").textContent=a),dt("#kgo").textContent!==(t.run?"Stop":"Keep turning")&&(dt("#kgo").textContent=t.run?"Stop":"Keep turning")}dt("#hands").addEventListener("input",i=>{if(i.target.id!=="kr"||!Kt)return;Kt.run=!1;const t=Kt.sim.angle;Kt.grip??(Kt.grip=Math.floor(t/360+1e-6)*360),Kt.goal=Math.max(t,Kt.grip+ +i.target.value)});for(const i of["change","pointerup","pointercancel","focusout"])dt("#hands").addEventListener(i,t=>{t.target.id==="kr"&&Kt&&(Kt.grip=null)});dt("#hands").addEventListener("click",i=>{const t=i.target.id;!Kt||!/^k[1g0]/.test(t)||(t==="k0"?(Kt.poems=[],ar()):(Kt.bad&&ar(),t==="k1"?(Kt.run=!1,Kt.goal=(Math.floor(Kt.sim.angle/360+1e-6)+1)*360):(Kt.run=!Kt.run,Kt.run||(Kt.goal=Kt.sim.angle))))});const J1=[["play","Loose bars",0,.4,.01,i=>i.toFixed(2)+" mm"],["fat","Teeth too fat",0,.2,.01,i=>i.toFixed(2)+" mm"],["mu","Friction",.1,1.2,.05,i=>i.toFixed(2)]];function m_(){const i=Kt==null?void 0:Kt.info,t=Hn==="big";return`<div class="row"><label for="csize">Machine</label><select id="csize"><option value="big" ${t?"selected":""}>Two million poems</option><option value="small" ${t?"":"selected"}>Small: two poems</option></select><span></span></div>
  ${t?`<p>This machine writes three-line poems by itself: 2,097,152 different ones, all equally likely. The third line brings back the creature of the first and the weather of the second.</p>
  <h2>How it does that</h2><ul><li><b>Chance:</b> a disc with eight positions, spun by hand once per word. It does not grow with the number of poems. Eight choices, made again for word after word, multiply.</li><li><b>Memory:</b> orange bars hold a 1: the kind of the newest word, the creature and the weather.</li><li><b>Looking back:</b> “the”, “one”, “no” and “this” lock the disc out. Then only the remembered creature is free.</li><li><b>The drive:</b> two cam wheels pull every comb straight, at the right moment. Two plain wheels keep them in step.</li></ul>`:`<p>The same mechanism, small enough to print first. It writes two poems: “moon sings to fox” and “fox sings to moon”.</p>
  <h2>How it does that</h2><ul><li><b>Chance:</b> a small disc, spun by hand once per word, sets one random bar.</li><li><b>Memory:</b> orange bars hold a 1. Gates decide which memories a word may write.</li><li><b>The end:</b> when no word can move, the memory clears itself and a new poem starts.</li></ul>`}
  <h2>How well did it print?</h2>${J1.map(([e,n,s,r,a,o])=>`<div class="row"><label for="c-${e}">${n}</label><input id="c-${e}" data-ck="${e}" type="range" min="${s}" max="${r}" step="${a}" value="${si[e]}"><output>${o(si[e])}</output></div>`).join("")}<p class="soft">Moving a slider starts the machine again. The motion is simulated bar by bar. Tipping, bending and wear are not in it.</p>
  <h2>Print it</h2>${i?`<dl><dt>Printed parts</dt><dd>${i.count}, nothing to buy</dd><dt>Plastic</dt><dd>about ${Math.round(i.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${gr(i.hours)} on ${i.plates} plates</dd>${t?"<dt>Size</dt><dd>about 45 × 48 cm</dd><dt>Force</dt><dd>about 25 N at the knob, once per turn</dd>":""}</dl><p></p>`:""}<button class="main" data-zip="crank" ${i?"":"disabled"}>Download the crank machine</button><p class="warn">Nobody has printed this. ${t?"Print the four-word comb test and the small crank machine first: they have the same springs, teeth and latches.":"It has finer teeth than the hand-pulled combs (0.9 mm), so print the four-word comb test first."}</p>
  ${t?"<h2>Where the weights come from</h2><p>Not from reading poems. I wrote the pattern of the poem and the word lists, and a computer search found 20 hidden bars that follow it. Every state of the machine was then checked with every position of the disc.</p>":""}`}dt("#panel").addEventListener("change",i=>{i.target.id==="csize"&&(K1(i.target.value),Kt=null,Z1())});dt("#panel").addEventListener("input",i=>{var e;const t=(e=i.target.dataset)==null?void 0:e.ck;t&&(si[t]=+i.target.value,i.target.nextElementSibling.textContent=J1.find(n=>n[0]===t)[5](si[t]),Kt&&ar(Kt.run))});function g_(){if(J.poet==="attention"&&J.fam[0]==="lock"&&!J.own)return!1;const i=yn.find(t=>t.layers[0]==="lock");return i.layers.forEach((t,e)=>gn(e,t)),Object.assign(J.pick,i.pick),J.own=null,J.poet="attention",on="",!0}const z0=(i,t)=>`<span class="pins">${i.map(e=>t?`<i class="${e?"one":"nil"}">${e}</i>`:`<i class="${e?e>1?"one":"nil":""}">${e?e-1:"·"}</i>`).join("")}</span>`;function __(){const i=er,t=Qe;i.scores.test;const e=n=>{const s=i.vocab.indexOf(n),r=i.attend.Q[s].flatMap((a,o)=>a.some(Boolean)?[z0(a)+`<small>${["line before","the line itself","line after"][o]}</small>`]:[]);return`<tr><th>${n}</th><td>${z0(i.attend.K[s],!0)}</td><td>${r.join("<br>")||"nothing"}</td></tr>`};return`<p>A language model of one transformer block, in plastic. It learned from 1,500 short poems what to look for. Nobody told it what a creature is.</p>
  <h2>How it looks back</h2><ol><li>The poem lies on a rack, one printed strip per line. Holes in a strip spell the word’s <b>key</b>: five bits.</li><li>The card of the newest word has pins underneath, its <b>question</b>. Step it up the poem. It lies flat where every pin finds a hole.</li><li>Pick any line where it lies flat. That word goes into the comb machine beside the newest word and the one before.</li><li>Pull the two combs. The words that step back may come next. Pick one, and lay its strip on the rack.</li></ol>
  <h2>What it learned to ask</h2><table class="keys"><tr><th></th><th>Key</th><th>Asks</th></tr>${i.show.map(e).join("")}</table><p class="soft">A dot is a bit it does not care about: no pin.</p>
  <p>Every creature asks “is the line before me?”, which finds what it did. Every verb asks “is this a creature, and am I on the next line?”, which finds who did it. To ask that, the model gave all seven creatures a 1 in the fourth bit.</p>
  <h2>Does looking back help?</h2><table class="keys"><tr><th>Recalls exactly the right word</th><th>New poems</th><th>New pairs</th></tr>${i.compare.map(([n,s,r])=>`<tr><td>${n}</td><td>${s}</td><td>${r}</td></tr>`).join("")}</table>
  <p class="soft">1,000 poems each. In “new pairs” the machine must recall a creature with a verb it never met together in training.</p><p>Of 20,000 poems it wrote alone, 96 in 100 kept the form and recalled only things that were true.</p>
  <h2>Compared with a real one</h2><table class="keys"><tr><th>Transformer</th><th>Here</th></tr><tr><td>Query, key</td><td>pins, holes</td></tr><tr><td>Softmax and sampling</td><td>you pick a line that fits</td></tr><tr><td>Value</td><td>the word on that line</td></tr><tr><td>MLP</td><td>${i.H} hidden bars</td></tr><tr><td>Heads and layers</td><td>one of each</td></tr></table>
  <h2>Print it</h2>${t?`<dl><dt>To put together</dt><dd>a board, three combs and a rack</dd><dt>Loose pieces</dt><dd>${t.count-5} word cards and strips</dd><dt>To buy</dt><dd>nothing</dd><dt>Plastic</dt><dd>about ${Math.round(t.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${gr(t.hours)} on ${t.plates} plates</dd></dl><p></p>`:""}<button class="main" data-zip="main" ${t?"":"disabled"}>Download the machine</button><p></p><h2>Try the look-up first</h2><p>A short rack, eight strips and four cards: about 1 hour and 45 g. The file says on which line each card must lie flat.</p><button data-zip="look">Download the look-up test</button><p class="warn">Nobody has printed any of this. For the combs, print the four-word comb test too: it has the same springs and teeth.</p>`}const v_=[["build","Build"],["physics","Physics"],["attention","Attention"],["crank","Crank"],["compare","Compare"],["scale","Scale"],["print","Print"]],so=i=>`<span class="dots" role="img" aria-label="${i} of 5">${[1,2,3,4,5].map(t=>`<i class="${t<=i?"on":""}"></i>`).join("")}</span>`,Q1={physics:"Simulated with friction",fit:"Every position checked for collisions",estimate:"Estimated from tolerances"},Ui=i=>Math.cbrt(i.print*i.work*i.build)*2,gr=i=>i<1?Math.round(i*60)+" min":Math.round(i)+" h",Xs={};let H0="",G0=null;const x_=()=>{var t,e;const i=JSON.stringify([J.pick,J.play,J.poet,(e=(t=J.own)==null?void 0:t.vocab)==null?void 0:e.length]);return i!==H0&&(H0=i,G0=qp(ve(),J.pick,J.play)),G0};function Gn(){dt("nav").innerHTML=v_.map(([e,n])=>`<button role="tab" data-tab="${e}" aria-selected="${de===e}">${n}</button>`).join("");const i=yn.find(e=>e.layers.every((n,s)=>n===J.fam[s]));dt("#what").textContent=de==="crank"?Hn==="big"?"Two million poems from one crank":"Four words, and nobody has to choose":de==="physics"?"The four-word test machine, simulated live":J.poet==="attention"&&J.fam[0]==="lock"&&!J.own?"A tiny transformer that looks back":i?i.line:"Your own mix";const t=de==="physics"||de==="crank"?"":[on,M_()].filter(Boolean).join(" ");dt("#notice").hidden=!t,dt("#notice").textContent=t,dt("#body").innerHTML={build:y_,physics:c_,attention:__,crank:m_,compare:el,scale:E_,print:w_}[de](),de==="compare"&&b_()}const M_=()=>{if(Bo())return"";const i=Nn[J.fam[0]].full?1:0,t=J.pick["add"+(i+1)],e=(i?ve().W2:ve().W1).length,n=N1(t,J.play);return`This is one unit, as a sample: there is no complete machine for it yet. At ${J.play.toFixed(2)} mm of joint play I expect it to hold about ${n} inputs; layer ${i+1} has ${e}.${n<e?" The poem shows the slips.":""}`},ro=i=>`<button data-slot="${i}"><span>${W1(i).name}</span><b>${In[J.pick[i]].name}</b><em>Change</em></button>`;function y_(){const i=ve(),t=x_(),e=i.H;return`<h2>Start from a machine</h2><div class="presets">${yn.map(n=>`<button data-preset="${n.id}" aria-pressed="${n.layers.every((s,r)=>s===J.fam[r])}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>
  ${J.fam[0]==="lock"&&!J.own?`<h2>Who is writing?</h2><div class="presets">${ko.map(n=>`<button data-poet="${n.id}" aria-pressed="${n.id===J.poet}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>${i.voice?'<p class="soft">The four voices share the board, combs A and B and all cards. To change the voice you lift off comb C and lay on another.</p>':J.poet==="real"?'<p class="soft">Trained on lines from public-domain books and tested on books it never saw. It beats a look-up table of the same size by about 8 %. The lines hold for three or four words, then drift.</p>':""}`:""}
  <h2>Layer 1 <small>${i.W1.length} inputs, ${e} hidden units</small></h2><div class="slots">${ki[0].map(ro).join("")}</div>
  <h2>Layer 2 <small>${e} hidden units, ${i.vocab.length} words</small></h2><div class="slots">${ki[1].map(ro).join("")}</div>
  <h2>Around it</h2><div class="slots">${["enter","remember","chance"].map(ro).join("")}</div>
  <h2>This machine</h2>${tl()}
  <h2>How it would write <small>simulated</small></h2><div class="row"><label for="play">Loose joints</label><input id="play" type="range" min="0" max=".6" step=".05" value="${J.play}"><output>${J.play.toFixed(2)} mm</output></div>
  <dl><dt>Words right</dt><dd>${O0(t.words)}</dd><dt>Poems without a slip</dt><dd>${O0(t.poems)}</dd><dt>Different poems in 160</dt><dd>${Math.round(t.distinct*160)}</dd></dl>${J.fam[0]==="lock"?'<p class="soft">The combs stay exact up to 0.25 mm of play each way. Beyond that bars start to jam; this slider does not model jams.</p>':""}`}const tl=()=>Qe?`<dl><dt>Printed parts</dt><dd>${Qe.count}${J.fam[0]==="lock"?", of which 4 are the machine and the rest are word cards":""}</dd><dt>Not printed</dt><dd>${Qe.bought.join(", ")||"Nothing"}</dd><dt>Plastic</dt><dd>about ${Math.round(Qe.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${gr(Qe.hours)} on ${Qe.plates} plates</dd></dl>`:Bo()?'<p class="soft">Measuring the parts.</p>':'<p class="soft">Only a sample of this one can be printed.</p>';function el(){const i=[...U1],t=J.play;return`<h2>Whole machines</h2><div class="scroll"><table><tr><th>Machine</th><th class="n">Parts</th><th class="n">Plastic</th><th class="n">Printing</th><th>Bought</th></tr>${yn.map(e=>{const n=Xs[e.id];return`<tr><td><button data-preset="${e.id}">${e.name}</button></td>${n?`<td class="n">${n.count}</td><td class="n">${Math.round(n.grams/10)*10} g</td><td class="n">${gr(n.hours)}</td><td>${n.bought.length?"Balls":"Nothing"}</td>`:'<td colspan="4" class="soft">Measuring</td>'}</tr>`}).join("")}</table></div>
  <h2>Mechanisms, best first</h2><p>The score combines three marks out of 5: comes off the printer working, calculates reliably, and needs little assembly. The marks are my judgement; the last line of each entry says what is behind them.</p>
  ${i.map(e=>`<h2>${e.name}</h2><table><tr><th></th><th class="n">Print</th><th class="n">Work</th><th class="n">Build</th><th class="n">Score</th></tr>${Do.filter(n=>n.slot===e.id).sort((n,s)=>Ui(s)-Ui(n)).map(n=>`<tr><td><button data-look="${n.id}">${n.name}</button><small>${n.none?"No part":Q1[n.proof]}${tr[n.id]?`. ${(s=>s>=300?"No limit found":"Up to "+s+" inputs")(N1(n.id,t))}`:""}${n.bought?`. Needs ${n.bought}`:""}</small></td><td class="n">${n.print}</td><td class="n">${n.work}</td><td class="n">${n.build}</td><td class="n"><b>${Ui(n).toFixed(1)}</b></td></tr>`).join("")}</table>`).join("")}
  <p class="soft">“Up to n inputs” is where one reading in a thousand goes wrong with ${t.toFixed(2)} mm of joint play, from the error estimate for that adder.</p>`}let oo=!1;async function b_(){if(!oo){for(const i of yn)if(!Xs[i.id]){oo=!0;try{const t=i.layers[0]==="lock";Xs[i.id]=(await Oe("machine",{id:"cmp",model:t?Io:No,kinds:i.layers.map(e=>nr[e]),how:{entry:i.pick.enter==="key"?"keys":"drums",memory:"slots"},settings:{}})).info}catch{Xs[i.id]=null}if(oo=!1,de!=="compare")return;dt("#body").querySelector(".scroll").outerHTML=new DOMParser().parseFromString(el(),"text/html").querySelector(".scroll").outerHTML}}}const as={V:28,H:10},S_=[["This machine",28,10],["Bigger poems",56,46],["200 words",200,150],["1000 words",1e3,600]];function E_(){const{V:i,H:t}=as,e=Math.ceil(Math.log2(i+1))+2,n=3*e,s=n*t+t*i,r=s*.53/1e4,a=Math.ceil(n/28)*Math.ceil(t/28)+Math.ceil(t/28)*Math.ceil(i/28),o=h=>s*{lock:.73,click:1.6,ball:2.7}[h],l=h=>h<1e3?Math.round(h/10)*10+" g":(h/1e3).toFixed(h<1e4?1:0)+" kg",c=(h,d)=>{const f=pr(h),p=[];let _=7;const g=()=>(_=_*16807%2147483647)/2147483647;for(let m=0;m<d;m++)p.push(f.write({rng:g},25).words.join(" ").replace(/ ([.,])/g,"$1"));return p};return`<h2>How far does it go?</h2><p>The machine grows with the number of crossings: every input meets every unit. Double the words and the units, and it is about three to four times as big.</p>
  <div class="presets">${S_.map(([h,d,f])=>`<button data-size="${d},${f}" aria-pressed="${i===d&&t===f}"><b>${h}</b><span>${f} hidden units</span></button>`).join("")}</div>
  <div class="row"><label for="zv">Words</label><input id="zv" type="range" min="10" max="1000" step="2" value="${i}"><output>${i}</output></div><div class="row"><label for="zh">Hidden units</label><input id="zh" type="range" min="4" max="600" step="2" value="${t}"><output>${t}</output></div>
  <dl><dt>Crossings (weights)</dt><dd>${s.toLocaleString("en")}</dd><dt>Working area</dt><dd>${r<1?(r*1e4).toFixed(0)+" cm²":r.toFixed(1)+" m²"}</dd><dt>Tiles of 28 by 28</dt><dd>${a}</dd><dt>Plastic, combs</dt><dd>${l(o("lock"))}</dd><dt>Plastic, star wheels</dt><dd>${l(o("click"))}</dd><dt>Plastic, balls</dt><dd>${l(o("ball"))}</dd></dl><p class="soft">Rough figures, scaled up from the measured parts of the small machines.</p>
  <h2>What limits each kind</h2><ul><li>Combs: an extra tile adds friction, not error. They need more hidden units than counting machines, because they cannot count.</li><li>Star wheels: a wheel counts to 11. Bigger layers need a carry wheel.</li><li>Balls: tall columns. A tile 28 rows deep needs about 6 cm of slope.</li><li>Analog adders stop at 5 to 60 inputs, whatever the size of the printer.</li></ul>
  <h2>What more words buy</h2><p>A trained model of 56 words and 46 hidden units (5 tiles, simulated only) writes:</p>${c(Fm,3).map(h=>`<p class="verse">${rs(h)}</p>`).join("")}<p>The machine on the bench writes:</p>${c(Io,3).map(h=>`<p class="verse">${rs(h)}</p>`).join("")}
  <h2>Other things than words</h2><p>The same counting layers can read handwritten digits. I trained hole-or-no-hole networks on 8 by 8 pixel digits and tested them on 450 unseen ones:</p><table><tr><th class="n">Hidden units</th><th class="n">Holes</th><th class="n">Digits right</th></tr><tr><td class="n">16</td><td class="n">316</td><td class="n">58 to 67 %</td></tr><tr><td class="n">40</td><td class="n">802</td><td class="n">81 to 83 %</td></tr><tr><td class="n">100</td><td class="n">1,834</td><td class="n">91 %</td></tr></table><p class="soft">Two training runs each. Some units add up 13, so this wants balls or a carry wheel. You would draw the digit with 64 sliders.</p>
  <h2>And GPT-2?</h2><p>124 million weights at one crossing each would cover about 6,600 m²: nearly a football pitch, printed. Its weights are also not yes or no, so in truth several pitches.</p>`}function w_(){const i=J.fam[0];return`<p class="warn"><b>Nobody has printed this yet.</b> The parts are checked in software for collisions, readings, tolerances and, for the combs, friction. Files downloaded before 22 December 2026 had cards that were too short: do not print those. Print the small test first.</p>
  <h2>1. Test print</h2><p>${i==="lock"?"A complete machine with four words. It writes “fox sings moon sings.” It has the same springs and clearances as the big one.":"One small layer, six inputs by four outputs, with the same clearances as the big one."}</p><button data-zip="test">Download test print</button>
  <h2>2. The machine</h2>${tl()}<p></p><button class="main" data-zip="main" ${Bn?"":"disabled"}>Download the machine</button>${i==="lock"&&ve().voice?' <button data-zip="swap">Only this voice’s comb C</button>':""}<p class="soft">A zip with filled plates (3MF), every part (STL) and the assembly steps.</p>
  <h2>Settings</h2><p class="soft">0.4 mm nozzle, 0.2 mm layers, two walls, 15 % infill, no supports. PETG for the combs if you have it: it bends further than PLA.</p>
  ${i==="lock"?'<p class="soft">The combs have one fixed set of clearances: 0.25 mm between tooth and pocket.</p>':`<div class="row"><label for="gap">Clearance</label><input id="gap" type="range" min=".2" max=".45" step=".05" value="${J.set.gap}"><output>${J.set.gap.toFixed(2)} mm</output></div>`}
  <h2>Your own weights</h2><p>Load a JSON file with your vocabulary and weights and the machine is cut again to fit. The download contains <code>model.json</code> as an example of the format.</p><button id="load">Load weights</button> ${J.own?'<button id="unload">Back to mine</button>':""}<input type="file" id="file" accept=".json,application/json" hidden>
  <p class="soft">The same generator runs on the command line: <code>npm run generate -- model.json machine.zip</code></p>
  <h2>Assembly</h2>${i==="lock"?"<ol><li>Lay the base board down.</li><li>Feed the tips of comb A, the inputs, under the name ledge from behind, then press its spine down over the studs.</li><li>Lay comb B across it, teeth up.</li><li>Lay comb C on top, names to the front.</li></ol><p>That is all of it. No screws, glue, axles or balls.</p>":"<p>The steps are in the README of the download: panels and pegs first, then each layer, then the drums or keys. Count on an afternoon.</p>"}`}let ne=null,lr=null,nl=null,Kn=0;const T_=i=>ki.findIndex(t=>t.includes(i));function V0(i,t){nl=i,lr=t||J.pick[i];const e=W1(i),n=dt("#picker");n.hidden=!1;const s=T_(i),r=Do.filter(a=>a.slot===e.id).sort((a,o)=>Ui(o)-Ui(a));n.innerHTML=`<header><h2>${e.name}</h2><button data-close>Close</button></header><div class="show"><canvas aria-label="Moving sample"></canvas><p></p></div><div id="list"><p class="soft">${e.ask}${s>=0?`, in layer ${s+1}`:""}.</p>${r.map(a=>`<div class="opt" data-id="${a.id}"><button aria-expanded="false"><h3>${a.name}<small>${Ui(a).toFixed(1)}</small></h3><p>${a.how}</p></button><div class="more"><ul><li>${a.good}</li><li class="no">${a.bad}</li></ul><div class="rate"><span>Prints well</span>${so(a.print)}<span>Works reliably</span>${so(a.work)}<span>Little assembly</span>${so(a.build)}</div><p class="soft">${a.none?"":Q1[a.proof]+". "}${a.bought?"Needs "+a.bought+".":a.none?"No part.":"Nothing to buy."}</p><div class="acts"><button class="main" data-use="${a.id}">${a.id===J.pick[i]?"In use":"Use this"}</button>${a.none?"":'<button data-zip="cell">Download this sample</button>'}</div></div></div>`).join("")}</div>`,ne=new D1(n.querySelector("canvas"),{up:.7}),sl(lr),n.querySelector("[data-close]").focus()}function So(){var i,t;dt("#picker").hidden=!0,dt("#picker").innerHTML="",ne==null||ne.clear(),ne==null||ne.r.dispose(),(t=ne==null?void 0:(i=ne.r).forceContextLoss)==null||t.call(i),ne=null,Kn++}const il=i=>`^(?!key|recall|dock|drum|panel|cross|tray)[a-z]+${i}(-\\d+)?$${i===2?"|^finish$|^bail$":""}`;async function sl(i){lr=i;const t=In[i],e=++Kn;for(const s of document.querySelectorAll(".opt")){const r=s.dataset.id===i;s.classList.toggle("on",r),s.firstElementChild.setAttribute("aria-expanded",r)}const n=dt(".show p");if(n.textContent=t.none?"Nothing to show: this one needs no part.":"Cutting the sample",ne.clear(),ne.dirty=!0,ne.loop=null,!t.none)try{if(t.cell){const s=await Oe("cell",{id:"cell",name:t.cell});if(e!==Kn)return;ne.sample(s)}else{const[s,r,a]=t.tile;if(s==="lock"){const l=await Oe("machine",{id:"cell",model:kn,kinds:["lock","lock"],how:{},settings:{}});if(e!==Kn)return;ne.machine(l,{focus:new RegExp("^"+r)}),W0(kn)}else if(s==="wheels"||s==="balls"){const l=await Oe("machine",{id:"cell",model:xo,kinds:[s,s],how:{entry:"keys",memory:"slots"},settings:{},only:il(r)});if(e!==Kn)return;ne.machine(l,{focus:a,turn:r===2?[.8,-1]:[-1,-.5]}),W0(xo)}else{const l={key:"^key-(crow|frog|moon|the|sings|stop)$",drum:"^drum",memory:"^(memory|recall-(crow|frog|fox|moon|rain|snow))$",rail:"^(rail|finder.)$"}[s],c=await Oe("machine",{id:"cell",model:No,kinds:["wheels","wheels"],how:{entry:s==="key"?"keys":"drums",memory:s==="rail"?"rail":"slots"},settings:{},only:l});if(e!==Kn)return;ne.exhibit(c)}}n.textContent=t.cell||!ne.loop?"":"A small one with four words, moving slowly"}catch(s){e===Kn&&(n.textContent=s.message)}}function W0(i){const t=pr(i);let e=[t.V];const n=i.kind==="lock",s=n?[{key:1},{push1:1},{add1:1},{pick:1}]:[{shoe:1},{push1:1,push2:1},{add1:1,add2:1},{pick:1}];let r=0,a=ne;const o=()=>{a.pose={...mr(),key:n?0:1};const l=t.step(e);a.show(l,i),e.push(l.word),l.word===t.stop&&(e=[t.V])};if(o(),os){a.pose={...Lo,key:1,push1:1,add1:1,push2:1,add2:1,pick:1,shoe:1},a.update();return}a.loop=l=>{r+=l/1.5;const c=Math.floor(r);if(c>=s.length){r>s.length+.9&&(r=0,o());return}for(let h=0;h<s.length;h++)for(const d in s[h])a.pose[d]=h<c?1:h>c?0:r-c;a.update()}}async function A_(i,t){const e=t.textContent;t.disabled=!0,t.textContent="Packing";try{let n=i==="crank"?Hn==="big"?"Crank machine, two million poems":"Crank machine, four words":i==="cell"?In[lr].name:J.fam.map(a=>Nn[a].name).join(" + ");if(i==="look"&&(n="Look-up test print"),i==="main"&&ve()===er&&(n="Attention machine"),i==="test"){const a=J.fam[0],o=Nn[a].full?a:"click";n="Test print, "+Nn[o].name,await Oe("machine",o==="lock"?{id:"test",model:kn,kinds:["lock","lock"],how:{},settings:{}}:{id:"test",model:xo,kinds:[nr[o],nr[o]],how:{entry:"keys"},settings:J.set,only:il(1)+"|^pin$|^peg$|^longpeg$"})}i==="swap"&&(n="Voice comb, "+ve().voice,await Oe("machine",{id:i,model:ve(),kinds:["lock","lock"],how:{},settings:{},only:"^combC$"}));const s=await(i==="look"?Oe("lookTest",{model:er}):Oe("zip",{id:i,title:n})),r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/zip"})),r.download=`poem-engine-${n.toLowerCase().replace(/[^a-z]+/g,"-")}.zip`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),9e3),t.textContent=e}catch(n){t.textContent="Could not pack: "+n.message}t.disabled=!1}dt("#panel").addEventListener("click",i=>{const t=i.target.closest("button");if(!t)return;const e=t.dataset;if(e.tab){const n=de;de=e.tab,Gn(),(de==="attention"&&g_()||n!==de&&[n,de].some(r=>r==="physics"||r==="crank"))&&ii(),dt("#body").scrollTop=0,document.querySelector(`[data-tab=${de}]`).focus()}else if(e.poet)J.poet=e.poet,on="",ii();else if(e.preset)zo(yn.find(n=>n.id===e.preset));else if(e.slot)V0(e.slot);else if("close"in e)So();else if(e.use){const n=nl;So(),J.pick[n]!==e.use&&n_(n,e.use)}else if(e.zip)A_(e.zip,t);else if(e.look){const n=In[e.look].slot;V0({weigh:"weigh1",add:"add1",decide:"decide1",pick:"pick2"}[n]||n,e.look)}else e.size?([as.V,as.H]=e.size.split(",").map(Number),$s()):t.id==="load"?dt("#file").click():t.id==="unload"?(J.own=null,ii()):t.parentElement.classList.contains("opt")&&sl(t.parentElement.dataset.id)});const $s=i=>{var e;const t=dt("#body").scrollTop;Gn(),dt("#body").scrollTop=t,i&&((e=dt("#"+i))==null||e.focus())};dt("#panel").addEventListener("input",i=>{const{id:t,value:e}=i.target;t==="play"?(J.play=+e,$s(t)):t==="zv"?(as.V=+e,$s(t)):t==="zh"?(as.H=+e,$s(t)):t==="gap"&&(i.target.nextElementSibling.textContent=(+e).toFixed(2)+" mm")});dt("#panel").addEventListener("change",async i=>{if(i.target.id==="gap"&&(J.set.gap=+i.target.value,ii()),i.target.id==="file"){const t=i.target.files[0];if(!t)return;try{const e=JSON.parse(await t.text()),n=Kp(e);if(n.length)throw new Error(n.join(". "));if(J.own=e,e.kind==="lock"!=(J.fam[0]==="lock"))return zo(yn[e.kind==="lock"?0:1]);on="",ii()}catch(e){on="Could not use that file: "+e.message,Gn()}}});addEventListener("keydown",i=>{i.key==="Escape"&&!dt("#picker").hidden&&So()});let X0=performance.now();const rl=i=>{var e;const t=Math.min(.1,(i-X0)/1e3);X0=i,ie&&l_(t),Kt&&p_(t),ce.render(os?0:t),ne&&((e=ne.loop)==null||e.call(ne,t),ne.render(os?0:t)),requestAnimationFrame(rl)};requestAnimationFrame(rl);const ls=location.hash.slice(1).replace(/^m=/,""),C_=yn.find(i=>i.id===ls);["physics","crank","attention"].includes(ls)&&(de=ls);ko.some(i=>i.id===ls)&&(J.poet=ls);zo(C_||yn[0]);
