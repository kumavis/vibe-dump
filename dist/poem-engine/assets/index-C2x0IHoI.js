(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const o of r.addedNodes)o.tagName==="LINK"&&o.rel==="modulepreload"&&n(o)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const ca="160",ii={ROTATE:0,DOLLY:1,PAN:2},si={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Ol=0,Ua=1,Fl=2,w0=1,A0=2,ln=3,Un=0,we=1,hn=2,An=0,Ti=1,Na=2,Ia=3,Oa=4,Bl=5,Wn=100,kl=101,zl=102,Fa=103,Ba=104,Hl=200,Gl=201,Vl=202,Wl=203,qr=204,Yr=205,Xl=206,$l=207,ql=208,Yl=209,jl=210,Kl=211,Zl=212,Jl=213,Ql=214,t1=0,e1=1,n1=2,Os=3,i1=4,s1=5,r1=6,a1=7,R0=0,o1=1,l1=2,Rn=0,c1=1,h1=2,u1=3,d1=4,f1=5,p1=6,C0=300,Ri=301,Ci=302,jr=303,Kr=304,Ks=306,Zr=1e3,$e=1001,Jr=1002,be=1003,ka=1004,or=1005,Fe=1006,m1=1007,Ki=1008,Cn=1009,g1=1010,_1=1011,ha=1012,L0=1013,Tn=1014,wn=1015,Zi=1016,P0=1017,D0=1018,qn=1020,v1=1021,qe=1023,x1=1024,M1=1025,Yn=1026,Li=1027,y1=1028,U0=1029,S1=1030,N0=1031,I0=1033,lr=33776,cr=33777,hr=33778,ur=33779,za=35840,Ha=35841,Ga=35842,Va=35843,O0=36196,Wa=37492,Xa=37496,$a=37808,qa=37809,Ya=37810,ja=37811,Ka=37812,Za=37813,Ja=37814,Qa=37815,to=37816,eo=37817,no=37818,io=37819,so=37820,ro=37821,dr=36492,ao=36494,oo=36495,E1=36283,lo=36284,co=36285,ho=36286,F0=3e3,jn=3001,b1=3200,T1=3201,B0=0,w1=1,ke="",_e="srgb",fn="srgb-linear",ua="display-p3",Zs="display-p3-linear",Fs="linear",te="srgb",Bs="rec709",ks="p3",ri=7680,uo=519,A1=512,R1=513,C1=514,k0=515,L1=516,P1=517,D1=518,U1=519,fo=35044,po="300 es",Qr=1035,dn=2e3,zs=2001;class ni{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}}const ye=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ps=Math.PI/180,ta=180/Math.PI;function ns(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ye[i&255]+ye[i>>8&255]+ye[i>>16&255]+ye[i>>24&255]+"-"+ye[t&255]+ye[t>>8&255]+"-"+ye[t>>16&15|64]+ye[t>>24&255]+"-"+ye[e&63|128]+ye[e>>8&255]+"-"+ye[e>>16&255]+ye[e>>24&255]+ye[n&255]+ye[n>>8&255]+ye[n>>16&255]+ye[n>>24&255]).toLowerCase()}function ve(i,t,e){return Math.max(t,Math.min(e,i))}function N1(i,t){return(i%t+t)%t}function fr(i,t,e){return(1-e)*i+e*t}function mo(i){return(i&i-1)===0&&i!==0}function ea(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function ki(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Te(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const I1={DEG2RAD:Ps};class mt{constructor(t=0,e=0){mt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wt{constructor(t,e,n,s,r,o,a,l,c){Wt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c)}set(t,e,n,s,r,o,a,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],d=n[7],f=n[2],m=n[5],_=n[8],g=s[0],p=s[3],u=s[6],S=s[1],v=s[4],b=s[7],C=s[2],A=s[5],R=s[8];return r[0]=o*g+a*S+l*C,r[3]=o*p+a*v+l*A,r[6]=o*u+a*b+l*R,r[1]=c*g+h*S+d*C,r[4]=c*p+h*v+d*A,r[7]=c*u+h*b+d*R,r[2]=f*g+m*S+_*C,r[5]=f*p+m*v+_*A,r[8]=f*u+m*b+_*R,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-n*r*h+n*a*l+s*r*c-s*o*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=h*o-a*c,f=a*l-h*r,m=c*r-o*l,_=e*d+n*f+s*m;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return t[0]=d*g,t[1]=(s*c-h*n)*g,t[2]=(a*n-s*o)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-a*e)*g,t[6]=m*g,t[7]=(n*l-c*e)*g,t[8]=(o*e-n*r)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+t,-s*c,s*l,-s*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(pr.makeScale(t,e)),this}rotate(t){return this.premultiply(pr.makeRotation(-t)),this}translate(t,e){return this.premultiply(pr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const pr=new Wt;function z0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function Hs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function O1(){const i=Hs("canvas");return i.style.display="block",i}const go={};function qi(i){i in go||(go[i]=!0,console.warn(i))}const _o=new Wt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),vo=new Wt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),as={[fn]:{transfer:Fs,primaries:Bs,toReference:i=>i,fromReference:i=>i},[_e]:{transfer:te,primaries:Bs,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[Zs]:{transfer:Fs,primaries:ks,toReference:i=>i.applyMatrix3(vo),fromReference:i=>i.applyMatrix3(_o)},[ua]:{transfer:te,primaries:ks,toReference:i=>i.convertSRGBToLinear().applyMatrix3(vo),fromReference:i=>i.applyMatrix3(_o).convertLinearToSRGB()}},F1=new Set([fn,Zs]),Jt={enabled:!0,_workingColorSpace:fn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!F1.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;const n=as[t].toReference,s=as[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return as[i].primaries},getTransfer:function(i){return i===ke?Fs:as[i].transfer}};function wi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function mr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let ai;class H0{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{ai===void 0&&(ai=Hs("canvas")),ai.width=t.width,ai.height=t.height;const n=ai.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=ai}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=Hs("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=wi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(wi(e[n]/255)*255):e[n]=wi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let B1=0;class G0{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:B1++}),this.uuid=ns(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(gr(s[o].image)):r.push(gr(s[o]))}else r=gr(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function gr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?H0.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let k1=0;class Ue extends ni{constructor(t=Ue.DEFAULT_IMAGE,e=Ue.DEFAULT_MAPPING,n=$e,s=$e,r=Fe,o=Ki,a=qe,l=Cn,c=Ue.DEFAULT_ANISOTROPY,h=ke){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:k1++}),this.uuid=ns(),this.name="",this.source=new G0(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===jn?_e:ke),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==C0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Zr:t.x=t.x-Math.floor(t.x);break;case $e:t.x=t.x<0?0:1;break;case Jr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Zr:t.y=t.y-Math.floor(t.y);break;case $e:t.y=t.y<0?0:1;break;case Jr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===_e?jn:F0}set encoding(t){qi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===jn?_e:ke}}Ue.DEFAULT_IMAGE=null;Ue.DEFAULT_MAPPING=C0;Ue.DEFAULT_ANISOTROPY=1;class me{constructor(t=0,e=0,n=0,s=1){me.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],d=l[8],f=l[1],m=l[5],_=l[9],g=l[2],p=l[6],u=l[10];if(Math.abs(h-f)<.01&&Math.abs(d-g)<.01&&Math.abs(_-p)<.01){if(Math.abs(h+f)<.1&&Math.abs(d+g)<.1&&Math.abs(_+p)<.1&&Math.abs(c+m+u-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(c+1)/2,b=(m+1)/2,C=(u+1)/2,A=(h+f)/4,R=(d+g)/4,H=(_+p)/4;return v>b&&v>C?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=A/n,r=R/n):b>C?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=A/s,r=H/s):C<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(C),n=R/r,s=H/r),this.set(n,s,r,e),this}let S=Math.sqrt((p-_)*(p-_)+(d-g)*(d-g)+(f-h)*(f-h));return Math.abs(S)<.001&&(S=1),this.x=(p-_)/S,this.y=(d-g)/S,this.z=(f-h)/S,this.w=Math.acos((c+m+u-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class z1 extends ni{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new me(0,0,t,e),this.scissorTest=!1,this.viewport=new me(0,0,t,e);const s={width:t,height:e,depth:1};n.encoding!==void 0&&(qi("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===jn?_e:ke),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Fe,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Ue(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new G0(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class Zn extends z1{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class V0 extends Ue{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=be,this.minFilter=be,this.wrapR=$e,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class H1 extends Ue{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=be,this.minFilter=be,this.wrapR=$e,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class Jn{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let l=n[s+0],c=n[s+1],h=n[s+2],d=n[s+3];const f=r[o+0],m=r[o+1],_=r[o+2],g=r[o+3];if(a===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d;return}if(a===1){t[e+0]=f,t[e+1]=m,t[e+2]=_,t[e+3]=g;return}if(d!==g||l!==f||c!==m||h!==_){let p=1-a;const u=l*f+c*m+h*_+d*g,S=u>=0?1:-1,v=1-u*u;if(v>Number.EPSILON){const C=Math.sqrt(v),A=Math.atan2(C,u*S);p=Math.sin(p*A)/C,a=Math.sin(a*A)/C}const b=a*S;if(l=l*p+f*b,c=c*p+m*b,h=h*p+_*b,d=d*p+g*b,p===1-a){const C=1/Math.sqrt(l*l+c*c+h*h+d*d);l*=C,c*=C,h*=C,d*=C}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=d}static multiplyQuaternionsFlat(t,e,n,s,r,o){const a=n[s],l=n[s+1],c=n[s+2],h=n[s+3],d=r[o],f=r[o+1],m=r[o+2],_=r[o+3];return t[e]=a*_+h*d+l*m-c*f,t[e+1]=l*_+h*f+c*d-a*m,t[e+2]=c*_+h*m+a*f-l*d,t[e+3]=h*_-a*d-l*f-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(s/2),d=a(r/2),f=l(n/2),m=l(s/2),_=l(r/2);switch(o){case"XYZ":this._x=f*h*d+c*m*_,this._y=c*m*d-f*h*_,this._z=c*h*_+f*m*d,this._w=c*h*d-f*m*_;break;case"YXZ":this._x=f*h*d+c*m*_,this._y=c*m*d-f*h*_,this._z=c*h*_-f*m*d,this._w=c*h*d+f*m*_;break;case"ZXY":this._x=f*h*d-c*m*_,this._y=c*m*d+f*h*_,this._z=c*h*_+f*m*d,this._w=c*h*d-f*m*_;break;case"ZYX":this._x=f*h*d-c*m*_,this._y=c*m*d+f*h*_,this._z=c*h*_-f*m*d,this._w=c*h*d+f*m*_;break;case"YZX":this._x=f*h*d+c*m*_,this._y=c*m*d+f*h*_,this._z=c*h*_-f*m*d,this._w=c*h*d-f*m*_;break;case"XZY":this._x=f*h*d-c*m*_,this._y=c*m*d-f*h*_,this._z=c*h*_+f*m*d,this._w=c*h*d+f*m*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],d=e[10],f=n+a+d;if(f>0){const m=.5/Math.sqrt(f+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(o-s)*m}else if(n>a&&n>d){const m=2*Math.sqrt(1+n-a-d);this._w=(h-l)/m,this._x=.25*m,this._y=(s+o)/m,this._z=(r+c)/m}else if(a>d){const m=2*Math.sqrt(1+a-n-d);this._w=(r-c)/m,this._x=(s+o)/m,this._y=.25*m,this._z=(l+h)/m}else{const m=2*Math.sqrt(1+d-n-a);this._w=(o-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ve(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+o*a+s*c-r*l,this._y=s*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-s*a,this._w=o*h-n*a-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,o=this._w;let a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;const l=1-a*a;if(l<=Number.EPSILON){const m=1-e;return this._w=m*o+e*this._w,this._x=m*n+e*this._x,this._y=m*s+e*this._y,this._z=m*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,a),d=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=o*d+this._w*f,this._x=n*d+this._x*f,this._y=s*d+this._y*f,this._z=r*d+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(xo.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(xo.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*s-a*n),h=2*(a*e-r*s),d=2*(r*n-o*e);return this.x=e+l*c+o*d-a*h,this.y=n+l*h+a*c-r*d,this.z=s+l*d+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=s*l-r*a,this.y=r*o-n*l,this.z=n*a-s*o,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return _r.copy(this).projectOnVector(t),this.sub(_r)}reflect(t){return this.sub(_r.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(ve(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const _r=new D,xo=new Jn;class pn{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(He.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(He.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=He.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,He):He.fromBufferAttribute(r,o),He.applyMatrix4(t.matrixWorld),this.expandByPoint(He);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),os.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),os.copy(n.boundingBox)),os.applyMatrix4(t.matrixWorld),this.union(os)}const s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,He),He.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(zi),ls.subVectors(this.max,zi),oi.subVectors(t.a,zi),li.subVectors(t.b,zi),ci.subVectors(t.c,zi),gn.subVectors(li,oi),_n.subVectors(ci,li),Bn.subVectors(oi,ci);let e=[0,-gn.z,gn.y,0,-_n.z,_n.y,0,-Bn.z,Bn.y,gn.z,0,-gn.x,_n.z,0,-_n.x,Bn.z,0,-Bn.x,-gn.y,gn.x,0,-_n.y,_n.x,0,-Bn.y,Bn.x,0];return!vr(e,oi,li,ci,ls)||(e=[1,0,0,0,1,0,0,0,1],!vr(e,oi,li,ci,ls))?!1:(cs.crossVectors(gn,_n),e=[cs.x,cs.y,cs.z],vr(e,oi,li,ci,ls))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,He).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(He).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(en[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),en[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),en[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),en[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),en[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),en[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),en[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),en[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(en),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const en=[new D,new D,new D,new D,new D,new D,new D,new D],He=new D,os=new pn,oi=new D,li=new D,ci=new D,gn=new D,_n=new D,Bn=new D,zi=new D,ls=new D,cs=new D,kn=new D;function vr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){kn.fromArray(i,r);const a=s.x*Math.abs(kn.x)+s.y*Math.abs(kn.y)+s.z*Math.abs(kn.z),l=t.dot(kn),c=e.dot(kn),h=n.dot(kn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}const G1=new pn,Hi=new D,xr=new D;class is{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):G1.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Hi.subVectors(t,this.center);const e=Hi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Hi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(xr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Hi.copy(t.center).add(xr)),this.expandByPoint(Hi.copy(t.center).sub(xr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const nn=new D,Mr=new D,hs=new D,vn=new D,yr=new D,us=new D,Sr=new D;class W0{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,nn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=nn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(nn.copy(this.origin).addScaledVector(this.direction,e),nn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Mr.copy(t).add(e).multiplyScalar(.5),hs.copy(e).sub(t).normalize(),vn.copy(this.origin).sub(Mr);const r=t.distanceTo(e)*.5,o=-this.direction.dot(hs),a=vn.dot(this.direction),l=-vn.dot(hs),c=vn.lengthSq(),h=Math.abs(1-o*o);let d,f,m,_;if(h>0)if(d=o*l-a,f=o*a-l,_=r*h,d>=0)if(f>=-_)if(f<=_){const g=1/h;d*=g,f*=g,m=d*(d+o*f+2*a)+f*(o*d+f+2*l)+c}else f=r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*l)+c;else f=-r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*l)+c;else f<=-_?(d=Math.max(0,-(-o*r+a)),f=d>0?-r:Math.min(Math.max(-r,-l),r),m=-d*d+f*(f+2*l)+c):f<=_?(d=0,f=Math.min(Math.max(-r,-l),r),m=f*(f+2*l)+c):(d=Math.max(0,-(o*r+a)),f=d>0?r:Math.min(Math.max(-r,-l),r),m=-d*d+f*(f+2*l)+c);else f=o>0?-r:r,d=Math.max(0,-(o*f+a)),m=-d*d+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,d),s&&s.copy(Mr).addScaledVector(hs,f),m}intersectSphere(t,e){nn.subVectors(t.center,this.origin);const n=nn.dot(this.direction),s=nn.dot(nn)-n*n,r=t.radius*t.radius;if(s>r)return null;const o=Math.sqrt(r-s),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,l;const c=1/this.direction.x,h=1/this.direction.y,d=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),d>=0?(a=(t.min.z-f.z)*d,l=(t.max.z-f.z)*d):(a=(t.max.z-f.z)*d,l=(t.min.z-f.z)*d),n>l||a>s)||((a>n||n!==n)&&(n=a),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,nn)!==null}intersectTriangle(t,e,n,s,r){yr.subVectors(e,t),us.subVectors(n,t),Sr.crossVectors(yr,us);let o=this.direction.dot(Sr),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;vn.subVectors(this.origin,t);const l=a*this.direction.dot(us.crossVectors(vn,us));if(l<0)return null;const c=a*this.direction.dot(yr.cross(vn));if(c<0||l+c>o)return null;const h=-a*vn.dot(Sr);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Yt{constructor(t,e,n,s,r,o,a,l,c,h,d,f,m,_,g,p){Yt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,l,c,h,d,f,m,_,g,p)}set(t,e,n,s,r,o,a,l,c,h,d,f,m,_,g,p){const u=this.elements;return u[0]=t,u[4]=e,u[8]=n,u[12]=s,u[1]=r,u[5]=o,u[9]=a,u[13]=l,u[2]=c,u[6]=h,u[10]=d,u[14]=f,u[3]=m,u[7]=_,u[11]=g,u[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Yt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/hi.setFromMatrixColumn(t,0).length(),r=1/hi.setFromMatrixColumn(t,1).length(),o=1/hi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),d=Math.sin(r);if(t.order==="XYZ"){const f=o*h,m=o*d,_=a*h,g=a*d;e[0]=l*h,e[4]=-l*d,e[8]=c,e[1]=m+_*c,e[5]=f-g*c,e[9]=-a*l,e[2]=g-f*c,e[6]=_+m*c,e[10]=o*l}else if(t.order==="YXZ"){const f=l*h,m=l*d,_=c*h,g=c*d;e[0]=f+g*a,e[4]=_*a-m,e[8]=o*c,e[1]=o*d,e[5]=o*h,e[9]=-a,e[2]=m*a-_,e[6]=g+f*a,e[10]=o*l}else if(t.order==="ZXY"){const f=l*h,m=l*d,_=c*h,g=c*d;e[0]=f-g*a,e[4]=-o*d,e[8]=_+m*a,e[1]=m+_*a,e[5]=o*h,e[9]=g-f*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){const f=o*h,m=o*d,_=a*h,g=a*d;e[0]=l*h,e[4]=_*c-m,e[8]=f*c+g,e[1]=l*d,e[5]=g*c+f,e[9]=m*c-_,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){const f=o*l,m=o*c,_=a*l,g=a*c;e[0]=l*h,e[4]=g-f*d,e[8]=_*d+m,e[1]=d,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=m*d+_,e[10]=f-g*d}else if(t.order==="XZY"){const f=o*l,m=o*c,_=a*l,g=a*c;e[0]=l*h,e[4]=-d,e[8]=c*h,e[1]=f*d+g,e[5]=o*h,e[9]=m*d-_,e[2]=_*d-m,e[6]=a*h,e[10]=g*d+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(V1,t,W1)}lookAt(t,e,n){const s=this.elements;return Le.subVectors(t,e),Le.lengthSq()===0&&(Le.z=1),Le.normalize(),xn.crossVectors(n,Le),xn.lengthSq()===0&&(Math.abs(n.z)===1?Le.x+=1e-4:Le.z+=1e-4,Le.normalize(),xn.crossVectors(n,Le)),xn.normalize(),ds.crossVectors(Le,xn),s[0]=xn.x,s[4]=ds.x,s[8]=Le.x,s[1]=xn.y,s[5]=ds.y,s[9]=Le.y,s[2]=xn.z,s[6]=ds.z,s[10]=Le.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],d=n[5],f=n[9],m=n[13],_=n[2],g=n[6],p=n[10],u=n[14],S=n[3],v=n[7],b=n[11],C=n[15],A=s[0],R=s[4],H=s[8],M=s[12],T=s[1],N=s[5],W=s[9],Q=s[13],P=s[2],F=s[6],V=s[10],q=s[14],$=s[3],X=s[7],j=s[11],nt=s[15];return r[0]=o*A+a*T+l*P+c*$,r[4]=o*R+a*N+l*F+c*X,r[8]=o*H+a*W+l*V+c*j,r[12]=o*M+a*Q+l*q+c*nt,r[1]=h*A+d*T+f*P+m*$,r[5]=h*R+d*N+f*F+m*X,r[9]=h*H+d*W+f*V+m*j,r[13]=h*M+d*Q+f*q+m*nt,r[2]=_*A+g*T+p*P+u*$,r[6]=_*R+g*N+p*F+u*X,r[10]=_*H+g*W+p*V+u*j,r[14]=_*M+g*Q+p*q+u*nt,r[3]=S*A+v*T+b*P+C*$,r[7]=S*R+v*N+b*F+C*X,r[11]=S*H+v*W+b*V+C*j,r[15]=S*M+v*Q+b*q+C*nt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],d=t[6],f=t[10],m=t[14],_=t[3],g=t[7],p=t[11],u=t[15];return _*(+r*l*d-s*c*d-r*a*f+n*c*f+s*a*m-n*l*m)+g*(+e*l*m-e*c*f+r*o*f-s*o*m+s*c*h-r*l*h)+p*(+e*c*d-e*a*m-r*o*d+n*o*m+r*a*h-n*c*h)+u*(-s*a*h-e*l*d+e*a*f+s*o*d-n*o*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],d=t[9],f=t[10],m=t[11],_=t[12],g=t[13],p=t[14],u=t[15],S=d*p*c-g*f*c+g*l*m-a*p*m-d*l*u+a*f*u,v=_*f*c-h*p*c-_*l*m+o*p*m+h*l*u-o*f*u,b=h*g*c-_*d*c+_*a*m-o*g*m-h*a*u+o*d*u,C=_*d*l-h*g*l-_*a*f+o*g*f+h*a*p-o*d*p,A=e*S+n*v+s*b+r*C;if(A===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const R=1/A;return t[0]=S*R,t[1]=(g*f*r-d*p*r-g*s*m+n*p*m+d*s*u-n*f*u)*R,t[2]=(a*p*r-g*l*r+g*s*c-n*p*c-a*s*u+n*l*u)*R,t[3]=(d*l*r-a*f*r-d*s*c+n*f*c+a*s*m-n*l*m)*R,t[4]=v*R,t[5]=(h*p*r-_*f*r+_*s*m-e*p*m-h*s*u+e*f*u)*R,t[6]=(_*l*r-o*p*r-_*s*c+e*p*c+o*s*u-e*l*u)*R,t[7]=(o*f*r-h*l*r+h*s*c-e*f*c-o*s*m+e*l*m)*R,t[8]=b*R,t[9]=(_*d*r-h*g*r-_*n*m+e*g*m+h*n*u-e*d*u)*R,t[10]=(o*g*r-_*a*r+_*n*c-e*g*c-o*n*u+e*a*u)*R,t[11]=(h*a*r-o*d*r-h*n*c+e*d*c+o*n*m-e*a*m)*R,t[12]=C*R,t[13]=(h*g*s-_*d*s+_*n*f-e*g*f-h*n*p+e*d*p)*R,t[14]=(_*a*s-o*g*s-_*n*l+e*g*l+o*n*p-e*a*p)*R,t[15]=(o*d*s-h*a*s+h*n*l-e*d*l-o*n*f+e*a*f)*R,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-s*l,c*l+s*a,0,c*a+s*l,h*a+n,h*l-s*o,0,c*l-s*a,h*l+s*o,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,d=a+a,f=r*c,m=r*h,_=r*d,g=o*h,p=o*d,u=a*d,S=l*c,v=l*h,b=l*d,C=n.x,A=n.y,R=n.z;return s[0]=(1-(g+u))*C,s[1]=(m+b)*C,s[2]=(_-v)*C,s[3]=0,s[4]=(m-b)*A,s[5]=(1-(f+u))*A,s[6]=(p+S)*A,s[7]=0,s[8]=(_+v)*R,s[9]=(p-S)*R,s[10]=(1-(f+g))*R,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=hi.set(s[0],s[1],s[2]).length();const o=hi.set(s[4],s[5],s[6]).length(),a=hi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Ge.copy(this);const c=1/r,h=1/o,d=1/a;return Ge.elements[0]*=c,Ge.elements[1]*=c,Ge.elements[2]*=c,Ge.elements[4]*=h,Ge.elements[5]*=h,Ge.elements[6]*=h,Ge.elements[8]*=d,Ge.elements[9]*=d,Ge.elements[10]*=d,e.setFromRotationMatrix(Ge),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=dn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),d=(e+t)/(e-t),f=(n+s)/(n-s);let m,_;if(a===dn)m=-(o+r)/(o-r),_=-2*o*r/(o-r);else if(a===zs)m=-o/(o-r),_=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=c,l[4]=0,l[8]=d,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=m,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=dn){const l=this.elements,c=1/(e-t),h=1/(n-s),d=1/(o-r),f=(e+t)*c,m=(n+s)*h;let _,g;if(a===dn)_=(o+r)*d,g=-2*d;else if(a===zs)_=r*d,g=-1*d;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-m,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const hi=new D,Ge=new Yt,V1=new D(0,0,0),W1=new D(1,1,1),xn=new D,ds=new D,Le=new D,Mo=new Yt,yo=new Jn;class Js{constructor(t=0,e=0,n=0,s=Js.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],o=s[4],a=s[8],l=s[1],c=s[5],h=s[9],d=s[2],f=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(ve(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-ve(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-d,r),this._z=0);break;case"ZXY":this._x=Math.asin(ve(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-d,m),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-ve(d,-1,1)),Math.abs(d)<.9999999?(this._x=Math.atan2(f,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(ve(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-d,r)):(this._x=0,this._y=Math.atan2(a,m));break;case"XZY":this._z=Math.asin(-ve(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Mo.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Mo,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return yo.setFromEuler(this),this.setFromQuaternion(yo,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}Js.DEFAULT_ORDER="XYZ";class X0{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let X1=0;const So=new D,ui=new Jn,sn=new Yt,fs=new D,Gi=new D,$1=new D,q1=new Jn,Eo=new D(1,0,0),bo=new D(0,1,0),To=new D(0,0,1),Y1={type:"added"},j1={type:"removed"};class xe extends ni{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:X1++}),this.uuid=ns(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=xe.DEFAULT_UP.clone();const t=new D,e=new Js,n=new Jn,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Yt},normalMatrix:{value:new Wt}}),this.matrix=new Yt,this.matrixWorld=new Yt,this.matrixAutoUpdate=xe.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new X0,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ui.setFromAxisAngle(t,e),this.quaternion.multiply(ui),this}rotateOnWorldAxis(t,e){return ui.setFromAxisAngle(t,e),this.quaternion.premultiply(ui),this}rotateX(t){return this.rotateOnAxis(Eo,t)}rotateY(t){return this.rotateOnAxis(bo,t)}rotateZ(t){return this.rotateOnAxis(To,t)}translateOnAxis(t,e){return So.copy(t).applyQuaternion(this.quaternion),this.position.add(So.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Eo,t)}translateY(t){return this.translateOnAxis(bo,t)}translateZ(t){return this.translateOnAxis(To,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(sn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?fs.copy(t):fs.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),Gi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?sn.lookAt(Gi,fs,this.up):sn.lookAt(fs,Gi,this.up),this.quaternion.setFromRotationMatrix(sn),s&&(sn.extractRotation(s.matrixWorld),ui.setFromRotationMatrix(sn),this.quaternion.premultiply(ui.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(Y1)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(j1)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),sn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),sn.multiply(t.parent.matrixWorld)),t.applyMatrix4(sn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gi,t,$1),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Gi,q1,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++){const r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,o=s.length;r<o;r++){const a=s[r];a.matrixWorldAutoUpdate===!0&&a.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){const l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const d=l[c];r(t.shapes,d)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){const l=this.animations[a];s.animations.push(r(t.animations,l))}}if(e){const a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),d=o(t.shapes),f=o(t.skeletons),m=o(t.animations),_=o(t.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),d.length>0&&(n.shapes=d),f.length>0&&(n.skeletons=f),m.length>0&&(n.animations=m),_.length>0&&(n.nodes=_)}return n.object=s,n;function o(a){const l=[];for(const c in a){const h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}xe.DEFAULT_UP=new D(0,1,0);xe.DEFAULT_MATRIX_AUTO_UPDATE=!0;xe.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ve=new D,rn=new D,Er=new D,an=new D,di=new D,fi=new D,wo=new D,br=new D,Tr=new D,wr=new D;let ps=!1;class Xe{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ve.subVectors(t,e),s.cross(Ve);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ve.subVectors(s,e),rn.subVectors(n,e),Er.subVectors(t,e);const o=Ve.dot(Ve),a=Ve.dot(rn),l=Ve.dot(Er),c=rn.dot(rn),h=rn.dot(Er),d=o*c-a*a;if(d===0)return r.set(0,0,0),null;const f=1/d,m=(c*l-a*h)*f,_=(o*h-a*l)*f;return r.set(1-m-_,_,m)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,an)===null?!1:an.x>=0&&an.y>=0&&an.x+an.y<=1}static getUV(t,e,n,s,r,o,a,l){return ps===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ps=!0),this.getInterpolation(t,e,n,s,r,o,a,l)}static getInterpolation(t,e,n,s,r,o,a,l){return this.getBarycoord(t,e,n,s,an)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,an.x),l.addScaledVector(o,an.y),l.addScaledVector(a,an.z),l)}static isFrontFacing(t,e,n,s){return Ve.subVectors(n,e),rn.subVectors(t,e),Ve.cross(rn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ve.subVectors(this.c,this.b),rn.subVectors(this.a,this.b),Ve.cross(rn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return Xe.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return Xe.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return ps===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ps=!0),Xe.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return Xe.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return Xe.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return Xe.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let o,a;di.subVectors(s,n),fi.subVectors(r,n),br.subVectors(t,n);const l=di.dot(br),c=fi.dot(br);if(l<=0&&c<=0)return e.copy(n);Tr.subVectors(t,s);const h=di.dot(Tr),d=fi.dot(Tr);if(h>=0&&d<=h)return e.copy(s);const f=l*d-h*c;if(f<=0&&l>=0&&h<=0)return o=l/(l-h),e.copy(n).addScaledVector(di,o);wr.subVectors(t,r);const m=di.dot(wr),_=fi.dot(wr);if(_>=0&&m<=_)return e.copy(r);const g=m*c-l*_;if(g<=0&&c>=0&&_<=0)return a=c/(c-_),e.copy(n).addScaledVector(fi,a);const p=h*_-m*d;if(p<=0&&d-h>=0&&m-_>=0)return wo.subVectors(r,s),a=(d-h)/(d-h+(m-_)),e.copy(s).addScaledVector(wo,a);const u=1/(p+g+f);return o=g*u,a=f*u,e.copy(n).addScaledVector(di,o).addScaledVector(fi,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const $0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Mn={h:0,s:0,l:0},ms={h:0,s:0,l:0};function Ar(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class kt{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=_e){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Jt.workingColorSpace){if(t=N1(t,1),e=ve(e,0,1),n=ve(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=Ar(o,r,t+1/3),this.g=Ar(o,r,t),this.b=Ar(o,r,t-1/3)}return Jt.toWorkingColorSpace(this,s),this}setStyle(t,e=_e){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=_e){const n=$0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=wi(t.r),this.g=wi(t.g),this.b=wi(t.b),this}copyLinearToSRGB(t){return this.r=mr(t.r),this.g=mr(t.g),this.b=mr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=_e){return Jt.fromWorkingColorSpace(Se.copy(this),t),Math.round(ve(Se.r*255,0,255))*65536+Math.round(ve(Se.g*255,0,255))*256+Math.round(ve(Se.b*255,0,255))}getHexString(t=_e){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Se.copy(this),e);const n=Se.r,s=Se.g,r=Se.b,o=Math.max(n,s,r),a=Math.min(n,s,r);let l,c;const h=(a+o)/2;if(a===o)l=0,c=0;else{const d=o-a;switch(c=h<=.5?d/(o+a):d/(2-o-a),o){case n:l=(s-r)/d+(s<r?6:0);break;case s:l=(r-n)/d+2;break;case r:l=(n-s)/d+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Se.copy(this),e),t.r=Se.r,t.g=Se.g,t.b=Se.b,t}getStyle(t=_e){Jt.fromWorkingColorSpace(Se.copy(this),t);const e=Se.r,n=Se.g,s=Se.b;return t!==_e?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Mn),this.setHSL(Mn.h+t,Mn.s+e,Mn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Mn),t.getHSL(ms);const n=fr(Mn.h,ms.h,e),s=fr(Mn.s,ms.s,e),r=fr(Mn.l,ms.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Se=new kt;kt.NAMES=$0;let K1=0;class Ii extends ni{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:K1++}),this.uuid=ns(),this.name="",this.type="Material",this.blending=Ti,this.side=Un,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=qr,this.blendDst=Yr,this.blendEquation=Wn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new kt(0,0,0),this.blendAlpha=0,this.depthFunc=Os,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=uo,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ri,this.stencilZFail=ri,this.stencilZPass=ri,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ti&&(n.blending=this.blending),this.side!==Un&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==qr&&(n.blendSrc=this.blendSrc),this.blendDst!==Yr&&(n.blendDst=this.blendDst),this.blendEquation!==Wn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Os&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==uo&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ri&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ri&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ri&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const o=[];for(const a in r){const l=r[a];delete l.metadata,o.push(l)}return o}if(e){const r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class q0 extends Ii{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new kt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=R0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ce=new D,gs=new mt;class Ae{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=fo,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=wn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)gs.fromBufferAttribute(this,e),gs.applyMatrix3(t),this.setXY(e,gs.x,gs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyMatrix3(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyMatrix4(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.applyNormalMatrix(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ce.fromBufferAttribute(this,e),ce.transformDirection(t),this.setXYZ(e,ce.x,ce.y,ce.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=ki(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Te(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=ki(e,this.array)),e}setX(t,e){return this.normalized&&(e=Te(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=ki(e,this.array)),e}setY(t,e){return this.normalized&&(e=Te(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=ki(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Te(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=ki(e,this.array)),e}setW(t,e){return this.normalized&&(e=Te(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Te(e,this.array),n=Te(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Te(e,this.array),n=Te(n,this.array),s=Te(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Te(e,this.array),n=Te(n,this.array),s=Te(s,this.array),r=Te(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==fo&&(t.usage=this.usage),t}}class Y0 extends Ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class j0 extends Ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Ne extends Ae{constructor(t,e,n){super(new Float32Array(t),e,n)}}let Z1=0;const Oe=new Yt,Rr=new xe,pi=new D,Pe=new pn,Vi=new pn,pe=new D;class Ke extends ni{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Z1++}),this.uuid=ns(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(z0(t)?j0:Y0)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Oe.makeRotationFromQuaternion(t),this.applyMatrix4(Oe),this}rotateX(t){return Oe.makeRotationX(t),this.applyMatrix4(Oe),this}rotateY(t){return Oe.makeRotationY(t),this.applyMatrix4(Oe),this}rotateZ(t){return Oe.makeRotationZ(t),this.applyMatrix4(Oe),this}translate(t,e,n){return Oe.makeTranslation(t,e,n),this.applyMatrix4(Oe),this}scale(t,e,n){return Oe.makeScale(t,e,n),this.applyMatrix4(Oe),this}lookAt(t){return Rr.lookAt(t),Rr.updateMatrix(),this.applyMatrix4(Rr.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(pi).negate(),this.translate(pi.x,pi.y,pi.z),this}setFromPoints(t){const e=[];for(let n=0,s=t.length;n<s;n++){const r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ne(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new pn);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Pe.setFromBufferAttribute(r),this.morphTargetsRelative?(pe.addVectors(this.boundingBox.min,Pe.min),this.boundingBox.expandByPoint(pe),pe.addVectors(this.boundingBox.max,Pe.max),this.boundingBox.expandByPoint(pe)):(this.boundingBox.expandByPoint(Pe.min),this.boundingBox.expandByPoint(Pe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new is);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Pe.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){const a=e[r];Vi.setFromBufferAttribute(a),this.morphTargetsRelative?(pe.addVectors(Pe.min,Vi.min),Pe.expandByPoint(pe),pe.addVectors(Pe.max,Vi.max),Pe.expandByPoint(pe)):(Pe.expandByPoint(Vi.min),Pe.expandByPoint(Vi.max))}Pe.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)pe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(pe));if(e)for(let r=0,o=e.length;r<o;r++){const a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)pe.fromBufferAttribute(a,c),l&&(pi.fromBufferAttribute(t,c),pe.add(pi)),s=Math.max(s,n.distanceToSquared(pe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.array,s=e.position.array,r=e.normal.array,o=e.uv.array,a=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ae(new Float32Array(4*a),4));const l=this.getAttribute("tangent").array,c=[],h=[];for(let T=0;T<a;T++)c[T]=new D,h[T]=new D;const d=new D,f=new D,m=new D,_=new mt,g=new mt,p=new mt,u=new D,S=new D;function v(T,N,W){d.fromArray(s,T*3),f.fromArray(s,N*3),m.fromArray(s,W*3),_.fromArray(o,T*2),g.fromArray(o,N*2),p.fromArray(o,W*2),f.sub(d),m.sub(d),g.sub(_),p.sub(_);const Q=1/(g.x*p.y-p.x*g.y);isFinite(Q)&&(u.copy(f).multiplyScalar(p.y).addScaledVector(m,-g.y).multiplyScalar(Q),S.copy(m).multiplyScalar(g.x).addScaledVector(f,-p.x).multiplyScalar(Q),c[T].add(u),c[N].add(u),c[W].add(u),h[T].add(S),h[N].add(S),h[W].add(S))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let T=0,N=b.length;T<N;++T){const W=b[T],Q=W.start,P=W.count;for(let F=Q,V=Q+P;F<V;F+=3)v(n[F+0],n[F+1],n[F+2])}const C=new D,A=new D,R=new D,H=new D;function M(T){R.fromArray(r,T*3),H.copy(R);const N=c[T];C.copy(N),C.sub(R.multiplyScalar(R.dot(N))).normalize(),A.crossVectors(H,N);const Q=A.dot(h[T])<0?-1:1;l[T*4]=C.x,l[T*4+1]=C.y,l[T*4+2]=C.z,l[T*4+3]=Q}for(let T=0,N=b.length;T<N;++T){const W=b[T],Q=W.start,P=W.count;for(let F=Q,V=Q+P;F<V;F+=3)M(n[F+0]),M(n[F+1]),M(n[F+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,m=n.count;f<m;f++)n.setXYZ(f,0,0,0);const s=new D,r=new D,o=new D,a=new D,l=new D,c=new D,h=new D,d=new D;if(t)for(let f=0,m=t.count;f<m;f+=3){const _=t.getX(f+0),g=t.getX(f+1),p=t.getX(f+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),o.fromBufferAttribute(e,p),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),a.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,p),a.add(h),l.add(h),c.add(h),n.setXYZ(_,a.x,a.y,a.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let f=0,m=e.count;f<m;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),d.subVectors(s,r),h.cross(d),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)pe.fromBufferAttribute(t,e),pe.normalize(),t.setXYZ(e,pe.x,pe.y,pe.z)}toNonIndexed(){function t(a,l){const c=a.array,h=a.itemSize,d=a.normalized,f=new c.constructor(l.length*h);let m=0,_=0;for(let g=0,p=l.length;g<p;g++){a.isInterleavedBufferAttribute?m=l[g]*a.data.stride+a.offset:m=l[g]*h;for(let u=0;u<h;u++)f[_++]=c[m++]}return new Ae(f,h,d)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Ke,n=this.index.array,s=this.attributes;for(const a in s){const l=s[a],c=t(l,n);e.setAttribute(a,c)}const r=this.morphAttributes;for(const a in r){const l=[],c=r[a];for(let h=0,d=c.length;h<d;h++){const f=c[h],m=t(f,n);l.push(m)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;const o=this.groups;for(let a=0,l=o.length;a<l;a++){const c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let d=0,f=c.length;d<f;d++){const m=c[d];h.push(m.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));const a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],d=r[c];for(let f=0,m=d.length;f<m;f++)h.push(d[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const o=t.groups;for(let c=0,h=o.length;c<h;c++){const d=o[c];this.addGroup(d.start,d.count,d.materialIndex)}const a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ao=new Yt,zn=new W0,_s=new is,Ro=new D,mi=new D,gi=new D,_i=new D,Cr=new D,vs=new D,xs=new mt,Ms=new mt,ys=new mt,Co=new D,Lo=new D,Po=new D,Ss=new D,Es=new D;class ze extends xe{constructor(t=new Ke,e=new q0){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){const a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const a=this.morphTargetInfluences;if(r&&a){vs.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=a[l],d=r[l];h!==0&&(Cr.fromBufferAttribute(d,t),o?vs.addScaledVector(Cr,h):vs.addScaledVector(Cr.sub(e),h))}e.add(vs)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),_s.copy(n.boundingSphere),_s.applyMatrix4(r),zn.copy(t.ray).recast(t.near),!(_s.containsPoint(zn.origin)===!1&&(zn.intersectSphere(_s,Ro)===null||zn.origin.distanceToSquared(Ro)>(t.far-t.near)**2))&&(Ao.copy(r).invert(),zn.copy(t.ray).applyMatrix4(Ao),!(n.boundingBox!==null&&zn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,zn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,d=r.attributes.normal,f=r.groups,m=r.drawRange;if(a!==null)if(Array.isArray(o))for(let _=0,g=f.length;_<g;_++){const p=f[_],u=o[p.materialIndex],S=Math.max(p.start,m.start),v=Math.min(a.count,Math.min(p.start+p.count,m.start+m.count));for(let b=S,C=v;b<C;b+=3){const A=a.getX(b),R=a.getX(b+1),H=a.getX(b+2);s=bs(this,u,t,n,c,h,d,A,R,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const _=Math.max(0,m.start),g=Math.min(a.count,m.start+m.count);for(let p=_,u=g;p<u;p+=3){const S=a.getX(p),v=a.getX(p+1),b=a.getX(p+2);s=bs(this,o,t,n,c,h,d,S,v,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(o))for(let _=0,g=f.length;_<g;_++){const p=f[_],u=o[p.materialIndex],S=Math.max(p.start,m.start),v=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let b=S,C=v;b<C;b+=3){const A=b,R=b+1,H=b+2;s=bs(this,u,t,n,c,h,d,A,R,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{const _=Math.max(0,m.start),g=Math.min(l.count,m.start+m.count);for(let p=_,u=g;p<u;p+=3){const S=p,v=p+1,b=p+2;s=bs(this,o,t,n,c,h,d,S,v,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}}function J1(i,t,e,n,s,r,o,a){let l;if(t.side===we?l=n.intersectTriangle(o,r,s,!0,a):l=n.intersectTriangle(s,r,o,t.side===Un,a),l===null)return null;Es.copy(a),Es.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Es);return c<e.near||c>e.far?null:{distance:c,point:Es.clone(),object:i}}function bs(i,t,e,n,s,r,o,a,l,c){i.getVertexPosition(a,mi),i.getVertexPosition(l,gi),i.getVertexPosition(c,_i);const h=J1(i,t,e,n,mi,gi,_i,Ss);if(h){s&&(xs.fromBufferAttribute(s,a),Ms.fromBufferAttribute(s,l),ys.fromBufferAttribute(s,c),h.uv=Xe.getInterpolation(Ss,mi,gi,_i,xs,Ms,ys,new mt)),r&&(xs.fromBufferAttribute(r,a),Ms.fromBufferAttribute(r,l),ys.fromBufferAttribute(r,c),h.uv1=Xe.getInterpolation(Ss,mi,gi,_i,xs,Ms,ys,new mt),h.uv2=h.uv1),o&&(Co.fromBufferAttribute(o,a),Lo.fromBufferAttribute(o,l),Po.fromBufferAttribute(o,c),h.normal=Xe.getInterpolation(Ss,mi,gi,_i,Co,Lo,Po,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const d={a,b:l,c,normal:new D,materialIndex:0};Xe.getNormal(mi,gi,_i,d.normal),h.face=d}return h}class Oi extends Ke{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};const a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);const l=[],c=[],h=[],d=[];let f=0,m=0;_("z","y","x",-1,-1,n,e,t,o,r,0),_("z","y","x",1,-1,n,e,-t,o,r,1),_("x","z","y",1,1,t,n,e,s,o,2),_("x","z","y",1,-1,t,n,-e,s,o,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ne(c,3)),this.setAttribute("normal",new Ne(h,3)),this.setAttribute("uv",new Ne(d,2));function _(g,p,u,S,v,b,C,A,R,H,M){const T=b/R,N=C/H,W=b/2,Q=C/2,P=A/2,F=R+1,V=H+1;let q=0,$=0;const X=new D;for(let j=0;j<V;j++){const nt=j*N-Q;for(let ht=0;ht<F;ht++){const G=ht*T-W;X[g]=G*S,X[p]=nt*v,X[u]=P,c.push(X.x,X.y,X.z),X[g]=0,X[p]=0,X[u]=A>0?1:-1,h.push(X.x,X.y,X.z),d.push(ht/R),d.push(1-j/H),q+=1}}for(let j=0;j<H;j++)for(let nt=0;nt<R;nt++){const ht=f+nt+F*j,G=f+nt+F*(j+1),Y=f+(nt+1)+F*(j+1),ct=f+(nt+1)+F*j;l.push(ht,G,ct),l.push(G,Y,ct),$+=6}a.addGroup(m,$,M),m+=$,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Oi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Pi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ee(i){const t={};for(let e=0;e<i.length;e++){const n=Pi(i[e]);for(const s in n)t[s]=n[s]}return t}function Q1(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function K0(i){return i.getRenderTarget()===null?i.outputColorSpace:Jt.workingColorSpace}const tc={clone:Pi,merge:Ee};var ec=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,nc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class Qn extends Ii{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=ec,this.fragmentShader=nc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Pi(t.uniforms),this.uniformsGroups=Q1(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class Z0 extends xe{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Yt,this.projectionMatrix=new Yt,this.projectionMatrixInverse=new Yt,this.coordinateSystem=dn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class Be extends Z0{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=ta*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Ps*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ta*2*Math.atan(Math.tan(Ps*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Ps*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const o=this.view;if(this.view!==null&&this.view.enabled){const l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*s/l,e-=o.offsetY*n/c,s*=o.width/l,n*=o.height/c}const a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const vi=-90,xi=1;class ic extends xe{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Be(vi,xi,t,e);s.layers=this.layers,this.add(s);const r=new Be(vi,xi,t,e);r.layers=this.layers,this.add(r);const o=new Be(vi,xi,t,e);o.layers=this.layers,this.add(o);const a=new Be(vi,xi,t,e);a.layers=this.layers,this.add(a);const l=new Be(vi,xi,t,e);l.layers=this.layers,this.add(l);const c=new Be(vi,xi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,l]=e;for(const c of e)this.remove(c);if(t===dn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===zs)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,o,a,l,c,h]=this.children,d=t.getRenderTarget(),f=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(d,f,m),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class J0 extends Ue{constructor(t,e,n,s,r,o,a,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ri,super(t,e,n,s,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class sc extends Zn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(qi("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===jn?_e:ke),this.texture=new J0(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Fe}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Oi(5,5,5),r=new Qn({name:"CubemapFromEquirect",uniforms:Pi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:we,blending:An});r.uniforms.tEquirect.value=e;const o=new ze(s,r),a=e.minFilter;return e.minFilter===Ki&&(e.minFilter=Fe),new ic(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}}const Lr=new D,rc=new D,ac=new Wt;class bn{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Lr.subVectors(n,e).cross(rc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Lr),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||ac.getNormalMatrix(t),s=this.coplanarPoint(Lr).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const Hn=new is,Ts=new D;class da{constructor(t=new bn,e=new bn,n=new bn,s=new bn,r=new bn,o=new bn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){const a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=dn){const n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],l=s[3],c=s[4],h=s[5],d=s[6],f=s[7],m=s[8],_=s[9],g=s[10],p=s[11],u=s[12],S=s[13],v=s[14],b=s[15];if(n[0].setComponents(l-r,f-c,p-m,b-u).normalize(),n[1].setComponents(l+r,f+c,p+m,b+u).normalize(),n[2].setComponents(l+o,f+h,p+_,b+S).normalize(),n[3].setComponents(l-o,f-h,p-_,b-S).normalize(),n[4].setComponents(l-a,f-d,p-g,b-v).normalize(),e===dn)n[5].setComponents(l+a,f+d,p+g,b+v).normalize();else if(e===zs)n[5].setComponents(a,d,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hn)}intersectsSprite(t){return Hn.center.set(0,0,0),Hn.radius=.7071067811865476,Hn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hn)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Ts.x=s.normal.x>0?t.max.x:t.min.x,Ts.y=s.normal.y>0?t.max.y:t.min.y,Ts.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Ts)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function Q0(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function oc(i,t){const e=t.isWebGL2,n=new WeakMap;function s(c,h){const d=c.array,f=c.usage,m=d.byteLength,_=i.createBuffer();i.bindBuffer(h,_),i.bufferData(h,d,f),c.onUploadCallback();let g;if(d instanceof Float32Array)g=i.FLOAT;else if(d instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)g=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=i.UNSIGNED_SHORT;else if(d instanceof Int16Array)g=i.SHORT;else if(d instanceof Uint32Array)g=i.UNSIGNED_INT;else if(d instanceof Int32Array)g=i.INT;else if(d instanceof Int8Array)g=i.BYTE;else if(d instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(d instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+d);return{buffer:_,type:g,bytesPerElement:d.BYTES_PER_ELEMENT,version:c.version,size:m}}function r(c,h,d){const f=h.array,m=h._updateRange,_=h.updateRanges;if(i.bindBuffer(d,c),m.count===-1&&_.length===0&&i.bufferSubData(d,0,f),_.length!==0){for(let g=0,p=_.length;g<p;g++){const u=_[g];e?i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f,u.start,u.count):i.bufferSubData(d,u.start*f.BYTES_PER_ELEMENT,f.subarray(u.start,u.start+u.count))}h.clearUpdateRanges()}m.count!==-1&&(e?i.bufferSubData(d,m.offset*f.BYTES_PER_ELEMENT,f,m.offset,m.count):i.bufferSubData(d,m.offset*f.BYTES_PER_ELEMENT,f.subarray(m.offset,m.offset+m.count)),m.count=-1),h.onUploadCallback()}function o(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);const h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){const f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);const d=n.get(c);if(d===void 0)n.set(c,s(c,h));else if(d.version<c.version){if(d.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(d.buffer,c,h),d.version=c.version}}return{get:o,remove:a,update:l}}class Qs extends Ke{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,o=e/2,a=Math.floor(n),l=Math.floor(s),c=a+1,h=l+1,d=t/a,f=e/l,m=[],_=[],g=[],p=[];for(let u=0;u<h;u++){const S=u*f-o;for(let v=0;v<c;v++){const b=v*d-r;_.push(b,-S,0),g.push(0,0,1),p.push(v/a),p.push(1-u/l)}}for(let u=0;u<l;u++)for(let S=0;S<a;S++){const v=S+c*u,b=S+c*(u+1),C=S+1+c*(u+1),A=S+1+c*u;m.push(v,b,A),m.push(b,C,A)}this.setIndex(m),this.setAttribute("position",new Ne(_,3)),this.setAttribute("normal",new Ne(g,3)),this.setAttribute("uv",new Ne(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Qs(t.width,t.height,t.widthSegments,t.heightSegments)}}var lc=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,cc=`#ifdef USE_ALPHAHASH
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
#endif`,hc=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,uc=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,dc=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,fc=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,pc=`#ifdef USE_AOMAP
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
#endif`,mc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,gc=`#ifdef USE_BATCHING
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
#endif`,_c=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,vc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,xc=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Mc=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,yc=`#ifdef USE_IRIDESCENCE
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
#endif`,Sc=`#ifdef USE_BUMPMAP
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
#endif`,Ec=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,bc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Tc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,wc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ac=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Rc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Cc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Lc=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Pc=`#define PI 3.141592653589793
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
} // validated`,Dc=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Uc=`vec3 transformedNormal = objectNormal;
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
#endif`,Nc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ic=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Oc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Fc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Bc="gl_FragColor = linearToOutputTexel( gl_FragColor );",kc=`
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
}`,zc=`#ifdef USE_ENVMAP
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
#endif`,Hc=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Gc=`#ifdef USE_ENVMAP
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
#endif`,Vc=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wc=`#ifdef USE_ENVMAP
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
#endif`,Xc=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,$c=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,qc=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Yc=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jc=`#ifdef USE_GRADIENTMAP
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
}`,Kc=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,Zc=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Jc=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Qc=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,th=`uniform bool receiveShadow;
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
#endif`,eh=`#ifdef USE_ENVMAP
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
#endif`,nh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ih=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,sh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,rh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,ah=`PhysicalMaterial material;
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
#endif`,oh=`struct PhysicalMaterial {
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
}`,lh=`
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
#endif`,ch=`#if defined( RE_IndirectDiffuse )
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
#endif`,hh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,uh=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,dh=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,fh=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,ph=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,mh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,gh=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_h=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,vh=`#if defined( USE_POINTS_UV )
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
#endif`,xh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Mh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,yh=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Sh=`#ifdef USE_MORPHNORMALS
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
#endif`,Eh=`#ifdef USE_MORPHTARGETS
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
#endif`,bh=`#ifdef USE_MORPHTARGETS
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
#endif`,Th=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,wh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ah=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Rh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ch=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Lh=`#ifdef USE_NORMALMAP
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
#endif`,Ph=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Dh=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Uh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Nh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ih=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Oh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Fh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Bh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,kh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,zh=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Hh=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Gh=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Vh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Wh=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Xh=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,$h=`float getShadowMask() {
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
}`,qh=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Yh=`#ifdef USE_SKINNING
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
#endif`,jh=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Kh=`#ifdef USE_SKINNING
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
#endif`,Zh=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jh=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Qh=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tu=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,eu=`#ifdef USE_TRANSMISSION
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
#endif`,nu=`#ifdef USE_TRANSMISSION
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
#endif`,iu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,su=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ru=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,au=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const ou=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,lu=`uniform sampler2D t2D;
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
}`,cu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,hu=`#ifdef ENVMAP_TYPE_CUBE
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
}`,uu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,du=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,fu=`#include <common>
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
}`,pu=`#if DEPTH_PACKING == 3200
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
}`,mu=`#define DISTANCE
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
}`,gu=`#define DISTANCE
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
}`,_u=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,vu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xu=`uniform float scale;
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
}`,Mu=`uniform vec3 diffuse;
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
}`,yu=`#include <common>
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
}`,Su=`uniform vec3 diffuse;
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
}`,Eu=`#define LAMBERT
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
}`,bu=`#define LAMBERT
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
}`,Tu=`#define MATCAP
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
}`,wu=`#define MATCAP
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
}`,Au=`#define NORMAL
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
}`,Ru=`#define NORMAL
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
}`,Cu=`#define PHONG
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
}`,Lu=`#define PHONG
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
}`,Pu=`#define STANDARD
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
}`,Du=`#define STANDARD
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
}`,Uu=`#define TOON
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
}`,Nu=`#define TOON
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
}`,Iu=`uniform float size;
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
}`,Ou=`uniform vec3 diffuse;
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
}`,Fu=`#include <common>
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
}`,Bu=`uniform vec3 color;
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
}`,ku=`uniform float rotation;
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
}`,zu=`uniform vec3 diffuse;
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
}`,zt={alphahash_fragment:lc,alphahash_pars_fragment:cc,alphamap_fragment:hc,alphamap_pars_fragment:uc,alphatest_fragment:dc,alphatest_pars_fragment:fc,aomap_fragment:pc,aomap_pars_fragment:mc,batching_pars_vertex:gc,batching_vertex:_c,begin_vertex:vc,beginnormal_vertex:xc,bsdfs:Mc,iridescence_fragment:yc,bumpmap_pars_fragment:Sc,clipping_planes_fragment:Ec,clipping_planes_pars_fragment:bc,clipping_planes_pars_vertex:Tc,clipping_planes_vertex:wc,color_fragment:Ac,color_pars_fragment:Rc,color_pars_vertex:Cc,color_vertex:Lc,common:Pc,cube_uv_reflection_fragment:Dc,defaultnormal_vertex:Uc,displacementmap_pars_vertex:Nc,displacementmap_vertex:Ic,emissivemap_fragment:Oc,emissivemap_pars_fragment:Fc,colorspace_fragment:Bc,colorspace_pars_fragment:kc,envmap_fragment:zc,envmap_common_pars_fragment:Hc,envmap_pars_fragment:Gc,envmap_pars_vertex:Vc,envmap_physical_pars_fragment:eh,envmap_vertex:Wc,fog_vertex:Xc,fog_pars_vertex:$c,fog_fragment:qc,fog_pars_fragment:Yc,gradientmap_pars_fragment:jc,lightmap_fragment:Kc,lightmap_pars_fragment:Zc,lights_lambert_fragment:Jc,lights_lambert_pars_fragment:Qc,lights_pars_begin:th,lights_toon_fragment:nh,lights_toon_pars_fragment:ih,lights_phong_fragment:sh,lights_phong_pars_fragment:rh,lights_physical_fragment:ah,lights_physical_pars_fragment:oh,lights_fragment_begin:lh,lights_fragment_maps:ch,lights_fragment_end:hh,logdepthbuf_fragment:uh,logdepthbuf_pars_fragment:dh,logdepthbuf_pars_vertex:fh,logdepthbuf_vertex:ph,map_fragment:mh,map_pars_fragment:gh,map_particle_fragment:_h,map_particle_pars_fragment:vh,metalnessmap_fragment:xh,metalnessmap_pars_fragment:Mh,morphcolor_vertex:yh,morphnormal_vertex:Sh,morphtarget_pars_vertex:Eh,morphtarget_vertex:bh,normal_fragment_begin:Th,normal_fragment_maps:wh,normal_pars_fragment:Ah,normal_pars_vertex:Rh,normal_vertex:Ch,normalmap_pars_fragment:Lh,clearcoat_normal_fragment_begin:Ph,clearcoat_normal_fragment_maps:Dh,clearcoat_pars_fragment:Uh,iridescence_pars_fragment:Nh,opaque_fragment:Ih,packing:Oh,premultiplied_alpha_fragment:Fh,project_vertex:Bh,dithering_fragment:kh,dithering_pars_fragment:zh,roughnessmap_fragment:Hh,roughnessmap_pars_fragment:Gh,shadowmap_pars_fragment:Vh,shadowmap_pars_vertex:Wh,shadowmap_vertex:Xh,shadowmask_pars_fragment:$h,skinbase_vertex:qh,skinning_pars_vertex:Yh,skinning_vertex:jh,skinnormal_vertex:Kh,specularmap_fragment:Zh,specularmap_pars_fragment:Jh,tonemapping_fragment:Qh,tonemapping_pars_fragment:tu,transmission_fragment:eu,transmission_pars_fragment:nu,uv_pars_fragment:iu,uv_pars_vertex:su,uv_vertex:ru,worldpos_vertex:au,background_vert:ou,background_frag:lu,backgroundCube_vert:cu,backgroundCube_frag:hu,cube_vert:uu,cube_frag:du,depth_vert:fu,depth_frag:pu,distanceRGBA_vert:mu,distanceRGBA_frag:gu,equirect_vert:_u,equirect_frag:vu,linedashed_vert:xu,linedashed_frag:Mu,meshbasic_vert:yu,meshbasic_frag:Su,meshlambert_vert:Eu,meshlambert_frag:bu,meshmatcap_vert:Tu,meshmatcap_frag:wu,meshnormal_vert:Au,meshnormal_frag:Ru,meshphong_vert:Cu,meshphong_frag:Lu,meshphysical_vert:Pu,meshphysical_frag:Du,meshtoon_vert:Uu,meshtoon_frag:Nu,points_vert:Iu,points_frag:Ou,shadow_vert:Fu,shadow_frag:Bu,sprite_vert:ku,sprite_frag:zu},at={common:{diffuse:{value:new kt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new kt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new kt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new kt(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},Je={basic:{uniforms:Ee([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:Ee([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new kt(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:Ee([at.common,at.specularmap,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.fog,at.lights,{emissive:{value:new kt(0)},specular:{value:new kt(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:Ee([at.common,at.envmap,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.roughnessmap,at.metalnessmap,at.fog,at.lights,{emissive:{value:new kt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:Ee([at.common,at.aomap,at.lightmap,at.emissivemap,at.bumpmap,at.normalmap,at.displacementmap,at.gradientmap,at.fog,at.lights,{emissive:{value:new kt(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:Ee([at.common,at.bumpmap,at.normalmap,at.displacementmap,at.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:Ee([at.points,at.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:Ee([at.common,at.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:Ee([at.common,at.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:Ee([at.common,at.bumpmap,at.normalmap,at.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:Ee([at.sprite,at.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:Ee([at.common,at.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:Ee([at.lights,at.fog,{color:{value:new kt(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};Je.physical={uniforms:Ee([Je.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new kt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new kt(0)},specularColor:{value:new kt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};const ws={r:0,b:0,g:0};function Hu(i,t,e,n,s,r,o){const a=new kt(0);let l=r===!0?0:1,c,h,d=null,f=0,m=null;function _(p,u){let S=!1,v=u.isScene===!0?u.background:null;v&&v.isTexture&&(v=(u.backgroundBlurriness>0?e:t).get(v)),v===null?g(a,l):v&&v.isColor&&(g(v,1),S=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,o):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||S)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),v&&(v.isCubeTexture||v.mapping===Ks)?(h===void 0&&(h=new ze(new Oi(1,1,1),new Qn({name:"BackgroundCubeMaterial",uniforms:Pi(Je.backgroundCube.uniforms),vertexShader:Je.backgroundCube.vertexShader,fragmentShader:Je.backgroundCube.fragmentShader,side:we,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(C,A,R){this.matrixWorld.copyPosition(R.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=u.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,h.material.toneMapped=Jt.getTransfer(v.colorSpace)!==te,(d!==v||f!==v.version||m!==i.toneMapping)&&(h.material.needsUpdate=!0,d=v,f=v.version,m=i.toneMapping),h.layers.enableAll(),p.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new ze(new Qs(2,2),new Qn({name:"BackgroundMaterial",uniforms:Pi(Je.background.uniforms),vertexShader:Je.background.vertexShader,fragmentShader:Je.background.fragmentShader,side:Un,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=u.backgroundIntensity,c.material.toneMapped=Jt.getTransfer(v.colorSpace)!==te,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(d!==v||f!==v.version||m!==i.toneMapping)&&(c.material.needsUpdate=!0,d=v,f=v.version,m=i.toneMapping),c.layers.enableAll(),p.unshift(c,c.geometry,c.material,0,0,null))}function g(p,u){p.getRGB(ws,K0(i)),n.buffers.color.setClear(ws.r,ws.g,ws.b,u,o)}return{getClearColor:function(){return a},setClearColor:function(p,u=1){a.set(p),l=u,g(a,l)},getClearAlpha:function(){return l},setClearAlpha:function(p){l=p,g(a,l)},render:_}}function Gu(i,t,e,n){const s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),o=n.isWebGL2||r!==null,a={},l=p(null);let c=l,h=!1;function d(P,F,V,q,$){let X=!1;if(o){const j=g(q,V,F);c!==j&&(c=j,m(c.object)),X=u(P,q,V,$),X&&S(P,q,V,$)}else{const j=F.wireframe===!0;(c.geometry!==q.id||c.program!==V.id||c.wireframe!==j)&&(c.geometry=q.id,c.program=V.id,c.wireframe=j,X=!0)}$!==null&&e.update($,i.ELEMENT_ARRAY_BUFFER),(X||h)&&(h=!1,H(P,F,V,q),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function m(P){return n.isWebGL2?i.bindVertexArray(P):r.bindVertexArrayOES(P)}function _(P){return n.isWebGL2?i.deleteVertexArray(P):r.deleteVertexArrayOES(P)}function g(P,F,V){const q=V.wireframe===!0;let $=a[P.id];$===void 0&&($={},a[P.id]=$);let X=$[F.id];X===void 0&&(X={},$[F.id]=X);let j=X[q];return j===void 0&&(j=p(f()),X[q]=j),j}function p(P){const F=[],V=[],q=[];for(let $=0;$<s;$++)F[$]=0,V[$]=0,q[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:V,attributeDivisors:q,object:P,attributes:{},index:null}}function u(P,F,V,q){const $=c.attributes,X=F.attributes;let j=0;const nt=V.getAttributes();for(const ht in nt)if(nt[ht].location>=0){const Y=$[ht];let ct=X[ht];if(ct===void 0&&(ht==="instanceMatrix"&&P.instanceMatrix&&(ct=P.instanceMatrix),ht==="instanceColor"&&P.instanceColor&&(ct=P.instanceColor)),Y===void 0||Y.attribute!==ct||ct&&Y.data!==ct.data)return!0;j++}return c.attributesNum!==j||c.index!==q}function S(P,F,V,q){const $={},X=F.attributes;let j=0;const nt=V.getAttributes();for(const ht in nt)if(nt[ht].location>=0){let Y=X[ht];Y===void 0&&(ht==="instanceMatrix"&&P.instanceMatrix&&(Y=P.instanceMatrix),ht==="instanceColor"&&P.instanceColor&&(Y=P.instanceColor));const ct={};ct.attribute=Y,Y&&Y.data&&(ct.data=Y.data),$[ht]=ct,j++}c.attributes=$,c.attributesNum=j,c.index=q}function v(){const P=c.newAttributes;for(let F=0,V=P.length;F<V;F++)P[F]=0}function b(P){C(P,0)}function C(P,F){const V=c.newAttributes,q=c.enabledAttributes,$=c.attributeDivisors;V[P]=1,q[P]===0&&(i.enableVertexAttribArray(P),q[P]=1),$[P]!==F&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](P,F),$[P]=F)}function A(){const P=c.newAttributes,F=c.enabledAttributes;for(let V=0,q=F.length;V<q;V++)F[V]!==P[V]&&(i.disableVertexAttribArray(V),F[V]=0)}function R(P,F,V,q,$,X,j){j===!0?i.vertexAttribIPointer(P,F,V,$,X):i.vertexAttribPointer(P,F,V,q,$,X)}function H(P,F,V,q){if(n.isWebGL2===!1&&(P.isInstancedMesh||q.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;v();const $=q.attributes,X=V.getAttributes(),j=F.defaultAttributeValues;for(const nt in X){const ht=X[nt];if(ht.location>=0){let G=$[nt];if(G===void 0&&(nt==="instanceMatrix"&&P.instanceMatrix&&(G=P.instanceMatrix),nt==="instanceColor"&&P.instanceColor&&(G=P.instanceColor)),G!==void 0){const Y=G.normalized,ct=G.itemSize,Mt=e.get(G);if(Mt===void 0)continue;const vt=Mt.buffer,Ut=Mt.type,Nt=Mt.bytesPerElement,At=n.isWebGL2===!0&&(Ut===i.INT||Ut===i.UNSIGNED_INT||G.gpuType===L0);if(G.isInterleavedBufferAttribute){const Xt=G.data,O=Xt.stride,ge=G.offset;if(Xt.isInstancedInterleavedBuffer){for(let bt=0;bt<ht.locationSize;bt++)C(ht.location+bt,Xt.meshPerAttribute);P.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=Xt.meshPerAttribute*Xt.count)}else for(let bt=0;bt<ht.locationSize;bt++)b(ht.location+bt);i.bindBuffer(i.ARRAY_BUFFER,vt);for(let bt=0;bt<ht.locationSize;bt++)R(ht.location+bt,ct/ht.locationSize,Ut,Y,O*Nt,(ge+ct/ht.locationSize*bt)*Nt,At)}else{if(G.isInstancedBufferAttribute){for(let Xt=0;Xt<ht.locationSize;Xt++)C(ht.location+Xt,G.meshPerAttribute);P.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let Xt=0;Xt<ht.locationSize;Xt++)b(ht.location+Xt);i.bindBuffer(i.ARRAY_BUFFER,vt);for(let Xt=0;Xt<ht.locationSize;Xt++)R(ht.location+Xt,ct/ht.locationSize,Ut,Y,ct*Nt,ct/ht.locationSize*Xt*Nt,At)}}else if(j!==void 0){const Y=j[nt];if(Y!==void 0)switch(Y.length){case 2:i.vertexAttrib2fv(ht.location,Y);break;case 3:i.vertexAttrib3fv(ht.location,Y);break;case 4:i.vertexAttrib4fv(ht.location,Y);break;default:i.vertexAttrib1fv(ht.location,Y)}}}}A()}function M(){W();for(const P in a){const F=a[P];for(const V in F){const q=F[V];for(const $ in q)_(q[$].object),delete q[$];delete F[V]}delete a[P]}}function T(P){if(a[P.id]===void 0)return;const F=a[P.id];for(const V in F){const q=F[V];for(const $ in q)_(q[$].object),delete q[$];delete F[V]}delete a[P.id]}function N(P){for(const F in a){const V=a[F];if(V[P.id]===void 0)continue;const q=V[P.id];for(const $ in q)_(q[$].object),delete q[$];delete V[P.id]}}function W(){Q(),h=!0,c!==l&&(c=l,m(c.object))}function Q(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:d,reset:W,resetDefaultState:Q,dispose:M,releaseStatesOfGeometry:T,releaseStatesOfProgram:N,initAttributes:v,enableAttribute:b,disableUnusedAttributes:A}}function Vu(i,t,e,n){const s=n.isWebGL2;let r;function o(h){r=h}function a(h,d){i.drawArrays(r,h,d),e.update(d,r,1)}function l(h,d,f){if(f===0)return;let m,_;if(s)m=i,_="drawArraysInstanced";else if(m=t.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",m===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[_](r,h,d,f),e.update(d,r,f)}function c(h,d,f){if(f===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let _=0;_<f;_++)this.render(h[_],d[_]);else{m.multiDrawArraysWEBGL(r,h,0,d,0,f);let _=0;for(let g=0;g<f;g++)_+=d[g];e.update(_,r,1)}}this.setMode=o,this.render=a,this.renderInstances=l,this.renderMultiDraw=c}function Wu(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const R=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(R.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(R){if(R==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";R="mediump"}return R==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const o=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let a=e.precision!==void 0?e.precision:"highp";const l=r(a);l!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",l,"instead."),a=l);const c=o||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),p=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),u=i.getParameter(i.MAX_VARYING_VECTORS),S=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),v=f>0,b=o||t.has("OES_texture_float"),C=v&&b,A=o?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:o,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:a,logarithmicDepthBuffer:h,maxTextures:d,maxVertexTextures:f,maxTextureSize:m,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:p,maxVaryings:u,maxFragmentUniforms:S,vertexTextures:v,floatFragmentTextures:b,floatVertexTextures:C,maxSamples:A}}function Xu(i){const t=this;let e=null,n=0,s=!1,r=!1;const o=new bn,a=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(d,f){const m=d.length!==0||f||n!==0||s;return s=f,n=d.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(d,f){e=h(d,f,0)},this.setState=function(d,f,m){const _=d.clippingPlanes,g=d.clipIntersection,p=d.clipShadows,u=i.get(d);if(!s||_===null||_.length===0||r&&!p)r?h(null):c();else{const S=r?0:n,v=S*4;let b=u.clippingState||null;l.value=b,b=h(_,f,v,m);for(let C=0;C!==v;++C)b[C]=e[C];u.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(d,f,m,_){const g=d!==null?d.length:0;let p=null;if(g!==0){if(p=l.value,_!==!0||p===null){const u=m+g*4,S=f.matrixWorldInverse;a.getNormalMatrix(S),(p===null||p.length<u)&&(p=new Float32Array(u));for(let v=0,b=m;v!==g;++v,b+=4)o.copy(d[v]).applyMatrix4(S,a),o.normal.toArray(p,b),p[b+3]=o.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,p}}function $u(i){let t=new WeakMap;function e(o,a){return a===jr?o.mapping=Ri:a===Kr&&(o.mapping=Ci),o}function n(o){if(o&&o.isTexture){const a=o.mapping;if(a===jr||a===Kr)if(t.has(o)){const l=t.get(o).texture;return e(l,o.mapping)}else{const l=o.image;if(l&&l.height>0){const c=new sc(l.height/2);return c.fromEquirectangularTexture(i,o),t.set(o,c),o.addEventListener("dispose",s),e(c.texture,o.mapping)}else return null}}return o}function s(o){const a=o.target;a.removeEventListener("dispose",s);const l=t.get(a);l!==void 0&&(t.delete(a),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class tl extends Z0{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,o=n+t,a=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ei=4,Do=[.125,.215,.35,.446,.526,.582],Xn=20,Pr=new tl,Uo=new kt;let Dr=null,Ur=0,Nr=0;const Gn=(1+Math.sqrt(5))/2,Mi=1/Gn,No=[new D(1,1,1),new D(-1,1,1),new D(1,1,-1),new D(-1,1,-1),new D(0,Gn,Mi),new D(0,Gn,-Mi),new D(Mi,0,Gn),new D(-Mi,0,Gn),new D(Gn,Mi,0),new D(-Gn,Mi,0)];class Io{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){Dr=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Bo(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fo(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(Dr,Ur,Nr),t.scissorTest=!1,As(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ri||t.mapping===Ci?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),Dr=this._renderer.getRenderTarget(),Ur=this._renderer.getActiveCubeFace(),Nr=this._renderer.getActiveMipmapLevel();const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Fe,minFilter:Fe,generateMipmaps:!1,type:Zi,format:qe,colorSpace:fn,depthBuffer:!1},s=Oo(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Oo(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=qu(r)),this._blurMaterial=Yu(r,t,e)}return s}_compileMaterial(t){const e=new ze(this._lodPlanes[0],t);this._renderer.compile(e,Pr)}_sceneToCubeUV(t,e,n,s){const a=new Be(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,d=h.autoClear,f=h.toneMapping;h.getClearColor(Uo),h.toneMapping=Rn,h.autoClear=!1;const m=new q0({name:"PMREM.Background",side:we,depthWrite:!1,depthTest:!1}),_=new ze(new Oi,m);let g=!1;const p=t.background;p?p.isColor&&(m.color.copy(p),t.background=null,g=!0):(m.color.copy(Uo),g=!0);for(let u=0;u<6;u++){const S=u%3;S===0?(a.up.set(0,l[u],0),a.lookAt(c[u],0,0)):S===1?(a.up.set(0,0,l[u]),a.lookAt(0,c[u],0)):(a.up.set(0,l[u],0),a.lookAt(0,0,c[u]));const v=this._cubeSize;As(s,S*v,u>2?v:0,v,v),h.setRenderTarget(s),g&&h.render(_,a),h.render(t,a)}_.geometry.dispose(),_.material.dispose(),h.toneMapping=f,h.autoClear=d,t.background=p}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Ri||t.mapping===Ci;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Bo()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Fo());const r=s?this._cubemapMaterial:this._equirectMaterial,o=new ze(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;const l=this._cubeSize;As(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(o,Pr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),o=No[(s-1)%No.length];this._blur(t,s-1,s,r,o)}e.autoClear=n}_blur(t,e,n,s,r){const o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){const l=this._renderer,c=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,d=new ze(this._lodPlanes[s],c),f=c.uniforms,m=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*m):2*Math.PI/(2*Xn-1),g=r/_,p=isFinite(r)?1+Math.floor(h*g):Xn;p>Xn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Xn}`);const u=[];let S=0;for(let R=0;R<Xn;++R){const H=R/g,M=Math.exp(-H*H/2);u.push(M),R===0?S+=M:R<p&&(S+=2*M)}for(let R=0;R<u.length;R++)u[R]=u[R]/S;f.envMap.value=t.texture,f.samples.value=p,f.weights.value=u,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);const{_lodMax:v}=this;f.dTheta.value=_,f.mipInt.value=v-n;const b=this._sizeLods[s],C=3*b*(s>v-Ei?s-v+Ei:0),A=4*(this._cubeSize-b);As(e,C,A,3*b,2*b),l.setRenderTarget(e),l.render(d,Pr)}}function qu(i){const t=[],e=[],n=[];let s=i;const r=i-Ei+1+Do.length;for(let o=0;o<r;o++){const a=Math.pow(2,s);e.push(a);let l=1/a;o>i-Ei?l=Do[o-i+Ei-1]:o===0&&(l=0),n.push(l);const c=1/(a-2),h=-c,d=1+c,f=[h,h,d,h,d,d,h,h,d,d,h,d],m=6,_=6,g=3,p=2,u=1,S=new Float32Array(g*_*m),v=new Float32Array(p*_*m),b=new Float32Array(u*_*m);for(let A=0;A<m;A++){const R=A%3*2/3-1,H=A>2?0:-1,M=[R,H,0,R+2/3,H,0,R+2/3,H+1,0,R,H,0,R+2/3,H+1,0,R,H+1,0];S.set(M,g*_*A),v.set(f,p*_*A);const T=[A,A,A,A,A,A];b.set(T,u*_*A)}const C=new Ke;C.setAttribute("position",new Ae(S,g)),C.setAttribute("uv",new Ae(v,p)),C.setAttribute("faceIndex",new Ae(b,u)),t.push(C),s>Ei&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Oo(i,t,e){const n=new Zn(i,t,e);return n.texture.mapping=Ks,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function As(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Yu(i,t,e){const n=new Float32Array(Xn),s=new D(0,1,0);return new Qn({name:"SphericalGaussianBlur",defines:{n:Xn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:fa(),fragmentShader:`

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
		`,blending:An,depthTest:!1,depthWrite:!1})}function Fo(){return new Qn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:fa(),fragmentShader:`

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
		`,blending:An,depthTest:!1,depthWrite:!1})}function Bo(){return new Qn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:fa(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:An,depthTest:!1,depthWrite:!1})}function fa(){return`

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
	`}function ju(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){const l=a.mapping,c=l===jr||l===Kr,h=l===Ri||l===Ci;if(c||h)if(a.isRenderTargetTexture&&a.needsPMREMUpdate===!0){a.needsPMREMUpdate=!1;let d=t.get(a);return e===null&&(e=new Io(i)),d=c?e.fromEquirectangular(a,d):e.fromCubemap(a,d),t.set(a,d),d.texture}else{if(t.has(a))return t.get(a).texture;{const d=a.image;if(c&&d&&d.height>0||h&&d&&s(d)){e===null&&(e=new Io(i));const f=c?e.fromEquirectangular(a):e.fromCubemap(a);return t.set(a,f),a.addEventListener("dispose",r),f.texture}else return null}}}return a}function s(a){let l=0;const c=6;for(let h=0;h<c;h++)a[h]!==void 0&&l++;return l===c}function r(a){const l=a.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Ku(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){const s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Zu(i,t,e,n){const s={},r=new WeakMap;function o(d){const f=d.target;f.index!==null&&t.remove(f.index);for(const _ in f.attributes)t.remove(f.attributes[_]);for(const _ in f.morphAttributes){const g=f.morphAttributes[_];for(let p=0,u=g.length;p<u;p++)t.remove(g[p])}f.removeEventListener("dispose",o),delete s[f.id];const m=r.get(f);m&&(t.remove(m),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(d,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function l(d){const f=d.attributes;for(const _ in f)t.update(f[_],i.ARRAY_BUFFER);const m=d.morphAttributes;for(const _ in m){const g=m[_];for(let p=0,u=g.length;p<u;p++)t.update(g[p],i.ARRAY_BUFFER)}}function c(d){const f=[],m=d.index,_=d.attributes.position;let g=0;if(m!==null){const S=m.array;g=m.version;for(let v=0,b=S.length;v<b;v+=3){const C=S[v+0],A=S[v+1],R=S[v+2];f.push(C,A,A,R,R,C)}}else if(_!==void 0){const S=_.array;g=_.version;for(let v=0,b=S.length/3-1;v<b;v+=3){const C=v+0,A=v+1,R=v+2;f.push(C,A,A,R,R,C)}}else return;const p=new(z0(f)?j0:Y0)(f,1);p.version=g;const u=r.get(d);u&&t.remove(u),r.set(d,p)}function h(d){const f=r.get(d);if(f){const m=d.index;m!==null&&f.version<m.version&&c(d)}else c(d);return r.get(d)}return{get:a,update:l,getWireframeAttribute:h}}function Ju(i,t,e,n){const s=n.isWebGL2;let r;function o(m){r=m}let a,l;function c(m){a=m.type,l=m.bytesPerElement}function h(m,_){i.drawElements(r,_,a,m*l),e.update(_,r,1)}function d(m,_,g){if(g===0)return;let p,u;if(s)p=i,u="drawElementsInstanced";else if(p=t.get("ANGLE_instanced_arrays"),u="drawElementsInstancedANGLE",p===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[u](r,_,a,m*l,g),e.update(_,r,g)}function f(m,_,g){if(g===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let u=0;u<g;u++)this.render(m[u]/l,_[u]);else{p.multiDrawElementsWEBGL(r,_,0,a,m,0,g);let u=0;for(let S=0;S<g;S++)u+=_[S];e.update(u,r,1)}}this.setMode=o,this.setIndex=c,this.render=h,this.renderInstances=d,this.renderMultiDraw=f}function Qu(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function td(i,t){return i[0]-t[0]}function ed(i,t){return Math.abs(t[1])-Math.abs(i[1])}function nd(i,t,e){const n={},s=new Float32Array(8),r=new WeakMap,o=new me,a=[];for(let c=0;c<8;c++)a[c]=[c,0];function l(c,h,d){const f=c.morphTargetInfluences;if(t.isWebGL2===!0){const m=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,_=m!==void 0?m.length:0;let g=r.get(h);if(g===void 0||g.count!==_){let P=function(){W.dispose(),r.delete(h),h.removeEventListener("dispose",P)};g!==void 0&&g.texture.dispose();const S=h.morphAttributes.position!==void 0,v=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,C=h.morphAttributes.position||[],A=h.morphAttributes.normal||[],R=h.morphAttributes.color||[];let H=0;S===!0&&(H=1),v===!0&&(H=2),b===!0&&(H=3);let M=h.attributes.position.count*H,T=1;M>t.maxTextureSize&&(T=Math.ceil(M/t.maxTextureSize),M=t.maxTextureSize);const N=new Float32Array(M*T*4*_),W=new V0(N,M,T,_);W.type=wn,W.needsUpdate=!0;const Q=H*4;for(let F=0;F<_;F++){const V=C[F],q=A[F],$=R[F],X=M*T*4*F;for(let j=0;j<V.count;j++){const nt=j*Q;S===!0&&(o.fromBufferAttribute(V,j),N[X+nt+0]=o.x,N[X+nt+1]=o.y,N[X+nt+2]=o.z,N[X+nt+3]=0),v===!0&&(o.fromBufferAttribute(q,j),N[X+nt+4]=o.x,N[X+nt+5]=o.y,N[X+nt+6]=o.z,N[X+nt+7]=0),b===!0&&(o.fromBufferAttribute($,j),N[X+nt+8]=o.x,N[X+nt+9]=o.y,N[X+nt+10]=o.z,N[X+nt+11]=$.itemSize===4?o.w:1)}}g={count:_,texture:W,size:new mt(M,T)},r.set(h,g),h.addEventListener("dispose",P)}let p=0;for(let S=0;S<f.length;S++)p+=f[S];const u=h.morphTargetsRelative?1:1-p;d.getUniforms().setValue(i,"morphTargetBaseInfluence",u),d.getUniforms().setValue(i,"morphTargetInfluences",f),d.getUniforms().setValue(i,"morphTargetsTexture",g.texture,e),d.getUniforms().setValue(i,"morphTargetsTextureSize",g.size)}else{const m=f===void 0?0:f.length;let _=n[h.id];if(_===void 0||_.length!==m){_=[];for(let v=0;v<m;v++)_[v]=[v,0];n[h.id]=_}for(let v=0;v<m;v++){const b=_[v];b[0]=v,b[1]=f[v]}_.sort(ed);for(let v=0;v<8;v++)v<m&&_[v][1]?(a[v][0]=_[v][0],a[v][1]=_[v][1]):(a[v][0]=Number.MAX_SAFE_INTEGER,a[v][1]=0);a.sort(td);const g=h.morphAttributes.position,p=h.morphAttributes.normal;let u=0;for(let v=0;v<8;v++){const b=a[v],C=b[0],A=b[1];C!==Number.MAX_SAFE_INTEGER&&A?(g&&h.getAttribute("morphTarget"+v)!==g[C]&&h.setAttribute("morphTarget"+v,g[C]),p&&h.getAttribute("morphNormal"+v)!==p[C]&&h.setAttribute("morphNormal"+v,p[C]),s[v]=A,u+=A):(g&&h.hasAttribute("morphTarget"+v)===!0&&h.deleteAttribute("morphTarget"+v),p&&h.hasAttribute("morphNormal"+v)===!0&&h.deleteAttribute("morphNormal"+v),s[v]=0)}const S=h.morphTargetsRelative?1:1-u;d.getUniforms().setValue(i,"morphTargetBaseInfluence",S),d.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function id(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,d=t.get(l,h);if(s.get(d)!==c&&(t.update(d),s.set(d,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",a)===!1&&l.addEventListener("dispose",a),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return d}function o(){s=new WeakMap}function a(l){const c=l.target;c.removeEventListener("dispose",a),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:o}}class el extends Ue{constructor(t,e,n,s,r,o,a,l,c,h){if(h=h!==void 0?h:Yn,h!==Yn&&h!==Li)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Yn&&(n=Tn),n===void 0&&h===Li&&(n=qn),super(null,s,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:be,this.minFilter=l!==void 0?l:be,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const nl=new Ue,il=new el(1,1);il.compareFunction=k0;const sl=new V0,rl=new H1,al=new J0,ko=[],zo=[],Ho=new Float32Array(16),Go=new Float32Array(9),Vo=new Float32Array(4);function Fi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=ko[s];if(r===void 0&&(r=new Float32Array(s),ko[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function de(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function tr(i,t){let e=zo[t];e===void 0&&(e=new Int32Array(t),zo[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function sd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function rd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2fv(this.addr,t),de(e,t)}}function ad(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ue(e,t))return;i.uniform3fv(this.addr,t),de(e,t)}}function od(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4fv(this.addr,t),de(e,t)}}function ld(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;Vo.set(n),i.uniformMatrix2fv(this.addr,!1,Vo),de(e,n)}}function cd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;Go.set(n),i.uniformMatrix3fv(this.addr,!1,Go),de(e,n)}}function hd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;Ho.set(n),i.uniformMatrix4fv(this.addr,!1,Ho),de(e,n)}}function ud(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function dd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2iv(this.addr,t),de(e,t)}}function fd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3iv(this.addr,t),de(e,t)}}function pd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4iv(this.addr,t),de(e,t)}}function md(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function gd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2uiv(this.addr,t),de(e,t)}}function _d(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3uiv(this.addr,t),de(e,t)}}function vd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4uiv(this.addr,t),de(e,t)}}function xd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);const r=this.type===i.SAMPLER_2D_SHADOW?il:nl;e.setTexture2D(t||r,s)}function Md(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||rl,s)}function yd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||al,s)}function Sd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||sl,s)}function Ed(i){switch(i){case 5126:return sd;case 35664:return rd;case 35665:return ad;case 35666:return od;case 35674:return ld;case 35675:return cd;case 35676:return hd;case 5124:case 35670:return ud;case 35667:case 35671:return dd;case 35668:case 35672:return fd;case 35669:case 35673:return pd;case 5125:return md;case 36294:return gd;case 36295:return _d;case 36296:return vd;case 35678:case 36198:case 36298:case 36306:case 35682:return xd;case 35679:case 36299:case 36307:return Md;case 35680:case 36300:case 36308:case 36293:return yd;case 36289:case 36303:case 36311:case 36292:return Sd}}function bd(i,t){i.uniform1fv(this.addr,t)}function Td(i,t){const e=Fi(t,this.size,2);i.uniform2fv(this.addr,e)}function wd(i,t){const e=Fi(t,this.size,3);i.uniform3fv(this.addr,e)}function Ad(i,t){const e=Fi(t,this.size,4);i.uniform4fv(this.addr,e)}function Rd(i,t){const e=Fi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Cd(i,t){const e=Fi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Ld(i,t){const e=Fi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Pd(i,t){i.uniform1iv(this.addr,t)}function Dd(i,t){i.uniform2iv(this.addr,t)}function Ud(i,t){i.uniform3iv(this.addr,t)}function Nd(i,t){i.uniform4iv(this.addr,t)}function Id(i,t){i.uniform1uiv(this.addr,t)}function Od(i,t){i.uniform2uiv(this.addr,t)}function Fd(i,t){i.uniform3uiv(this.addr,t)}function Bd(i,t){i.uniform4uiv(this.addr,t)}function kd(i,t,e){const n=this.cache,s=t.length,r=tr(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||nl,r[o])}function zd(i,t,e){const n=this.cache,s=t.length,r=tr(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||rl,r[o])}function Hd(i,t,e){const n=this.cache,s=t.length,r=tr(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||al,r[o])}function Gd(i,t,e){const n=this.cache,s=t.length,r=tr(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||sl,r[o])}function Vd(i){switch(i){case 5126:return bd;case 35664:return Td;case 35665:return wd;case 35666:return Ad;case 35674:return Rd;case 35675:return Cd;case 35676:return Ld;case 5124:case 35670:return Pd;case 35667:case 35671:return Dd;case 35668:case 35672:return Ud;case 35669:case 35673:return Nd;case 5125:return Id;case 36294:return Od;case 36295:return Fd;case 36296:return Bd;case 35678:case 36198:case 36298:case 36306:case 35682:return kd;case 35679:case 36299:case 36307:return zd;case 35680:case 36300:case 36308:case 36293:return Hd;case 36289:case 36303:case 36311:case 36292:return Gd}}class Wd{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ed(e.type)}}class Xd{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Vd(e.type)}}class $d{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,o=s.length;r!==o;++r){const a=s[r];a.setValue(t,e[a.id],n)}}}const Ir=/(\w+)(\])?(\[|\.)?/g;function Wo(i,t){i.seq.push(t),i.map[t.id]=t}function qd(i,t,e){const n=i.name,s=n.length;for(Ir.lastIndex=0;;){const r=Ir.exec(n),o=Ir.lastIndex;let a=r[1];const l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===s){Wo(e,c===void 0?new Wd(a,i,t):new Xd(a,i,t));break}else{let d=e.map[a];d===void 0&&(d=new $d(a),Wo(e,d)),e=d}}}class Ds{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);qd(r,o,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){const a=e[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const o=t[s];o.id in e&&n.push(o)}return n}}function Xo(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const Yd=37297;let jd=0;function Kd(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){const a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function Zd(i){const t=Jt.getPrimaries(Jt.workingColorSpace),e=Jt.getPrimaries(i);let n;switch(t===e?n="":t===ks&&e===Bs?n="LinearDisplayP3ToLinearSRGB":t===Bs&&e===ks&&(n="LinearSRGBToLinearDisplayP3"),i){case fn:case Zs:return[n,"LinearTransferOETF"];case _e:case ua:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function $o(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Kd(i.getShaderSource(t),o)}else return s}function Jd(i,t){const e=Zd(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Qd(i,t){let e;switch(t){case c1:e="Linear";break;case h1:e="Reinhard";break;case u1:e="OptimizedCineon";break;case d1:e="ACESFilmic";break;case p1:e="AgX";break;case f1:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function tf(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(bi).join(`
`)}function ef(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(bi).join(`
`)}function nf(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function sf(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),o=r.name;let a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function bi(i){return i!==""}function qo(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Yo(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const rf=/^[ \t]*#include +<([\w\d./]+)>/gm;function na(i){return i.replace(rf,of)}const af=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function of(i,t){let e=zt[t];if(e===void 0){const n=af.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return na(e)}const lf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function jo(i){return i.replace(lf,cf)}function cf(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Ko(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function hf(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===w0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===A0?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===ln&&(t="SHADOWMAP_TYPE_VSM"),t}function uf(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ri:case Ci:t="ENVMAP_TYPE_CUBE";break;case Ks:t="ENVMAP_TYPE_CUBE_UV";break}return t}function df(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ci:t="ENVMAP_MODE_REFRACTION";break}return t}function ff(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case R0:t="ENVMAP_BLENDING_MULTIPLY";break;case o1:t="ENVMAP_BLENDING_MIX";break;case l1:t="ENVMAP_BLENDING_ADD";break}return t}function pf(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function mf(i,t,e,n){const s=i.getContext(),r=e.defines;let o=e.vertexShader,a=e.fragmentShader;const l=hf(e),c=uf(e),h=df(e),d=ff(e),f=pf(e),m=e.isWebGL2?"":tf(e),_=ef(e),g=nf(r),p=s.createProgram();let u,S,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(u=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(bi).join(`
`),u.length>0&&(u+=`
`),S=[m,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(bi).join(`
`),S.length>0&&(S+=`
`)):(u=[Ko(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(bi).join(`
`),S=[m,Ko(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+d:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Rn?"#define TONE_MAPPING":"",e.toneMapping!==Rn?zt.tonemapping_pars_fragment:"",e.toneMapping!==Rn?Qd("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,Jd("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(bi).join(`
`)),o=na(o),o=qo(o,e),o=Yo(o,e),a=na(a),a=qo(a,e),a=Yo(a,e),o=jo(o),a=jo(a),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,u=[_,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+u,S=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===po?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===po?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+S);const b=v+u+o,C=v+S+a,A=Xo(s,s.VERTEX_SHADER,b),R=Xo(s,s.FRAGMENT_SHADER,C);s.attachShader(p,A),s.attachShader(p,R),e.index0AttributeName!==void 0?s.bindAttribLocation(p,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(p,0,"position"),s.linkProgram(p);function H(W){if(i.debug.checkShaderErrors){const Q=s.getProgramInfoLog(p).trim(),P=s.getShaderInfoLog(A).trim(),F=s.getShaderInfoLog(R).trim();let V=!0,q=!0;if(s.getProgramParameter(p,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,p,A,R);else{const $=$o(s,A,"vertex"),X=$o(s,R,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(p,s.VALIDATE_STATUS)+`

Program Info Log: `+Q+`
`+$+`
`+X)}else Q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Q):(P===""||F==="")&&(q=!1);q&&(W.diagnostics={runnable:V,programLog:Q,vertexShader:{log:P,prefix:u},fragmentShader:{log:F,prefix:S}})}s.deleteShader(A),s.deleteShader(R),M=new Ds(s,p),T=sf(s,p)}let M;this.getUniforms=function(){return M===void 0&&H(this),M};let T;this.getAttributes=function(){return T===void 0&&H(this),T};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(p,Yd)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=jd++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=A,this.fragmentShader=R,this}let gf=0;class _f{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new vf(t),e.set(t,n)),n}}class vf{constructor(t){this.id=gf++,this.code=t,this.usedTimes=0}}function xf(i,t,e,n,s,r,o){const a=new X0,l=new _f,c=[],h=s.isWebGL2,d=s.logarithmicDepthBuffer,f=s.vertexTextures;let m=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(M){return M===0?"uv":`uv${M}`}function p(M,T,N,W,Q){const P=W.fog,F=Q.geometry,V=M.isMeshStandardMaterial?W.environment:null,q=(M.isMeshStandardMaterial?e:t).get(M.envMap||V),$=q&&q.mapping===Ks?q.image.height:null,X=_[M.type];M.precision!==null&&(m=s.getMaxPrecision(M.precision),m!==M.precision&&console.warn("THREE.WebGLProgram.getParameters:",M.precision,"not supported, using",m,"instead."));const j=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,nt=j!==void 0?j.length:0;let ht=0;F.morphAttributes.position!==void 0&&(ht=1),F.morphAttributes.normal!==void 0&&(ht=2),F.morphAttributes.color!==void 0&&(ht=3);let G,Y,ct,Mt;if(X){const ae=Je[X];G=ae.vertexShader,Y=ae.fragmentShader}else G=M.vertexShader,Y=M.fragmentShader,l.update(M),ct=l.getVertexShaderID(M),Mt=l.getFragmentShaderID(M);const vt=i.getRenderTarget(),Ut=Q.isInstancedMesh===!0,Nt=Q.isBatchedMesh===!0,At=!!M.map,Xt=!!M.matcap,O=!!q,ge=!!M.aoMap,bt=!!M.lightMap,Lt=!!M.bumpMap,gt=!!M.normalMap,Qt=!!M.displacementMap,Ot=!!M.emissiveMap,E=!!M.metalnessMap,x=!!M.roughnessMap,I=M.anisotropy>0,tt=M.clearcoat>0,Z=M.iridescence>0,et=M.sheen>0,_t=M.transmission>0,lt=I&&!!M.anisotropyMap,pt=tt&&!!M.clearcoatMap,wt=tt&&!!M.clearcoatNormalMap,Ft=tt&&!!M.clearcoatRoughnessMap,K=Z&&!!M.iridescenceMap,Zt=Z&&!!M.iridescenceThicknessMap,Ht=et&&!!M.sheenColorMap,Pt=et&&!!M.sheenRoughnessMap,St=!!M.specularMap,ut=!!M.specularColorMap,w=!!M.specularIntensityMap,it=_t&&!!M.transmissionMap,xt=_t&&!!M.thicknessMap,ft=!!M.gradientMap,J=!!M.alphaMap,L=M.alphaTest>0,rt=!!M.alphaHash,ot=!!M.extensions,Rt=!!F.attributes.uv1,Tt=!!F.attributes.uv2,$t=!!F.attributes.uv3;let qt=Rn;return M.toneMapped&&(vt===null||vt.isXRRenderTarget===!0)&&(qt=i.toneMapping),{isWebGL2:h,shaderID:X,shaderType:M.type,shaderName:M.name,vertexShader:G,fragmentShader:Y,defines:M.defines,customVertexShaderID:ct,customFragmentShaderID:Mt,isRawShaderMaterial:M.isRawShaderMaterial===!0,glslVersion:M.glslVersion,precision:m,batching:Nt,instancing:Ut,instancingColor:Ut&&Q.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:vt===null?i.outputColorSpace:vt.isXRRenderTarget===!0?vt.texture.colorSpace:fn,map:At,matcap:Xt,envMap:O,envMapMode:O&&q.mapping,envMapCubeUVHeight:$,aoMap:ge,lightMap:bt,bumpMap:Lt,normalMap:gt,displacementMap:f&&Qt,emissiveMap:Ot,normalMapObjectSpace:gt&&M.normalMapType===w1,normalMapTangentSpace:gt&&M.normalMapType===B0,metalnessMap:E,roughnessMap:x,anisotropy:I,anisotropyMap:lt,clearcoat:tt,clearcoatMap:pt,clearcoatNormalMap:wt,clearcoatRoughnessMap:Ft,iridescence:Z,iridescenceMap:K,iridescenceThicknessMap:Zt,sheen:et,sheenColorMap:Ht,sheenRoughnessMap:Pt,specularMap:St,specularColorMap:ut,specularIntensityMap:w,transmission:_t,transmissionMap:it,thicknessMap:xt,gradientMap:ft,opaque:M.transparent===!1&&M.blending===Ti,alphaMap:J,alphaTest:L,alphaHash:rt,combine:M.combine,mapUv:At&&g(M.map.channel),aoMapUv:ge&&g(M.aoMap.channel),lightMapUv:bt&&g(M.lightMap.channel),bumpMapUv:Lt&&g(M.bumpMap.channel),normalMapUv:gt&&g(M.normalMap.channel),displacementMapUv:Qt&&g(M.displacementMap.channel),emissiveMapUv:Ot&&g(M.emissiveMap.channel),metalnessMapUv:E&&g(M.metalnessMap.channel),roughnessMapUv:x&&g(M.roughnessMap.channel),anisotropyMapUv:lt&&g(M.anisotropyMap.channel),clearcoatMapUv:pt&&g(M.clearcoatMap.channel),clearcoatNormalMapUv:wt&&g(M.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ft&&g(M.clearcoatRoughnessMap.channel),iridescenceMapUv:K&&g(M.iridescenceMap.channel),iridescenceThicknessMapUv:Zt&&g(M.iridescenceThicknessMap.channel),sheenColorMapUv:Ht&&g(M.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&g(M.sheenRoughnessMap.channel),specularMapUv:St&&g(M.specularMap.channel),specularColorMapUv:ut&&g(M.specularColorMap.channel),specularIntensityMapUv:w&&g(M.specularIntensityMap.channel),transmissionMapUv:it&&g(M.transmissionMap.channel),thicknessMapUv:xt&&g(M.thicknessMap.channel),alphaMapUv:J&&g(M.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(gt||I),vertexColors:M.vertexColors,vertexAlphas:M.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,vertexUv1s:Rt,vertexUv2s:Tt,vertexUv3s:$t,pointsUvs:Q.isPoints===!0&&!!F.attributes.uv&&(At||J),fog:!!P,useFog:M.fog===!0,fogExp2:P&&P.isFogExp2,flatShading:M.flatShading===!0,sizeAttenuation:M.sizeAttenuation===!0,logarithmicDepthBuffer:d,skinning:Q.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:ht,numDirLights:T.directional.length,numPointLights:T.point.length,numSpotLights:T.spot.length,numSpotLightMaps:T.spotLightMap.length,numRectAreaLights:T.rectArea.length,numHemiLights:T.hemi.length,numDirLightShadows:T.directionalShadowMap.length,numPointLightShadows:T.pointShadowMap.length,numSpotLightShadows:T.spotShadowMap.length,numSpotLightShadowsWithMaps:T.numSpotLightShadowsWithMaps,numLightProbes:T.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:M.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:qt,useLegacyLights:i._useLegacyLights,decodeVideoTexture:At&&M.map.isVideoTexture===!0&&Jt.getTransfer(M.map.colorSpace)===te,premultipliedAlpha:M.premultipliedAlpha,doubleSided:M.side===hn,flipSided:M.side===we,useDepthPacking:M.depthPacking>=0,depthPacking:M.depthPacking||0,index0AttributeName:M.index0AttributeName,extensionDerivatives:ot&&M.extensions.derivatives===!0,extensionFragDepth:ot&&M.extensions.fragDepth===!0,extensionDrawBuffers:ot&&M.extensions.drawBuffers===!0,extensionShaderTextureLOD:ot&&M.extensions.shaderTextureLOD===!0,extensionClipCullDistance:ot&&M.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:M.customProgramCacheKey()}}function u(M){const T=[];if(M.shaderID?T.push(M.shaderID):(T.push(M.customVertexShaderID),T.push(M.customFragmentShaderID)),M.defines!==void 0)for(const N in M.defines)T.push(N),T.push(M.defines[N]);return M.isRawShaderMaterial===!1&&(S(T,M),v(T,M),T.push(i.outputColorSpace)),T.push(M.customProgramCacheKey),T.join()}function S(M,T){M.push(T.precision),M.push(T.outputColorSpace),M.push(T.envMapMode),M.push(T.envMapCubeUVHeight),M.push(T.mapUv),M.push(T.alphaMapUv),M.push(T.lightMapUv),M.push(T.aoMapUv),M.push(T.bumpMapUv),M.push(T.normalMapUv),M.push(T.displacementMapUv),M.push(T.emissiveMapUv),M.push(T.metalnessMapUv),M.push(T.roughnessMapUv),M.push(T.anisotropyMapUv),M.push(T.clearcoatMapUv),M.push(T.clearcoatNormalMapUv),M.push(T.clearcoatRoughnessMapUv),M.push(T.iridescenceMapUv),M.push(T.iridescenceThicknessMapUv),M.push(T.sheenColorMapUv),M.push(T.sheenRoughnessMapUv),M.push(T.specularMapUv),M.push(T.specularColorMapUv),M.push(T.specularIntensityMapUv),M.push(T.transmissionMapUv),M.push(T.thicknessMapUv),M.push(T.combine),M.push(T.fogExp2),M.push(T.sizeAttenuation),M.push(T.morphTargetsCount),M.push(T.morphAttributeCount),M.push(T.numDirLights),M.push(T.numPointLights),M.push(T.numSpotLights),M.push(T.numSpotLightMaps),M.push(T.numHemiLights),M.push(T.numRectAreaLights),M.push(T.numDirLightShadows),M.push(T.numPointLightShadows),M.push(T.numSpotLightShadows),M.push(T.numSpotLightShadowsWithMaps),M.push(T.numLightProbes),M.push(T.shadowMapType),M.push(T.toneMapping),M.push(T.numClippingPlanes),M.push(T.numClipIntersection),M.push(T.depthPacking)}function v(M,T){a.disableAll(),T.isWebGL2&&a.enable(0),T.supportsVertexTextures&&a.enable(1),T.instancing&&a.enable(2),T.instancingColor&&a.enable(3),T.matcap&&a.enable(4),T.envMap&&a.enable(5),T.normalMapObjectSpace&&a.enable(6),T.normalMapTangentSpace&&a.enable(7),T.clearcoat&&a.enable(8),T.iridescence&&a.enable(9),T.alphaTest&&a.enable(10),T.vertexColors&&a.enable(11),T.vertexAlphas&&a.enable(12),T.vertexUv1s&&a.enable(13),T.vertexUv2s&&a.enable(14),T.vertexUv3s&&a.enable(15),T.vertexTangents&&a.enable(16),T.anisotropy&&a.enable(17),T.alphaHash&&a.enable(18),T.batching&&a.enable(19),M.push(a.mask),a.disableAll(),T.fog&&a.enable(0),T.useFog&&a.enable(1),T.flatShading&&a.enable(2),T.logarithmicDepthBuffer&&a.enable(3),T.skinning&&a.enable(4),T.morphTargets&&a.enable(5),T.morphNormals&&a.enable(6),T.morphColors&&a.enable(7),T.premultipliedAlpha&&a.enable(8),T.shadowMapEnabled&&a.enable(9),T.useLegacyLights&&a.enable(10),T.doubleSided&&a.enable(11),T.flipSided&&a.enable(12),T.useDepthPacking&&a.enable(13),T.dithering&&a.enable(14),T.transmission&&a.enable(15),T.sheen&&a.enable(16),T.opaque&&a.enable(17),T.pointsUvs&&a.enable(18),T.decodeVideoTexture&&a.enable(19),M.push(a.mask)}function b(M){const T=_[M.type];let N;if(T){const W=Je[T];N=tc.clone(W.uniforms)}else N=M.uniforms;return N}function C(M,T){let N;for(let W=0,Q=c.length;W<Q;W++){const P=c[W];if(P.cacheKey===T){N=P,++N.usedTimes;break}}return N===void 0&&(N=new mf(i,T,M,r),c.push(N)),N}function A(M){if(--M.usedTimes===0){const T=c.indexOf(M);c[T]=c[c.length-1],c.pop(),M.destroy()}}function R(M){l.remove(M)}function H(){l.dispose()}return{getParameters:p,getProgramCacheKey:u,getUniforms:b,acquireProgram:C,releaseProgram:A,releaseShaderCache:R,programs:c,dispose:H}}function Mf(){let i=new WeakMap;function t(r){let o=i.get(r);return o===void 0&&(o={},i.set(r,o)),o}function e(r){i.delete(r)}function n(r,o,a){i.get(r)[o]=a}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function yf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Zo(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Jo(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(d,f,m,_,g,p){let u=i[t];return u===void 0?(u={id:d.id,object:d,geometry:f,material:m,groupOrder:_,renderOrder:d.renderOrder,z:g,group:p},i[t]=u):(u.id=d.id,u.object=d,u.geometry=f,u.material=m,u.groupOrder=_,u.renderOrder=d.renderOrder,u.z=g,u.group=p),t++,u}function a(d,f,m,_,g,p){const u=o(d,f,m,_,g,p);m.transmission>0?n.push(u):m.transparent===!0?s.push(u):e.push(u)}function l(d,f,m,_,g,p){const u=o(d,f,m,_,g,p);m.transmission>0?n.unshift(u):m.transparent===!0?s.unshift(u):e.unshift(u)}function c(d,f){e.length>1&&e.sort(d||yf),n.length>1&&n.sort(f||Zo),s.length>1&&s.sort(f||Zo)}function h(){for(let d=t,f=i.length;d<f;d++){const m=i[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:l,finish:h,sort:c}}function Sf(){let i=new WeakMap;function t(n,s){const r=i.get(n);let o;return r===void 0?(o=new Jo,i.set(n,[o])):s>=r.length?(o=new Jo,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ef(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new kt};break;case"SpotLight":e={position:new D,direction:new D,color:new kt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new kt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new kt,groundColor:new kt};break;case"RectAreaLight":e={color:new kt,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function bf(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let Tf=0;function wf(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Af(i,t){const e=new Ef,n=bf(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new D);const r=new D,o=new Yt,a=new Yt;function l(h,d){let f=0,m=0,_=0;for(let W=0;W<9;W++)s.probe[W].set(0,0,0);let g=0,p=0,u=0,S=0,v=0,b=0,C=0,A=0,R=0,H=0,M=0;h.sort(wf);const T=d===!0?Math.PI:1;for(let W=0,Q=h.length;W<Q;W++){const P=h[W],F=P.color,V=P.intensity,q=P.distance,$=P.shadow&&P.shadow.map?P.shadow.map.texture:null;if(P.isAmbientLight)f+=F.r*V*T,m+=F.g*V*T,_+=F.b*V*T;else if(P.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(P.sh.coefficients[X],V);M++}else if(P.isDirectionalLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity*T),P.castShadow){const j=P.shadow,nt=n.get(P);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,s.directionalShadow[g]=nt,s.directionalShadowMap[g]=$,s.directionalShadowMatrix[g]=P.shadow.matrix,b++}s.directional[g]=X,g++}else if(P.isSpotLight){const X=e.get(P);X.position.setFromMatrixPosition(P.matrixWorld),X.color.copy(F).multiplyScalar(V*T),X.distance=q,X.coneCos=Math.cos(P.angle),X.penumbraCos=Math.cos(P.angle*(1-P.penumbra)),X.decay=P.decay,s.spot[u]=X;const j=P.shadow;if(P.map&&(s.spotLightMap[R]=P.map,R++,j.updateMatrices(P),P.castShadow&&H++),s.spotLightMatrix[u]=j.matrix,P.castShadow){const nt=n.get(P);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,s.spotShadow[u]=nt,s.spotShadowMap[u]=$,A++}u++}else if(P.isRectAreaLight){const X=e.get(P);X.color.copy(F).multiplyScalar(V),X.halfWidth.set(P.width*.5,0,0),X.halfHeight.set(0,P.height*.5,0),s.rectArea[S]=X,S++}else if(P.isPointLight){const X=e.get(P);if(X.color.copy(P.color).multiplyScalar(P.intensity*T),X.distance=P.distance,X.decay=P.decay,P.castShadow){const j=P.shadow,nt=n.get(P);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,nt.shadowCameraNear=j.camera.near,nt.shadowCameraFar=j.camera.far,s.pointShadow[p]=nt,s.pointShadowMap[p]=$,s.pointShadowMatrix[p]=P.shadow.matrix,C++}s.point[p]=X,p++}else if(P.isHemisphereLight){const X=e.get(P);X.skyColor.copy(P.color).multiplyScalar(V*T),X.groundColor.copy(P.groundColor).multiplyScalar(V*T),s.hemi[v]=X,v++}}S>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=at.LTC_FLOAT_1,s.rectAreaLTC2=at.LTC_FLOAT_2):(s.rectAreaLTC1=at.LTC_HALF_1,s.rectAreaLTC2=at.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=at.LTC_FLOAT_1,s.rectAreaLTC2=at.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=at.LTC_HALF_1,s.rectAreaLTC2=at.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=m,s.ambient[2]=_;const N=s.hash;(N.directionalLength!==g||N.pointLength!==p||N.spotLength!==u||N.rectAreaLength!==S||N.hemiLength!==v||N.numDirectionalShadows!==b||N.numPointShadows!==C||N.numSpotShadows!==A||N.numSpotMaps!==R||N.numLightProbes!==M)&&(s.directional.length=g,s.spot.length=u,s.rectArea.length=S,s.point.length=p,s.hemi.length=v,s.directionalShadow.length=b,s.directionalShadowMap.length=b,s.pointShadow.length=C,s.pointShadowMap.length=C,s.spotShadow.length=A,s.spotShadowMap.length=A,s.directionalShadowMatrix.length=b,s.pointShadowMatrix.length=C,s.spotLightMatrix.length=A+R-H,s.spotLightMap.length=R,s.numSpotLightShadowsWithMaps=H,s.numLightProbes=M,N.directionalLength=g,N.pointLength=p,N.spotLength=u,N.rectAreaLength=S,N.hemiLength=v,N.numDirectionalShadows=b,N.numPointShadows=C,N.numSpotShadows=A,N.numSpotMaps=R,N.numLightProbes=M,s.version=Tf++)}function c(h,d){let f=0,m=0,_=0,g=0,p=0;const u=d.matrixWorldInverse;for(let S=0,v=h.length;S<v;S++){const b=h[S];if(b.isDirectionalLight){const C=s.directional[f];C.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(u),f++}else if(b.isSpotLight){const C=s.spot[_];C.position.setFromMatrixPosition(b.matrixWorld),C.position.applyMatrix4(u),C.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),C.direction.sub(r),C.direction.transformDirection(u),_++}else if(b.isRectAreaLight){const C=s.rectArea[g];C.position.setFromMatrixPosition(b.matrixWorld),C.position.applyMatrix4(u),a.identity(),o.copy(b.matrixWorld),o.premultiply(u),a.extractRotation(o),C.halfWidth.set(b.width*.5,0,0),C.halfHeight.set(0,b.height*.5,0),C.halfWidth.applyMatrix4(a),C.halfHeight.applyMatrix4(a),g++}else if(b.isPointLight){const C=s.point[m];C.position.setFromMatrixPosition(b.matrixWorld),C.position.applyMatrix4(u),m++}else if(b.isHemisphereLight){const C=s.hemi[p];C.direction.setFromMatrixPosition(b.matrixWorld),C.direction.transformDirection(u),p++}}}return{setup:l,setupView:c,state:s}}function Qo(i,t){const e=new Af(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function o(d){n.push(d)}function a(d){s.push(d)}function l(d){e.setup(n,d)}function c(d){e.setupView(n,d)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function Rf(i,t){let e=new WeakMap;function n(r,o=0){const a=e.get(r);let l;return a===void 0?(l=new Qo(i,t),e.set(r,[l])):o>=a.length?(l=new Qo(i,t),a.push(l)):l=a[o],l}function s(){e=new WeakMap}return{get:n,dispose:s}}class Cf extends Ii{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=b1,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Lf extends Ii{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Pf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Df=`uniform sampler2D shadow_pass;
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
}`;function Uf(i,t,e){let n=new da;const s=new mt,r=new mt,o=new me,a=new Cf({depthPacking:T1}),l=new Lf,c={},h=e.maxTextureSize,d={[Un]:we,[we]:Un,[hn]:hn},f=new Qn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:Pf,fragmentShader:Df}),m=f.clone();m.defines.HORIZONTAL_PASS=1;const _=new Ke;_.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new ze(_,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=w0;let u=this.type;this.render=function(A,R,H){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||A.length===0)return;const M=i.getRenderTarget(),T=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),W=i.state;W.setBlending(An),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);const Q=u!==ln&&this.type===ln,P=u===ln&&this.type!==ln;for(let F=0,V=A.length;F<V;F++){const q=A[F],$=q.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);const X=$.getFrameExtents();if(s.multiply(X),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/X.x),s.x=r.x*X.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/X.y),s.y=r.y*X.y,$.mapSize.y=r.y)),$.map===null||Q===!0||P===!0){const nt=this.type!==ln?{minFilter:be,magFilter:be}:{};$.map!==null&&$.map.dispose(),$.map=new Zn(s.x,s.y,nt),$.map.texture.name=q.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();const j=$.getViewportCount();for(let nt=0;nt<j;nt++){const ht=$.getViewport(nt);o.set(r.x*ht.x,r.y*ht.y,r.x*ht.z,r.y*ht.w),W.viewport(o),$.updateMatrices(q,nt),n=$.getFrustum(),b(R,H,$.camera,q,this.type)}$.isPointLightShadow!==!0&&this.type===ln&&S($,H),$.needsUpdate=!1}u=this.type,p.needsUpdate=!1,i.setRenderTarget(M,T,N)};function S(A,R){const H=t.update(g);f.defines.VSM_SAMPLES!==A.blurSamples&&(f.defines.VSM_SAMPLES=A.blurSamples,m.defines.VSM_SAMPLES=A.blurSamples,f.needsUpdate=!0,m.needsUpdate=!0),A.mapPass===null&&(A.mapPass=new Zn(s.x,s.y)),f.uniforms.shadow_pass.value=A.map.texture,f.uniforms.resolution.value=A.mapSize,f.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(R,null,H,f,g,null),m.uniforms.shadow_pass.value=A.mapPass.texture,m.uniforms.resolution.value=A.mapSize,m.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(R,null,H,m,g,null)}function v(A,R,H,M){let T=null;const N=H.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(N!==void 0)T=N;else if(T=H.isPointLight===!0?l:a,i.localClippingEnabled&&R.clipShadows===!0&&Array.isArray(R.clippingPlanes)&&R.clippingPlanes.length!==0||R.displacementMap&&R.displacementScale!==0||R.alphaMap&&R.alphaTest>0||R.map&&R.alphaTest>0){const W=T.uuid,Q=R.uuid;let P=c[W];P===void 0&&(P={},c[W]=P);let F=P[Q];F===void 0&&(F=T.clone(),P[Q]=F,R.addEventListener("dispose",C)),T=F}if(T.visible=R.visible,T.wireframe=R.wireframe,M===ln?T.side=R.shadowSide!==null?R.shadowSide:R.side:T.side=R.shadowSide!==null?R.shadowSide:d[R.side],T.alphaMap=R.alphaMap,T.alphaTest=R.alphaTest,T.map=R.map,T.clipShadows=R.clipShadows,T.clippingPlanes=R.clippingPlanes,T.clipIntersection=R.clipIntersection,T.displacementMap=R.displacementMap,T.displacementScale=R.displacementScale,T.displacementBias=R.displacementBias,T.wireframeLinewidth=R.wireframeLinewidth,T.linewidth=R.linewidth,H.isPointLight===!0&&T.isMeshDistanceMaterial===!0){const W=i.properties.get(T);W.light=H}return T}function b(A,R,H,M,T){if(A.visible===!1)return;if(A.layers.test(R.layers)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&T===ln)&&(!A.frustumCulled||n.intersectsObject(A))){A.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,A.matrixWorld);const Q=t.update(A),P=A.material;if(Array.isArray(P)){const F=Q.groups;for(let V=0,q=F.length;V<q;V++){const $=F[V],X=P[$.materialIndex];if(X&&X.visible){const j=v(A,X,M,T);A.onBeforeShadow(i,A,R,H,Q,j,$),i.renderBufferDirect(H,null,Q,j,A,$),A.onAfterShadow(i,A,R,H,Q,j,$)}}}else if(P.visible){const F=v(A,P,M,T);A.onBeforeShadow(i,A,R,H,Q,F,null),i.renderBufferDirect(H,null,Q,F,A,null),A.onAfterShadow(i,A,R,H,Q,F,null)}}const W=A.children;for(let Q=0,P=W.length;Q<P;Q++)b(W[Q],R,H,M,T)}function C(A){A.target.removeEventListener("dispose",C);for(const H in c){const M=c[H],T=A.target.uuid;T in M&&(M[T].dispose(),delete M[T])}}}function Nf(i,t,e){const n=e.isWebGL2;function s(){let L=!1;const rt=new me;let ot=null;const Rt=new me(0,0,0,0);return{setMask:function(Tt){ot!==Tt&&!L&&(i.colorMask(Tt,Tt,Tt,Tt),ot=Tt)},setLocked:function(Tt){L=Tt},setClear:function(Tt,$t,qt,se,ae){ae===!0&&(Tt*=se,$t*=se,qt*=se),rt.set(Tt,$t,qt,se),Rt.equals(rt)===!1&&(i.clearColor(Tt,$t,qt,se),Rt.copy(rt))},reset:function(){L=!1,ot=null,Rt.set(-1,0,0,0)}}}function r(){let L=!1,rt=null,ot=null,Rt=null;return{setTest:function(Tt){Tt?Nt(i.DEPTH_TEST):At(i.DEPTH_TEST)},setMask:function(Tt){rt!==Tt&&!L&&(i.depthMask(Tt),rt=Tt)},setFunc:function(Tt){if(ot!==Tt){switch(Tt){case t1:i.depthFunc(i.NEVER);break;case e1:i.depthFunc(i.ALWAYS);break;case n1:i.depthFunc(i.LESS);break;case Os:i.depthFunc(i.LEQUAL);break;case i1:i.depthFunc(i.EQUAL);break;case s1:i.depthFunc(i.GEQUAL);break;case r1:i.depthFunc(i.GREATER);break;case a1:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ot=Tt}},setLocked:function(Tt){L=Tt},setClear:function(Tt){Rt!==Tt&&(i.clearDepth(Tt),Rt=Tt)},reset:function(){L=!1,rt=null,ot=null,Rt=null}}}function o(){let L=!1,rt=null,ot=null,Rt=null,Tt=null,$t=null,qt=null,se=null,ae=null;return{setTest:function(Kt){L||(Kt?Nt(i.STENCIL_TEST):At(i.STENCIL_TEST))},setMask:function(Kt){rt!==Kt&&!L&&(i.stencilMask(Kt),rt=Kt)},setFunc:function(Kt,le,Ze){(ot!==Kt||Rt!==le||Tt!==Ze)&&(i.stencilFunc(Kt,le,Ze),ot=Kt,Rt=le,Tt=Ze)},setOp:function(Kt,le,Ze){($t!==Kt||qt!==le||se!==Ze)&&(i.stencilOp(Kt,le,Ze),$t=Kt,qt=le,se=Ze)},setLocked:function(Kt){L=Kt},setClear:function(Kt){ae!==Kt&&(i.clearStencil(Kt),ae=Kt)},reset:function(){L=!1,rt=null,ot=null,Rt=null,Tt=null,$t=null,qt=null,se=null,ae=null}}}const a=new s,l=new r,c=new o,h=new WeakMap,d=new WeakMap;let f={},m={},_=new WeakMap,g=[],p=null,u=!1,S=null,v=null,b=null,C=null,A=null,R=null,H=null,M=new kt(0,0,0),T=0,N=!1,W=null,Q=null,P=null,F=null,V=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,X=0;const j=i.getParameter(i.VERSION);j.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(j)[1]),$=X>=1):j.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),$=X>=2);let nt=null,ht={};const G=i.getParameter(i.SCISSOR_BOX),Y=i.getParameter(i.VIEWPORT),ct=new me().fromArray(G),Mt=new me().fromArray(Y);function vt(L,rt,ot,Rt){const Tt=new Uint8Array(4),$t=i.createTexture();i.bindTexture(L,$t),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let qt=0;qt<ot;qt++)n&&(L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY)?i.texImage3D(rt,0,i.RGBA,1,1,Rt,0,i.RGBA,i.UNSIGNED_BYTE,Tt):i.texImage2D(rt+qt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Tt);return $t}const Ut={};Ut[i.TEXTURE_2D]=vt(i.TEXTURE_2D,i.TEXTURE_2D,1),Ut[i.TEXTURE_CUBE_MAP]=vt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Ut[i.TEXTURE_2D_ARRAY]=vt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ut[i.TEXTURE_3D]=vt(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),a.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Nt(i.DEPTH_TEST),l.setFunc(Os),Ot(!1),E(Ua),Nt(i.CULL_FACE),gt(An);function Nt(L){f[L]!==!0&&(i.enable(L),f[L]=!0)}function At(L){f[L]!==!1&&(i.disable(L),f[L]=!1)}function Xt(L,rt){return m[L]!==rt?(i.bindFramebuffer(L,rt),m[L]=rt,n&&(L===i.DRAW_FRAMEBUFFER&&(m[i.FRAMEBUFFER]=rt),L===i.FRAMEBUFFER&&(m[i.DRAW_FRAMEBUFFER]=rt)),!0):!1}function O(L,rt){let ot=g,Rt=!1;if(L)if(ot=_.get(rt),ot===void 0&&(ot=[],_.set(rt,ot)),L.isWebGLMultipleRenderTargets){const Tt=L.texture;if(ot.length!==Tt.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let $t=0,qt=Tt.length;$t<qt;$t++)ot[$t]=i.COLOR_ATTACHMENT0+$t;ot.length=Tt.length,Rt=!0}}else ot[0]!==i.COLOR_ATTACHMENT0&&(ot[0]=i.COLOR_ATTACHMENT0,Rt=!0);else ot[0]!==i.BACK&&(ot[0]=i.BACK,Rt=!0);Rt&&(e.isWebGL2?i.drawBuffers(ot):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(ot))}function ge(L){return p!==L?(i.useProgram(L),p=L,!0):!1}const bt={[Wn]:i.FUNC_ADD,[kl]:i.FUNC_SUBTRACT,[zl]:i.FUNC_REVERSE_SUBTRACT};if(n)bt[Fa]=i.MIN,bt[Ba]=i.MAX;else{const L=t.get("EXT_blend_minmax");L!==null&&(bt[Fa]=L.MIN_EXT,bt[Ba]=L.MAX_EXT)}const Lt={[Hl]:i.ZERO,[Gl]:i.ONE,[Vl]:i.SRC_COLOR,[qr]:i.SRC_ALPHA,[jl]:i.SRC_ALPHA_SATURATE,[ql]:i.DST_COLOR,[Xl]:i.DST_ALPHA,[Wl]:i.ONE_MINUS_SRC_COLOR,[Yr]:i.ONE_MINUS_SRC_ALPHA,[Yl]:i.ONE_MINUS_DST_COLOR,[$l]:i.ONE_MINUS_DST_ALPHA,[Kl]:i.CONSTANT_COLOR,[Zl]:i.ONE_MINUS_CONSTANT_COLOR,[Jl]:i.CONSTANT_ALPHA,[Ql]:i.ONE_MINUS_CONSTANT_ALPHA};function gt(L,rt,ot,Rt,Tt,$t,qt,se,ae,Kt){if(L===An){u===!0&&(At(i.BLEND),u=!1);return}if(u===!1&&(Nt(i.BLEND),u=!0),L!==Bl){if(L!==S||Kt!==N){if((v!==Wn||A!==Wn)&&(i.blendEquation(i.FUNC_ADD),v=Wn,A=Wn),Kt)switch(L){case Ti:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Na:i.blendFunc(i.ONE,i.ONE);break;case Ia:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Oa:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case Ti:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Na:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case Ia:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Oa:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}b=null,C=null,R=null,H=null,M.set(0,0,0),T=0,S=L,N=Kt}return}Tt=Tt||rt,$t=$t||ot,qt=qt||Rt,(rt!==v||Tt!==A)&&(i.blendEquationSeparate(bt[rt],bt[Tt]),v=rt,A=Tt),(ot!==b||Rt!==C||$t!==R||qt!==H)&&(i.blendFuncSeparate(Lt[ot],Lt[Rt],Lt[$t],Lt[qt]),b=ot,C=Rt,R=$t,H=qt),(se.equals(M)===!1||ae!==T)&&(i.blendColor(se.r,se.g,se.b,ae),M.copy(se),T=ae),S=L,N=!1}function Qt(L,rt){L.side===hn?At(i.CULL_FACE):Nt(i.CULL_FACE);let ot=L.side===we;rt&&(ot=!ot),Ot(ot),L.blending===Ti&&L.transparent===!1?gt(An):gt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),l.setFunc(L.depthFunc),l.setTest(L.depthTest),l.setMask(L.depthWrite),a.setMask(L.colorWrite);const Rt=L.stencilWrite;c.setTest(Rt),Rt&&(c.setMask(L.stencilWriteMask),c.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),c.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),I(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Nt(i.SAMPLE_ALPHA_TO_COVERAGE):At(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ot(L){W!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),W=L)}function E(L){L!==Ol?(Nt(i.CULL_FACE),L!==Q&&(L===Ua?i.cullFace(i.BACK):L===Fl?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):At(i.CULL_FACE),Q=L}function x(L){L!==P&&($&&i.lineWidth(L),P=L)}function I(L,rt,ot){L?(Nt(i.POLYGON_OFFSET_FILL),(F!==rt||V!==ot)&&(i.polygonOffset(rt,ot),F=rt,V=ot)):At(i.POLYGON_OFFSET_FILL)}function tt(L){L?Nt(i.SCISSOR_TEST):At(i.SCISSOR_TEST)}function Z(L){L===void 0&&(L=i.TEXTURE0+q-1),nt!==L&&(i.activeTexture(L),nt=L)}function et(L,rt,ot){ot===void 0&&(nt===null?ot=i.TEXTURE0+q-1:ot=nt);let Rt=ht[ot];Rt===void 0&&(Rt={type:void 0,texture:void 0},ht[ot]=Rt),(Rt.type!==L||Rt.texture!==rt)&&(nt!==ot&&(i.activeTexture(ot),nt=ot),i.bindTexture(L,rt||Ut[L]),Rt.type=L,Rt.texture=rt)}function _t(){const L=ht[nt];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function lt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function wt(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ft(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function K(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Zt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Ht(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Pt(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function St(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ut(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function w(L){ct.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ct.copy(L))}function it(L){Mt.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),Mt.copy(L))}function xt(L,rt){let ot=d.get(rt);ot===void 0&&(ot=new WeakMap,d.set(rt,ot));let Rt=ot.get(L);Rt===void 0&&(Rt=i.getUniformBlockIndex(rt,L.name),ot.set(L,Rt))}function ft(L,rt){const Rt=d.get(rt).get(L);h.get(rt)!==Rt&&(i.uniformBlockBinding(rt,Rt,L.__bindingPointIndex),h.set(rt,Rt))}function J(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},nt=null,ht={},m={},_=new WeakMap,g=[],p=null,u=!1,S=null,v=null,b=null,C=null,A=null,R=null,H=null,M=new kt(0,0,0),T=0,N=!1,W=null,Q=null,P=null,F=null,V=null,ct.set(0,0,i.canvas.width,i.canvas.height),Mt.set(0,0,i.canvas.width,i.canvas.height),a.reset(),l.reset(),c.reset()}return{buffers:{color:a,depth:l,stencil:c},enable:Nt,disable:At,bindFramebuffer:Xt,drawBuffers:O,useProgram:ge,setBlending:gt,setMaterial:Qt,setFlipSided:Ot,setCullFace:E,setLineWidth:x,setPolygonOffset:I,setScissorTest:tt,activeTexture:Z,bindTexture:et,unbindTexture:_t,compressedTexImage2D:lt,compressedTexImage3D:pt,texImage2D:St,texImage3D:ut,updateUBOMapping:xt,uniformBlockBinding:ft,texStorage2D:Ht,texStorage3D:Pt,texSubImage2D:wt,texSubImage3D:Ft,compressedTexSubImage2D:K,compressedTexSubImage3D:Zt,scissor:w,viewport:it,reset:J}}function If(i,t,e,n,s,r,o){const a=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let d;const f=new WeakMap;let m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(E,x){return m?new OffscreenCanvas(E,x):Hs("canvas")}function g(E,x,I,tt){let Z=1;if((E.width>tt||E.height>tt)&&(Z=tt/Math.max(E.width,E.height)),Z<1||x===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){const et=x?ea:Math.floor,_t=et(Z*E.width),lt=et(Z*E.height);d===void 0&&(d=_(_t,lt));const pt=I?_(_t,lt):d;return pt.width=_t,pt.height=lt,pt.getContext("2d").drawImage(E,0,0,_t,lt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+_t+"x"+lt+")."),pt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function p(E){return mo(E.width)&&mo(E.height)}function u(E){return a?!1:E.wrapS!==$e||E.wrapT!==$e||E.minFilter!==be&&E.minFilter!==Fe}function S(E,x){return E.generateMipmaps&&x&&E.minFilter!==be&&E.minFilter!==Fe}function v(E){i.generateMipmap(E)}function b(E,x,I,tt,Z=!1){if(a===!1)return x;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let et=x;if(x===i.RED&&(I===i.FLOAT&&(et=i.R32F),I===i.HALF_FLOAT&&(et=i.R16F),I===i.UNSIGNED_BYTE&&(et=i.R8)),x===i.RED_INTEGER&&(I===i.UNSIGNED_BYTE&&(et=i.R8UI),I===i.UNSIGNED_SHORT&&(et=i.R16UI),I===i.UNSIGNED_INT&&(et=i.R32UI),I===i.BYTE&&(et=i.R8I),I===i.SHORT&&(et=i.R16I),I===i.INT&&(et=i.R32I)),x===i.RG&&(I===i.FLOAT&&(et=i.RG32F),I===i.HALF_FLOAT&&(et=i.RG16F),I===i.UNSIGNED_BYTE&&(et=i.RG8)),x===i.RGBA){const _t=Z?Fs:Jt.getTransfer(tt);I===i.FLOAT&&(et=i.RGBA32F),I===i.HALF_FLOAT&&(et=i.RGBA16F),I===i.UNSIGNED_BYTE&&(et=_t===te?i.SRGB8_ALPHA8:i.RGBA8),I===i.UNSIGNED_SHORT_4_4_4_4&&(et=i.RGBA4),I===i.UNSIGNED_SHORT_5_5_5_1&&(et=i.RGB5_A1)}return(et===i.R16F||et===i.R32F||et===i.RG16F||et===i.RG32F||et===i.RGBA16F||et===i.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function C(E,x,I){return S(E,I)===!0||E.isFramebufferTexture&&E.minFilter!==be&&E.minFilter!==Fe?Math.log2(Math.max(x.width,x.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?x.mipmaps.length:1}function A(E){return E===be||E===ka||E===or?i.NEAREST:i.LINEAR}function R(E){const x=E.target;x.removeEventListener("dispose",R),M(x),x.isVideoTexture&&h.delete(x)}function H(E){const x=E.target;x.removeEventListener("dispose",H),N(x)}function M(E){const x=n.get(E);if(x.__webglInit===void 0)return;const I=E.source,tt=f.get(I);if(tt){const Z=tt[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&T(E),Object.keys(tt).length===0&&f.delete(I)}n.remove(E)}function T(E){const x=n.get(E);i.deleteTexture(x.__webglTexture);const I=E.source,tt=f.get(I);delete tt[x.__cacheKey],o.memory.textures--}function N(E){const x=E.texture,I=n.get(E),tt=n.get(x);if(tt.__webglTexture!==void 0&&(i.deleteTexture(tt.__webglTexture),o.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(I.__webglFramebuffer[Z]))for(let et=0;et<I.__webglFramebuffer[Z].length;et++)i.deleteFramebuffer(I.__webglFramebuffer[Z][et]);else i.deleteFramebuffer(I.__webglFramebuffer[Z]);I.__webglDepthbuffer&&i.deleteRenderbuffer(I.__webglDepthbuffer[Z])}else{if(Array.isArray(I.__webglFramebuffer))for(let Z=0;Z<I.__webglFramebuffer.length;Z++)i.deleteFramebuffer(I.__webglFramebuffer[Z]);else i.deleteFramebuffer(I.__webglFramebuffer);if(I.__webglDepthbuffer&&i.deleteRenderbuffer(I.__webglDepthbuffer),I.__webglMultisampledFramebuffer&&i.deleteFramebuffer(I.__webglMultisampledFramebuffer),I.__webglColorRenderbuffer)for(let Z=0;Z<I.__webglColorRenderbuffer.length;Z++)I.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(I.__webglColorRenderbuffer[Z]);I.__webglDepthRenderbuffer&&i.deleteRenderbuffer(I.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let Z=0,et=x.length;Z<et;Z++){const _t=n.get(x[Z]);_t.__webglTexture&&(i.deleteTexture(_t.__webglTexture),o.memory.textures--),n.remove(x[Z])}n.remove(x),n.remove(E)}let W=0;function Q(){W=0}function P(){const E=W;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function F(E){const x=[];return x.push(E.wrapS),x.push(E.wrapT),x.push(E.wrapR||0),x.push(E.magFilter),x.push(E.minFilter),x.push(E.anisotropy),x.push(E.internalFormat),x.push(E.format),x.push(E.type),x.push(E.generateMipmaps),x.push(E.premultiplyAlpha),x.push(E.flipY),x.push(E.unpackAlignment),x.push(E.colorSpace),x.join()}function V(E,x){const I=n.get(E);if(E.isVideoTexture&&Qt(E),E.isRenderTargetTexture===!1&&E.version>0&&I.__version!==E.version){const tt=E.image;if(tt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ct(I,E,x);return}}e.bindTexture(i.TEXTURE_2D,I.__webglTexture,i.TEXTURE0+x)}function q(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){ct(I,E,x);return}e.bindTexture(i.TEXTURE_2D_ARRAY,I.__webglTexture,i.TEXTURE0+x)}function $(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){ct(I,E,x);return}e.bindTexture(i.TEXTURE_3D,I.__webglTexture,i.TEXTURE0+x)}function X(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){Mt(I,E,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+x)}const j={[Zr]:i.REPEAT,[$e]:i.CLAMP_TO_EDGE,[Jr]:i.MIRRORED_REPEAT},nt={[be]:i.NEAREST,[ka]:i.NEAREST_MIPMAP_NEAREST,[or]:i.NEAREST_MIPMAP_LINEAR,[Fe]:i.LINEAR,[m1]:i.LINEAR_MIPMAP_NEAREST,[Ki]:i.LINEAR_MIPMAP_LINEAR},ht={[A1]:i.NEVER,[U1]:i.ALWAYS,[R1]:i.LESS,[k0]:i.LEQUAL,[C1]:i.EQUAL,[D1]:i.GEQUAL,[L1]:i.GREATER,[P1]:i.NOTEQUAL};function G(E,x,I){if(I?(i.texParameteri(E,i.TEXTURE_WRAP_S,j[x.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,j[x.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,j[x.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,nt[x.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,nt[x.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(x.wrapS!==$e||x.wrapT!==$e)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,A(x.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,A(x.minFilter)),x.minFilter!==be&&x.minFilter!==Fe&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),x.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ht[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const tt=t.get("EXT_texture_filter_anisotropic");if(x.magFilter===be||x.minFilter!==or&&x.minFilter!==Ki||x.type===wn&&t.has("OES_texture_float_linear")===!1||a===!1&&x.type===Zi&&t.has("OES_texture_half_float_linear")===!1)return;(x.anisotropy>1||n.get(x).__currentAnisotropy)&&(i.texParameterf(E,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy)}}function Y(E,x){let I=!1;E.__webglInit===void 0&&(E.__webglInit=!0,x.addEventListener("dispose",R));const tt=x.source;let Z=f.get(tt);Z===void 0&&(Z={},f.set(tt,Z));const et=F(x);if(et!==E.__cacheKey){Z[et]===void 0&&(Z[et]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,I=!0),Z[et].usedTimes++;const _t=Z[E.__cacheKey];_t!==void 0&&(Z[E.__cacheKey].usedTimes--,_t.usedTimes===0&&T(x)),E.__cacheKey=et,E.__webglTexture=Z[et].texture}return I}function ct(E,x,I){let tt=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(tt=i.TEXTURE_3D);const Z=Y(E,x),et=x.source;e.bindTexture(tt,E.__webglTexture,i.TEXTURE0+I);const _t=n.get(et);if(et.version!==_t.__version||Z===!0){e.activeTexture(i.TEXTURE0+I);const lt=Jt.getPrimaries(Jt.workingColorSpace),pt=x.colorSpace===ke?null:Jt.getPrimaries(x.colorSpace),wt=x.colorSpace===ke||lt===pt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,wt);const Ft=u(x)&&p(x.image)===!1;let K=g(x.image,Ft,!1,s.maxTextureSize);K=Ot(x,K);const Zt=p(K)||a,Ht=r.convert(x.format,x.colorSpace);let Pt=r.convert(x.type),St=b(x.internalFormat,Ht,Pt,x.colorSpace,x.isVideoTexture);G(tt,x,Zt);let ut;const w=x.mipmaps,it=a&&x.isVideoTexture!==!0&&St!==O0,xt=_t.__version===void 0||Z===!0,ft=C(x,K,Zt);if(x.isDepthTexture)St=i.DEPTH_COMPONENT,a?x.type===wn?St=i.DEPTH_COMPONENT32F:x.type===Tn?St=i.DEPTH_COMPONENT24:x.type===qn?St=i.DEPTH24_STENCIL8:St=i.DEPTH_COMPONENT16:x.type===wn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),x.format===Yn&&St===i.DEPTH_COMPONENT&&x.type!==ha&&x.type!==Tn&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),x.type=Tn,Pt=r.convert(x.type)),x.format===Li&&St===i.DEPTH_COMPONENT&&(St=i.DEPTH_STENCIL,x.type!==qn&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),x.type=qn,Pt=r.convert(x.type))),xt&&(it?e.texStorage2D(i.TEXTURE_2D,1,St,K.width,K.height):e.texImage2D(i.TEXTURE_2D,0,St,K.width,K.height,0,Ht,Pt,null));else if(x.isDataTexture)if(w.length>0&&Zt){it&&xt&&e.texStorage2D(i.TEXTURE_2D,ft,St,w[0].width,w[0].height);for(let J=0,L=w.length;J<L;J++)ut=w[J],it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,Pt,ut.data):e.texImage2D(i.TEXTURE_2D,J,St,ut.width,ut.height,0,Ht,Pt,ut.data);x.generateMipmaps=!1}else it?(xt&&e.texStorage2D(i.TEXTURE_2D,ft,St,K.width,K.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,K.width,K.height,Ht,Pt,K.data)):e.texImage2D(i.TEXTURE_2D,0,St,K.width,K.height,0,Ht,Pt,K.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){it&&xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ft,St,w[0].width,w[0].height,K.depth);for(let J=0,L=w.length;J<L;J++)ut=w[J],x.format!==qe?Ht!==null?it?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ut.width,ut.height,K.depth,Ht,ut.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,St,ut.width,ut.height,K.depth,0,ut.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?e.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ut.width,ut.height,K.depth,Ht,Pt,ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,J,St,ut.width,ut.height,K.depth,0,Ht,Pt,ut.data)}else{it&&xt&&e.texStorage2D(i.TEXTURE_2D,ft,St,w[0].width,w[0].height);for(let J=0,L=w.length;J<L;J++)ut=w[J],x.format!==qe?Ht!==null?it?e.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,ut.data):e.compressedTexImage2D(i.TEXTURE_2D,J,St,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,Pt,ut.data):e.texImage2D(i.TEXTURE_2D,J,St,ut.width,ut.height,0,Ht,Pt,ut.data)}else if(x.isDataArrayTexture)it?(xt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ft,St,K.width,K.height,K.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,Ht,Pt,K.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,St,K.width,K.height,K.depth,0,Ht,Pt,K.data);else if(x.isData3DTexture)it?(xt&&e.texStorage3D(i.TEXTURE_3D,ft,St,K.width,K.height,K.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,Ht,Pt,K.data)):e.texImage3D(i.TEXTURE_3D,0,St,K.width,K.height,K.depth,0,Ht,Pt,K.data);else if(x.isFramebufferTexture){if(xt)if(it)e.texStorage2D(i.TEXTURE_2D,ft,St,K.width,K.height);else{let J=K.width,L=K.height;for(let rt=0;rt<ft;rt++)e.texImage2D(i.TEXTURE_2D,rt,St,J,L,0,Ht,Pt,null),J>>=1,L>>=1}}else if(w.length>0&&Zt){it&&xt&&e.texStorage2D(i.TEXTURE_2D,ft,St,w[0].width,w[0].height);for(let J=0,L=w.length;J<L;J++)ut=w[J],it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,Ht,Pt,ut):e.texImage2D(i.TEXTURE_2D,J,St,Ht,Pt,ut);x.generateMipmaps=!1}else it?(xt&&e.texStorage2D(i.TEXTURE_2D,ft,St,K.width,K.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Ht,Pt,K)):e.texImage2D(i.TEXTURE_2D,0,St,Ht,Pt,K);S(x,Zt)&&v(tt),_t.__version=et.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function Mt(E,x,I){if(x.image.length!==6)return;const tt=Y(E,x),Z=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+I);const et=n.get(Z);if(Z.version!==et.__version||tt===!0){e.activeTexture(i.TEXTURE0+I);const _t=Jt.getPrimaries(Jt.workingColorSpace),lt=x.colorSpace===ke?null:Jt.getPrimaries(x.colorSpace),pt=x.colorSpace===ke||_t===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pt);const wt=x.isCompressedTexture||x.image[0].isCompressedTexture,Ft=x.image[0]&&x.image[0].isDataTexture,K=[];for(let J=0;J<6;J++)!wt&&!Ft?K[J]=g(x.image[J],!1,!0,s.maxCubemapSize):K[J]=Ft?x.image[J].image:x.image[J],K[J]=Ot(x,K[J]);const Zt=K[0],Ht=p(Zt)||a,Pt=r.convert(x.format,x.colorSpace),St=r.convert(x.type),ut=b(x.internalFormat,Pt,St,x.colorSpace),w=a&&x.isVideoTexture!==!0,it=et.__version===void 0||tt===!0;let xt=C(x,Zt,Ht);G(i.TEXTURE_CUBE_MAP,x,Ht);let ft;if(wt){w&&it&&e.texStorage2D(i.TEXTURE_CUBE_MAP,xt,ut,Zt.width,Zt.height);for(let J=0;J<6;J++){ft=K[J].mipmaps;for(let L=0;L<ft.length;L++){const rt=ft[L];x.format!==qe?Pt!==null?w?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L,0,0,rt.width,rt.height,Pt,rt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L,ut,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):w?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L,0,0,rt.width,rt.height,Pt,St,rt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L,ut,rt.width,rt.height,0,Pt,St,rt.data)}}}else{ft=x.mipmaps,w&&it&&(ft.length>0&&xt++,e.texStorage2D(i.TEXTURE_CUBE_MAP,xt,ut,K[0].width,K[0].height));for(let J=0;J<6;J++)if(Ft){w?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,K[J].width,K[J].height,Pt,St,K[J].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ut,K[J].width,K[J].height,0,Pt,St,K[J].data);for(let L=0;L<ft.length;L++){const ot=ft[L].image[J].image;w?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L+1,0,0,ot.width,ot.height,Pt,St,ot.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L+1,ut,ot.width,ot.height,0,Pt,St,ot.data)}}else{w?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Pt,St,K[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ut,Pt,St,K[J]);for(let L=0;L<ft.length;L++){const rt=ft[L];w?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L+1,0,0,Pt,St,rt.image[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,L+1,ut,Pt,St,rt.image[J])}}}S(x,Ht)&&v(i.TEXTURE_CUBE_MAP),et.__version=Z.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function vt(E,x,I,tt,Z,et){const _t=r.convert(I.format,I.colorSpace),lt=r.convert(I.type),pt=b(I.internalFormat,_t,lt,I.colorSpace);if(!n.get(x).__hasExternalTextures){const Ft=Math.max(1,x.width>>et),K=Math.max(1,x.height>>et);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,et,pt,Ft,K,x.depth,0,_t,lt,null):e.texImage2D(Z,et,pt,Ft,K,0,_t,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),gt(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,Z,n.get(I).__webglTexture,0,Lt(x)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,Z,n.get(I).__webglTexture,et),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(E,x,I){if(i.bindRenderbuffer(i.RENDERBUFFER,E),x.depthBuffer&&!x.stencilBuffer){let tt=a===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(I||gt(x)){const Z=x.depthTexture;Z&&Z.isDepthTexture&&(Z.type===wn?tt=i.DEPTH_COMPONENT32F:Z.type===Tn&&(tt=i.DEPTH_COMPONENT24));const et=Lt(x);gt(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,et,tt,x.width,x.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,et,tt,x.width,x.height)}else i.renderbufferStorage(i.RENDERBUFFER,tt,x.width,x.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(x.depthBuffer&&x.stencilBuffer){const tt=Lt(x);I&&gt(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,tt,i.DEPTH24_STENCIL8,x.width,x.height):gt(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,tt,i.DEPTH24_STENCIL8,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{const tt=x.isWebGLMultipleRenderTargets===!0?x.texture:[x.texture];for(let Z=0;Z<tt.length;Z++){const et=tt[Z],_t=r.convert(et.format,et.colorSpace),lt=r.convert(et.type),pt=b(et.internalFormat,_t,lt,et.colorSpace),wt=Lt(x);I&&gt(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,wt,pt,x.width,x.height):gt(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,wt,pt,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,pt,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Nt(E,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(x.depthTexture).__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),V(x.depthTexture,0);const tt=n.get(x.depthTexture).__webglTexture,Z=Lt(x);if(x.depthTexture.format===Yn)gt(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0);else if(x.depthTexture.format===Li)gt(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function At(E){const x=n.get(E),I=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!x.__autoAllocateDepthBuffer){if(I)throw new Error("target.depthTexture not supported in Cube render targets");Nt(x.__webglFramebuffer,E)}else if(I){x.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[tt]),x.__webglDepthbuffer[tt]=i.createRenderbuffer(),Ut(x.__webglDepthbuffer[tt],E,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer=i.createRenderbuffer(),Ut(x.__webglDepthbuffer,E,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function Xt(E,x,I){const tt=n.get(E);x!==void 0&&vt(tt.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),I!==void 0&&At(E)}function O(E){const x=E.texture,I=n.get(E),tt=n.get(x);E.addEventListener("dispose",H),E.isWebGLMultipleRenderTargets!==!0&&(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=x.version,o.memory.textures++);const Z=E.isWebGLCubeRenderTarget===!0,et=E.isWebGLMultipleRenderTargets===!0,_t=p(E)||a;if(Z){I.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(a&&x.mipmaps&&x.mipmaps.length>0){I.__webglFramebuffer[lt]=[];for(let pt=0;pt<x.mipmaps.length;pt++)I.__webglFramebuffer[lt][pt]=i.createFramebuffer()}else I.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(a&&x.mipmaps&&x.mipmaps.length>0){I.__webglFramebuffer=[];for(let lt=0;lt<x.mipmaps.length;lt++)I.__webglFramebuffer[lt]=i.createFramebuffer()}else I.__webglFramebuffer=i.createFramebuffer();if(et)if(s.drawBuffers){const lt=E.texture;for(let pt=0,wt=lt.length;pt<wt;pt++){const Ft=n.get(lt[pt]);Ft.__webglTexture===void 0&&(Ft.__webglTexture=i.createTexture(),o.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(a&&E.samples>0&&gt(E)===!1){const lt=et?x:[x];I.__webglMultisampledFramebuffer=i.createFramebuffer(),I.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let pt=0;pt<lt.length;pt++){const wt=lt[pt];I.__webglColorRenderbuffer[pt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,I.__webglColorRenderbuffer[pt]);const Ft=r.convert(wt.format,wt.colorSpace),K=r.convert(wt.type),Zt=b(wt.internalFormat,Ft,K,wt.colorSpace,E.isXRRenderTarget===!0),Ht=Lt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ht,Zt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+pt,i.RENDERBUFFER,I.__webglColorRenderbuffer[pt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(I.__webglDepthRenderbuffer=i.createRenderbuffer(),Ut(I.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),G(i.TEXTURE_CUBE_MAP,x,_t);for(let lt=0;lt<6;lt++)if(a&&x.mipmaps&&x.mipmaps.length>0)for(let pt=0;pt<x.mipmaps.length;pt++)vt(I.__webglFramebuffer[lt][pt],E,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,pt);else vt(I.__webglFramebuffer[lt],E,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);S(x,_t)&&v(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(et){const lt=E.texture;for(let pt=0,wt=lt.length;pt<wt;pt++){const Ft=lt[pt],K=n.get(Ft);e.bindTexture(i.TEXTURE_2D,K.__webglTexture),G(i.TEXTURE_2D,Ft,_t),vt(I.__webglFramebuffer,E,Ft,i.COLOR_ATTACHMENT0+pt,i.TEXTURE_2D,0),S(Ft,_t)&&v(i.TEXTURE_2D)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(a?lt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(lt,tt.__webglTexture),G(lt,x,_t),a&&x.mipmaps&&x.mipmaps.length>0)for(let pt=0;pt<x.mipmaps.length;pt++)vt(I.__webglFramebuffer[pt],E,x,i.COLOR_ATTACHMENT0,lt,pt);else vt(I.__webglFramebuffer,E,x,i.COLOR_ATTACHMENT0,lt,0);S(x,_t)&&v(lt),e.unbindTexture()}E.depthBuffer&&At(E)}function ge(E){const x=p(E)||a,I=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let tt=0,Z=I.length;tt<Z;tt++){const et=I[tt];if(S(et,x)){const _t=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,lt=n.get(et).__webglTexture;e.bindTexture(_t,lt),v(_t),e.unbindTexture()}}}function bt(E){if(a&&E.samples>0&&gt(E)===!1){const x=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],I=E.width,tt=E.height;let Z=i.COLOR_BUFFER_BIT;const et=[],_t=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,lt=n.get(E),pt=E.isWebGLMultipleRenderTargets===!0;if(pt)for(let wt=0;wt<x.length;wt++)e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,lt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglFramebuffer);for(let wt=0;wt<x.length;wt++){et.push(i.COLOR_ATTACHMENT0+wt),E.depthBuffer&&et.push(_t);const Ft=lt.__ignoreDepthValues!==void 0?lt.__ignoreDepthValues:!1;if(Ft===!1&&(E.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),pt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,lt.__webglColorRenderbuffer[wt]),Ft===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[_t]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[_t])),pt){const K=n.get(x[wt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,K,0)}i.blitFramebuffer(0,0,I,tt,0,0,I,tt,Z,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,et)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),pt)for(let wt=0;wt<x.length;wt++){e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.RENDERBUFFER,lt.__webglColorRenderbuffer[wt]);const Ft=n.get(x[wt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+wt,i.TEXTURE_2D,Ft,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglMultisampledFramebuffer)}}function Lt(E){return Math.min(s.maxSamples,E.samples)}function gt(E){const x=n.get(E);return a&&E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function Qt(E){const x=o.render.frame;h.get(E)!==x&&(h.set(E,x),E.update())}function Ot(E,x){const I=E.colorSpace,tt=E.format,Z=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===Qr||I!==fn&&I!==ke&&(Jt.getTransfer(I)===te?a===!1?t.has("EXT_sRGB")===!0&&tt===qe?(E.format=Qr,E.minFilter=Fe,E.generateMipmaps=!1):x=H0.sRGBToLinear(x):(tt!==qe||Z!==Cn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",I)),x}this.allocateTextureUnit=P,this.resetTextureUnits=Q,this.setTexture2D=V,this.setTexture2DArray=q,this.setTexture3D=$,this.setTextureCube=X,this.rebindTextures=Xt,this.setupRenderTarget=O,this.updateRenderTargetMipmap=ge,this.updateMultisampleRenderTarget=bt,this.setupDepthRenderbuffer=At,this.setupFrameBufferTexture=vt,this.useMultisampledRTT=gt}function Of(i,t,e){const n=e.isWebGL2;function s(r,o=ke){let a;const l=Jt.getTransfer(o);if(r===Cn)return i.UNSIGNED_BYTE;if(r===P0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===D0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===g1)return i.BYTE;if(r===_1)return i.SHORT;if(r===ha)return i.UNSIGNED_SHORT;if(r===L0)return i.INT;if(r===Tn)return i.UNSIGNED_INT;if(r===wn)return i.FLOAT;if(r===Zi)return n?i.HALF_FLOAT:(a=t.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===v1)return i.ALPHA;if(r===qe)return i.RGBA;if(r===x1)return i.LUMINANCE;if(r===M1)return i.LUMINANCE_ALPHA;if(r===Yn)return i.DEPTH_COMPONENT;if(r===Li)return i.DEPTH_STENCIL;if(r===Qr)return a=t.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===y1)return i.RED;if(r===U0)return i.RED_INTEGER;if(r===S1)return i.RG;if(r===N0)return i.RG_INTEGER;if(r===I0)return i.RGBA_INTEGER;if(r===lr||r===cr||r===hr||r===ur)if(l===te)if(a=t.get("WEBGL_compressed_texture_s3tc_srgb"),a!==null){if(r===lr)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===cr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===hr)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===ur)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(a=t.get("WEBGL_compressed_texture_s3tc"),a!==null){if(r===lr)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===cr)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===hr)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===ur)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===za||r===Ha||r===Ga||r===Va)if(a=t.get("WEBGL_compressed_texture_pvrtc"),a!==null){if(r===za)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Ha)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Ga)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Va)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===O0)return a=t.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Wa||r===Xa)if(a=t.get("WEBGL_compressed_texture_etc"),a!==null){if(r===Wa)return l===te?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===Xa)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===$a||r===qa||r===Ya||r===ja||r===Ka||r===Za||r===Ja||r===Qa||r===to||r===eo||r===no||r===io||r===so||r===ro)if(a=t.get("WEBGL_compressed_texture_astc"),a!==null){if(r===$a)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===qa)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Ya)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===ja)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Ka)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Za)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===Ja)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===Qa)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===to)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===eo)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===no)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===io)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===so)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===ro)return l===te?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===dr||r===ao||r===oo)if(a=t.get("EXT_texture_compression_bptc"),a!==null){if(r===dr)return l===te?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===ao)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===oo)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===E1||r===lo||r===co||r===ho)if(a=t.get("EXT_texture_compression_rgtc"),a!==null){if(r===dr)return a.COMPRESSED_RED_RGTC1_EXT;if(r===lo)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===co)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===ho)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===qn?n?i.UNSIGNED_INT_24_8:(a=t.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}class Ff extends Be{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class $i extends xe{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Bf={type:"move"};class Or{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new $i,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new $i,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new $i,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null;const a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(const g of t.hand.values()){const p=e.getJointPose(g,n),u=this._getHandJoint(c,g);p!==null&&(u.matrix.fromArray(p.transform.matrix),u.matrix.decompose(u.position,u.rotation,u.scale),u.matrixWorldNeedsUpdate=!0,u.jointRadius=p.radius),u.visible=p!==null}const h=c.joints["index-finger-tip"],d=c.joints["thumb-tip"],f=h.position.distanceTo(d.position),m=.02,_=.005;c.inputState.pinching&&f>m+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=m-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Bf)))}return a!==null&&(a.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new $i;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class kf extends ni{constructor(t,e){super();const n=this;let s=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,d=null,f=null,m=null,_=null;const g=e.getContextAttributes();let p=null,u=null;const S=[],v=[],b=new mt;let C=null;const A=new Be;A.layers.enable(1),A.viewport=new me;const R=new Be;R.layers.enable(2),R.viewport=new me;const H=[A,R],M=new Ff;M.layers.enable(1),M.layers.enable(2);let T=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let Y=S[G];return Y===void 0&&(Y=new Or,S[G]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(G){let Y=S[G];return Y===void 0&&(Y=new Or,S[G]=Y),Y.getGripSpace()},this.getHand=function(G){let Y=S[G];return Y===void 0&&(Y=new Or,S[G]=Y),Y.getHandSpace()};function W(G){const Y=v.indexOf(G.inputSource);if(Y===-1)return;const ct=S[Y];ct!==void 0&&(ct.update(G.inputSource,G.frame,c||o),ct.dispatchEvent({type:G.type,data:G.inputSource}))}function Q(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",Q),s.removeEventListener("inputsourceschange",P);for(let G=0;G<S.length;G++){const Y=v[G];Y!==null&&(v[G]=null,S[G].disconnect(Y))}T=null,N=null,t.setRenderTarget(p),m=null,f=null,d=null,s=null,u=null,ht.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return f!==null?f:m},this.getBinding=function(){return d},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",Q),s.addEventListener("inputsourceschange",P),g.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(b),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const Y={antialias:s.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,Y),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),u=new Zn(m.framebufferWidth,m.framebufferHeight,{format:qe,type:Cn,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let Y=null,ct=null,Mt=null;g.depth&&(Mt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Y=g.stencil?Li:Yn,ct=g.stencil?qn:Tn);const vt={colorFormat:e.RGBA8,depthFormat:Mt,scaleFactor:r};d=new XRWebGLBinding(s,e),f=d.createProjectionLayer(vt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),u=new Zn(f.textureWidth,f.textureHeight,{format:qe,type:Cn,depthTexture:new el(f.textureWidth,f.textureHeight,ct,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0});const Ut=t.properties.get(u);Ut.__ignoreDepthValues=f.ignoreDepthValues}u.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await s.requestReferenceSpace(a),ht.setContext(s),ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function P(G){for(let Y=0;Y<G.removed.length;Y++){const ct=G.removed[Y],Mt=v.indexOf(ct);Mt>=0&&(v[Mt]=null,S[Mt].disconnect(ct))}for(let Y=0;Y<G.added.length;Y++){const ct=G.added[Y];let Mt=v.indexOf(ct);if(Mt===-1){for(let Ut=0;Ut<S.length;Ut++)if(Ut>=v.length){v.push(ct),Mt=Ut;break}else if(v[Ut]===null){v[Ut]=ct,Mt=Ut;break}if(Mt===-1)break}const vt=S[Mt];vt&&vt.connect(ct)}}const F=new D,V=new D;function q(G,Y,ct){F.setFromMatrixPosition(Y.matrixWorld),V.setFromMatrixPosition(ct.matrixWorld);const Mt=F.distanceTo(V),vt=Y.projectionMatrix.elements,Ut=ct.projectionMatrix.elements,Nt=vt[14]/(vt[10]-1),At=vt[14]/(vt[10]+1),Xt=(vt[9]+1)/vt[5],O=(vt[9]-1)/vt[5],ge=(vt[8]-1)/vt[0],bt=(Ut[8]+1)/Ut[0],Lt=Nt*ge,gt=Nt*bt,Qt=Mt/(-ge+bt),Ot=Qt*-ge;Y.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(Ot),G.translateZ(Qt),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert();const E=Nt+Qt,x=At+Qt,I=Lt-Ot,tt=gt+(Mt-Ot),Z=Xt*At/x*E,et=O*At/x*E;G.projectionMatrix.makePerspective(I,tt,Z,et,E,x),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}function $(G,Y){Y===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(Y.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;M.near=R.near=A.near=G.near,M.far=R.far=A.far=G.far,(T!==M.near||N!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),T=M.near,N=M.far);const Y=G.parent,ct=M.cameras;$(M,Y);for(let Mt=0;Mt<ct.length;Mt++)$(ct[Mt],Y);ct.length===2?q(M,A,R):M.projectionMatrix.copy(A.projectionMatrix),X(G,M,Y)};function X(G,Y,ct){ct===null?G.matrix.copy(Y.matrixWorld):(G.matrix.copy(ct.matrixWorld),G.matrix.invert(),G.matrix.multiply(Y.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(Y.projectionMatrix),G.projectionMatrixInverse.copy(Y.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=ta*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&m===null))return l},this.setFoveation=function(G){l=G,f!==null&&(f.fixedFoveation=G),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=G)};let j=null;function nt(G,Y){if(h=Y.getViewerPose(c||o),_=Y,h!==null){const ct=h.views;m!==null&&(t.setRenderTargetFramebuffer(u,m.framebuffer),t.setRenderTarget(u));let Mt=!1;ct.length!==M.cameras.length&&(M.cameras.length=0,Mt=!0);for(let vt=0;vt<ct.length;vt++){const Ut=ct[vt];let Nt=null;if(m!==null)Nt=m.getViewport(Ut);else{const Xt=d.getViewSubImage(f,Ut);Nt=Xt.viewport,vt===0&&(t.setRenderTargetTextures(u,Xt.colorTexture,f.ignoreDepthValues?void 0:Xt.depthStencilTexture),t.setRenderTarget(u))}let At=H[vt];At===void 0&&(At=new Be,At.layers.enable(vt),At.viewport=new me,H[vt]=At),At.matrix.fromArray(Ut.transform.matrix),At.matrix.decompose(At.position,At.quaternion,At.scale),At.projectionMatrix.fromArray(Ut.projectionMatrix),At.projectionMatrixInverse.copy(At.projectionMatrix).invert(),At.viewport.set(Nt.x,Nt.y,Nt.width,Nt.height),vt===0&&(M.matrix.copy(At.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),Mt===!0&&M.cameras.push(At)}}for(let ct=0;ct<S.length;ct++){const Mt=v[ct],vt=S[ct];Mt!==null&&vt!==void 0&&vt.update(Mt,Y,c||o)}j&&j(G,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),_=null}const ht=new Q0;ht.setAnimationLoop(nt),this.setAnimationLoop=function(G){j=G},this.dispose=function(){}}}function zf(i,t){function e(p,u){p.matrixAutoUpdate===!0&&p.updateMatrix(),u.value.copy(p.matrix)}function n(p,u){u.color.getRGB(p.fogColor.value,K0(i)),u.isFog?(p.fogNear.value=u.near,p.fogFar.value=u.far):u.isFogExp2&&(p.fogDensity.value=u.density)}function s(p,u,S,v,b){u.isMeshBasicMaterial||u.isMeshLambertMaterial?r(p,u):u.isMeshToonMaterial?(r(p,u),d(p,u)):u.isMeshPhongMaterial?(r(p,u),h(p,u)):u.isMeshStandardMaterial?(r(p,u),f(p,u),u.isMeshPhysicalMaterial&&m(p,u,b)):u.isMeshMatcapMaterial?(r(p,u),_(p,u)):u.isMeshDepthMaterial?r(p,u):u.isMeshDistanceMaterial?(r(p,u),g(p,u)):u.isMeshNormalMaterial?r(p,u):u.isLineBasicMaterial?(o(p,u),u.isLineDashedMaterial&&a(p,u)):u.isPointsMaterial?l(p,u,S,v):u.isSpriteMaterial?c(p,u):u.isShadowMaterial?(p.color.value.copy(u.color),p.opacity.value=u.opacity):u.isShaderMaterial&&(u.uniformsNeedUpdate=!1)}function r(p,u){p.opacity.value=u.opacity,u.color&&p.diffuse.value.copy(u.color),u.emissive&&p.emissive.value.copy(u.emissive).multiplyScalar(u.emissiveIntensity),u.map&&(p.map.value=u.map,e(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.bumpMap&&(p.bumpMap.value=u.bumpMap,e(u.bumpMap,p.bumpMapTransform),p.bumpScale.value=u.bumpScale,u.side===we&&(p.bumpScale.value*=-1)),u.normalMap&&(p.normalMap.value=u.normalMap,e(u.normalMap,p.normalMapTransform),p.normalScale.value.copy(u.normalScale),u.side===we&&p.normalScale.value.negate()),u.displacementMap&&(p.displacementMap.value=u.displacementMap,e(u.displacementMap,p.displacementMapTransform),p.displacementScale.value=u.displacementScale,p.displacementBias.value=u.displacementBias),u.emissiveMap&&(p.emissiveMap.value=u.emissiveMap,e(u.emissiveMap,p.emissiveMapTransform)),u.specularMap&&(p.specularMap.value=u.specularMap,e(u.specularMap,p.specularMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest);const S=t.get(u).envMap;if(S&&(p.envMap.value=S,p.flipEnvMap.value=S.isCubeTexture&&S.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=u.reflectivity,p.ior.value=u.ior,p.refractionRatio.value=u.refractionRatio),u.lightMap){p.lightMap.value=u.lightMap;const v=i._useLegacyLights===!0?Math.PI:1;p.lightMapIntensity.value=u.lightMapIntensity*v,e(u.lightMap,p.lightMapTransform)}u.aoMap&&(p.aoMap.value=u.aoMap,p.aoMapIntensity.value=u.aoMapIntensity,e(u.aoMap,p.aoMapTransform))}function o(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,u.map&&(p.map.value=u.map,e(u.map,p.mapTransform))}function a(p,u){p.dashSize.value=u.dashSize,p.totalSize.value=u.dashSize+u.gapSize,p.scale.value=u.scale}function l(p,u,S,v){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.size.value=u.size*S,p.scale.value=v*.5,u.map&&(p.map.value=u.map,e(u.map,p.uvTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function c(p,u){p.diffuse.value.copy(u.color),p.opacity.value=u.opacity,p.rotation.value=u.rotation,u.map&&(p.map.value=u.map,e(u.map,p.mapTransform)),u.alphaMap&&(p.alphaMap.value=u.alphaMap,e(u.alphaMap,p.alphaMapTransform)),u.alphaTest>0&&(p.alphaTest.value=u.alphaTest)}function h(p,u){p.specular.value.copy(u.specular),p.shininess.value=Math.max(u.shininess,1e-4)}function d(p,u){u.gradientMap&&(p.gradientMap.value=u.gradientMap)}function f(p,u){p.metalness.value=u.metalness,u.metalnessMap&&(p.metalnessMap.value=u.metalnessMap,e(u.metalnessMap,p.metalnessMapTransform)),p.roughness.value=u.roughness,u.roughnessMap&&(p.roughnessMap.value=u.roughnessMap,e(u.roughnessMap,p.roughnessMapTransform)),t.get(u).envMap&&(p.envMapIntensity.value=u.envMapIntensity)}function m(p,u,S){p.ior.value=u.ior,u.sheen>0&&(p.sheenColor.value.copy(u.sheenColor).multiplyScalar(u.sheen),p.sheenRoughness.value=u.sheenRoughness,u.sheenColorMap&&(p.sheenColorMap.value=u.sheenColorMap,e(u.sheenColorMap,p.sheenColorMapTransform)),u.sheenRoughnessMap&&(p.sheenRoughnessMap.value=u.sheenRoughnessMap,e(u.sheenRoughnessMap,p.sheenRoughnessMapTransform))),u.clearcoat>0&&(p.clearcoat.value=u.clearcoat,p.clearcoatRoughness.value=u.clearcoatRoughness,u.clearcoatMap&&(p.clearcoatMap.value=u.clearcoatMap,e(u.clearcoatMap,p.clearcoatMapTransform)),u.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=u.clearcoatRoughnessMap,e(u.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),u.clearcoatNormalMap&&(p.clearcoatNormalMap.value=u.clearcoatNormalMap,e(u.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(u.clearcoatNormalScale),u.side===we&&p.clearcoatNormalScale.value.negate())),u.iridescence>0&&(p.iridescence.value=u.iridescence,p.iridescenceIOR.value=u.iridescenceIOR,p.iridescenceThicknessMinimum.value=u.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=u.iridescenceThicknessRange[1],u.iridescenceMap&&(p.iridescenceMap.value=u.iridescenceMap,e(u.iridescenceMap,p.iridescenceMapTransform)),u.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=u.iridescenceThicknessMap,e(u.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),u.transmission>0&&(p.transmission.value=u.transmission,p.transmissionSamplerMap.value=S.texture,p.transmissionSamplerSize.value.set(S.width,S.height),u.transmissionMap&&(p.transmissionMap.value=u.transmissionMap,e(u.transmissionMap,p.transmissionMapTransform)),p.thickness.value=u.thickness,u.thicknessMap&&(p.thicknessMap.value=u.thicknessMap,e(u.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=u.attenuationDistance,p.attenuationColor.value.copy(u.attenuationColor)),u.anisotropy>0&&(p.anisotropyVector.value.set(u.anisotropy*Math.cos(u.anisotropyRotation),u.anisotropy*Math.sin(u.anisotropyRotation)),u.anisotropyMap&&(p.anisotropyMap.value=u.anisotropyMap,e(u.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=u.specularIntensity,p.specularColor.value.copy(u.specularColor),u.specularColorMap&&(p.specularColorMap.value=u.specularColorMap,e(u.specularColorMap,p.specularColorMapTransform)),u.specularIntensityMap&&(p.specularIntensityMap.value=u.specularIntensityMap,e(u.specularIntensityMap,p.specularIntensityMapTransform))}function _(p,u){u.matcap&&(p.matcap.value=u.matcap)}function g(p,u){const S=t.get(u).light;p.referencePosition.value.setFromMatrixPosition(S.matrixWorld),p.nearDistance.value=S.shadow.camera.near,p.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Hf(i,t,e,n){let s={},r={},o=[];const a=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(S,v){const b=v.program;n.uniformBlockBinding(S,b)}function c(S,v){let b=s[S.id];b===void 0&&(_(S),b=h(S),s[S.id]=b,S.addEventListener("dispose",p));const C=v.program;n.updateUBOMapping(S,C);const A=t.render.frame;r[S.id]!==A&&(f(S),r[S.id]=A)}function h(S){const v=d();S.__bindingPointIndex=v;const b=i.createBuffer(),C=S.__size,A=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,C,A),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,b),b}function d(){for(let S=0;S<a;S++)if(o.indexOf(S)===-1)return o.push(S),S;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(S){const v=s[S.id],b=S.uniforms,C=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let A=0,R=b.length;A<R;A++){const H=Array.isArray(b[A])?b[A]:[b[A]];for(let M=0,T=H.length;M<T;M++){const N=H[M];if(m(N,A,M,C)===!0){const W=N.__offset,Q=Array.isArray(N.value)?N.value:[N.value];let P=0;for(let F=0;F<Q.length;F++){const V=Q[F],q=g(V);typeof V=="number"||typeof V=="boolean"?(N.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,W+P,N.__data)):V.isMatrix3?(N.__data[0]=V.elements[0],N.__data[1]=V.elements[1],N.__data[2]=V.elements[2],N.__data[3]=0,N.__data[4]=V.elements[3],N.__data[5]=V.elements[4],N.__data[6]=V.elements[5],N.__data[7]=0,N.__data[8]=V.elements[6],N.__data[9]=V.elements[7],N.__data[10]=V.elements[8],N.__data[11]=0):(V.toArray(N.__data,P),P+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,W,N.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function m(S,v,b,C){const A=S.value,R=v+"_"+b;if(C[R]===void 0)return typeof A=="number"||typeof A=="boolean"?C[R]=A:C[R]=A.clone(),!0;{const H=C[R];if(typeof A=="number"||typeof A=="boolean"){if(H!==A)return C[R]=A,!0}else if(H.equals(A)===!1)return H.copy(A),!0}return!1}function _(S){const v=S.uniforms;let b=0;const C=16;for(let R=0,H=v.length;R<H;R++){const M=Array.isArray(v[R])?v[R]:[v[R]];for(let T=0,N=M.length;T<N;T++){const W=M[T],Q=Array.isArray(W.value)?W.value:[W.value];for(let P=0,F=Q.length;P<F;P++){const V=Q[P],q=g(V),$=b%C;$!==0&&C-$<q.boundary&&(b+=C-$),W.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=b,b+=q.storage}}}const A=b%C;return A>0&&(b+=C-A),S.__size=b,S.__cache={},this}function g(S){const v={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(v.boundary=4,v.storage=4):S.isVector2?(v.boundary=8,v.storage=8):S.isVector3||S.isColor?(v.boundary=16,v.storage=12):S.isVector4?(v.boundary=16,v.storage=16):S.isMatrix3?(v.boundary=48,v.storage=48):S.isMatrix4?(v.boundary=64,v.storage=64):S.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",S),v}function p(S){const v=S.target;v.removeEventListener("dispose",p);const b=o.indexOf(v.__bindingPointIndex);o.splice(b,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function u(){for(const S in s)i.deleteBuffer(s[S]);o=[],s={},r={}}return{bind:l,update:c,dispose:u}}class ol{constructor(t={}){const{canvas:e=O1(),context:n=null,depth:s=!0,stencil:r=!0,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:d=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=o;const m=new Uint32Array(4),_=new Int32Array(4);let g=null,p=null;const u=[],S=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=_e,this._useLegacyLights=!1,this.toneMapping=Rn,this.toneMappingExposure=1;const v=this;let b=!1,C=0,A=0,R=null,H=-1,M=null;const T=new me,N=new me;let W=null;const Q=new kt(0);let P=0,F=e.width,V=e.height,q=1,$=null,X=null;const j=new me(0,0,F,V),nt=new me(0,0,F,V);let ht=!1;const G=new da;let Y=!1,ct=!1,Mt=null;const vt=new Yt,Ut=new mt,Nt=new D,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function Xt(){return R===null?q:1}let O=n;function ge(y,U){for(let k=0;k<y.length;k++){const z=y[k],B=e.getContext(z,U);if(B!==null)return B}return null}try{const y={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:d};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${ca}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",L,!1),e.addEventListener("webglcontextcreationerror",rt,!1),O===null){const U=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&U.shift(),O=ge(U,y),O===null)throw ge(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&O instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),O.getShaderPrecisionFormat===void 0&&(O.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(y){throw console.error("THREE.WebGLRenderer: "+y.message),y}let bt,Lt,gt,Qt,Ot,E,x,I,tt,Z,et,_t,lt,pt,wt,Ft,K,Zt,Ht,Pt,St,ut,w,it;function xt(){bt=new Ku(O),Lt=new Wu(O,bt,t),bt.init(Lt),ut=new Of(O,bt,Lt),gt=new Nf(O,bt,Lt),Qt=new Qu(O),Ot=new Mf,E=new If(O,bt,gt,Ot,Lt,ut,Qt),x=new $u(v),I=new ju(v),tt=new oc(O,Lt),w=new Gu(O,bt,tt,Lt),Z=new Zu(O,tt,Qt,w),et=new id(O,Z,tt,Qt),Ht=new nd(O,Lt,E),Ft=new Xu(Ot),_t=new xf(v,x,I,bt,Lt,w,Ft),lt=new zf(v,Ot),pt=new Sf,wt=new Rf(bt,Lt),Zt=new Hu(v,x,I,gt,et,f,l),K=new Uf(v,et,Lt),it=new Hf(O,Qt,Lt,gt),Pt=new Vu(O,bt,Qt,Lt),St=new Ju(O,bt,Qt,Lt),Qt.programs=_t.programs,v.capabilities=Lt,v.extensions=bt,v.properties=Ot,v.renderLists=pt,v.shadowMap=K,v.state=gt,v.info=Qt}xt();const ft=new kf(v,O);this.xr=ft,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const y=bt.get("WEBGL_lose_context");y&&y.loseContext()},this.forceContextRestore=function(){const y=bt.get("WEBGL_lose_context");y&&y.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(y){y!==void 0&&(q=y,this.setSize(F,V,!1))},this.getSize=function(y){return y.set(F,V)},this.setSize=function(y,U,k=!0){if(ft.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=y,V=U,e.width=Math.floor(y*q),e.height=Math.floor(U*q),k===!0&&(e.style.width=y+"px",e.style.height=U+"px"),this.setViewport(0,0,y,U)},this.getDrawingBufferSize=function(y){return y.set(F*q,V*q).floor()},this.setDrawingBufferSize=function(y,U,k){F=y,V=U,q=k,e.width=Math.floor(y*k),e.height=Math.floor(U*k),this.setViewport(0,0,y,U)},this.getCurrentViewport=function(y){return y.copy(T)},this.getViewport=function(y){return y.copy(j)},this.setViewport=function(y,U,k,z){y.isVector4?j.set(y.x,y.y,y.z,y.w):j.set(y,U,k,z),gt.viewport(T.copy(j).multiplyScalar(q).floor())},this.getScissor=function(y){return y.copy(nt)},this.setScissor=function(y,U,k,z){y.isVector4?nt.set(y.x,y.y,y.z,y.w):nt.set(y,U,k,z),gt.scissor(N.copy(nt).multiplyScalar(q).floor())},this.getScissorTest=function(){return ht},this.setScissorTest=function(y){gt.setScissorTest(ht=y)},this.setOpaqueSort=function(y){$=y},this.setTransparentSort=function(y){X=y},this.getClearColor=function(y){return y.copy(Zt.getClearColor())},this.setClearColor=function(){Zt.setClearColor.apply(Zt,arguments)},this.getClearAlpha=function(){return Zt.getClearAlpha()},this.setClearAlpha=function(){Zt.setClearAlpha.apply(Zt,arguments)},this.clear=function(y=!0,U=!0,k=!0){let z=0;if(y){let B=!1;if(R!==null){const dt=R.texture.format;B=dt===I0||dt===N0||dt===U0}if(B){const dt=R.texture.type,yt=dt===Cn||dt===Tn||dt===ha||dt===qn||dt===P0||dt===D0,Ct=Zt.getClearColor(),Dt=Zt.getClearAlpha(),Gt=Ct.r,It=Ct.g,Bt=Ct.b;yt?(m[0]=Gt,m[1]=It,m[2]=Bt,m[3]=Dt,O.clearBufferuiv(O.COLOR,0,m)):(_[0]=Gt,_[1]=It,_[2]=Bt,_[3]=Dt,O.clearBufferiv(O.COLOR,0,_))}else z|=O.COLOR_BUFFER_BIT}U&&(z|=O.DEPTH_BUFFER_BIT),k&&(z|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",L,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),pt.dispose(),wt.dispose(),Ot.dispose(),x.dispose(),I.dispose(),et.dispose(),w.dispose(),it.dispose(),_t.dispose(),ft.dispose(),ft.removeEventListener("sessionstart",ae),ft.removeEventListener("sessionend",Kt),Mt&&(Mt.dispose(),Mt=null),le.stop()};function J(y){y.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function L(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;const y=Qt.autoReset,U=K.enabled,k=K.autoUpdate,z=K.needsUpdate,B=K.type;xt(),Qt.autoReset=y,K.enabled=U,K.autoUpdate=k,K.needsUpdate=z,K.type=B}function rt(y){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",y.statusMessage)}function ot(y){const U=y.target;U.removeEventListener("dispose",ot),Rt(U)}function Rt(y){Tt(y),Ot.remove(y)}function Tt(y){const U=Ot.get(y).programs;U!==void 0&&(U.forEach(function(k){_t.releaseProgram(k)}),y.isShaderMaterial&&_t.releaseShaderCache(y))}this.renderBufferDirect=function(y,U,k,z,B,dt){U===null&&(U=At);const yt=B.isMesh&&B.matrixWorld.determinant()<0,Ct=Dl(y,U,k,z,B);gt.setMaterial(z,yt);let Dt=k.index,Gt=1;if(z.wireframe===!0){if(Dt=Z.getWireframeAttribute(k),Dt===void 0)return;Gt=2}const It=k.drawRange,Bt=k.attributes.position;let oe=It.start*Gt,Ce=(It.start+It.count)*Gt;dt!==null&&(oe=Math.max(oe,dt.start*Gt),Ce=Math.min(Ce,(dt.start+dt.count)*Gt)),Dt!==null?(oe=Math.max(oe,0),Ce=Math.min(Ce,Dt.count)):Bt!=null&&(oe=Math.max(oe,0),Ce=Math.min(Ce,Bt.count));const fe=Ce-oe;if(fe<0||fe===1/0)return;w.setup(B,z,Ct,k,Dt);let tn,ie=Pt;if(Dt!==null&&(tn=tt.get(Dt),ie=St,ie.setIndex(tn)),B.isMesh)z.wireframe===!0?(gt.setLineWidth(z.wireframeLinewidth*Xt()),ie.setMode(O.LINES)):ie.setMode(O.TRIANGLES);else if(B.isLine){let Vt=z.linewidth;Vt===void 0&&(Vt=1),gt.setLineWidth(Vt*Xt()),B.isLineSegments?ie.setMode(O.LINES):B.isLineLoop?ie.setMode(O.LINE_LOOP):ie.setMode(O.LINE_STRIP)}else B.isPoints?ie.setMode(O.POINTS):B.isSprite&&ie.setMode(O.TRIANGLES);if(B.isBatchedMesh)ie.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else if(B.isInstancedMesh)ie.renderInstances(oe,fe,B.count);else if(k.isInstancedBufferGeometry){const Vt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,ir=Math.min(k.instanceCount,Vt);ie.renderInstances(oe,fe,ir)}else ie.render(oe,fe)};function $t(y,U,k){y.transparent===!0&&y.side===hn&&y.forceSinglePass===!1?(y.side=we,y.needsUpdate=!0,rs(y,U,k),y.side=Un,y.needsUpdate=!0,rs(y,U,k),y.side=hn):rs(y,U,k)}this.compile=function(y,U,k=null){k===null&&(k=y),p=wt.get(k),p.init(),S.push(p),k.traverseVisible(function(B){B.isLight&&B.layers.test(U.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),y!==k&&y.traverseVisible(function(B){B.isLight&&B.layers.test(U.layers)&&(p.pushLight(B),B.castShadow&&p.pushShadow(B))}),p.setupLights(v._useLegacyLights);const z=new Set;return y.traverse(function(B){const dt=B.material;if(dt)if(Array.isArray(dt))for(let yt=0;yt<dt.length;yt++){const Ct=dt[yt];$t(Ct,k,B),z.add(Ct)}else $t(dt,k,B),z.add(dt)}),S.pop(),p=null,z},this.compileAsync=function(y,U,k=null){const z=this.compile(y,U,k);return new Promise(B=>{function dt(){if(z.forEach(function(yt){Ot.get(yt).currentProgram.isReady()&&z.delete(yt)}),z.size===0){B(y);return}setTimeout(dt,10)}bt.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let qt=null;function se(y){qt&&qt(y)}function ae(){le.stop()}function Kt(){le.start()}const le=new Q0;le.setAnimationLoop(se),typeof self<"u"&&le.setContext(self),this.setAnimationLoop=function(y){qt=y,ft.setAnimationLoop(y),y===null?le.stop():le.start()},ft.addEventListener("sessionstart",ae),ft.addEventListener("sessionend",Kt),this.render=function(y,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;y.matrixWorldAutoUpdate===!0&&y.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),ft.enabled===!0&&ft.isPresenting===!0&&(ft.cameraAutoUpdate===!0&&ft.updateCamera(U),U=ft.getCamera()),y.isScene===!0&&y.onBeforeRender(v,y,U,R),p=wt.get(y,S.length),p.init(),S.push(p),vt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),G.setFromProjectionMatrix(vt),ct=this.localClippingEnabled,Y=Ft.init(this.clippingPlanes,ct),g=pt.get(y,u.length),g.init(),u.push(g),Ze(y,U,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort($,X),this.info.render.frame++,Y===!0&&Ft.beginShadows();const k=p.state.shadowsArray;if(K.render(k,y,U),Y===!0&&Ft.endShadows(),this.info.autoReset===!0&&this.info.reset(),Zt.render(g,y),p.setupLights(v._useLegacyLights),U.isArrayCamera){const z=U.cameras;for(let B=0,dt=z.length;B<dt;B++){const yt=z[B];Aa(g,y,yt,yt.viewport)}}else Aa(g,y,U);R!==null&&(E.updateMultisampleRenderTarget(R),E.updateRenderTargetMipmap(R)),y.isScene===!0&&y.onAfterRender(v,y,U),w.resetDefaultState(),H=-1,M=null,S.pop(),S.length>0?p=S[S.length-1]:p=null,u.pop(),u.length>0?g=u[u.length-1]:g=null};function Ze(y,U,k,z){if(y.visible===!1)return;if(y.layers.test(U.layers)){if(y.isGroup)k=y.renderOrder;else if(y.isLOD)y.autoUpdate===!0&&y.update(U);else if(y.isLight)p.pushLight(y),y.castShadow&&p.pushShadow(y);else if(y.isSprite){if(!y.frustumCulled||G.intersectsSprite(y)){z&&Nt.setFromMatrixPosition(y.matrixWorld).applyMatrix4(vt);const yt=et.update(y),Ct=y.material;Ct.visible&&g.push(y,yt,Ct,k,Nt.z,null)}}else if((y.isMesh||y.isLine||y.isPoints)&&(!y.frustumCulled||G.intersectsObject(y))){const yt=et.update(y),Ct=y.material;if(z&&(y.boundingSphere!==void 0?(y.boundingSphere===null&&y.computeBoundingSphere(),Nt.copy(y.boundingSphere.center)):(yt.boundingSphere===null&&yt.computeBoundingSphere(),Nt.copy(yt.boundingSphere.center)),Nt.applyMatrix4(y.matrixWorld).applyMatrix4(vt)),Array.isArray(Ct)){const Dt=yt.groups;for(let Gt=0,It=Dt.length;Gt<It;Gt++){const Bt=Dt[Gt],oe=Ct[Bt.materialIndex];oe&&oe.visible&&g.push(y,yt,oe,k,Nt.z,Bt)}}else Ct.visible&&g.push(y,yt,Ct,k,Nt.z,null)}}const dt=y.children;for(let yt=0,Ct=dt.length;yt<Ct;yt++)Ze(dt[yt],U,k,z)}function Aa(y,U,k,z){const B=y.opaque,dt=y.transmissive,yt=y.transparent;p.setupLightsView(k),Y===!0&&Ft.setGlobalState(v.clippingPlanes,k),dt.length>0&&Pl(B,dt,U,k),z&&gt.viewport(T.copy(z)),B.length>0&&ss(B,U,k),dt.length>0&&ss(dt,U,k),yt.length>0&&ss(yt,U,k),gt.buffers.depth.setTest(!0),gt.buffers.depth.setMask(!0),gt.buffers.color.setMask(!0),gt.setPolygonOffset(!1)}function Pl(y,U,k,z){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;const dt=Lt.isWebGL2;Mt===null&&(Mt=new Zn(1,1,{generateMipmaps:!0,type:bt.has("EXT_color_buffer_half_float")?Zi:Cn,minFilter:Ki,samples:dt?4:0})),v.getDrawingBufferSize(Ut),dt?Mt.setSize(Ut.x,Ut.y):Mt.setSize(ea(Ut.x),ea(Ut.y));const yt=v.getRenderTarget();v.setRenderTarget(Mt),v.getClearColor(Q),P=v.getClearAlpha(),P<1&&v.setClearColor(16777215,.5),v.clear();const Ct=v.toneMapping;v.toneMapping=Rn,ss(y,k,z),E.updateMultisampleRenderTarget(Mt),E.updateRenderTargetMipmap(Mt);let Dt=!1;for(let Gt=0,It=U.length;Gt<It;Gt++){const Bt=U[Gt],oe=Bt.object,Ce=Bt.geometry,fe=Bt.material,tn=Bt.group;if(fe.side===hn&&oe.layers.test(z.layers)){const ie=fe.side;fe.side=we,fe.needsUpdate=!0,Ra(oe,k,z,Ce,fe,tn),fe.side=ie,fe.needsUpdate=!0,Dt=!0}}Dt===!0&&(E.updateMultisampleRenderTarget(Mt),E.updateRenderTargetMipmap(Mt)),v.setRenderTarget(yt),v.setClearColor(Q,P),v.toneMapping=Ct}function ss(y,U,k){const z=U.isScene===!0?U.overrideMaterial:null;for(let B=0,dt=y.length;B<dt;B++){const yt=y[B],Ct=yt.object,Dt=yt.geometry,Gt=z===null?yt.material:z,It=yt.group;Ct.layers.test(k.layers)&&Ra(Ct,U,k,Dt,Gt,It)}}function Ra(y,U,k,z,B,dt){y.onBeforeRender(v,U,k,z,B,dt),y.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,y.matrixWorld),y.normalMatrix.getNormalMatrix(y.modelViewMatrix),B.onBeforeRender(v,U,k,z,y,dt),B.transparent===!0&&B.side===hn&&B.forceSinglePass===!1?(B.side=we,B.needsUpdate=!0,v.renderBufferDirect(k,U,z,B,y,dt),B.side=Un,B.needsUpdate=!0,v.renderBufferDirect(k,U,z,B,y,dt),B.side=hn):v.renderBufferDirect(k,U,z,B,y,dt),y.onAfterRender(v,U,k,z,B,dt)}function rs(y,U,k){U.isScene!==!0&&(U=At);const z=Ot.get(y),B=p.state.lights,dt=p.state.shadowsArray,yt=B.state.version,Ct=_t.getParameters(y,B.state,dt,U,k),Dt=_t.getProgramCacheKey(Ct);let Gt=z.programs;z.environment=y.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(y.isMeshStandardMaterial?I:x).get(y.envMap||z.environment),Gt===void 0&&(y.addEventListener("dispose",ot),Gt=new Map,z.programs=Gt);let It=Gt.get(Dt);if(It!==void 0){if(z.currentProgram===It&&z.lightsStateVersion===yt)return La(y,Ct),It}else Ct.uniforms=_t.getUniforms(y),y.onBuild(k,Ct,v),y.onBeforeCompile(Ct,v),It=_t.acquireProgram(Ct,Dt),Gt.set(Dt,It),z.uniforms=Ct.uniforms;const Bt=z.uniforms;return(!y.isShaderMaterial&&!y.isRawShaderMaterial||y.clipping===!0)&&(Bt.clippingPlanes=Ft.uniform),La(y,Ct),z.needsLights=Nl(y),z.lightsStateVersion=yt,z.needsLights&&(Bt.ambientLightColor.value=B.state.ambient,Bt.lightProbe.value=B.state.probe,Bt.directionalLights.value=B.state.directional,Bt.directionalLightShadows.value=B.state.directionalShadow,Bt.spotLights.value=B.state.spot,Bt.spotLightShadows.value=B.state.spotShadow,Bt.rectAreaLights.value=B.state.rectArea,Bt.ltc_1.value=B.state.rectAreaLTC1,Bt.ltc_2.value=B.state.rectAreaLTC2,Bt.pointLights.value=B.state.point,Bt.pointLightShadows.value=B.state.pointShadow,Bt.hemisphereLights.value=B.state.hemi,Bt.directionalShadowMap.value=B.state.directionalShadowMap,Bt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,Bt.spotShadowMap.value=B.state.spotShadowMap,Bt.spotLightMatrix.value=B.state.spotLightMatrix,Bt.spotLightMap.value=B.state.spotLightMap,Bt.pointShadowMap.value=B.state.pointShadowMap,Bt.pointShadowMatrix.value=B.state.pointShadowMatrix),z.currentProgram=It,z.uniformsList=null,It}function Ca(y){if(y.uniformsList===null){const U=y.currentProgram.getUniforms();y.uniformsList=Ds.seqWithValue(U.seq,y.uniforms)}return y.uniformsList}function La(y,U){const k=Ot.get(y);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function Dl(y,U,k,z,B){U.isScene!==!0&&(U=At),E.resetTextureUnits();const dt=U.fog,yt=z.isMeshStandardMaterial?U.environment:null,Ct=R===null?v.outputColorSpace:R.isXRRenderTarget===!0?R.texture.colorSpace:fn,Dt=(z.isMeshStandardMaterial?I:x).get(z.envMap||yt),Gt=z.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,It=!!k.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),Bt=!!k.morphAttributes.position,oe=!!k.morphAttributes.normal,Ce=!!k.morphAttributes.color;let fe=Rn;z.toneMapped&&(R===null||R.isXRRenderTarget===!0)&&(fe=v.toneMapping);const tn=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,ie=tn!==void 0?tn.length:0,Vt=Ot.get(z),ir=p.state.lights;if(Y===!0&&(ct===!0||y!==M)){const Ie=y===M&&z.id===H;Ft.setState(z,y,Ie)}let re=!1;z.version===Vt.__version?(Vt.needsLights&&Vt.lightsStateVersion!==ir.state.version||Vt.outputColorSpace!==Ct||B.isBatchedMesh&&Vt.batching===!1||!B.isBatchedMesh&&Vt.batching===!0||B.isInstancedMesh&&Vt.instancing===!1||!B.isInstancedMesh&&Vt.instancing===!0||B.isSkinnedMesh&&Vt.skinning===!1||!B.isSkinnedMesh&&Vt.skinning===!0||B.isInstancedMesh&&Vt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Vt.instancingColor===!1&&B.instanceColor!==null||Vt.envMap!==Dt||z.fog===!0&&Vt.fog!==dt||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==Ft.numPlanes||Vt.numIntersection!==Ft.numIntersection)||Vt.vertexAlphas!==Gt||Vt.vertexTangents!==It||Vt.morphTargets!==Bt||Vt.morphNormals!==oe||Vt.morphColors!==Ce||Vt.toneMapping!==fe||Lt.isWebGL2===!0&&Vt.morphTargetsCount!==ie)&&(re=!0):(re=!0,Vt.__version=z.version);let On=Vt.currentProgram;re===!0&&(On=rs(z,U,B));let Pa=!1,Bi=!1,sr=!1;const Me=On.getUniforms(),Fn=Vt.uniforms;if(gt.useProgram(On.program)&&(Pa=!0,Bi=!0,sr=!0),z.id!==H&&(H=z.id,Bi=!0),Pa||M!==y){Me.setValue(O,"projectionMatrix",y.projectionMatrix),Me.setValue(O,"viewMatrix",y.matrixWorldInverse);const Ie=Me.map.cameraPosition;Ie!==void 0&&Ie.setValue(O,Nt.setFromMatrixPosition(y.matrixWorld)),Lt.logarithmicDepthBuffer&&Me.setValue(O,"logDepthBufFC",2/(Math.log(y.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&Me.setValue(O,"isOrthographic",y.isOrthographicCamera===!0),M!==y&&(M=y,Bi=!0,sr=!0)}if(B.isSkinnedMesh){Me.setOptional(O,B,"bindMatrix"),Me.setOptional(O,B,"bindMatrixInverse");const Ie=B.skeleton;Ie&&(Lt.floatVertexTextures?(Ie.boneTexture===null&&Ie.computeBoneTexture(),Me.setValue(O,"boneTexture",Ie.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}B.isBatchedMesh&&(Me.setOptional(O,B,"batchingTexture"),Me.setValue(O,"batchingTexture",B._matricesTexture,E));const rr=k.morphAttributes;if((rr.position!==void 0||rr.normal!==void 0||rr.color!==void 0&&Lt.isWebGL2===!0)&&Ht.update(B,k,On),(Bi||Vt.receiveShadow!==B.receiveShadow)&&(Vt.receiveShadow=B.receiveShadow,Me.setValue(O,"receiveShadow",B.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Fn.envMap.value=Dt,Fn.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),Bi&&(Me.setValue(O,"toneMappingExposure",v.toneMappingExposure),Vt.needsLights&&Ul(Fn,sr),dt&&z.fog===!0&&lt.refreshFogUniforms(Fn,dt),lt.refreshMaterialUniforms(Fn,z,q,V,Mt),Ds.upload(O,Ca(Vt),Fn,E)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Ds.upload(O,Ca(Vt),Fn,E),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&Me.setValue(O,"center",B.center),Me.setValue(O,"modelViewMatrix",B.modelViewMatrix),Me.setValue(O,"normalMatrix",B.normalMatrix),Me.setValue(O,"modelMatrix",B.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){const Ie=z.uniformsGroups;for(let ar=0,Il=Ie.length;ar<Il;ar++)if(Lt.isWebGL2){const Da=Ie[ar];it.update(Da,On),it.bind(Da,On)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return On}function Ul(y,U){y.ambientLightColor.needsUpdate=U,y.lightProbe.needsUpdate=U,y.directionalLights.needsUpdate=U,y.directionalLightShadows.needsUpdate=U,y.pointLights.needsUpdate=U,y.pointLightShadows.needsUpdate=U,y.spotLights.needsUpdate=U,y.spotLightShadows.needsUpdate=U,y.rectAreaLights.needsUpdate=U,y.hemisphereLights.needsUpdate=U}function Nl(y){return y.isMeshLambertMaterial||y.isMeshToonMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isShadowMaterial||y.isShaderMaterial&&y.lights===!0}this.getActiveCubeFace=function(){return C},this.getActiveMipmapLevel=function(){return A},this.getRenderTarget=function(){return R},this.setRenderTargetTextures=function(y,U,k){Ot.get(y.texture).__webglTexture=U,Ot.get(y.depthTexture).__webglTexture=k;const z=Ot.get(y);z.__hasExternalTextures=!0,z.__hasExternalTextures&&(z.__autoAllocateDepthBuffer=k===void 0,z.__autoAllocateDepthBuffer||bt.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(y,U){const k=Ot.get(y);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(y,U=0,k=0){R=y,C=U,A=k;let z=!0,B=null,dt=!1,yt=!1;if(y){const Dt=Ot.get(y);Dt.__useDefaultFramebuffer!==void 0?(gt.bindFramebuffer(O.FRAMEBUFFER,null),z=!1):Dt.__webglFramebuffer===void 0?E.setupRenderTarget(y):Dt.__hasExternalTextures&&E.rebindTextures(y,Ot.get(y.texture).__webglTexture,Ot.get(y.depthTexture).__webglTexture);const Gt=y.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(yt=!0);const It=Ot.get(y).__webglFramebuffer;y.isWebGLCubeRenderTarget?(Array.isArray(It[U])?B=It[U][k]:B=It[U],dt=!0):Lt.isWebGL2&&y.samples>0&&E.useMultisampledRTT(y)===!1?B=Ot.get(y).__webglMultisampledFramebuffer:Array.isArray(It)?B=It[k]:B=It,T.copy(y.viewport),N.copy(y.scissor),W=y.scissorTest}else T.copy(j).multiplyScalar(q).floor(),N.copy(nt).multiplyScalar(q).floor(),W=ht;if(gt.bindFramebuffer(O.FRAMEBUFFER,B)&&Lt.drawBuffers&&z&&gt.drawBuffers(y,B),gt.viewport(T),gt.scissor(N),gt.setScissorTest(W),dt){const Dt=Ot.get(y.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,Dt.__webglTexture,k)}else if(yt){const Dt=Ot.get(y.texture),Gt=U||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Dt.__webglTexture,k||0,Gt)}H=-1},this.readRenderTargetPixels=function(y,U,k,z,B,dt,yt){if(!(y&&y.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ct=Ot.get(y).__webglFramebuffer;if(y.isWebGLCubeRenderTarget&&yt!==void 0&&(Ct=Ct[yt]),Ct){gt.bindFramebuffer(O.FRAMEBUFFER,Ct);try{const Dt=y.texture,Gt=Dt.format,It=Dt.type;if(Gt!==qe&&ut.convert(Gt)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const Bt=It===Zi&&(bt.has("EXT_color_buffer_half_float")||Lt.isWebGL2&&bt.has("EXT_color_buffer_float"));if(It!==Cn&&ut.convert(It)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_TYPE)&&!(It===wn&&(Lt.isWebGL2||bt.has("OES_texture_float")||bt.has("WEBGL_color_buffer_float")))&&!Bt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=y.width-z&&k>=0&&k<=y.height-B&&O.readPixels(U,k,z,B,ut.convert(Gt),ut.convert(It),dt)}finally{const Dt=R!==null?Ot.get(R).__webglFramebuffer:null;gt.bindFramebuffer(O.FRAMEBUFFER,Dt)}}},this.copyFramebufferToTexture=function(y,U,k=0){const z=Math.pow(2,-k),B=Math.floor(U.image.width*z),dt=Math.floor(U.image.height*z);E.setTexture2D(U,0),O.copyTexSubImage2D(O.TEXTURE_2D,k,0,0,y.x,y.y,B,dt),gt.unbindTexture()},this.copyTextureToTexture=function(y,U,k,z=0){const B=U.image.width,dt=U.image.height,yt=ut.convert(k.format),Ct=ut.convert(k.type);E.setTexture2D(k,0),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,k.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,k.unpackAlignment),U.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,z,y.x,y.y,B,dt,yt,Ct,U.image.data):U.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,z,y.x,y.y,U.mipmaps[0].width,U.mipmaps[0].height,yt,U.mipmaps[0].data):O.texSubImage2D(O.TEXTURE_2D,z,y.x,y.y,yt,Ct,U.image),z===0&&k.generateMipmaps&&O.generateMipmap(O.TEXTURE_2D),gt.unbindTexture()},this.copyTextureToTexture3D=function(y,U,k,z,B=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const dt=y.max.x-y.min.x+1,yt=y.max.y-y.min.y+1,Ct=y.max.z-y.min.z+1,Dt=ut.convert(z.format),Gt=ut.convert(z.type);let It;if(z.isData3DTexture)E.setTexture3D(z,0),It=O.TEXTURE_3D;else if(z.isDataArrayTexture||z.isCompressedArrayTexture)E.setTexture2DArray(z,0),It=O.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,z.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,z.unpackAlignment);const Bt=O.getParameter(O.UNPACK_ROW_LENGTH),oe=O.getParameter(O.UNPACK_IMAGE_HEIGHT),Ce=O.getParameter(O.UNPACK_SKIP_PIXELS),fe=O.getParameter(O.UNPACK_SKIP_ROWS),tn=O.getParameter(O.UNPACK_SKIP_IMAGES),ie=k.isCompressedTexture?k.mipmaps[B]:k.image;O.pixelStorei(O.UNPACK_ROW_LENGTH,ie.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,ie.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,y.min.x),O.pixelStorei(O.UNPACK_SKIP_ROWS,y.min.y),O.pixelStorei(O.UNPACK_SKIP_IMAGES,y.min.z),k.isDataTexture||k.isData3DTexture?O.texSubImage3D(It,B,U.x,U.y,U.z,dt,yt,Ct,Dt,Gt,ie.data):k.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),O.compressedTexSubImage3D(It,B,U.x,U.y,U.z,dt,yt,Ct,Dt,ie.data)):O.texSubImage3D(It,B,U.x,U.y,U.z,dt,yt,Ct,Dt,Gt,ie),O.pixelStorei(O.UNPACK_ROW_LENGTH,Bt),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,oe),O.pixelStorei(O.UNPACK_SKIP_PIXELS,Ce),O.pixelStorei(O.UNPACK_SKIP_ROWS,fe),O.pixelStorei(O.UNPACK_SKIP_IMAGES,tn),B===0&&z.generateMipmaps&&O.generateMipmap(It),gt.unbindTexture()},this.initTexture=function(y){y.isCubeTexture?E.setTextureCube(y,0):y.isData3DTexture?E.setTexture3D(y,0):y.isDataArrayTexture||y.isCompressedArrayTexture?E.setTexture2DArray(y,0):E.setTexture2D(y,0),gt.unbindTexture()},this.resetState=function(){C=0,A=0,R=null,gt.reset(),w.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return dn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===ua?"display-p3":"srgb",e.unpackColorSpace=Jt.workingColorSpace===Zs?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===_e?jn:F0}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===jn?_e:fn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class Gf extends ol{}Gf.prototype.isWebGL1Renderer=!0;class Vf extends xe{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class t0 extends Ae{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const yi=new Yt,e0=new Yt,Rs=[],n0=new pn,Wf=new Yt,Wi=new ze,Xi=new is;class Xf extends ze{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new t0(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Wf)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new pn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,yi),n0.copy(t.boundingBox).applyMatrix4(yi),this.boundingBox.union(n0)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new is),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,yi),Xi.copy(t.boundingSphere).applyMatrix4(yi),this.boundingSphere.union(Xi)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Wi.geometry=this.geometry,Wi.material=this.material,Wi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Xi.copy(this.boundingSphere),Xi.applyMatrix4(n),t.ray.intersectsSphere(Xi)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,yi),e0.multiplyMatrices(n,yi),Wi.matrixWorld=e0,Wi.raycast(t,Rs);for(let o=0,a=Rs.length;o<a;o++){const l=Rs[o];l.instanceId=r,l.object=this,e.push(l)}Rs.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new t0(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class Qe{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let o;e?o=e:o=t*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(s=Math.floor(a+(l-a)/2),c=n[s]-o,c<0)a=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===o)return s/(r-1);const h=n[s],f=n[s+1]-h,m=(o-h)/f;return(s+m)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const o=this.getPoint(s),a=this.getPoint(r),l=e||(o.isVector2?new mt:new D);return l.copy(a).sub(o).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new D,s=[],r=[],o=[],a=new D,l=new Yt;for(let m=0;m<=t;m++){const _=m/t;s[m]=this.getTangentAt(_,new D)}r[0]=new D,o[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),d=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),d<=c&&(c=d,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let m=1;m<=t;m++){if(r[m]=r[m-1].clone(),o[m]=o[m-1].clone(),a.crossVectors(s[m-1],s[m]),a.length()>Number.EPSILON){a.normalize();const _=Math.acos(ve(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(l.makeRotationAxis(a,_))}o[m].crossVectors(s[m],r[m])}if(e===!0){let m=Math.acos(ve(r[0].dot(r[t]),-1,1));m/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(m=-m);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],m*_)),o[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class ll extends Qe{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(t,e){const n=e||new mt,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);const a=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){const h=Math.cos(this.aRotation),d=Math.sin(this.aRotation),f=l-this.aX,m=c-this.aY;l=f*h-m*d+this.aX,c=f*d+m*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class $f extends ll{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}}function pa(){let i=0,t=0,e=0,n=0;function s(r,o,a,l){i=r,t=a,e=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){s(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,d){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,m=(a-o)/h-(l-o)/(h+d)+(l-a)/d;f*=h,m*=h,s(o,a,f,m)},calc:function(r){const o=r*r,a=o*r;return i+t*r+e*o+n*a}}}const Cs=new D,Fr=new pa,Br=new pa,kr=new pa;class qf extends Qe{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){const n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t;let a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=s[(a-1)%r]:(Cs.subVectors(s[0],s[1]).add(s[0]),c=Cs);const d=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Cs.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Cs),this.curveType==="centripetal"||this.curveType==="chordal"){const m=this.curveType==="chordal"?.5:.25;let _=Math.pow(c.distanceToSquared(d),m),g=Math.pow(d.distanceToSquared(f),m),p=Math.pow(f.distanceToSquared(h),m);g<1e-4&&(g=1),_<1e-4&&(_=g),p<1e-4&&(p=g),Fr.initNonuniformCatmullRom(c.x,d.x,f.x,h.x,_,g,p),Br.initNonuniformCatmullRom(c.y,d.y,f.y,h.y,_,g,p),kr.initNonuniformCatmullRom(c.z,d.z,f.z,h.z,_,g,p)}else this.curveType==="catmullrom"&&(Fr.initCatmullRom(c.x,d.x,f.x,h.x,this.tension),Br.initCatmullRom(c.y,d.y,f.y,h.y,this.tension),kr.initCatmullRom(c.z,d.z,f.z,h.z,this.tension));return n.set(Fr.calc(l),Br.calc(l),kr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function i0(i,t,e,n,s){const r=(n-t)*.5,o=(s-e)*.5,a=i*i,l=i*a;return(2*e-2*n+r+o)*l+(-3*e+3*n-2*r-o)*a+r*i+e}function Yf(i,t){const e=1-i;return e*e*t}function jf(i,t){return 2*(1-i)*i*t}function Kf(i,t){return i*i*t}function Yi(i,t,e,n){return Yf(i,t)+jf(i,e)+Kf(i,n)}function Zf(i,t){const e=1-i;return e*e*e*t}function Jf(i,t){const e=1-i;return 3*e*e*i*t}function Qf(i,t){return 3*(1-i)*i*i*t}function tp(i,t){return i*i*i*t}function ji(i,t,e,n,s){return Zf(i,t)+Jf(i,e)+Qf(i,n)+tp(i,s)}class ep extends Qe{constructor(t=new mt,e=new mt,n=new mt,s=new mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new mt){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ji(t,s.x,r.x,o.x,a.x),ji(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class np extends Qe{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ji(t,s.x,r.x,o.x,a.x),ji(t,s.y,r.y,o.y,a.y),ji(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class ip extends Qe{constructor(t=new mt,e=new mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new mt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class cl extends Qe{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class sp extends Qe{constructor(t=new mt,e=new mt,n=new mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new mt){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Yi(t,s.x,r.x,o.x),Yi(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class hl extends Qe{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Yi(t,s.x,r.x,o.x),Yi(t,s.y,r.y,o.y),Yi(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class rp extends Qe{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new mt){const n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,l=s[o===0?o:o-1],c=s[o],h=s[o>s.length-2?s.length-1:o+1],d=s[o>s.length-3?s.length-1:o+2];return n.set(i0(a,l.x,c.x,h.x,d.x),i0(a,l.y,c.y,h.y,d.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new mt().fromArray(s))}return this}}var ia=Object.freeze({__proto__:null,ArcCurve:$f,CatmullRomCurve3:qf,CubicBezierCurve:ep,CubicBezierCurve3:np,EllipseCurve:ll,LineCurve:ip,LineCurve3:cl,QuadraticBezierCurve:sp,QuadraticBezierCurve3:hl,SplineCurve:rp});class ap extends Qe{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new ia[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const o=s[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,l=o.getPoints(a);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new ia[s.type]().fromJSON(s))}return this}}class Gs extends Ke{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(o+a,Math.PI);let c=0;const h=[],d=new D,f=new D,m=[],_=[],g=[],p=[];for(let u=0;u<=n;u++){const S=[],v=u/n;let b=0;u===0&&o===0?b=.5/e:u===n&&l===Math.PI&&(b=-.5/e);for(let C=0;C<=e;C++){const A=C/e;d.x=-t*Math.cos(s+A*r)*Math.sin(o+v*a),d.y=t*Math.cos(o+v*a),d.z=t*Math.sin(s+A*r)*Math.sin(o+v*a),_.push(d.x,d.y,d.z),f.copy(d).normalize(),g.push(f.x,f.y,f.z),p.push(A+b,1-v),S.push(c++)}h.push(S)}for(let u=0;u<n;u++)for(let S=0;S<e;S++){const v=h[u][S+1],b=h[u][S],C=h[u+1][S],A=h[u+1][S+1];(u!==0||o>0)&&m.push(v,b,A),(u!==n-1||l<Math.PI)&&m.push(b,C,A)}this.setIndex(m),this.setAttribute("position",new Ne(_,3)),this.setAttribute("normal",new Ne(g,3)),this.setAttribute("uv",new Ne(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Gs(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class ma extends Ke{constructor(t=new hl(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;const a=new D,l=new D,c=new mt;let h=new D;const d=[],f=[],m=[],_=[];g(),this.setIndex(_),this.setAttribute("position",new Ne(d,3)),this.setAttribute("normal",new Ne(f,3)),this.setAttribute("uv",new Ne(m,2));function g(){for(let v=0;v<e;v++)p(v);p(r===!1?e:0),S(),u()}function p(v){h=t.getPointAt(v/e,h);const b=o.normals[v],C=o.binormals[v];for(let A=0;A<=s;A++){const R=A/s*Math.PI*2,H=Math.sin(R),M=-Math.cos(R);l.x=M*b.x+H*C.x,l.y=M*b.y+H*C.y,l.z=M*b.z+H*C.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,d.push(a.x,a.y,a.z)}}function u(){for(let v=1;v<=e;v++)for(let b=1;b<=s;b++){const C=(s+1)*(v-1)+(b-1),A=(s+1)*v+(b-1),R=(s+1)*v+b,H=(s+1)*(v-1)+b;_.push(C,A,H),_.push(A,R,H)}}function S(){for(let v=0;v<=e;v++)for(let b=0;b<=s;b++)c.x=v/e,c.y=b/s,m.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new ma(new ia[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class op extends Ii{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new kt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class s0 extends Ii{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new kt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new kt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=B0,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class ul extends xe{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new kt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class lp extends ul{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.groundColor=new kt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const zr=new Yt,r0=new D,a0=new D;class cp{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mt(512,512),this.map=null,this.mapPass=null,this.matrix=new Yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new da,this._frameExtents=new mt(1,1),this._viewportCount=1,this._viewports=[new me(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;r0.setFromMatrixPosition(t.matrixWorld),e.position.copy(r0),a0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(a0),e.updateMatrixWorld(),zr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(zr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(zr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class hp extends cp{constructor(){super(new tl(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class o0 extends ul{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(xe.DEFAULT_UP),this.updateMatrix(),this.target=new xe,this.shadow=new hp}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class l0{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(ve(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:ca}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=ca);const c0={type:"change"},Hr={type:"start"},h0={type:"end"},Ls=new W0,u0=new bn,up=Math.cos(70*I1.DEG2RAD);class dp extends ni{constructor(t,e){super(),this.object=t,this.domElement=e,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ii.ROTATE,MIDDLE:ii.DOLLY,RIGHT:ii.PAN},this.touches={ONE:si.ROTATE,TWO:si.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return a.phi},this.getAzimuthalAngle=function(){return a.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(w){w.addEventListener("keydown",wt),this._domElementKeyEvents=w},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",wt),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(c0),n.update(),r=s.NONE},this.update=function(){const w=new D,it=new Jn().setFromUnitVectors(t.up,new D(0,1,0)),xt=it.clone().invert(),ft=new D,J=new Jn,L=new D,rt=2*Math.PI;return function(Rt=null){const Tt=n.object.position;w.copy(Tt).sub(n.target),w.applyQuaternion(it),a.setFromVector3(w),n.autoRotate&&r===s.NONE&&W(T(Rt)),n.enableDamping?(a.theta+=l.theta*n.dampingFactor,a.phi+=l.phi*n.dampingFactor):(a.theta+=l.theta,a.phi+=l.phi);let $t=n.minAzimuthAngle,qt=n.maxAzimuthAngle;isFinite($t)&&isFinite(qt)&&($t<-Math.PI?$t+=rt:$t>Math.PI&&($t-=rt),qt<-Math.PI?qt+=rt:qt>Math.PI&&(qt-=rt),$t<=qt?a.theta=Math.max($t,Math.min(qt,a.theta)):a.theta=a.theta>($t+qt)/2?Math.max($t,a.theta):Math.min(qt,a.theta)),a.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,a.phi)),a.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&A||n.object.isOrthographicCamera?a.radius=j(a.radius):a.radius=j(a.radius*c),w.setFromSpherical(a),w.applyQuaternion(xt),Tt.copy(n.target).add(w),n.object.lookAt(n.target),n.enableDamping===!0?(l.theta*=1-n.dampingFactor,l.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(l.set(0,0,0),h.set(0,0,0));let se=!1;if(n.zoomToCursor&&A){let ae=null;if(n.object.isPerspectiveCamera){const Kt=w.length();ae=j(Kt*c);const le=Kt-ae;n.object.position.addScaledVector(b,le),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){const Kt=new D(C.x,C.y,0);Kt.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),se=!0;const le=new D(C.x,C.y,0);le.unproject(n.object),n.object.position.sub(le).add(Kt),n.object.updateMatrixWorld(),ae=w.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;ae!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(ae).add(n.object.position):(Ls.origin.copy(n.object.position),Ls.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(Ls.direction))<up?t.lookAt(n.target):(u0.setFromNormalAndCoplanarPoint(n.object.up,n.target),Ls.intersectPlane(u0,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),se=!0);return c=1,A=!1,se||ft.distanceToSquared(n.object.position)>o||8*(1-J.dot(n.object.quaternion))>o||L.distanceToSquared(n.target)>0?(n.dispatchEvent(c0),ft.copy(n.object.position),J.copy(n.object.quaternion),L.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",Zt),n.domElement.removeEventListener("pointerdown",E),n.domElement.removeEventListener("pointercancel",I),n.domElement.removeEventListener("wheel",et),n.domElement.removeEventListener("pointermove",x),n.domElement.removeEventListener("pointerup",I),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",wt),n._domElementKeyEvents=null)};const n=this,s={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let r=s.NONE;const o=1e-6,a=new l0,l=new l0;let c=1;const h=new D,d=new mt,f=new mt,m=new mt,_=new mt,g=new mt,p=new mt,u=new mt,S=new mt,v=new mt,b=new D,C=new mt;let A=!1;const R=[],H={};let M=!1;function T(w){return w!==null?2*Math.PI/60*n.autoRotateSpeed*w:2*Math.PI/60/60*n.autoRotateSpeed}function N(w){const it=Math.abs(w*.01);return Math.pow(.95,n.zoomSpeed*it)}function W(w){l.theta-=w}function Q(w){l.phi-=w}const P=function(){const w=new D;return function(xt,ft){w.setFromMatrixColumn(ft,0),w.multiplyScalar(-xt),h.add(w)}}(),F=function(){const w=new D;return function(xt,ft){n.screenSpacePanning===!0?w.setFromMatrixColumn(ft,1):(w.setFromMatrixColumn(ft,0),w.crossVectors(n.object.up,w)),w.multiplyScalar(xt),h.add(w)}}(),V=function(){const w=new D;return function(xt,ft){const J=n.domElement;if(n.object.isPerspectiveCamera){const L=n.object.position;w.copy(L).sub(n.target);let rt=w.length();rt*=Math.tan(n.object.fov/2*Math.PI/180),P(2*xt*rt/J.clientHeight,n.object.matrix),F(2*ft*rt/J.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(P(xt*(n.object.right-n.object.left)/n.object.zoom/J.clientWidth,n.object.matrix),F(ft*(n.object.top-n.object.bottom)/n.object.zoom/J.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function q(w){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c/=w:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function $(w){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c*=w:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function X(w,it){if(!n.zoomToCursor)return;A=!0;const xt=n.domElement.getBoundingClientRect(),ft=w-xt.left,J=it-xt.top,L=xt.width,rt=xt.height;C.x=ft/L*2-1,C.y=-(J/rt)*2+1,b.set(C.x,C.y,1).unproject(n.object).sub(n.object.position).normalize()}function j(w){return Math.max(n.minDistance,Math.min(n.maxDistance,w))}function nt(w){d.set(w.clientX,w.clientY)}function ht(w){X(w.clientX,w.clientX),u.set(w.clientX,w.clientY)}function G(w){_.set(w.clientX,w.clientY)}function Y(w){f.set(w.clientX,w.clientY),m.subVectors(f,d).multiplyScalar(n.rotateSpeed);const it=n.domElement;W(2*Math.PI*m.x/it.clientHeight),Q(2*Math.PI*m.y/it.clientHeight),d.copy(f),n.update()}function ct(w){S.set(w.clientX,w.clientY),v.subVectors(S,u),v.y>0?q(N(v.y)):v.y<0&&$(N(v.y)),u.copy(S),n.update()}function Mt(w){g.set(w.clientX,w.clientY),p.subVectors(g,_).multiplyScalar(n.panSpeed),V(p.x,p.y),_.copy(g),n.update()}function vt(w){X(w.clientX,w.clientY),w.deltaY<0?$(N(w.deltaY)):w.deltaY>0&&q(N(w.deltaY)),n.update()}function Ut(w){let it=!1;switch(w.code){case n.keys.UP:w.ctrlKey||w.metaKey||w.shiftKey?Q(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(0,n.keyPanSpeed),it=!0;break;case n.keys.BOTTOM:w.ctrlKey||w.metaKey||w.shiftKey?Q(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(0,-n.keyPanSpeed),it=!0;break;case n.keys.LEFT:w.ctrlKey||w.metaKey||w.shiftKey?W(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(n.keyPanSpeed,0),it=!0;break;case n.keys.RIGHT:w.ctrlKey||w.metaKey||w.shiftKey?W(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(-n.keyPanSpeed,0),it=!0;break}it&&(w.preventDefault(),n.update())}function Nt(w){if(R.length===1)d.set(w.pageX,w.pageY);else{const it=ut(w),xt=.5*(w.pageX+it.x),ft=.5*(w.pageY+it.y);d.set(xt,ft)}}function At(w){if(R.length===1)_.set(w.pageX,w.pageY);else{const it=ut(w),xt=.5*(w.pageX+it.x),ft=.5*(w.pageY+it.y);_.set(xt,ft)}}function Xt(w){const it=ut(w),xt=w.pageX-it.x,ft=w.pageY-it.y,J=Math.sqrt(xt*xt+ft*ft);u.set(0,J)}function O(w){n.enableZoom&&Xt(w),n.enablePan&&At(w)}function ge(w){n.enableZoom&&Xt(w),n.enableRotate&&Nt(w)}function bt(w){if(R.length==1)f.set(w.pageX,w.pageY);else{const xt=ut(w),ft=.5*(w.pageX+xt.x),J=.5*(w.pageY+xt.y);f.set(ft,J)}m.subVectors(f,d).multiplyScalar(n.rotateSpeed);const it=n.domElement;W(2*Math.PI*m.x/it.clientHeight),Q(2*Math.PI*m.y/it.clientHeight),d.copy(f)}function Lt(w){if(R.length===1)g.set(w.pageX,w.pageY);else{const it=ut(w),xt=.5*(w.pageX+it.x),ft=.5*(w.pageY+it.y);g.set(xt,ft)}p.subVectors(g,_).multiplyScalar(n.panSpeed),V(p.x,p.y),_.copy(g)}function gt(w){const it=ut(w),xt=w.pageX-it.x,ft=w.pageY-it.y,J=Math.sqrt(xt*xt+ft*ft);S.set(0,J),v.set(0,Math.pow(S.y/u.y,n.zoomSpeed)),q(v.y),u.copy(S);const L=(w.pageX+it.x)*.5,rt=(w.pageY+it.y)*.5;X(L,rt)}function Qt(w){n.enableZoom&&gt(w),n.enablePan&&Lt(w)}function Ot(w){n.enableZoom&&gt(w),n.enableRotate&&bt(w)}function E(w){n.enabled!==!1&&(R.length===0&&(n.domElement.setPointerCapture(w.pointerId),n.domElement.addEventListener("pointermove",x),n.domElement.addEventListener("pointerup",I)),Ht(w),w.pointerType==="touch"?Ft(w):tt(w))}function x(w){n.enabled!==!1&&(w.pointerType==="touch"?K(w):Z(w))}function I(w){Pt(w),R.length===0&&(n.domElement.releasePointerCapture(w.pointerId),n.domElement.removeEventListener("pointermove",x),n.domElement.removeEventListener("pointerup",I)),n.dispatchEvent(h0),r=s.NONE}function tt(w){let it;switch(w.button){case 0:it=n.mouseButtons.LEFT;break;case 1:it=n.mouseButtons.MIDDLE;break;case 2:it=n.mouseButtons.RIGHT;break;default:it=-1}switch(it){case ii.DOLLY:if(n.enableZoom===!1)return;ht(w),r=s.DOLLY;break;case ii.ROTATE:if(w.ctrlKey||w.metaKey||w.shiftKey){if(n.enablePan===!1)return;G(w),r=s.PAN}else{if(n.enableRotate===!1)return;nt(w),r=s.ROTATE}break;case ii.PAN:if(w.ctrlKey||w.metaKey||w.shiftKey){if(n.enableRotate===!1)return;nt(w),r=s.ROTATE}else{if(n.enablePan===!1)return;G(w),r=s.PAN}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(Hr)}function Z(w){switch(r){case s.ROTATE:if(n.enableRotate===!1)return;Y(w);break;case s.DOLLY:if(n.enableZoom===!1)return;ct(w);break;case s.PAN:if(n.enablePan===!1)return;Mt(w);break}}function et(w){n.enabled===!1||n.enableZoom===!1||r!==s.NONE||(w.preventDefault(),n.dispatchEvent(Hr),vt(_t(w)),n.dispatchEvent(h0))}function _t(w){const it=w.deltaMode,xt={clientX:w.clientX,clientY:w.clientY,deltaY:w.deltaY};switch(it){case 1:xt.deltaY*=16;break;case 2:xt.deltaY*=100;break}return w.ctrlKey&&!M&&(xt.deltaY*=10),xt}function lt(w){w.key==="Control"&&(M=!0,document.addEventListener("keyup",pt,{passive:!0,capture:!0}))}function pt(w){w.key==="Control"&&(M=!1,document.removeEventListener("keyup",pt,{passive:!0,capture:!0}))}function wt(w){n.enabled===!1||n.enablePan===!1||Ut(w)}function Ft(w){switch(St(w),R.length){case 1:switch(n.touches.ONE){case si.ROTATE:if(n.enableRotate===!1)return;Nt(w),r=s.TOUCH_ROTATE;break;case si.PAN:if(n.enablePan===!1)return;At(w),r=s.TOUCH_PAN;break;default:r=s.NONE}break;case 2:switch(n.touches.TWO){case si.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;O(w),r=s.TOUCH_DOLLY_PAN;break;case si.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ge(w),r=s.TOUCH_DOLLY_ROTATE;break;default:r=s.NONE}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(Hr)}function K(w){switch(St(w),r){case s.TOUCH_ROTATE:if(n.enableRotate===!1)return;bt(w),n.update();break;case s.TOUCH_PAN:if(n.enablePan===!1)return;Lt(w),n.update();break;case s.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;Qt(w),n.update();break;case s.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Ot(w),n.update();break;default:r=s.NONE}}function Zt(w){n.enabled!==!1&&w.preventDefault()}function Ht(w){R.push(w.pointerId)}function Pt(w){delete H[w.pointerId];for(let it=0;it<R.length;it++)if(R[it]==w.pointerId){R.splice(it,1);return}}function St(w){let it=H[w.pointerId];it===void 0&&(it=new mt,H[w.pointerId]=it),it.set(w.pageX,w.pageY)}function ut(w){const it=w.pointerId===R[0]?R[1]:R[0];return H[it]}n.domElement.addEventListener("contextmenu",Zt),n.domElement.addEventListener("pointerdown",E),n.domElement.addEventListener("pointercancel",I),n.domElement.addEventListener("wheel",et,{passive:!1}),document.addEventListener("keydown",lt,{passive:!0,capture:!0}),this.update()}}const d0={frame:"#DAD7CC",moving:"#1F7A8C",weights:"#E0752D",register:"#F0C24B",keys:"#C9483B"},fp=["#DAD7CC","#1F7A8C","#E0752D","#8E979C","#BFD9DF","#3E8EDE"],Gr=new kt("#E0752D"),pp=new kt("#FFE14D"),ga={key:1,shoe:0,push1:0,add1:0,push2:0,add2:0,pick:0},Sn=(i,t=0,e=1)=>i<t?t:i>e?e:i,on=i=>(i=Sn(i),i*i*(3-2*i)),yn=i=>new Yt().fromArray(i);class dl{constructor(t,{up:e=.62,under:n=null}={}){this.under=n,this.canvas=t;const s=this.r=new ol({canvas:t,antialias:!0,alpha:!0});s.setPixelRatio(Math.min(devicePixelRatio,2)),s.shadowMap.enabled=!0,s.shadowMap.type=A0,s.shadowMap.autoUpdate=!1;const r=this.scene=new Vf;this.cam=new Be(30,1,5,9e3),this.cam.up.set(0,0,1),this.ctl=new dp(this.cam,t),this.ctl.enableDamping=!0,this.up=e,this.ctl.maxPolarAngle=1.75,r.add(new lp("#ffffff","#9aa5a2",1.55));const o=this.sun=new o0("#fff6e6",2.6);o.castShadow=!0,o.shadow.mapSize.set(2048,2048),o.shadow.bias=-6e-4,o.shadow.normalBias=.4,r.add(o,o.target);const a=new o0("#cfe4ff",.7);a.position.set(-3,4,1.5),r.add(a),this.floor=new ze(new Qs(1,1),new op({opacity:.17})),this.floor.receiveShadow=!0,r.add(this.floor),this.root=new $i,r.add(this.root),this.pose={...ga},this.explode=0,this.dirty=!0,this.ctl.addEventListener("start",()=>{this.held=!0}),this.ctl.addEventListener("change",()=>{this.dirty=!0}),new ResizeObserver(()=>this.size()).observe(t.parentElement),this.size()}size(){const t=this.canvas.parentElement.getBoundingClientRect();!t.width||!t.height||(this.r.setSize(t.width,t.height,!1),this.w=t.width,this.h=t.height,this.cam.aspect=t.width/t.height,this.cam.updateProjectionMatrix(),this.box&&this.frame(),this.dirty=!0)}clear(){this.held=!1,this.root.traverse(t=>{(t.isMesh||t.isInstancedMesh)&&(t.geometry.dispose(),t.material.dispose())}),this.root.clear(),this.items=[],this.combs=null,this.balls=null,this.m=null,this.cell=null,this.dirty=this.shadows=!0}mat(t,e={}){return new s0({color:t,roughness:.62,metalness:.02,flatShading:!0,...e})}geo({p:t,t:e}){const n=new Ke;return n.setAttribute("position",new Ae(t,3)),n.setIndex(new Ae(e,1)),n}mesh(t,e){const n=new ze(t,e);return n.castShadow=n.receiveShadow=!0,n.matrixAutoUpdate=!1,this.root.add(n),n}machine(t,{focus:e=null,turn:n=[-.62,-1]}={}){this.clear(),this.m=t,this.turn=n;const s=r=>this.mat(e&&!e.test(r.id)?"#AEB7B4":d0[r.group]||"#ccc",e&&!e.test(r.id)?{transparent:!0,opacity:.5}:{});if(t.lock)this.lockParts(t,s);else{for(const a of t.parts){const l=this.geo(a.mesh),c=h=>{const d=this.mesh(l,s(a));return this.items.push({p:a,i:h,o:d,base:yn(a.place[h]||new Yt().toArray()),color:d.material.color.clone()}),d};if(a.place.forEach((h,d)=>c(d)),!a.place.length){const h=c(0);a.id==="memory"?this.items.at(-1).side=!0:(h.visible=!1,this.items.at(-1).loose=!0,a.tablet!=null&&(c(0).visible=!1,this.items.at(-1).loose=!0,this.items.at(-1).second=!0))}}this.has={1:t.parts.some(a=>a.id==="block1"),2:t.parts.some(a=>a.id==="block2")},this.L={1:yn(t.W1L),2:yn(t.W2L)};const r=new Gs(t.P.real/2,14,10),o=900;this.balls=new Xf(r,new s0({color:"#AEB6BB",metalness:.85,roughness:.28}),o),this.balls.castShadow=!0,this.balls.frustumCulled=!1,this.balls.count=0,this.root.add(this.balls)}this.step=null,this.update(),this.fit()}show(t,e){this.step=t,this.model=e;const n=this.m;if(n){if(!n.lock&&t){const s=n.e01,r=new Array(n.D1.R).fill(0),o=new Array(n.D2.R).fill(0);t.x.forEach((c,h)=>{r[h+(h>=s?n.gap1:0)]=c}),t.y.forEach((c,h)=>{o[h+(h>=n.H?n.gap:0)]=c});const a=Array.from({length:n.D1.R},()=>new Array(n.H).fill(0)),l=Array.from({length:n.D2.R},()=>new Array(n.V).fill(0));e.W1.forEach((c,h)=>c.forEach((d,f)=>{a[h+(h>=s?n.gap1:0)][n.H-1-f]=d})),e.W2.forEach((c,h)=>{l[h+(h>=n.H?n.gap:0)]=c}),this.X={1:r,2:o},this.W={1:a,2:l},this.rolls={};for(const c of[1,2])this.rolls[c]=this.rollPlan(c)}this.update()}}rollPlan(t){const{m:e}=this,n=t===1?e.floor1:e.floor2;if(!n)return null;const s=e["D"+t],r=e.P.pitch,o=this.X[t],a=[],l=h=>-e.P.dep-Math.max(0,h)*e.P.tan,c=s.x1+.2+e.P.regT-e.P.regBack-e.P.real/2-.3;return this.W[t][0].forEach((h,d)=>{let f=0;const m=[];for(let _=s.R-1;_>=0;_--)this.W[t][_][d]&&m.push(_);t===2&&this.model.c[d];for(const _ of m){const g=(_+.5)*r,p=(d+.5)*r,u=e.P.zPlate+e.P.real/2+.1;if(!o[_]){a.push({x:g,y:p,z0:u,stay:!0});continue}const S=l(g)+e.P.real/2,v=l(c)+e.P.real/2,b=n[d]+e.stack[++f];a.push({x:g,y:p,z0:u,zf:S,xe:c,ze:v,zb:b,a:u-S,b:c-g,c:Math.max(0,v-b),row:_})}}),a.max=Math.max(1,...a.filter(h=>!h.stay).map(h=>h.a*.6+h.b+h.c*.5)),a}update(){var u,S;const{m:t,pose:e,step:n}=this;if(this.dirty=this.shadows=!0,!t)return;if(t.lock)return this.lockPose();const s=t.P,r=new Yt,o=new Yt,a=new Yt,l=t.Q,c=this.explode,h=new D,d=this.X||{1:[],2:[]},f=v=>v===1?e.add1:e.add2,m=v=>v===1?e.push1:e.push2,_=v=>on(f(v))*(t["D"+v].park-l.start),g=n?Math.max(0,t.goal-Math.max(...n.L)):0,p={frame:0,selector:1,gate:1.7,weights:2.4,comb:1,carriage:2.6,wheel:2.6,shoe:3.4};for(const v of this.items){const{p:b,o:C}=v,A=b.layer||1,R=[0,0,0];let H=0,M=null;if(C.material.color.copy(v.color),v.side){r.makeTranslation(t.D2.X+70,-10,t.table),C.matrix.copy(r);continue}if(v.loose){const N=this.keyUse(v);C.visible=!!N&&!c,N&&C.matrix.copy(N);continue}const T=b.move==="selector"?d[A][b.rows[b.rows.length>1?v.i:0]]:0;if(b.move==="comb")R[1]=-s.travel*m(A);else if(b.move==="selector")R[1]=T?0:-s.travel*m(A),T?C.material.color.lerp(Gr,b.group==="weights"?0:.8):b.group==="weights"&&n&&C.material.color.lerp(new kt("#D9B79D"),.75);else if(b.move==="gate")R[0]=-s.half*(1-Sn(f(A)*8));else if(b.move==="shoe"){const N=t["D"+A];R[0]=(1-Math.abs(1-2*e.shoe))*(N.X+s.porch-2)}else if(b.move==="carriage"||b.move==="wheel"){if(R[0]=_(A),b.move==="wheel"&&n){M="y";const N=l.start+R[0];let W=0;this.W[A].forEach((Q,P)=>{d[A][P]&&Q[b.lane]&&(W+=Sn((N-(P+.5)*s.pitch)/5+.5))}),A===2&&(W+=g*e.pick,e.pick>.97&&n.tie.includes(b.lane)&&C.material.color.copy(pp)),H=W*Math.PI/6}}else if(b.move==="finish")R[2]=-(t.finish-0)*0-g*s.pitch*e.pick-0;else if(b.move==="drum"&&n){M="z";const N=t.V+1,W=b.slot?n.prev:n.cur,Q=b.slot?((u=this.last)==null?void 0:u.prev)??W:((S=this.last)==null?void 0:S.cur)??W;let P=W-Q;P>N/2&&(P-=N),P<-N/2&&(P+=N),H=-(Q+P*on(e.key))*2*Math.PI/N}if(b.move==="bail"&&n){const N=Math.max(...n.balls.map((W,Q)=>t.floor2[Q]+t.stack[Math.min(W,15)]));this.bailZ=Math.min(0,N+s.real/2-(t.D2.exitZ??this.exitZ(2))+3.2)*on(e.pick)}h.set(...R).transformDirection(this.L[A]).multiplyScalar(Math.hypot(...R)),r.makeTranslation(h.x,h.y,h.z+(b.move==="bail"&&this.bailZ||0)+c*((p[b.move]??p[b.group]??0)*34+(A===1&&b.move!==void 0,0))),c&&((/^(register|bias|bail|finish|fingers)/.test(b.id)||!1)&&(h.set(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:50,0,0).transformDirection(this.L[A]).multiplyScalar(c*(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:45)),a.makeTranslation(h.x,h.y,b.id.startsWith("fingers")?c*50:0),r.multiply(a)),A===1&&(h.set(-1,0,0).transformDirection(this.L[1]),a.makeTranslation(h.x*c*130,h.y*c*130,0),r.premultiply(a))),C.matrix.copy(r).multiply(v.base),M&&C.matrix.multiply(M==="y"?o.makeRotationY(H):o.makeRotationZ(H))}this.placeBalls()}exitZ(t){const e=this.m["D"+t];return-this.m.P.dep-e.x1*this.m.P.tan}keyUse({p:t,second:e}){const{m:n,step:s,pose:r}=this;if(!s)return null;const o=new Yt().makeTranslation(0,-34*(1-on(r.key)),0),a=(l,c)=>this.L[l].clone().multiply(o).multiply(yn(c));return t.key!=null?t.key===s.cur?a(1,n.seats.now[0]):t.key===s.prev?a(1,n.seats.before[0]):null:t.tablet===s.rec?e?a(2,n.seats.rec2):a(1,n.seats.rec1):null}placeBalls(){const{m:t,balls:e,pose:n,step:s}=this;if(!e)return;let r=0;const o=new Yt,a=new D;if(s&&!this.explode)for(const l of[1,2]){const c=this.rolls[l];if(!c||!this.has[l])continue;const h=t["D"+l],d=l===1?n.add1:n.add2,f=(1-Math.abs(1-2*n.shoe))*(h.X+t.P.porch),m=g=>n.shoe>=.5||g.x<f-6;let _=Sn(d*1.12-.06)*c.max;if(!n.reset){for(const g of c)if(!(!m(g)||r>=900)){if(g.stay)a.set(g.x,g.y,g.z0-Sn(d*10)*1.9);else{let p=_;const u=g.a*.6,S=g.b,v=g.c*.5;if(p<u)a.set(g.x,g.y,g.z0-g.a*(p/u)**1.6);else if(p<u+S){const b=p-u;a.set(g.x+b,g.y,g.zf+(g.ze-g.zf)*b/S)}else{const b=Sn((p-u-S)/Math.max(v,.01));a.set(g.xe,g.y,g.ze-g.c*b)}}a.applyMatrix4(this.L[l]),o.makeTranslation(a.x,a.y,a.z),e.setMatrixAt(r++,o)}}}e.count=r,e.instanceMatrix.needsUpdate=!0}lockParts(t,e){const{D:n}=t,s=n.L.pitch;this.combs={};for(const r of t.parts){if(r.key!=null){for(let S=0;S<3;S++){const v=this.mesh(this.geo({p:r.mesh.p,t:r.mesh.t}),e(r));v.visible=!1,this.items.push({p:r,o:v,slot:S,color:v.material.color.clone()})}continue}const o=this.geo(r.mesh),a=e(r),l=this.mesh(o,a);if(this.items.push({p:r,o:l,base:yn(r.place[0]),color:a.color.clone()}),r.id==="base")continue;const c=r.id.at(-1),h=c==="B",d=r.mesh.p.length/3,f=new Int16Array(d),m=new Float32Array(d),_=(h?n.X:n.Y)+3,g=c==="A"?n.R:c==="B"?n.H:n.V;for(let S=0;S<d;S++){const v=r.mesh.p[S*3],b=r.mesh.p[S*3+1],C=h?v:b,A=h?b:v;f[S]=Sn(Math.floor(A/s),0,g-1),m[S]=Sn((C-_)/(n.spring-.2))}const p=new Float32Array(d*3).fill(1);o.setAttribute("color",new Ae(p,3)),a.vertexColors=!0;const u=a.color.clone();a.color.set("#fff"),this.combs[c]={rest:r.mesh.p.slice(),g:o,idx:f,w:m,axis:h?0:1,n:d,tone:u}}}lockPose(){const{m:t,pose:e,step:n,explode:s}=this,{D:r}=t,o=r.L,a=o.stroke,l=on(e.push1),c=on(e.add1)*o.pull,h=on(e.pick)*o.pull,d={base:0,combA:1,combB:2,combC:3};for(const u of this.items){if(u.p.key!=null){const S=n&&[n.cur,n.prev,n.rec][u.slot];u.o.visible=!!n&&S===u.p.key,u.o.visible&&u.o.matrix.copy(yn(t.seats[u.slot])).premultiply(new Yt().makeTranslation(0,-7*(1-l)-30*(1-on(e.key)),16*(1-on(e.key))+2*(l>0&&l<1?1:0)+s*60));continue}u.o.matrix.copy(u.base).premultiply(new Yt().makeTranslation(0,0,s*46*d[u.p.id]))}if(!this.combs.A)return;const f=(...u)=>this.slide(...u),m=n?n.x:new Array(r.R).fill(0),_=n?n.y:new Array(r.H).fill(0),g=n?n.free:new Array(r.V).fill(0),p=.3;f("A",m.map(u=>u?a*l:0),0,u=>m[u]?l:0,Gr),f("B",_.map(u=>u?Math.min(c,a):Math.min(c,p)),c,u=>_[u]&&c>a?.55:0,new kt("#fff")),f("C",g.map(u=>u?Math.min(h,a):Math.min(h,p)),h,u=>g[u]&&h>a?1:0,new kt("#fff"))}slide(t,e,n,s,r,o){const{rest:a,g:l,idx:c,w:h,axis:d,n:f,tone:m}=this.combs[t],_=l.attributes.position.array,g=l.attributes.color.array,p=new kt,u=e.map((v,b)=>{const C=s(b);return C===2?o.toArray():C>0?p.copy(m).lerp(r,C).toArray():m.toArray()}),S=m.toArray();for(let v=0;v<f;v++){const b=c[v],C=v*3;_[C+d]=a[C+d]+e[b]+(n-e[b])*h[v];const A=h[v]>0?S:u[b];g[C]=A[0],g[C+1]=A[1],g[C+2]=A[2]}l.attributes.position.needsUpdate=l.attributes.color.needsUpdate=!0,l.computeBoundingSphere()}lockLive(t){const{m:e}=this,n=t.wrong(),s=new kt("#D8321F");this.dirty=this.shadows=!0;for(const r of this.items)r.p.key!=null?(r.o.visible=t.words[r.slot]===r.p.key&&t.card>-5.9,r.o.visible&&r.o.matrix.copy(yn(e.seats[r.slot])).premultiply(new Yt().makeTranslation(0,t.card-2.6,0))):r.o.matrix.copy(r.base);for(const[r,o]of[["A",t.x.A.map(a=>a>2?1:0)],["B",t.x.B.map(a=>a>2?.55:0)],["C",t.x.C.map(a=>a>2?1:0)]]){const a=new Set(n[r]),l=r==="A"?Gr:new kt("#fff");this.slide(r,[...t.x[r]],r==="A"?0:t.S[r],c=>a.has(c)?2:o[c],l,s)}}exhibit(t){this.clear(),this.turn=[-.35,-1];let e=0,n=0,s=0;for(const r of t.parts){const o=this.geo(r.mesh);o.computeBoundingBox();const a=r.move==="drum",l=a?new Yt().makeRotationY(Math.PI/2):new Yt,c=o.boundingBox.clone().applyMatrix4(l),h=c.getSize(new D);e&&e+h.x>150&&(e=0,n-=s+8,s=0);const d=this.mesh(o,this.mat(d0[r.group]));d.matrix.makeTranslation(e-c.min.x,n-c.max.y,-c.min.z).multiply(l),e+=h.x+8,s=Math.max(s,h.y),this.items.push({p:r,o:d})}this.shadows=!0,this.fit()}sample(t){this.clear(),this.cell=t,this.turn=t.parts.some(n=>n.fluid)?[.7,1]:[-.5,-1];const e=new pn;for(const n of t.parts){const s=n.tint===5?"#3E8EDE":fp[n.tint]||"#ccc",r=n.tint>=4?{transparent:!0,opacity:n.tint===5?.75:.3,depthWrite:!1}:n.bought||n.ball?{metalness:.8,roughness:.3,color:"#AEB6BB"}:{};if(n.fluid)this.items.push({p:n,boxes:Array.from({length:Math.max(...n.fluid.map(o=>o.length))},()=>{const o=this.mesh(new Oi(1,1,1),this.mat(s,r));return o.castShadow=!1,o})});else if(n.cord){const o=this.mesh(new Ke,this.mat("#33434A"));this.items.push({p:n,cord:o})}else if(n.ball)this.items.push({p:n,list:Array.from({length:Math.max(...n.at.map(o=>o.length))},()=>this.mesh(new Gs(2.2,20,14),this.mat("#AEB6BB",{metalness:.85,roughness:.28,flatShading:!1})))});else if(n.frames){const o=n.frames.map(l=>this.geo(l)),a=this.mesh(o[0],this.mat(s,r));o[0].computeBoundingBox(),e.union(o[0].boundingBox),this.items.push({p:n,geos:o,o:a})}else{const o=this.geo(n.mesh);o.computeBoundingBox(),this.items.push({p:n,inst:Array.from({length:Math.max(...n.at.map(a=>a.length))},()=>this.mesh(o,this.mat(s,r)))}),n.at.forEach(a=>a.forEach(l=>e.union(o.boundingBox.clone().applyMatrix4(yn(l)))))}}this.time=0,this.cellBox=e.isEmpty()?null:e,this.cellAt(0),this.fit()}cellAt(t){const e=n=>{const s=t*n.length,r=Math.floor(s)%n.length,o=(r+1)%n.length;return[n[r],n[o],s-Math.floor(s),r]};for(const n of this.items){const{p:s}=n;if(n.boxes){const[r]=e(s.fluid);n.boxes.forEach((o,a)=>{const l=r[a];o.visible=!!l&&l[5]-l[4]>.05,o.visible&&o.matrix.makeTranslation((l[0]+l[1])/2,(l[2]+l[3])/2,(l[4]+l[5])/2).multiply(new Yt().makeScale(l[1]-l[0]-.05,l[3]-l[2],l[5]-l[4]))})}else if(n.cord){const[r]=e(s.cord),o=new ap;for(let a=1;a<r.length;a++)o.add(new cl(new D(...r[a-1]),new D(...r[a])));n.cord.geometry.dispose(),n.cord.geometry=new ma(o,r.length*3,.45,6)}else if(n.list){const[r]=e(s.at);n.list.forEach((o,a)=>{o.visible=!!r[a],r[a]&&o.matrix.makeTranslation(...r[a])})}else if(n.geos)n.o.geometry=n.geos[Math.floor(t*n.geos.length)%n.geos.length];else{const[r,o,a]=e(s.at);n.inst.forEach((l,c)=>{l.visible=!!r[c],r[c]&&l.matrix.fromArray(r.length===o.length?r[c].map((h,d)=>h+(o[c][d]-h)*a):r[c])})}}this.dirty=this.shadows=!0}fit(){var o;this.root.updateMatrixWorld(!0);const t=this.cellBox&&this.cell?this.cellBox.clone():new pn;if(!this.cell)for(const a of this.items)(o=a.o)!=null&&o.visible&&!a.side&&(a.o.updateMatrixWorld(!0),a.o.geometry.boundingBox||a.o.geometry.computeBoundingBox(),t.union(a.o.geometry.boundingBox.clone().applyMatrix4(a.o.matrix)));if(t.isEmpty())return;this.box=t;const e=t.getCenter(new D),n=t.getSize(new D),s=n.length()/2;this.floor.scale.set(s*14,s*14,1),this.floor.position.set(e.x,e.y,t.min.z-.2),this.sun.position.set(e.x-s*1.1,e.y-s*1.2,e.z+s*2.4),this.sun.target.position.copy(e);const r=this.sun.shadow.camera;r.left=r.bottom=-s*1.5,r.right=r.top=s*1.5,r.near=s*.3,r.far=s*6,r.updateProjectionMatrix(),this.frame()}frame(){const t=this.under?Math.min(this.h*.5,this.under.offsetHeight+26):0,e=this.under?70:0,n=Math.max(.3,1-(t+e)/this.h);this.cam.setViewOffset(this.w,this.h,0,(t-e)/2,this.w,this.h);const s=this.box,r=s.getCenter(new D),[o,a]=this.turn,l=this.held?this.cam.position.clone().sub(this.ctl.target).normalize():new D(o,a,this.up).normalize(),c=l.clone(),h=new D(0,0,1).cross(c).normalize(),d=c.clone().cross(h),f=Math.tan(this.cam.fov*Math.PI/360)*.9;let m=0;for(let _=0;_<8;_++){const g=new D(_&1?s.max.x:s.min.x,_&2?s.max.y:s.min.y,_&4?s.max.z:s.min.z).sub(r),p=g.dot(c);m=Math.max(m,p+Math.abs(g.dot(h))/(f*this.cam.aspect),p+Math.abs(g.dot(d))/(f*n))}this.ctl.target.copy(r),this.cam.position.copy(r).addScaledVector(l,m),this.cam.near=m/40,this.cam.far=m*12,this.cam.updateProjectionMatrix(),this.ctl.update(),this.dirty=!0}render(t){this.ctl.update(),this.cell&&(this.time=(this.time+t/7)%1,this.cellAt(this.time)),this.dirty&&(this.dirty=!1,this.shadows&&(this.r.shadowMap.needsUpdate=!0,this.shadows=!1),this.r.render(this.scene,this.cam))}}const fl=[{id:"enter",name:"Enter a word",ask:"Turn a word into bars that are in or out"},{id:"weigh",name:"Multiply",ask:"Let an input count for its weight, or not"},{id:"add",name:"Add up",ask:"Collect everything that arrives at one unit"},{id:"decide",name:"Decide",ask:"Enough? Then the next bar counts as 1"},{id:"pick",name:"Pick the word",ask:"Find the word with the highest total"},{id:"remember",name:"Remember",ask:"Bring back an earlier word (attention)"},{id:"chance",name:"Chance",ask:"Make the next poem different"}],Ln={lock:{name:"Locks",color:"#7A5AA6",full:!0,weigh:"pocket",add:"anyblock",decide:"slide",pick:"popout",enter:"card"},click:{name:"Clicks",color:"#1F7A8C",full:!0,weigh:"tooth",add:"star",decide:"cam",pick:"race"},ball:{name:"Balls",color:"#5B6770",full:!0,weigh:"hole",add:"column",decide:"finger",pick:"bail"},water:{name:"Water",color:"#2F7FD0",weigh:"cup",add:"tank",decide:"siphon",pick:"rocker"},force:{name:"Weights",color:"#8A6D3B",weigh:"puck",add:"beam",decide:"tip",pick:"rocker"},travel:{name:"Travel",color:"#3F7D4E",weigh:"step",add:"cord",decide:"magnet",pick:"rocker"}},jt=(i,t,e,n,s,r,o,a,l,c,h,d={})=>({id:i,slot:t,fam:[].concat(e),name:n,how:s,good:r,bad:o,print:a,work:l,build:c,proof:h,...d}),_a=[jt("card","enter","lock","Word cards","Teeth on the edge of a card push the bars that are 1. A ridge holds the card down.","Flat, loose parts only","A card per word, printed twice",5,4,5,"fit",{tile:["lock","card"]}),jt("key","enter",["click","ball","water","force","travel"],"Word keys","A flat key with teeth. One edge says “newest word”, the other “word before”.","Flat; quick to change the vocabulary","29 keys to keep in order",5,5,4,"fit",{tile:["key"]}),jt("drum","enter",["click","ball","water","force","travel"],"Word drums","The teeth of all words stand around one roller. Turn it until your word is on top.","Two parts replace 29 keys","Tall print; teeth must be cleaned of strings",4,5,5,"fit",{tile:["drum"]}),jt("pocket","weigh","lock","Pocket shapes","A tooth sits in a pocket. Its shape is the weight: open, blocked at 1, or blocked at 0.","All weights of a layer are one print","Only three weight values",5,4,5,"fit",{tile:["lock","combB"]}),jt("tooth","weigh","click","Teeth on a bar","A 1 is a tooth. Slide the bar and its teeth line up with the wheels, or miss them.","Each input and its weights are one flat part","A bar per input",5,5,4,"physics",{tile:["wheels",1,/^bar/]}),jt("hole","weigh","ball","Holes in a plate","A 1 is a hole that holds one steel ball. A slider opens the row if the input is 1.","One plate per layer; every ball is the same","Needs balls; look for empty holes before you open the gate",5,4,4,"physics",{tile:["balls",1,/^weights/],bought:"steel balls, 4.5 mm"}),jt("step","weigh","travel","Stepped tablet","A feeler sinks onto a step. The height of the step is the weight, so any value is possible.","Real-valued weights","Layer height rounds the value; a feeler per weight",4,3,2,"estimate",{cell:"stepCell",solo:!0}),jt("puck","weigh","force","Pucks on an arm","A puck hung further out pulls harder. The distance is the weight.","Real-valued weights; can also be negative","One loose puck per weight",4,3,1,"estimate",{cell:"beamCell"}),jt("cup","weigh","water","Measuring cups","The size of a cup is the weight. If the input is 1, it is emptied into the tank.","Real-valued weights","A drop stays behind in every cup",3,3,2,"estimate",{cell:"siphonCell",bought:"water"}),jt("anyblock","add","lock","Any block stops it","No adding at all: the bar slides only if every crossing lets it. That is a logical AND.","No error builds up, however many inputs","Cannot count, so the model needs more units",5,4,5,"fit",{tile:["lock","combB"]}),jt("star","add","click","Star wheel","Every tooth it rolls over clicks the wheel on by exactly one step. Rolling back undoes them all.","Exact, all printed, resets itself","Counts to 11, then starts again",4,5,3,"physics",{tile:["wheels",1,/^wheel/]}),jt("column","add","ball","Ball column","Balls roll down a lane and stack up. The height of the stack is the sum.","Exact; a whole layer adds in half a second","Tall machine; the slope must be over 12°",4,5,4,"physics",{tile:["balls",1,/^(register|block)/],bought:"steel balls, 4.5 mm"}),jt("beam","add","force","Balance beam","Every puck adds its pull to the beam.","Adds and decides in one part","Pivot friction hides small differences",4,3,2,"estimate",{cell:"beamCell"}),jt("tank","add","water","Water level","Pour everything into one tank. The level is the sum.","Adds any amounts, in any order","Channels under 5 mm clog with surface tension, so it gets big",2,4,3,"estimate",{cell:"siphonCell",bought:"water"}),jt("cord","add","travel","Cord over pulleys","Each slide takes up twice its travel of cord. The free end moves by the sum.","Full travel for every input, as in the Answering Machine","Cord is not printed; threading takes hours",4,4,1,"estimate",{cell:"cordCell",bought:"fishing line"}),jt("gears","add","travel","Pinions between racks","Each rack moves twice its input, less the rack before.","All printed, no loss of travel","Friction multiplies: about ten inputs at most",3,3,2,"estimate",{cell:"gearCell"}),jt("tree","add","travel","Whiffletree","The middle of a bar moves by the average of its ends. Bars on bars average everything.","Flat and simple","The average shrinks as inputs grow: under ten inputs only",5,2,3,"estimate",{cell:"treeCell"}),jt("slide","decide","lock","The bar itself","A bar that slid counts as 1. Its teeth are the inputs of the next comb.","No extra part","Needs a spring for every bar",5,4,5,"fit",{tile:["lock","combC"]}),jt("cam","decide","click","Notched disc","The edge of the wheel has a notch for “too few”. The next bar slips in, or is stopped.","The threshold is part of the wheel","A different wheel for every threshold",5,5,4,"fit",{tile:["wheels",1,/^wheel/]}),jt("finger","decide","ball","Finger on the stack","The next bar pokes the column at a fixed height and is stopped if a ball stands there.","Forgives 1.5 mm of error in height","One plate of floor heights sets every threshold",5,5,4,"physics",{tile:["balls",1,/^bias/]}),jt("tip","decide","force","Tipping beam","The beam falls to the heavier side and rests on a stop.","Free with the balance beam","Weak push; the next layer needs help",4,3,4,"estimate",{cell:"beamCell"}),jt("siphon","decide","water","Siphon","At the crest the siphon starts and empties the whole tank.","A sharp threshold that resets itself, no moving parts","Leaks at every seam; a slow fill can dribble over",2,4,4,"estimate",{cell:"siphonCell",bought:"water, sealant"}),jt("snap","decide","travel","Snap spring","Two bowed leaves jump to the other side once pushed past the middle.","One print, no assembly","Plastic creeps and tires after some thousand snaps",4,3,5,"estimate",{cell:"snapCell"}),jt("magnet","decide","travel","Magnet latch","Magnets at both ends pull the slide home once it is past the middle.","Never tires; crisp","Four magnets a unit, and each has to go in the right way round",4,4,2,"estimate",{cell:"magnetCell",bought:"disc magnets"}),jt("popout","pick","lock","Bars that slide","Pull the last comb. The words that are allowed next step back from the row.","Shows every good word at once","All of them count the same",5,4,5,"fit",{tile:["lock","combC"]}),jt("race","pick","click","Race to the flag","A plate clicks all word wheels on together. The first pointer to stand up wins.","Exact, and ties are easy to see","A few more strokes per word",4,5,4,"fit",{tile:["wheels",2,/^(finish|fingers)/]}),jt("bail","pick","ball","Falling bar","A bar comes down over all columns and lands on the tallest.","One part, one move","Must stay level across 28 columns",4,4,5,"fit",{tile:["balls",2,/^bail/]}),jt("rocker","pick",["water","force","travel"],"Rocker","Two heights push up the ends of a rocker. It points to the higher one.","Works with any height","One fewer rockers than words, in rounds",4,3,2,"estimate",{cell:"rockerCell"}),jt("slots","remember","any","One compartment per kind","Every word has a kind. Its card goes in the compartment of that kind, on top of the last one.","Attention for free: the newest of each kind is always at hand","Only finds the latest word of a kind",5,5,5,"fit",{tile:["memory"]}),jt("rail","remember",["click","ball","water","force","travel"],"Rail and finder","The poem lies on a rail. A finder slides back and drops into the first card with a hole on its track.","Closest to real attention","A card for every word of the poem",4,4,3,"fit",{tile:["rail"]}),jt("window","remember","any","Nothing","Only the last two words are known.","Nothing to print","The poem forgets who it is about",5,2,5,"physics",{none:!0}),jt("you","chance","any","You choose","When several words tie, take the one you like.","Nothing to print; the poem becomes yours","Not random",5,5,5,"physics",{none:!0}),jt("spinner","chance","any","Spinner","Spin to choose between tied words.","Two parts, fair","One more step",5,5,5,"fit",{cell:"spinnerCell"}),jt("scoop","chance","ball","Scoop of balls","Scatter a few extra balls over the word columns.","A real temperature: more balls, wilder words","Too many balls break the grammar",5,3,5,"fit",{cell:"spoonCell",bought:"steel balls, 4.5 mm"}),jt("galton","chance","any","Peg board","A ball falls through pegs. The compartment it lands in picks the word.","Lovely to watch","Favours the middle",5,4,5,"fit",{cell:"galtonCell",bought:"a steel ball, 4.5 mm"})],Pn=Object.fromEntries(_a.map(i=>[i.id,i])),mp=(i,t)=>i.fam.includes("any")||i.fam.includes(t),In=[{id:"lock",name:"Three combs",line:"Least assembly: four plates and a stack of cards",layers:["lock","lock"],pick:{enter:"card",remember:"slots",chance:"you"}},{id:"click",name:"Star wheels",line:"Counts exactly, everything printed",layers:["click","click"],pick:{enter:"drum",remember:"slots",chance:"spinner"}},{id:"ball",name:"Steel balls",line:"Fastest sum, most fun to watch",layers:["ball","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}},{id:"mixed",name:"Mixed",line:"Star wheels think, balls vote",layers:["click","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}}],Vs={star:(i,t,e)=>e>.45?.25*Math.sqrt(i)*(e-.4)*8:0,column:(i,t,e)=>.012*Math.sqrt(i),anyblock:()=>0,beam:(i,t,e)=>Math.hypot(.03*Math.sqrt(i),.29*.3*1.8/40*(i+10)*(1+e*4)),tank:i=>.05*Math.sqrt(i),cord:(i,t,e)=>Math.hypot(Math.sqrt(t)*.58*e/9.5,.004*i),gears:(i,t,e)=>Math.sqrt(2*t)*.29*(e+.1)*2/9.5*(1+t/25),tree:(i,t,e)=>.29*e*1.4/(4.75/t)},gp=i=>{if(i<1e-6)return 0;const t=.5/i/Math.SQRT2,e=1/(1+.3275911*t);return((((1.061405429*e-1.453152027)*e+1.421413741)*e-.284496736)*e+.254829592)*e*Math.exp(-t*t)},pl=(i,t)=>{for(let e=2;e<=400;e++)if(gp(Vs[i](e/2,e,t))>.001)return e-1;return 400},_p=i=>{let t=i>>>0;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}};class ml{constructor(t){this.m=t,this.V=t.vocab.length,this.H=t.H,this.stop=t.vocab.indexOf(".")}recall(t){const e=this.m.Q[t.at(-1)];if(e<this.m.C){for(let n=t.length-2;n>=1;n--)if(this.m.K[t[n]]===e)return n}return-1}step(t,{sprinkle:e=0,miss:n=0,rng:s=Math.random}={}){const{m:r,V:o,H:a}=this,[l,c,h]=r.E,d=this.recall(t),f=d<0?o:t[d],m=t.at(-1),_=t.length>1?t.at(-2):o,g=(H,M,T)=>{const N=new Array(T).fill(0);return H.forEach((W,Q)=>{if(M[Q])for(let P=0;P<T;P++)W[P]&&!(n&&s()<n)&&N[P]++}),N},p=[...l[m],...c[_],...h[f]],u=g(r.W1,p,a),S=[...u.map((H,M)=>H>=r.th[M]?1:0),...h[f]],v=g(r.W2,S,o),b=new Array(o).fill(0);for(let H=0;H<e;H++)b[Math.floor(s()*o)]++;const C=v.map((H,M)=>H+r.c[M]+b[M]),A=Math.max(...C),R=C.flatMap((H,M)=>H===A?[M]:[]);return{cur:m,prev:_,rec:f,at:d,x:p,z:u,y:S,balls:v,extra:b,L:C,word:R[Math.floor(s()*R.length)],tie:R}}write(t={},e=24){const n=[this.V],s=[];for(;n.length<=e;){const r=this.step(n,t);if(s.push(r),n.push(r.word),r.word===this.stop)break}return{ctx:n,steps:s,words:n.slice(1).map(r=>this.m.vocab[r])}}}class vp extends ml{bits(t){const e=this.recall(t),n=e<0?this.V:t[e],s=t.at(-1),r=t.length>1?t.at(-2):this.V;return{at:e,rec:n,cur:s,prev:r,x:[...this.m.E[s],...this.m.E[r],...this.m.E[n]]}}step(t,{rng:e=Math.random}={}){const{m:n}=this,s=this.bits(t),r=(c,h)=>c===1?h:c===2?!h:!1,o=Array.from({length:n.H},(c,h)=>s.x.some((d,f)=>r(n.W1[f][h],d))?0:1),a=n.vocab.map((c,h)=>o.some((d,f)=>r(n.W2[f][h],d))?0:1),l=a.flatMap((c,h)=>c?[h]:[]);return{...s,y:o,free:a,tie:l,word:l.length?l[Math.floor(e()*l.length)]:this.stop}}}const f0=i=>Math.sqrt(-2*Math.log(1-i()))*Math.cos(2*Math.PI*i()),er=i=>new(i.kind==="lock"?vp:ml)(i);function gl(i,t,e,n,s){const r=e.remember==="window",o=i.recall;r&&(i.recall=()=>-1);let a=i.step(t,{rng:s,sprinkle:e.chance==="scoop"?3:0});if(r&&(i.recall=o),i.m.kind==="lock")return a;const l=Vs[e.add1],c=Vs[e.add2],h=i.m,d=h.W1.length,f=h.W2.length,m=a.z.map(C=>C+f0(s)*l(C,d,n)),_=[...m.map((C,A)=>C>h.th[A]-.5?1:0),...h.E[2][a.rec]],g=h.c.map((C,A)=>_.reduce((R,H,M)=>R+H*h.W2[M][A],0)),p=g.map((C,A)=>C+h.c[A]+a.extra[A]+f0(s)*c(C,f,n)),u=p.some(C=>Math.abs(C-Math.round(C))>.2),S=Math.max(...p),v=u?.15:.3,b=p.flatMap((C,A)=>C>S-v?[A]:[]);return{...a,y:_,balls:g,L:p.map(Math.round),tie:b,word:b[Math.floor(s()*b.length)]}}function xp(i,t,e,n=160){const s=er(i),r=_p(21);let o=0,a=0,l=0;const c=new Set;for(let h=0;h<n;h++){const d=[s.V];let f=!0;for(;d.length<26;){const m=gl(s,d,t,e,r),_=s.step(d,{rng:()=>0}).tie;if(o++,_.includes(m.word)?a++:f=!1,d.push(m.word),m.word===s.stop)break}f&&(l++,c.add(d.join()))}return{words:a/o,poems:l/n,distinct:c.size/n}}const We={stroke:2.8,pull:3.6,tooth:1.3,slack:.25,play:.25,over:.1,back:.45,bevel:.4},Mp=i=>i.kind==="lock";function yp(i){var s,r,o;const t=[],e=(s=i==null?void 0:i.vocab)==null?void 0:s.length,n=(a,l,c,h,d)=>{(!Array.isArray(a)||a.length!==l||a.some(f=>f.length!==c||f.some(m=>!Number.isInteger(m)||m<0||m>h)))&&t.push(`${d} must be ${l} rows of ${c} whole numbers from 0 to ${h}`)};if(!e)return["vocab must be a list of words"];if(i.vocab.includes(".")||t.push('vocab needs "." to end a poem'),i.H>0||t.push("H must be the number of hidden units"),(!Array.isArray(i.K)||i.K.length<e||!Array.isArray(i.Q)||i.Q.length!==e+1)&&t.push("K (kind of each word) and Q (kind each word asks for, one extra for START) are missing"),t.length)return t;if(Mp(i))n(i.E,e+1,i.e,1,"E"),n(i.W1,3*i.e,i.H,2,"W1"),n(i.W2,i.H,e,2,"W2");else{if(!Array.isArray(i.e)||i.e.length!==3)return["e must be three code lengths"];i.e.forEach((l,c)=>{var h;return n((h=i.E)==null?void 0:h[c],e+1,l,1,`E[${c}]`)});const a=i.e[0]+i.e[1]+i.e[2];n(i.W1,a,i.H,1,"W1"),n(i.W2,i.H+i.e[2],e,1,"W2"),((r=i.th)==null?void 0:r.length)!==i.H&&t.push("th needs one threshold for each hidden unit"),((o=i.c)==null?void 0:o.length)!==e&&t.push("c needs one bias for each word")}return t}const Sp="starter",Ep=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],bp=12,Tp=[7,7,6],wp=4,Ap=[[[0,1,1,0,0,1,1],[1,1,1,0,1,1,1],[1,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,1,0,1,0,1],[0,1,0,1,0,0,1],[1,0,1,1,0,0,1],[0,0,1,1,0,1,1],[0,1,0,0,1,0,1],[1,1,0,0,0,0,1],[0,0,1,1,0,1,1],[1,0,1,0,1,0,0],[1,0,1,0,0,0,1],[1,1,0,0,0,0,0],[1,0,1,0,0,1,0],[1,0,0,1,0,0,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,1,0,1],[1,0,0,1,1,1,1],[1,0,0,1,1,0,1],[0,1,1,0,0,0,0],[0,1,0,1,1,0,0],[1,1,1,0,0,0,1],[1,0,0,1,1,0,0],[1,1,0,0,1,0,0],[1,1,0,0,1,0,1],[1,1,1,1,1,0,0]],[[0,1,0,0,1,0,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,0,1],[1,0,0,1,1,0,1],[1,0,0,0,1,1,0],[1,1,0,0,1,0,1],[0,1,1,1,0,1,1],[1,1,1,1,0,0,0],[0,1,0,1,0,1,1],[1,1,0,1,0,1,0],[0,0,1,0,0,0,0],[0,0,1,1,0,0,0],[0,0,1,1,0,0,0],[0,0,1,0,0,0,0],[0,1,1,0,0,1,1],[0,1,1,1,0,0,0],[0,1,0,1,0,1,0],[1,1,0,1,0,1,0],[1,0,1,1,0,0,0],[0,1,0,0,0,1,0],[1,1,0,1,1,0,0],[1,1,0,0,0,0,0],[1,0,0,1,0,1,1],[0,0,0,0,0,1,1]],[[1,1,1,0,1,1],[0,1,1,1,0,1],[0,1,0,0,1,1],[0,0,0,1,1,0],[1,0,0,1,0,1],[1,0,1,0,1,0],[0,1,0,0,1,0],[1,1,0,1,0,0],[0,1,0,1,1,0],[0,1,1,0,0,0],[0,0,0,0,1,1],[1,1,0,1,1,1],[0,0,0,0,1,0],[0,0,0,0,0,0],[1,1,0,0,0,0],[0,0,0,0,0,1],[0,1,0,1,1,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,1,0,1,0],[0,1,0,1,1,0],[0,0,0,1,0,0],[1,1,0,1,0,1],[1,0,1,0,0,0],[0,1,0,0,1,0],[1,0,1,0,1,1],[0,0,0,1,1,1],[1,0,1,1,0,1],[0,0,0,0,0,0]]],Rp=[[0,0,1,1,0,0,0,0,1,0,0,1],[1,1,1,1,0,0,1,1,0,1,0,1],[1,0,0,0,1,0,1,1,1,0,0,0],[0,0,0,1,0,1,0,0,0,1,1,0],[0,0,1,0,0,0,0,0,1,1,1,1],[0,0,1,0,0,1,0,0,0,1,0,0],[0,0,1,0,1,0,1,0,0,1,0,0],[0,1,0,0,1,1,0,0,0,0,0,0],[1,1,0,1,0,0,0,1,1,1,1,0],[1,0,0,0,0,1,1,0,0,1,1,1],[1,1,0,0,1,1,1,1,0,1,0,0],[0,0,1,1,1,1,1,0,1,1,0,0],[1,1,0,0,0,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,1,0],[0,0,1,0,1,1,0,0,0,1,1,1],[1,1,0,0,1,1,0,0,0,0,1,0],[1,1,0,1,0,0,0,0,0,1,1,0],[1,1,0,0,1,1,1,0,0,0,0,0],[0,1,0,1,1,0,1,0,0,0,0,0],[0,1,0,0,0,1,0,0,0,1,0,1]],Cp=[4,3,3,3,2,3,4,3,2,5,3,3],Lp=[[0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,1,0,1,1,0,0],[1,1,1,1,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1,1,0,1,1,0,1,0,0,1],[0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,1,1,1,1,1],[0,1,1,1,0,1,1,1,1,1,1,1,0,0,0,1,1,0,0,0,0,0,1,0,0,1,1,1],[1,1,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,1,1,1,1],[1,0,1,0,1,0,0,0,1,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,0,1,1],[0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,1,1,0,1],[1,1,1,1,1,1,0,1,0,0,0,1,1,0,0,1,1,1,1,0,0,0,1,0,1,1,0,1],[0,0,1,1,1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,1,1,0,0,1,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,1,1],[1,1,0,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,0,1,0,1,0,1,0],[0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0],[1,0,0,1,1,1,1,0,0,1,1,0,1,0,0,1,0,0,0,1,1,1,1,1,1,0,0,1],[1,0,0,0,0,0,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,1,0,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,1,1,1,0],[0,1,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,1,0,1],[0,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1,1,0,0,0,1,0,0,0,1,0,0,1],[0,1,1,0,1,0,0,1,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,0,1]],Pp=[3,2,2,2,1,2,2,3,2,2,2,3,3,4,4,0,0,1,0,2,3,2,1,4,0,2,2,0],Dp=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],Up=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],Np=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],va={lang:Sp,vocab:Ep,H:bp,e:Tp,C:wp,E:Ap,W1:Rp,th:Cp,W2:Lp,c:Pp,K:Dp,Q:Up,contexts:Np},Ip="lock",Op="starter",Fp=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],Bp=10,kp=7,zp=4,Hp=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],Gp=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],Vp=[[1,1,0,0,1,0,1],[0,0,0,0,1,1,1],[1,1,1,1,1,0,1],[1,1,0,0,0,0,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,1],[0,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,0,0,0,0,1],[0,0,1,1,0,0,1],[0,0,0,0,0,1,1],[0,0,0,0,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,1,1,0],[1,0,0,0,1,0,0],[1,0,1,0,0,1,0],[1,1,1,0,0,1,0],[0,0,0,1,1,1,0],[0,0,0,1,1,1,0],[0,1,0,0,0,0,0],[0,0,1,0,1,0,0],[0,0,1,1,1,0,0],[0,1,1,0,1,1,0],[1,1,0,0,0,0,0],[1,1,0,1,1,1,0],[0,0,1,0,0,0,0],[1,1,1,0,1,1,0],[0,0,1,0,1,0,1],[1,0,0,1,1,1,0]],Wp=[[1,0,1,2,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[2,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,1,0,0,0],[0,0,0,2,0,0,0,0,0,2],[0,0,0,0,0,0,0,2,0,0],[0,2,0,0,0,0,1,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,2,0,0,0],[0,0,0,0,1,1,1,1,0,1],[0,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,1,0,0],[1,0,0,0,0,0,0,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,0,0,0,2,0],[0,0,0,0,0,0,1,0,0,0]],Xp=[[0,0,1,0,0,1,1,0,0,1,0,0,2,0,0,1,0,0,1,0,0,2,0,0,0,0,0,0],[0,0,1,0,0,1,1,0,1,1,1,0,0,0,0,2,2,2,2,0,0,0,1,0,2,0,0,1],[0,0,1,1,0,0,0,0,1,1,0,0,0,2,2,0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,2,1,0],[0,1,0,1,0,0,1,0,1,0,1,2,0,0,0,0,0,0,0,2,2,2,0,1,0,0,1,1],[2,2,2,0,0,2,2,0,2,2,2,1,1,1,1,0,0,0,0,1,0,0,1,1,2,0,1,1],[2,0,0,1,0,0,0,2,0,0,0,2,2,2,2,0,0,0,0,0,0,0,1,2,1,0,0,0],[0,2,0,0,1,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,1,0,0],[0,2,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1,1,0,2,0,0,2,1],[2,0,2,2,2,0,1,1,1,1,1,0,2,0,0,0,0,0,2,1,0,0,2,0,0,1,0,0]],$p=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],xa={kind:Ip,lang:Op,vocab:Fp,H:Bp,e:kp,C:zp,K:Hp,Q:Gp,E:Vp,W1:Wp,W2:Xp,contexts:$p},qp=[6.746,4.806,1.835,1.216,.749,.749,4.241,.853,2.873,.477,1.41,1.528,2.542,1.216,1.216,1.516,1.922,1.922,4.734,1.753,1.102,.812,1.655,1.582,3.021,.892,1.346,1.335,3.7,2.278,.584,1.695,1.049,1.402,1.82,1.132,.958,1.312,1.041,1.731,1.393,1.241,1.795,2.916,2.203,2.203,1.632,1.926,1.926,1.789,1.363,.934,1.565,1.652,1.641,2.031,.981,2.165,2.165,1.78,1.506,.831,1.21,4.111,1.142,3.141,1.886,2.063,.444,1.841,1.197,1.511,1.511,3.258,1.063,2.215,.84,.408,1.204,.729,1.377,.958,1.689,.812,1.112,1.329,1.783,2.338,2.338,.289,1.306,.798,1.46,1.462,.831,1.363,1.407,2.522,2.522,1.86,1.457,1.457,1.115,1.197,1.197,1.473,1.742,1.866,2.083,2.083,1.57,.675,1.349,1.426,1.808,2.564,.453,1.835,1.455,1.045,1.776,1.3,1.312,2.337,.261,1.295,.749,1.139,1.172,.275,1.81,1.194,.871,.628,.849,1.377,1.332,1.194,1.194,1.833,1.452,1.62,1.62,1.61,1.219,1.188,.697,1.613,1.268,1.268,1.78,1.256,.858,1.657,1.596,2.573,.95,2.33,.812,1.733,1.045,.875,1.704,1.538,.359,1.57,.875,.326,1.746,1.262,1.358,1.639,1.204,1.768,1.785,.958,.993,1.639,1.47,1.03,.515,1.088,.905,1.213,1.204,.515,1.814,1.142,1.155,1.155,1.155,.359,1.332,.769,1.695,1.711,.84,1.023,1.295,1.253,1.47,1.312,1.823,2.222,2.222,1.673,1.872,1.872,.485,1.498,.875,.195,1.338,1.253,1.253,1.363,1.428,1.428,.686,.686,.597,1.68,1.139,.892,1.241,1.61,1.511,.84,1.412,1.82,.469,1.797,1.473,.389,.88,1.292,.469,1.142,.946,.739,1.496,1.541,.875,.954,.427,1.431,1.102,1.835,1.818,.871,.844,.744,1.533,1.48,.764,1.324,.723,.275,1.168,1.802,1.001,.862,1.159,.812,1.582,.551,.88,.918,1.241,.985,1.312,.578,.302,.564,1.418,1.034,.88,.408,.515,.23,.866,.88,1.259,1.059,.84,.798,.88,.261,.444,.453,.922,.723,.95,.38,1.056,.603,.564,1.056,1.056,.897,.485,.954,1.28,1.28,1.326,1.326,.68,.793,.769,.551,1.503,.954,.966,.38,.669,.669,.544,.844,.901,1.122,.289,.669,.858,.399,1.056,.985,.793,.584,.314,.93,.337,.897,.399,.918,.974,.418,.603,.444,1.088,.337,1.283,.477,.289,.508,.469,.337,.469,.723,.469,.485,.359,.537,.901,.64,.749,.523,.871,.23,.508,.634,.23,.337,1.197,1.188,.564,.93,.261,.789,.261,.544,.174,.774,.389,.369,.314,.5,.628,.485,.444,.616,.213,.23,.389,.408,.261,.261,.485,.571,.435,1.027,.469,.551,1.012,.337,.418,.326,.302,.408,.195,.95,.544,.213,.314,.461,.584,.261,.261,.246,.348,.38,.551,.23,.275,.337,.213,.261,.314,.348,.359,.302,.493,.246,.723,.326,.195,.195,.435,.469,.275,.123,.408,.246,.337,.326,.302,.151,.53,.275,.359,.5,.515,.359,.151,.289,.174,.174,.337,.348,.389,.461,.314,.246,.195,.289,.213,.246,.461,.246,.174,.348,.289,.337,.289,.289,.261,.289,.314,.174,.389,.289,.275,.289,.302,.348,.261,.195,.213,.246,.195,.174,.23,.23,.289,.174,.246,.213,.174,.23,.174,.123,.174,.213,.246,.151,.195,.151,.123,.151,.123],Yp="bard",jp=["crow","frog","fox","moth","child","ghost","monk","cat","owl","moon","wind","snow","rain","fire","star","bell","mist","leaf","hill","sea","road","field","roof","pond","temple","gray","pale","small","quiet","last","white","lost","sleeps","sings","waits","listens","calls","wanders","falls","burns","fades","drifts","rises","turns","rings","the","a","no","over","under","in","dreams","of",",","—","."],Kp=46,Zp=[9,9,10],Jp=4,Qp=[[[0,0,1,0,1,1,1,0,0],[1,1,1,0,0,1,0,0,1],[0,1,1,0,1,1,1,1,0],[1,1,0,0,0,1,1,0,1],[1,1,1,1,0,1,0,0,0],[1,0,1,0,1,1,1,0,0],[0,1,1,1,1,1,0,0,1],[1,1,1,0,1,1,0,0,0],[0,0,1,0,1,1,0,0,0],[0,0,1,1,0,1,0,1,1],[0,0,0,1,1,0,1,1,1],[0,0,1,1,0,0,1,1,1],[0,0,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,1],[0,1,0,0,0,1,1,1,1],[1,0,1,0,0,0,0,1,1],[0,1,1,0,1,0,0,1,1],[1,0,0,0,1,0,1,1,1],[1,1,0,1,0,0,1,0,1],[0,1,0,1,1,0,1,0,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,0,0,1,0,1],[1,1,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0],[1,1,0,1,0,0,0,1,0],[0,1,0,1,0,1,0,0,0],[0,0,0,0,1,1,1,1,0],[0,0,1,0,0,0,1,1,0],[0,1,1,1,0,0,0,0,0],[1,0,0,1,0,1,1,0,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[1,1,0,0,0,0,0,1,1],[0,1,0,0,0,1,0,1,0],[1,1,1,0,0,0,0,1,0],[1,0,1,1,0,0,0,1,1],[0,1,1,0,0,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,1,1,0,1,0,0,0,1],[0,0,0,1,0,0,0,0,0],[1,0,1,0,0,0,0,0,0],[0,0,1,1,0,0,0,0,0],[1,0,1,1,0,0,1,0,0],[1,1,0,1,0,0,1,0,0],[0,1,0,1,0,0,1,1,0],[0,1,1,0,0,1,1,1,0],[0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,1,1],[1,0,0,1,1,0,1,1,0],[1,1,0,1,1,0,1,1,1],[1,1,0,1,1,0,0,1,0]],[[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,0,1,1,1,1,0,1,1],[0,1,0,0,1,0,1,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,1,1,1,0,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[1,1,1,0,0,1,0,0,1],[1,1,0,0,1,1,1,0,0],[0,1,1,0,1,1,1,1,1],[1,0,1,1,0,1,0,0,0],[1,0,1,0,0,1,1,1,0],[1,1,0,0,1,1,0,1,1],[0,1,1,1,0,1,0,1,1],[0,0,0,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,0,0,1,1,0,0],[0,0,0,1,1,1,0,1,0],[0,0,0,0,0,1,1,0,1],[1,0,0,1,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0],[0,1,1,0,0,0,1,0,0],[1,0,1,0,0,1,0,0,1],[1,1,1,0,0,0,0,1,0],[0,0,1,1,0,1,0,0,0],[1,0,0,0,0,1,1,0,1],[1,0,0,1,0,1,0,1,1],[0,0,1,1,0,1,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,1,0,1,0,0,0,1],[1,0,0,0,1,0,0,1,1],[0,0,0,1,1,1,0,0,1],[0,1,1,1,0,1,0,1,0],[1,1,0,1,1,0,0,0,0],[1,0,1,1,0,1,1,0,0],[0,1,0,1,0,0,1,1,0],[0,0,1,0,1,0,1,1,0],[0,1,1,0,0,0,0,1,0]],[[0,0,1,1,0,0,0,0,0,0],[0,0,0,1,1,0,1,0,0,0],[1,0,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,1,0],[1,0,0,0,1,0,0,0,0,1],[0,0,1,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,0,0],[1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,0,0],[0,0,1,1,0,1,0,0,0,1],[0,1,0,1,1,0,0,0,0,0],[0,0,1,0,1,0,1,1,1,0],[1,1,1,0,0,0,1,0,0,0],[1,0,1,0,0,0,1,0,1,0],[1,0,0,0,0,0,0,1,0,1],[0,1,0,1,0,0,1,1,0,0],[1,0,1,0,1,1,0,0,0,0],[1,0,1,0,0,0,0,1,1,0],[1,0,0,0,0,1,1,0,0,1],[0,0,1,1,0,1,1,0,0,1],[0,0,0,1,0,0,0,1,1,0],[0,1,1,0,0,1,1,1,0,1],[0,0,1,0,0,0,0,1,1,0],[1,0,0,1,0,0,0,1,0,0],[0,0,1,1,0,1,0,0,1,1],[1,1,0,0,0,0,0,0,0,0],[1,0,1,1,0,1,0,0,1,0],[1,1,0,0,0,0,0,0,0,0],[0,0,1,0,1,0,0,1,0,1],[0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,1,1,0,1,1],[0,1,0,0,0,0,1,1,1,1],[0,0,1,1,0,1,0,1,0,1],[1,0,1,0,0,0,0,0,0,1],[1,0,1,1,1,0,1,0,0,1],[0,0,1,1,0,1,1,1,1,1],[1,0,1,0,0,0,1,0,0,0],[1,0,0,0,1,0,0,1,1,0],[0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,0,0,1],[0,0,1,0,1,1,0,0,0,0],[1,1,1,1,1,0,0,1,1,1],[0,0,0,0,1,1,0,0,1,0],[0,0,0,1,0,0,0,0,0,1],[0,0,0,1,0,0,0,0,0,1],[0,0,1,0,0,1,1,1,1,1],[0,1,0,1,0,0,1,0,0,0],[1,0,0,0,1,0,0,0,0,1],[1,1,0,1,1,0,0,0,1,0],[1,0,1,0,0,1,0,1,0,0],[1,1,1,1,1,1,0,0,1,0],[0,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,0,1,1,1,0],[0,0,0,0,1,0,0,0,1,0],[0,0,0,0,0,0,0,0,0,0]]],tm=[[1,1,0,1,0,0,1,0,1,0,0,1,0,0,0,1,1,0,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,1,0,1,0,1,1],[1,1,0,1,0,0,0,1,1,0,1,1,0,1,0,1,1,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,1,1],[1,0,0,1,1,0,0,1,1,1,0,1,0,0,1,0,1,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0,0,1,0],[1,1,0,1,0,1,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0],[1,1,1,0,0,0,0,1,1,0,0,1,0,1,1,1,1,1,0,0,1,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0,1,1,0,0],[1,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,1,1,0,0,1,0,0,0,1,0,1],[1,0,1,1,0,0,0,0,0,1,1,0,1,0,0,1,1,0,0,1,1,0,1,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1],[1,1,1,0,1,0,1,0,0,0,0,0,0,1,1,1,0,1,1,0,0,1,1,1,1,1,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,1,1,0,1,1],[0,1,0,0,1,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1,1,1,1,0,1,0,0,0,1,1],[0,1,0,0,1,1,1,1,0,1,0,0,1,1,0,1,0,1,1,0,1,1,0,0,0,1,1,1,0,0,1,0,1,1,1,0,1,0,1,1,0,0,1,0,0,1],[0,1,0,1,1,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,1,1,1,1,0,0,1,0,1,0,0,0,0,1],[0,0,0,0,0,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,1,1,0,0],[0,1,0,1,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,1,0,1,1,0,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,1],[0,0,0,0,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,0,1,0,0,0,1,1,0,0,0,0,1,1,1,0,1,1,1,0,0,0,0,1,0,0],[0,1,0,1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,0,0,0,1,1,1,0,0,1,0,1,1,1,1,0,0,0,1,1,1,0,1,0,1,0,1,0,0],[0,0,0,0,1,1,0,0,0,1,1,0,0,1,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,1,0,0,0,0,1,0,0,0,1,1,0,1,1,0,0,0],[1,0,1,0,1,1,0,0,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,0,1,0,0,1,1,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0],[1,0,0,1,0,1,0,1,0,1,1,1,0,0,0,1,0,1,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0,1,0,1,1,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,0,1,1,1,0,0,0,1],[0,1,0,0,1,0,0,1,1,1,0,0,1,0,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,1],[0,1,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,1,1,0,0,1,1,0,0,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0],[0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,1,1,0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0],[1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,1,1,0,0,1,1]],em=[4,7,2,5,4,4,4,4,4,8,4,5,3,5,3,4,3,5,3,3,121,5,43,3,5,4,4,12,4,4,4,3,4,4,4,4,4,4,6,5,3,4,5,3,3,5],nm=[[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,1,1,0,1,0,1,1,1,1,1,1,0,0,0,1,1,1,1,1,0],[0,1,0,1,1,1,0,0,0,1,1,0,1,0,1,0,1,0,1,1,1,0,0,0,1,1,0,1,1,0,1,1,1,0,0,0,0,1,0,0,1,1,1,0,0,1,1,1,1,0,1,1,0,0,1,1],[1,0,1,0,0,0,1,0,0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1],[1,0,1,1,0,1,1,1,1,0,1,0,1,1,1,1,0,1,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,1,1,0,0,1,1,0,0,1,0,0,0,1,1,1,0,1,0,1,0,0,1,1],[0,0,1,0,0,0,1,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,1,0,1,0,1,1,1,1],[0,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,1,0,1,1,0,1,1],[1,1,0,1,1,1,0,1,1,1,1,0,0,1,1,1,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,0,1,1],[0,1,0,0,0,0,0,0,0,1,0,0,1,0,1,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,0],[0,1,0,0,0,1,1,0,0,0,0,1,0,1,1,0,0,0,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,1,0,1,0,1,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0,1,1,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,1,1,0,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0],[0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,0,1,0,0,1,1,1,0,0,0,0,1],[0,0,0,0,0,0,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,1,0,1,1,1,1,0,0,1,0,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,1],[0,0,1,1,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,1,1,1,1,1,0,0,0,0,1,0,1,0],[0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,0,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1],[1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,0,0,1,1,0,1,0,1,0,1,0,0,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1],[0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,1,0,0,0,0,1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,1,0,1,1,1,0,1,1,1,1],[0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0],[1,1,0,1,1,1,0,1,1,0,0,0,1,1,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,1,1,0,1,1,0,0,0,1,0,0,1,1,0,0,1,0],[0,1,1,0,1,0,0,0,1,0,0,1,0,1,0,0,0,1,1,0,1,1,0,1,1,0,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,1,0,1,1,1,0,1],[0,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,0,0,1,1,0,1,0,1,0,0,1,1,1,0,0,0,0,1,1,1,0,0,1,0,1,0,1,0,1,0,0,1,0,1,0,1,1,1,1],[1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,0,0,1,1,0,0,1],[1,0,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,1,0,1,0,1,0,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,0,1,0,0,1,1,0,0,0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,1,0,1],[1,1,0,1,0,0,0,0,0,1,0,1,1,1,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,0,1,1,1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,1,0,0,1,1,1,1,1,1,1,0,1,1,0,0,1,1,1,0,0,0,1,0,1,0,1,0,1,1,0,0,1,0,0,1,1,0,1,0,1,1,0,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,1,0,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1],[1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,1,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,1,0,1,0,0,0,1,1,0,1,0],[1,0,1,1,0,1,0,0,1,1,1,0,1,1,1,1,1,1,0,0,0,0,1,0,0,1,1,0,1,1,1,0,1,1,1,1,0,0,1,0,0,0,0,0,1,1,1,1,0,0,0,1,1,0,1,0],[0,1,0,1,1,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,1,0,1,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1],[0,0,0,1,0,0,0,1,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,0,0,1,1,1,1,0,1,0,1,1,0,1,0,0,1,1,0,1,0,0,0,1,0,0,1,1,1,0,1,1,1,0,0,1,0,1,0,1,0,1,0,1,1,0,1,1,0,0],[1,0,0,0,0,0,0,0,0,1,1,0,1,1,1,1,0,1,0,0,0,0,1,0,0,0,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1,1],[0,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,1,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,0,1,1,0],[1,0,0,1,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,1,1],[1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,1,1,0,1,0,1,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,0,1,1,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,1,1,1,1,0,0,0,1,0,1,0,0,0,1,1,1],[0,0,1,1,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,1],[0,0,1,0,1,0,0,1,0,0,0,0,1,1,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,1,1,0,0,0,0,0,1,0,1,0,0,1,0,1,1,0,1,1,0,1,0,1,0,1],[0,1,0,0,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,1,0,1,0,1,1,0,1,0,0,0,1,0,0,1,0,1,1,1,1,1,1,0,0,0,1],[0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,0,0],[1,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,0,1,1,0,0,1,1,0,0,0,1,1,1,1,1,0,1,1,0,0,0,0],[0,1,0,0,0,0,0,0,1,0,1,0,0,1,0,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,0,0,1,1,0,0,1,1,1,0,0,1,0,1,0,1],[0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,1],[0,1,0,1,0,0,0,0,1,1,0,1,1,1,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,1,1,1,0,0,1],[0,0,0,1,0,0,1,0,0,0,0,1,0,1,1,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,1,1,0,0,0,1,1,1,1,1,0,0,1,1,1,0,1,1,1,1,0,1,0,0,1,1],[0,0,1,1,0,1,0,1,0,0,1,1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,1,0,0,0,0,1],[0,0,0,0,1,1,0,0,0,1,0,1,1,0,1,0,0,0,1,1,0,1,1,0,0,1,0,1,0,0,0,0,1,1,0,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,0,1,1,0,0,1]],im=[6,7,6,6,6,6,7,7,6,5,3,6,3,7,5,2,5,1,5,5,7,6,6,5,4,9,9,10,9,9,9,10,3,3,3,4,5,2,4,3,4,1,4,1,5,2,3,1,6,6,7,2,2,6,2,2],sm=[3,3,3,3,3,3,3,1,3,0,0,1,0,0,0,0,0,0,1,2,2,2,2,0,0,3,1,3,1,0,0,0,1,1,1,2,1,0,2,1,2,2,1,2,1,1,1,2,0,2,2,2,0,0,1,3,2],rm=[0,4,4,0,1,4,4,3,0,4,4,4,4,4,4,4,4,4,0,3,4,4,4,0,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,4,4,4,4,4,4,3,4,4,4,4,4,4,0,3,4,4,4],am={"0.0":{perfect:1,distinct:.932},"0.1":{perfect:.863,distinct:.975,recall:.03,grammar:.052,sense:.044},"0.2":{perfect:.795,distinct:.978,recall:.036,grammar:.092,sense:.068}},om=[[[56,56,56],[45,46]],[[45,56,56],[25,26,27,28,29,30,31]],[[30,45,56],[2,3,5,7]],[[7,30,56],[32,34,35]],[[32,7,30],[53]],[[53,32,56],[48,49,50]],[[48,53,56],[45]],[[45,48,56],[20,22]],[[20,45,56],[45,46,47]],[[45,20,56],[10,12,17]],[[17,45,56],[38,41,43]],[[43,17,56],[54]],[[54,43,56],[45]],[[45,54,56],[7]],[[7,45,56],[32,34,35,51]],[[51,7,56],[52]],[[52,51,17],[17]],[[17,52,56],[55]],[[46,56,56],[25,26,27,28,29,30,31]],[[25,46,56],[0,1,6,7,8]],[[0,25,56],[34,36]],[[34,0,56],[53]],[[53,34,0],[48,50]],[[45,48,0],[20,21]],[[21,45,56],[45,46,47]],[[45,21,0],[11,13,16]],[[11,45,56],[38,41]],[[38,11,56],[54]],[[54,38,56],[45]],[[45,54,0],[0]],[[0,45,48],[34,36,51]],[[51,0,56],[52]],[[52,51,48],[11]],[[11,52,56],[55]],[[28,46,56],[1,2,4,6,8]],[[6,28,56],[33,34,35]],[[35,6,56],[53]],[[53,35,6],[48,49,50]],[[45,48,6],[18]],[[18,45,48],[45,46,47]],[[47,18,56],[9,10,13,14]],[[13,47,56],[39,40]],[[40,13,56],[54]],[[54,40,56],[45]],[[45,54,6],[6]],[[6,45,56],[33,34,35,51]],[[51,6,56],[52]],[[52,51,13],[13]],[[13,52,56],[55]],[[29,46,56],[0,2,6]],[[0,29,29],[34,36]],[[36,0,29],[53]],[[53,36,0],[48,50]],[[47,20,56],[10,12,17]],[[10,47,56],[38,43]],[[43,10,56],[54]],[[0,45,10],[34,36,51]],[[52,51,10],[10]],[[10,52,56],[55]],[[29,45,56],[0,2,6]],[[6,29,56],[33,34,35]],[[33,6,29],[53]],[[53,33,6],[48,49,50]],[[50,53,56],[45]],[[45,50,6],[24]],[[24,45,56],[45,46,47]],[[47,24,56],[10,15,17]],[[38,10,56],[54]],[[35,6,10],[55]],[[28,45,56],[1,2,4,6,8]],[[8,28,56],[35,36]],[[36,8,56],[53]],[[53,36,8],[48,49,50]],[[49,53,56],[45]],[[45,49,8],[24]],[[45,54,8],[8]],[[8,45,10],[35,36,51]],[[36,8,10],[55]],[[2,28,56],[34,35,37]],[[35,2,56],[53]],[[53,35,2],[48,49,50]],[[45,49,2],[18]],[[18,45,53],[45,46,47]],[[45,18,2],[9,10,13,14]],[[9,45,56],[40,42]],[[42,9,56],[54]],[[54,42,56],[45]],[[45,54,2],[2]],[[2,45,56],[34,35,37,51]],[[35,2,9],[55]],[[5,30,56],[34,36,37]],[[34,5,30],[53]],[[53,34,5],[48,49,50]],[[45,48,5],[19,20]],[[45,20,5],[10,12,17]],[[12,45,56],[38,40]],[[38,12,56],[54]],[[45,54,5],[5]],[[5,45,56],[34,36,37,51]],[[51,5,56],[52]],[[52,51,12],[12]],[[12,52,56],[55]],[[1,28,56],[32,33,36]],[[32,1,56],[53]],[[53,32,1],[48,50]],[[45,48,1],[21,23]],[[46,21,56],[13]],[[13,46,56],[39,40]],[[45,54,1],[1]],[[1,45,56],[32,33,36,51]],[[51,1,56],[52]],[[34,2,56],[53]],[[53,34,2],[48,49,50]],[[46,18,56],[9,10,13,14]],[[39,13,56],[54]],[[54,39,56],[45]],[[34,2,13],[55]],[[31,45,56],[0,4,5]],[[0,31,31],[34,36]],[[34,0,31],[53]],[[47,21,56],[11,13,16]],[[11,47,56],[38,41]],[[41,11,56],[54]],[[54,41,56],[45]],[[34,0,48],[55]],[[45,50,2],[20,21]],[[45,21,2],[11,13,16]],[[16,45,56],[41,42]],[[41,16,56],[54]],[[34,2,16],[55]],[[27,45,56],[1,3,4,7]],[[7,27,27],[32,34,35]],[[34,7,56],[53]],[[53,34,27],[48,49,50]],[[45,48,27],[20,22]],[[12,47,56],[38,40]],[[40,12,56],[54]],[[45,54,27],[7]],[[7,45,27],[32,34,35,51]],[[26,46,56],[3,5,8]],[[8,26,56],[35,36]],[[35,8,56],[53]],[[53,35,8],[48,49,50]],[[45,50,8],[21,24]],[[16,47,56],[41,42]],[[42,16,56],[54]],[[8,45,16],[35,36,51]],[[51,8,56],[52]],[[52,51,16],[16]],[[16,52,56],[55]],[[30,46,56],[2,3,5,7]],[[3,30,30],[32,37]],[[37,3,30],[53]],[[53,37,3],[48,49,50]],[[45,49,3],[22,24]],[[22,45,56],[45,46,47]],[[45,22,3],[11,12,14]],[[45,54,3],[3]],[[3,45,12],[32,37,51]],[[51,3,56],[52]],[[23,45,48],[45,46,47]],[[46,23,56],[9,17]],[[17,46,56],[38,41,43]],[[41,17,56],[54]],[[36,1,17],[55]],[[45,49,6],[18,24]],[[45,18,6],[9,10,13,14]],[[35,6,9],[55]],[[27,46,56],[1,3,4,7]],[[3,27,56],[32,37]],[[32,3,56],[53]],[[53,32,3],[48,49,50]],[[45,50,3],[24]],[[46,24,56],[10,15,17]],[[10,46,56],[38,43]],[[3,45,10],[32,37,51]],[[34,0,29],[53]],[[45,50,0],[20,21]],[[17,47,56],[38,41,43]],[[0,45,17],[34,36,51]],[[34,0,17],[55]],[[45,48,8],[21]],[[45,21,8],[11,13,16]],[[13,45,56],[39,40]],[[8,45,13],[35,36,51]],[[36,8,13],[55]],[[26,45,56],[3,5,8]],[[1,25,56],[32,33,36]],[[33,1,56],[53]],[[53,33,1],[48,50]],[[9,46,56],[40,42]],[[33,1,9],[55]],[[2,30,56],[34,35,37]],[[35,2,30],[53]],[[45,48,2],[18,20,21]],[[51,2,56],[52]],[[4,27,46],[32,33,35]],[[35,4,56],[53]],[[53,35,4],[48,49,50]],[[45,49,4],[18,22]],[[47,22,56],[11,12,14]],[[14,47,56],[38,39]],[[38,14,56],[54]],[[45,54,4],[4]],[[4,45,45],[32,33,35,51]],[[51,4,56],[52]],[[52,51,14],[14]],[[14,52,56],[55]],[[37,3,10],[55]],[[2,29,56],[34,35,37]],[[34,2,29],[53]],[[37,2,48],[55]],[[1,27,56],[32,33,36]],[[36,1,56],[53]],[[53,36,1],[48,50]],[[40,9,56],[54]],[[52,51,9],[9]],[[9,52,56],[55]],[[35,7,30],[53]],[[53,35,56],[48,49,50]],[[45,50,56],[20]],[[46,20,56],[10,17]],[[4,28,28],[32,33,35]],[[33,4,56],[53]],[[53,33,4],[48,49,50]],[[45,48,4],[18,19,22]],[[5,26,56],[34,36,37]],[[36,5,56],[53]],[[53,36,5],[48,49,50]],[[45,50,5],[19,20,24]],[[34,5,10],[55]],[[25,45,56],[0,1,6,7,8]],[[45,50,1],[21,23]],[[33,1,13],[55]],[[34,6,29],[53]],[[53,34,6],[48,49,50]],[[33,6,10],[55]],[[6,25,56],[33,34,35]],[[34,6,56],[53]],[[37,5,30],[53]],[[53,37,5],[48,49,50]],[[5,31,56],[34,36,37]],[[36,5,31],[53]],[[45,49,5],[24]],[[36,5,17],[55]],[[19,45,5],[45,46,47]],[[46,19,56],[9,14]],[[14,46,56],[38,39]],[[39,14,56],[54]],[[34,5,31],[53]],[[45,19,5],[9,14,16]],[[36,0,56],[53]],[[38,17,56],[54]],[[46,22,56],[14]],[[37,2,30],[53]],[[53,37,2],[48,49,50]],[[45,20,2],[10,12,17]],[[34,2,12],[55]],[[8,25,56],[35,36]],[[31,46,56],[0,4,5]],[[4,31,46],[32,33,35]],[[33,4,31],[53]],[[0,45,13],[34,36,51]],[[45,24,5],[10,15,17]],[[10,45,56],[38,43]],[[37,5,10],[55]],[[35,2,29],[53]],[[37,5,56],[53]],[[14,45,56],[38,39]],[[32,4,56],[53]],[[53,32,4],[48,49,50]],[[8,45,53],[35,36,51]],[[36,8,53],[55]],[[35,8,13],[55]],[[37,3,56],[53]],[[23,45,53],[45,46,47]],[[47,23,56],[9,12,17]],[[32,1,17],[55]],[[8,45,48],[35,36,51]],[[35,8,48],[55]],[[32,4,31],[53]],[[45,50,4],[19]],[[19,45,4],[45,46,47]],[[4,31,45],[32,33,35]],[[37,2,29],[53]],[[0,45,16],[34,36,51]],[[33,6,56],[53]],[[35,4,10],[55]],[[36,1,13],[55]],[[35,8,10],[55]],[[37,5,31],[53]],[[0,45,12],[34,36,51]],[[45,20,0],[10,12,17]],[[36,0,12],[55]],[[7,25,25],[32,34,35]],[[53,34,25],[48,49,50]],[[45,49,25],[22]],[[45,54,25],[7]],[[7,45,25],[32,34,35,51]],[[8,45,17],[35,36,51]],[[35,8,17],[55]],[[15,46,56],[40,44]],[[44,15,56],[54]],[[54,44,56],[45]],[[52,51,15],[15]],[[15,52,56],[55]],[[37,2,56],[53]],[[35,4,31],[53]],[[45,22,4],[11,12,14]],[[33,4,14],[55]],[[3,26,56],[32,37]],[[45,24,3],[10,15,17]],[[3,45,17],[32,37,51]],[[36,0,16],[55]],[[34,7,30],[53]],[[53,34,56],[48,49,50]],[[36,5,10],[55]],[[45,24,8],[10,15,17]],[[4,27,45],[32,33,35]],[[15,47,56],[40,44]],[[34,5,15],[55]],[[45,18,4],[9,10,13,14]],[[34,5,56],[53]],[[37,2,10],[55]],[[15,45,56],[40,44]],[[35,7,56],[53]],[[53,35,27],[48,49,50]],[[45,50,27],[20]],[[32,7,17],[55]],[[8,45,15],[35,36,51]],[[33,6,13],[55]],[[35,6,29],[53]],[[32,3,10],[55]],[[32,3,30],[53]],[[3,45,15],[32,37,51]],[[33,6,15],[55]],[[45,49,27],[22]],[[32,7,14],[55]],[[47,19,56],[9,14,16]],[[36,5,14],[55]],[[40,15,56],[54]],[[35,8,15],[55]],[[35,7,10],[55]],[[37,3,17],[55]],[[32,3,15],[55]],[[33,6,14],[55]],[[36,8,15],[55]],[[45,19,4],[9,14,16]],[[34,6,10],[55]],[[45,50,25],[20]],[[32,7,12],[55]],[[34,0,13],[55]],[[32,7,56],[53]],[[53,32,25],[48,49,50]],[[45,48,25],[20,22]],[[45,22,25],[11,12,14]],[[45,21,1],[11,13,16]],[[32,1,16],[55]],[[36,0,13],[55]],[[53,32,27],[48,49,50]],[[34,7,17],[55]],[[35,8,16],[55]],[[45,48,3],[22]],[[3,45,14],[32,37,51]],[[0,45,53],[34,36,51]],[[52,51,53],[11]],[[35,8,53],[55]],[[45,23,1],[9,12,17]],[[36,1,12],[55]],[[34,0,10],[55]],[[34,2,48],[55]],[[34,2,30],[53]],[[35,2,14],[55]],[[33,4,9],[55]],[[37,2,17],[55]],[[34,5,17],[55]],[[45,49,56],[22]],[[34,7,14],[55]],[[36,8,17],[55]],[[32,4,14],[55]],[[35,4,12],[55]],[[34,6,13],[55]],[[35,2,17],[55]],[[32,3,12],[55]],[[36,0,53],[55]],[[37,5,12],[55]],[[32,3,17],[55]],[[37,3,14],[55]],[[45,20,27],[10,12,17]],[[9,47,56],[40,42]],[[32,1,13],[55]],[[32,3,14],[55]],[[36,0,31],[53]],[[33,6,9],[55]],[[37,3,15],[55]],[[34,0,16],[55]],[[36,1,9],[55]],[[45,20,25],[10,12,17]],[[35,4,16],[55]],[[45,24,6],[10,15,17]],[[3,45,53],[32,37,51]],[[37,3,53],[55]],[[35,4,9],[55]],[[36,0,10],[55]],[[53,35,25],[48,49,50]],[[36,0,48],[55]],[[33,4,12],[55]],[[35,2,16],[55]],[[34,0,12],[55]],[[35,7,12],[55]],[[35,4,14],[55]],[[35,2,53],[55]],[[34,2,14],[55]],[[37,5,9],[55]],[[35,7,53],[55]],[[33,1,12],[55]],[[37,5,14],[55]],[[34,6,17],[55]],[[33,1,17],[55]],[[34,2,17],[55]],[[37,5,17],[55]],[[37,2,16],[55]],[[36,5,30],[53]],[[34,5,14],[55]],[[35,7,48],[55]],[[32,1,12],[55]],[[36,0,17],[55]],[[45,22,56],[11,12,14]],[[35,6,13],[55]],[[32,7,48],[55]],[[35,2,10],[55]],[[36,8,48],[55]],[[34,6,15],[55]],[[35,6,14],[55]],[[34,6,9],[55]],[[32,1,53],[55]],[[45,22,27],[11,12,14]],[[35,6,17],[55]],[[35,6,15],[55]],[[35,2,13],[55]],[[3,45,48],[32,37,51]],[[32,4,9],[55]],[[33,4,53],[55]],[[34,2,9],[55]],[[35,4,48],[55]],[[37,2,53],[55]],[[32,1,9],[55]],[[37,3,12],[55]],[[34,2,10],[55]],[[35,7,14],[55]],[[36,5,12],[55]],[[32,7,10],[55]],[[34,7,53],[55]],[[36,5,16],[55]],[[33,4,13],[55]],[[33,1,16],[55]],[[37,2,13],[55]],[[34,5,12],[55]],[[32,4,12],[55]],[[33,6,17],[55]],[[34,5,9],[55]],[[34,7,12],[55]],[[35,4,13],[55]],[[32,4,10],[55]],[[35,7,17],[55]],[[34,0,53],[55]],[[36,5,15],[55]],[[32,1,48],[55]],[[36,5,9],[55]],[[32,3,53],[55]],[[34,5,16],[55]],[[36,8,16],[55]],[[37,5,16],[55]],[[34,7,10],[55]],[[33,4,10],[55]],[[33,4,16],[55]],[[32,4,13],[55]],[[37,2,9],[55]],[[35,2,12],[55]],[[32,4,16],[55]],[[32,7,53],[55]],[[37,2,14],[55]],[[37,5,15],[55]],[[34,2,53],[55]],[[33,1,53],[55]],[[32,3,48],[55]],[[37,2,12],[55]],[[37,3,48],[55]],[[35,4,53],[55]],[[34,7,48],[55]],[[33,4,48],[55]],[[34,6,14],[55]],[[36,1,16],[55]],[[36,1,48],[55]],[[36,1,53],[55]],[[35,2,48],[55]],[[32,4,48],[55]],[[33,1,48],[55]],[[32,4,53],[55]]],lm={cw:qp,lang:Yp,vocab:jp,H:Kp,e:Zp,C:Jp,E:Qp,W1:tm,th:em,W2:nm,c:im,K:sm,Q:rm,report:am,contexts:om},cm="tiny",hm=["moon","fox","sings","."],um=4,dm=4,fm=[0,0,1,3],pm=[4,4,4,4,4],mm=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],gm=[2,2,2],_m=[[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]]],vm=[2,1,1,2],xm=[[1,1,1,1],[1,1,1,1],[0,0,0,0],[0,1,0,0],[0,0,0,1],[0,1,1,1]],Mm=[[1,0,0,1],[0,0,1,1],[0,0,1,1],[0,1,0,1],[0,0,1,1],[0,1,1,1]],ym=[2,2,1,0],sa={lang:cm,vocab:hm,H:um,C:dm,K:fm,Q:pm,contexts:mm,e:gm,E:_m,th:vm,W1:xm,W2:Mm,c:ym},Sm="tiny",Em="lock",bm=["moon","fox","sings","."],Tm=4,wm=4,Am=[0,0,1,3],Rm=[4,4,4,4,4],Cm=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],Lm=2,Pm=[[0,1],[1,0],[1,1],[0,0],[0,0]],Dm=[[2,1,2,1],[0,1,2,2],[1,0,0,0],[0,0,0,0],[0,0,0,0],[1,1,0,1]],Um=[[1,0,0,0],[0,2,1,0],[0,0,1,2],[1,0,0,0]],Nn={lang:Sm,kind:Em,vocab:bm,H:Tm,C:wm,K:Am,Q:Rm,contexts:Cm,e:Lm,E:Pm,W1:Dm,W2:Um},Nm="lock",Im="voice-gloomy",Om="gloomy",Fm=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],Bm=20,km=9,zm=4,Hm=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],Gm=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],Vm=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],Wm=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],Xm=[[0,1,0,0,1,0,1,2,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,0,1,0,0,0,0,2,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,1,0,0,0,0,0,0,2,2],[0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,1,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0],[0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,2,2,0,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,1,1,0,0,0,0],[0,2,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,2,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,1,0,0,0],[2,0,1,2,0,1,0,0,2,2,2,0,0,0,0,1,1,1,1,1,1,0,1,0,1,0,0,0],[1,0,1,0,0,1,0,1,2,2,2,1,1,1,1,1,1,1,1,1,2,2,2,2,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,0,0,0,0,0],[1,0,2,2,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0]],$m=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],qm=[[[28,28,28],[0]],[[0,28,28],[8,9,10]],[[9,0,28],[15,16,17,19]],[[16,9,28],[23]],[[23,16,28],[26]],[[26,23,28],[2]],[[2,26,28],[3,11,12,13,14]],[[3,2,16],[20,22]],[[20,3,3],[7]],[[7,20,28],[26]],[[26,7,3],[0]],[[0,26,16],[8,9,10]],[[8,0,3],[12,14]],[[12,8,3],[21]],[[21,12,12],[26]],[[26,21,12],[5]],[[5,26,28],[0]],[[0,5,16],[16]],[[16,0,12],[23]],[[23,16,12],[27]],[[14,8,3],[21,22]],[[22,14,14],[26]],[[26,22,14],[5]],[[16,0,14],[23]],[[23,16,14],[27]],[[21,14,14],[26]],[[26,21,14],[5]],[[10,0,3],[11,13]],[[13,10,3],[21,23]],[[23,13,13],[26]],[[26,23,13],[5]],[[16,0,13],[23]],[[23,16,13],[27]],[[21,13,13],[26]],[[26,21,13],[5]],[[11,10,3],[21]],[[21,11,11],[26]],[[26,21,11],[5]],[[16,0,11],[23]],[[23,16,11],[27]],[[9,0,3],[11,14]],[[11,9,3],[21]],[[14,9,3],[21,22]],[[22,3,3],[7]],[[7,22,28],[26]],[[11,2,28],[20]],[[20,11,11],[7]],[[26,7,11],[0]],[[8,0,11],[12,14]],[[12,8,11],[21,24]],[[24,12,12],[26]],[[26,24,12],[5]],[[14,8,11],[21,22]],[[10,0,11],[11,13]],[[13,10,11],[21,23]],[[11,10,11],[21]],[[9,0,11],[11,14]],[[11,9,11],[21]],[[14,9,11],[21,22]],[[12,2,28],[20]],[[20,12,12],[7]],[[26,7,12],[0]],[[8,0,12],[12,14]],[[12,8,12],[21]],[[14,8,12],[21,22]],[[10,0,12],[11,13]],[[13,10,12],[21,23]],[[11,10,12],[21]],[[9,0,12],[11,14]],[[11,9,12],[21]],[[14,9,12],[21,22]],[[13,2,28],[20]],[[20,13,13],[7]],[[26,7,13],[0]],[[8,0,13],[12,14]],[[12,8,13],[21,24]],[[14,8,13],[21,22]],[[10,0,13],[11,13]],[[13,10,13],[21,23]],[[11,10,13],[21,24]],[[24,11,11],[26]],[[26,24,11],[5]],[[9,0,13],[11,14]],[[11,9,13],[21,24]],[[14,9,13],[21,22]],[[14,2,28],[20]],[[20,14,14],[7]],[[26,7,14],[0]],[[8,0,14],[12,14]],[[12,8,14],[21]],[[14,8,14],[21,22]],[[10,0,14],[11,13]],[[13,10,14],[21,23]],[[11,10,14],[21]],[[9,0,14],[11,14]],[[11,9,14],[21]],[[14,9,14],[21,22]],[[10,0,28],[15,16,17,18]],[[16,10,28],[23]],[[17,9,28],[23]],[[23,17,28],[26]],[[3,2,17],[20,22]],[[0,26,17],[8,9,10]],[[0,5,17],[17]],[[17,0,12],[23]],[[23,17,12],[27]],[[17,0,14],[23]],[[23,17,14],[27]],[[17,0,13],[23]],[[23,17,13],[27]],[[17,0,11],[23]],[[23,17,11],[27]],[[17,10,28],[23]],[[8,0,28],[15,18,19]],[[15,8,28],[22]],[[22,15,28],[26]],[[26,22,28],[2]],[[3,2,15],[20]],[[0,26,15],[8,9,10]],[[0,5,15],[15]],[[15,0,12],[22,23]],[[22,15,12],[27]],[[23,15,12],[27]],[[15,0,14],[22,23]],[[22,15,14],[27]],[[23,15,14],[27]],[[15,0,13],[22,23]],[[22,15,13],[27]],[[23,15,13],[27]],[[15,0,11],[22,23]],[[22,15,11],[27]],[[23,15,11],[27]],[[15,9,28],[22]],[[15,10,28],[23]],[[23,15,28],[26]],[[18,8,28],[22]],[[22,18,28],[26]],[[3,2,18],[20]],[[0,26,18],[8,9,10]],[[0,5,18],[18]],[[18,0,12],[22]],[[22,18,12],[27]],[[18,0,14],[22]],[[22,18,14],[27]],[[18,0,13],[22]],[[22,18,13],[27]],[[18,0,11],[22]],[[22,18,11],[27]],[[18,10,28],[22]],[[19,9,28],[22]],[[22,19,28],[26]],[[3,2,19],[20,24]],[[0,26,19],[8,9,10]],[[0,5,19],[19]],[[19,0,12],[22]],[[22,19,12],[27]],[[19,0,14],[22]],[[22,19,14],[27]],[[19,0,13],[22]],[[22,19,13],[27]],[[19,0,11],[22]],[[22,19,11],[27]],[[24,3,3],[7]],[[7,24,28],[26]],[[19,8,28],[22]]],Ym={kind:Nm,lang:Im,voice:Om,vocab:Fm,H:Bm,e:km,C:zm,K:Hm,Q:Gm,E:Vm,W1:Wm,W2:Xm,teeth:$m,contexts:qm},jm="lock",Km="voice-silly",Zm="silly",Jm=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],Qm=20,t2=9,e2=4,n2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],i2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],s2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],r2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],a2=[[0,0,0,0,2,2,1,2,2,0,0,1,1,0,1,1,1,1,1,1,0,0,0,2,0,0,2,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,1,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,2,0,0,0,2,0,0,0],[2,2,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,1,1,2,2,2,0,2,2,0,0],[0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,1,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,0,0,0,1,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,0,0,0,0,1,1],[0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,2,2,1,0],[1,1,0,1,0,0,0,0,0,1,1,1,1,1,1,0,2,0,0,0,1,1,1,0,1,1,0,2],[0,1,0,0,0,2,0,0,2,0,0,1,1,0,0,0,0,1,1,1,0,0,0,2,0,0,0,0],[0,0,0,1,2,0,0,1,0,2,2,0,0,0,0,2,2,2,0,0,0,2,0,0,0,2,0,0],[1,0,1,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,2,2,0,0,2,0,1],[0,1,2,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,0,1,1,0,0,0,0,0]],o2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],l2=[[[28,28,28],[6]],[[6,28,28],[20,21,22,24,25]],[[20,6,28],[4]],[[4,20,28],[0]],[[0,4,28],[15,16,17,18,19]],[[15,0,28],[26]],[[26,15,28],[1]],[[1,26,28],[9,10,11,12,13,14]],[[11,1,28],[26]],[[26,11,11],[6]],[[6,26,20],[20,24]],[[20,6,11],[7]],[[7,20,28],[26]],[[26,7,11],[0,2]],[[0,26,15],[15]],[[15,0,11],[27]],[[2,26,11],[3]],[[3,2,15],[27]],[[24,6,11],[1]],[[1,24,11],[11]],[[11,1,11],[7]],[[7,11,28],[26]],[[10,1,28],[11,12,13,14]],[[11,10,28],[26]],[[9,1,28],[11,12,14]],[[11,9,28],[26]],[[12,1,28],[26]],[[26,12,12],[6]],[[20,6,12],[7]],[[26,7,12],[0,2]],[[15,0,12],[27]],[[2,26,12],[3]],[[24,6,12],[1]],[[1,24,12],[12]],[[12,1,12],[7]],[[7,12,28],[26]],[[12,10,28],[26]],[[12,9,28],[26]],[[13,1,28],[26]],[[26,13,13],[6]],[[20,6,13],[7]],[[26,7,13],[0,2]],[[15,0,13],[27]],[[2,26,13],[3]],[[24,6,13],[1]],[[1,24,13],[13]],[[13,1,13],[7]],[[7,13,28],[26]],[[13,10,28],[26]],[[14,1,28],[26]],[[26,14,14],[6]],[[20,6,14],[7]],[[26,7,14],[0,2]],[[15,0,14],[27]],[[2,26,14],[3]],[[24,6,14],[1]],[[1,24,14],[14]],[[14,1,14],[7]],[[7,14,28],[26]],[[14,10,28],[26]],[[14,9,28],[26]],[[16,0,28],[26]],[[26,16,28],[1]],[[0,26,16],[16]],[[16,0,11],[27]],[[3,2,16],[27]],[[16,0,12],[27]],[[16,0,13],[27]],[[16,0,14],[27]],[[17,0,28],[26]],[[26,17,28],[1]],[[0,26,17],[17]],[[17,0,11],[27]],[[3,2,17],[27]],[[17,0,12],[27]],[[17,0,13],[27]],[[17,0,14],[27]],[[18,0,28],[26]],[[26,18,28],[1]],[[0,26,18],[18]],[[18,0,11],[27]],[[3,2,18],[27]],[[18,0,12],[27]],[[18,0,13],[27]],[[18,0,14],[27]],[[19,0,28],[26]],[[26,19,28],[1]],[[0,26,19],[19]],[[19,0,11],[27]],[[3,2,19],[27]],[[19,0,12],[27]],[[19,0,13],[27]],[[19,0,14],[27]],[[21,6,28],[4]],[[4,21,28],[0]],[[6,26,21],[21,25]],[[21,6,11],[7]],[[7,21,28],[26]],[[25,6,11],[1]],[[1,25,11],[11]],[[21,6,12],[7]],[[25,6,12],[1]],[[1,25,12],[12]],[[21,6,13],[7]],[[25,6,13],[1]],[[1,25,13],[13]],[[21,6,14],[7]],[[25,6,14],[1]],[[1,25,14],[14]],[[22,6,28],[4]],[[4,22,28],[0]],[[6,26,22],[22,24]],[[22,6,11],[7]],[[7,22,28],[26]],[[22,6,12],[7]],[[22,6,13],[7]],[[22,6,14],[7]],[[24,6,28],[0]],[[0,24,28],[15,17,18,19]],[[6,26,24],[24,25]],[[25,6,28],[0]],[[0,25,28],[15,17,18,19]],[[6,26,25],[24,25]]],c2={kind:jm,lang:Km,voice:Zm,vocab:Jm,H:Qm,e:t2,C:e2,K:n2,Q:i2,E:s2,W1:r2,W2:a2,teeth:o2,contexts:l2},h2="lock",u2="voice-haiku",d2="haiku",f2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],p2=20,m2=9,g2=4,_2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],v2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],x2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],M2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],y2=[[0,0,1,0,0,0,0,0,1,1,0,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,2,2],[0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,1,0],[0,0,0,0,0,2,0,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1],[0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,1,0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,2,0,2,0,0,0,0,1,1,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0],[2,0,2,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,2],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,2,1,0,2,0,0,0,2,2,2,2,1,1,1,1,1,0,0,0,0,0,0,1,0],[0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,1,1,0,0,2,2,2,0,0,0,1,0],[0,0,1,0,1,0,2,0,1,1,1,1,0,1,0,0,0,1,0,0,0,0,0,0,2,2,0,1],[0,0,0,0,1,0,0,1,0,0,2,0,0,0,0,2,0,0,1,1,0,0,0,2,0,0,1,0],[1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,1,1,1,0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1],[1,2,1,2,0,0,0,1,1,1,0,0,0,0,0,0,1,1,0,1,0,0,0,2,0,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],S2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],E2=[[[28,28,28],[0,2,16,17]],[[0,28,28],[8,9,10]],[[9,0,28],[16,17]],[[16,9,28],[26]],[[26,16,28],[1,3]],[[1,26,28],[10,11,12,13,14]],[[11,1,28],[4]],[[4,11,16],[0]],[[0,4,16],[18,19]],[[18,0,11],[26]],[[26,18,11],[2,7]],[[2,26,11],[11]],[[11,2,11],[7]],[[7,11,28],[27]],[[7,26,28],[0]],[[0,7,18],[15,16,17]],[[16,0,11],[27]],[[17,0,11],[27]],[[15,0,11],[27]],[[19,0,11],[26]],[[26,19,11],[2]],[[3,26,16],[8,10,11,12,13,14]],[[11,3,3],[4]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,21,22]],[[21,5,11],[26]],[[26,21,11],[7]],[[0,7,16],[15,17]],[[22,5,11],[26]],[[26,22,11],[7]],[[20,5,11],[26]],[[26,20,11],[7]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[8,3,3],[11,12,14]],[[11,8,3],[5]],[[12,1,28],[4]],[[4,12,16],[0]],[[18,0,12],[26]],[[26,18,12],[2,7]],[[2,26,12],[12]],[[12,2,12],[7]],[[7,12,28],[27]],[[16,0,12],[27]],[[17,0,12],[27]],[[15,0,12],[27]],[[19,0,12],[26]],[[26,19,12],[2]],[[12,3,3],[4]],[[12,10,28],[5]],[[5,12,28],[20,21,22]],[[21,5,12],[26]],[[26,21,12],[7]],[[22,5,12],[26]],[[26,22,12],[7]],[[20,5,12],[26]],[[26,20,12],[7]],[[12,10,3],[5]],[[12,8,3],[5]],[[13,1,28],[4]],[[4,13,16],[0]],[[18,0,13],[26]],[[26,18,13],[2,7]],[[2,26,13],[13]],[[13,2,13],[7]],[[7,13,28],[27]],[[16,0,13],[27]],[[17,0,13],[27]],[[15,0,13],[27]],[[19,0,13],[26]],[[26,19,13],[2]],[[13,3,3],[4]],[[13,10,28],[5]],[[5,13,28],[20,21,22]],[[21,5,13],[26]],[[26,21,13],[7]],[[22,5,13],[26]],[[26,22,13],[7]],[[20,5,13],[26]],[[26,20,13],[7]],[[13,10,3],[5]],[[14,1,28],[4]],[[4,14,16],[0]],[[18,0,14],[26]],[[26,18,14],[2,7]],[[2,26,14],[14]],[[14,2,14],[7]],[[7,14,28],[27]],[[16,0,14],[27]],[[17,0,14],[27]],[[15,0,14],[27]],[[19,0,14],[26]],[[26,19,14],[2]],[[14,3,3],[4]],[[14,10,28],[5]],[[5,14,28],[20,21,22]],[[21,5,14],[26]],[[26,21,14],[7]],[[22,5,14],[26]],[[26,22,14],[7]],[[20,5,14],[26]],[[26,20,14],[7]],[[14,10,3],[5]],[[14,8,3],[5]],[[10,0,28],[16]],[[16,10,28],[26]],[[16,28,28],[23]],[[23,16,28],[7]],[[7,23,28],[26]],[[26,7,28],[1,3]],[[17,9,28],[26]],[[26,17,28],[1,3]],[[4,11,17],[0]],[[0,4,17],[18,19]],[[3,26,17],[8,10,11,12,13,14]],[[0,7,17],[15,16]],[[4,12,17],[0]],[[4,13,17],[0]],[[4,14,17],[0]],[[8,0,28],[17,18]],[[17,8,28],[26]],[[17,28,28],[23]],[[23,17,28],[7]],[[18,8,28],[26]],[[26,18,28],[1,3]],[[4,11,18],[0,8,9]],[[0,4,18],[18]],[[9,4,11],[16]],[[16,9,11],[26]],[[26,16,11],[2,7]],[[8,4,11],[17]],[[17,8,11],[26]],[[26,17,11],[2,7]],[[3,26,18],[8,10,11,12,13,14]],[[4,12,18],[0,8,9]],[[9,4,12],[16]],[[16,9,12],[26]],[[26,16,12],[2,7]],[[8,4,12],[17]],[[17,8,12],[26]],[[26,17,12],[2,7]],[[4,13,18],[0,8,9]],[[9,4,13],[16]],[[16,9,13],[26]],[[26,16,13],[2,7]],[[8,4,13],[17]],[[17,8,13],[26]],[[26,17,13],[2,7]],[[4,14,18],[0,8,9]],[[9,4,14],[16]],[[16,9,14],[26]],[[26,16,14],[2,7]],[[8,4,14],[17]],[[17,8,14],[26]],[[26,17,14],[2,7]],[[2,28,28],[15]],[[15,2,28],[7]],[[7,15,28],[26]],[[4,11,15],[0,8,9]],[[0,4,15],[18,19]],[[3,26,15],[8,10,11,12,13,14]],[[0,7,15],[15,17]],[[4,12,15],[0,8,9]],[[4,13,15],[0,8,9]],[[4,14,15],[0,8,9]]],b2={kind:h2,lang:u2,voice:d2,vocab:f2,H:p2,e:m2,C:g2,K:_2,Q:v2,E:x2,W1:M2,W2:y2,teeth:S2,contexts:E2},T2="lock",w2="voice-lullaby",A2="lullaby",R2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],C2=20,L2=9,P2=4,D2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],U2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],N2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],I2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],O2=[[0,0,0,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1,2,0],[1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0],[0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0],[1,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,1,0,1,0,0,0,0,2],[2,2,0,2,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,2,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,1,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,0,0,0,0,0,0],[0,0,0,0,2,0,2,0,2,2,0,1,1,1,1,0,0,0,0,0,0,0,0,0,2,2,1,0],[1,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,1,0,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,2,1,1,1,1,2,2,2,2,2,1,0,0,0,0,0,1,0],[1,1,1,1,0,2,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,2,0,2,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,2,0,0,0,0],[1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0]],F2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],B2=[[[28,28,28],[0]],[[0,28,28],[15,16,17,18,19]],[[15,0,28],[22,23]],[[22,15,28],[26]],[[26,22,28],[1,3]],[[1,26,28],[10]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,22,24]],[[20,5,11],[26]],[[26,20,11],[0]],[[0,26,15],[10]],[[10,0,11],[11]],[[11,10,11],[21]],[[21,11,11],[26]],[[26,21,11],[7]],[[7,26,28],[0,2]],[[0,7,15],[15]],[[15,0,11],[21]],[[21,15,11],[27]],[[2,7,11],[3]],[[3,2,15],[20]],[[20,3,3],[27]],[[22,5,11],[26]],[[26,22,11],[0]],[[24,5,11],[26]],[[26,24,11],[0]],[[12,10,28],[5]],[[5,12,28],[20,22,24]],[[20,5,12],[26]],[[26,20,12],[0]],[[10,0,12],[12]],[[12,10,12],[21]],[[21,12,12],[26]],[[26,21,12],[7]],[[15,0,12],[21]],[[21,15,12],[27]],[[2,7,12],[3]],[[22,5,12],[26]],[[26,22,12],[0]],[[24,5,12],[26]],[[26,24,12],[0]],[[13,10,28],[5]],[[5,13,28],[20,22,24]],[[20,5,13],[26]],[[26,20,13],[0]],[[10,0,13],[13]],[[13,10,13],[21]],[[21,13,13],[26]],[[26,21,13],[7]],[[15,0,13],[21]],[[21,15,13],[27]],[[2,7,13],[3]],[[22,5,13],[26]],[[26,22,13],[0]],[[24,5,13],[26]],[[26,24,13],[0]],[[14,10,28],[5]],[[5,14,28],[20,22,24]],[[20,5,14],[26]],[[26,20,14],[0]],[[10,0,14],[14]],[[14,10,14],[21]],[[21,14,14],[26]],[[26,21,14],[7]],[[15,0,14],[21]],[[21,15,14],[27]],[[2,7,14],[3]],[[22,5,14],[26]],[[26,22,14],[0]],[[24,5,14],[26]],[[26,24,14],[0]],[[3,26,15],[10]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[12,10,3],[5]],[[13,10,3],[5]],[[14,10,3],[5]],[[23,15,28],[26]],[[26,23,28],[1,3]],[[16,0,28],[20,23]],[[23,16,28],[26]],[[0,26,16],[10]],[[0,7,16],[16]],[[16,0,11],[21]],[[21,16,11],[27]],[[3,2,16],[20]],[[16,0,12],[21]],[[21,16,12],[27]],[[16,0,13],[21]],[[21,16,13],[27]],[[16,0,14],[21]],[[21,16,14],[27]],[[3,26,16],[10]],[[20,16,28],[26]],[[26,20,28],[1,3]],[[17,0,28],[22,23]],[[23,17,28],[26]],[[0,26,17],[10]],[[0,7,17],[17]],[[17,0,11],[21]],[[21,17,11],[27]],[[3,2,17],[20]],[[17,0,12],[21]],[[21,17,12],[27]],[[17,0,13],[21]],[[21,17,13],[27]],[[17,0,14],[21]],[[21,17,14],[27]],[[3,26,17],[10]],[[22,17,28],[26]],[[18,0,28],[22]],[[22,18,28],[26]],[[0,26,18],[10]],[[0,7,18],[18]],[[18,0,11],[21]],[[21,18,11],[27]],[[3,2,18],[20]],[[18,0,12],[21]],[[21,18,12],[27]],[[18,0,13],[21]],[[21,18,13],[27]],[[18,0,14],[21]],[[21,18,14],[27]],[[3,26,18],[10]],[[19,0,28],[20,22]],[[22,19,28],[26]],[[0,26,19],[10]],[[0,7,19],[19]],[[19,0,11],[21]],[[21,19,11],[27]],[[3,2,19],[20]],[[19,0,12],[21]],[[21,19,12],[27]],[[19,0,13],[21]],[[21,19,13],[27]],[[19,0,14],[21]],[[21,19,14],[27]],[[3,26,19],[10]],[[20,19,28],[26]]],k2={kind:T2,lang:w2,voice:A2,vocab:R2,H:C2,e:L2,C:P2,K:D2,Q:U2,E:N2,W1:I2,W2:O2,teeth:F2,contexts:B2},z2="lock",H2="real28",G2=["and","is","the","this","i","that","it","of","not","all","what","love","for","but","know","was","life","day","world","god","death","night","soul","time","king","heart","face","."],V2=20,W2=9,X2=4,$2=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],q2=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],Y2=[[0,1,1,0,1,1,1,0,1],[0,1,0,1,0,1,1,0,0],[0,0,0,1,1,1,0,0,0],[1,1,1,0,1,1,1,1,0],[1,1,0,0,1,1,0,0,0],[1,1,1,1,1,1,1,0,0],[1,1,1,0,1,1,0,0,0],[0,1,0,1,1,1,1,0,1],[0,1,0,0,1,1,1,1,1],[1,0,0,0,0,1,1,1,0],[0,0,0,0,1,1,1,1,0],[0,0,0,0,0,1,0,1,0],[0,0,0,0,1,1,1,0,1],[1,0,1,1,1,1,1,0,1],[1,0,0,0,0,1,1,0,1],[1,1,0,0,1,1,1,0,1],[1,0,0,1,1,0,0,0,0],[1,1,0,1,0,0,0,0,1],[1,1,0,1,1,1,0,1,1],[1,0,0,0,0,0,0,1,0],[1,1,1,0,0,0,1,1,1],[0,0,0,0,0,0,1,0,1],[0,0,1,0,0,1,0,1,0],[1,1,1,0,0,0,0,0,1],[0,1,1,0,0,1,0,1,0],[1,0,1,1,0,1,0,1,1],[0,1,1,1,1,0,0,0,1],[0,1,1,0,1,0,0,1,0],[0,0,1,0,0,1,1,0,1]],j2=[[0,2,0,1,0,0,0,1,0,0,2,2,0,1,0,2,0,1,0,0],[0,2,0,0,0,0,1,2,0,1,0,1,0,0,0,2,2,0,0,1],[0,0,1,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,1,0,0,0,0,1,1,0,0,2,0,1,1,0,1],[2,2,0,2,1,2,1,0,1,0,0,1,1,2,0,0,0,0,0,1],[2,0,2,2,2,2,0,0,0,0,2,2,0,2,0,0,0,2,2,0],[0,0,0,0,0,0,0,0,0,1,0,0,0,2,2,0,2,2,2,2],[0,1,1,1,0,0,0,0,0,0,0,2,1,2,1,0,2,1,0,0],[1,0,0,0,1,1,0,2,0,1,1,0,2,0,0,2,0,2,0,1],[0,0,0,0,2,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,2,0,0,0,0,2,0,0,0,0,1,2,1,0,0,2],[0,0,0,0,0,0,0,0,1,0,0,2,0,0,2,0,1,0,0,0],[0,0,0,0,0,1,1,0,0,2,0,0,0,0,1,0,0,0,0,1],[0,0,0,0,0,1,0,0,0,0,0,2,0,2,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,2,0,1,0,0,2,2,0,2,0,2],[0,0,0,0,1,0,2,0,0,2,0,0,0,0,2,0,0,0,0,2],[0,0,0,0,1,1,0,0,0,1,0,2,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],K2=[[1,0,0,1,0,1,0,0,1,0,0,0,1,0,0,2,0,0,2,0,1,0,0,2,2,2,2,0],[1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,1,1,1,0,1,1,1,1,0],[1,1,0,0,0,0,0,1,0,0,1,2,1,0,2,0,2,0,0,0,0,0,2,0,2,0,2,0],[0,1,0,0,1,0,1,0,1,0,0,0,1,0,1,1,0,2,0,2,0,2,2,0,2,2,0,1],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,1,1,1,0,0,0,0],[0,0,0,1,0,1,1,0,0,1,1,0,1,1,0,0,0,0,1,0,0,1,1,0,1,0,0,1],[0,1,0,1,0,0,0,0,1,0,0,1,0,2,0,0,1,1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,0,0,1,0,1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,1,1,0],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1,0],[1,1,1,0,0,1,0,1,1,1,0,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,0],[0,1,1,1,0,0,0,1,0,1,1,1,0,0,0,0,1,1,0,1,1,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,1,0,1,1,0],[1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,1,1,0,0,0,1,1,0,1],[1,1,0,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,0],[1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,1,1,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,1,0,0,0,0,2,0,0,1,1,1,0,1,1,1,1,1,1,1,1],[0,0,2,2,2,2,2,0,2,2,2,0,2,0,1,0,0,0,0,0,2,1,1,0,0,1,0,0],[0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,1,1,1,1,1,0,0,0,1,1,1,1,0]],Z2=[[[0,1,28],[2,3,4,5,7,9,10,12]],[[0,3,28],[2,3,4,5,7,9,10,12]],[[0,4,28],[2,3,4,5,7,9,10,12]],[[0,5,28],[2,3,4,5,7,9,10,12]],[[0,6,28],[2,3,4,5,7,9,10,12]],[[0,7,28],[2,3,4,5,7,9,10,12]],[[0,8,28],[2,3,4,5,7,9,10,12]],[[0,9,28],[2,3,4,5,7,9,10,12]],[[0,10,28],[2,3,4,5,7,9,10,12]],[[0,11,28],[2,3,4,5,7,9,10,12]],[[0,12,28],[2,3,4,5,7,9,10,12]],[[0,13,28],[2,3,4,5,7,9,10,12]],[[0,14,28],[2,3,4,5,7,9,10,12]],[[0,15,28],[2,3,4,5,7,9,10,12]],[[0,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,18,28],[2,3,4,5,7,9,10,12]],[[0,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,22,28],[2,3,4,5,7,9,10,12]],[[0,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,24,28],[2,3,4,5,7,9,10,12]],[[0,25,28],[2,3,4,5,7,9,10,12]],[[0,26,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,28,28],[2,3,4,5,7,9,10,12]],[[1,0,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,2,28],[2,3,5,6,8,11,16,20,27]],[[1,3,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,4,28],[2,3,5,8,27]],[[1,5,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,6,28],[2,3,5,8,27]],[[1,8,28],[2,3,5,6,8,11,16,20,27]],[[1,9,28],[2,3,5,6,8,11,16,20,27]],[[1,10,28],[2,3,5,6,8,11,16,20,27]],[[1,11,28],[2,3,5,6,8,11,16,20,27]],[[1,12,28],[2,3,5,6,8,11,16,20,27]],[[1,13,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,14,28],[2,3,5,6,8,11,16,20,27]],[[1,16,28],[2,3,5,6,8,11,16,20,27]],[[1,17,28],[2,3,5,8,27]],[[1,18,28],[2,3,5,6,8,11,16,20,27]],[[1,19,28],[2,3,5,6,8,11,16,20,27]],[[1,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,21,28],[2,3,5,6,8,11,16,20,27]],[[1,22,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,23,28],[2,3,5,8,27]],[[1,24,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,25,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,26,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,28,28],[2,3,4,5,6,8,9]],[[2,0,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,1,28],[17,18,19,21,22,23,24,25]],[[2,2,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,3,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,4,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,5,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,6,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,7,28],[17,18,19,21,22,23,24,25]],[[2,8,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,9,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,10,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,11,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,12,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,13,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,14,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,15,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,16,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,17,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,18,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,19,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,20,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,21,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,22,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,23,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,24,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,25,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,26,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,28,28],[11,16,17,18,19,21,22,23,24,25,26]],[[3,0,28],[1,2,4,15,18,27]],[[3,1,28],[1,2,4,15,18,27]],[[3,3,28],[1,2,4,15,18,27]],[[3,4,28],[1,2,4,15,18,27]],[[3,5,28],[1,2,4,15,18,27]],[[3,6,28],[1,2,4,15,18,27]],[[3,7,28],[1,2,4,15,18,27]],[[3,8,28],[1,2,4,15,18,27]],[[3,9,28],[1,2,4,15,18,27]],[[3,10,28],[1,2,4,15,18,27]],[[3,11,28],[1,2,4,15,18,27]],[[3,12,28],[1,2,27]],[[3,13,28],[1,2,4,15,18,27]],[[3,14,28],[1,2,27]],[[3,15,28],[1,2,4,15,18,27]],[[3,16,28],[1,2,4,15,18,27]],[[3,17,28],[1,2,4,15,18,27]],[[3,18,28],[1,2,4,15,18,27]],[[3,19,28],[1,2,4,15,18,27]],[[3,22,28],[1,2,4,15,18,27]],[[3,23,28],[1,2,4,15,18,27]],[[3,25,28],[1,2,4,15,18,27]],[[3,28,28],[1,2,4,15]],[[4,0,28],[11,14,15,27]],[[4,1,28],[11,14,15,27]],[[4,3,28],[11,14,15,27]],[[4,4,28],[11,14,15,27]],[[4,5,28],[11,14,15,27]],[[4,6,28],[11,14,15,27]],[[4,7,28],[11,14,15,27]],[[4,8,28],[11,14,15,27]],[[4,9,28],[11,14,15,27]],[[4,10,28],[11,14,15,27]],[[4,11,28],[11,14,15,27]],[[4,12,28],[11,14,15,27]],[[4,13,28],[11,14,15,27]],[[4,14,28],[11,14,15,27]],[[4,15,28],[11,14,15,27]],[[4,16,28],[11,14,15,27]],[[4,17,28],[11,14,15,27]],[[4,18,28],[11,14,15,27]],[[4,19,28],[11,14,15,27]],[[4,20,28],[11,14,15,27]],[[4,21,28],[11,14,15,27]],[[4,22,28],[11,14,15,27]],[[4,23,28],[11,14,15,27]],[[4,24,28],[11,14,15,27]],[[4,25,28],[11,14,15,27]],[[4,28,28],[11,14,15]],[[5,0,28],[1,2,4,6,7,9,15,27]],[[5,1,28],[1,2,4,6,7,9,15,27]],[[5,3,28],[1,2,4,6,7,9,15,27]],[[5,4,28],[1,2,4,6,7,9,15,27]],[[5,5,28],[1,2,4,6,7,9,15,27]],[[5,6,28],[1,2,4,6,7,9,15,27]],[[5,7,28],[1,2,4,6,7,9,15,27]],[[5,8,28],[1,2,4,6,7,9,15,27]],[[5,9,28],[1,2,4,6,7,9,15,27]],[[5,10,28],[1,2,4,6,7,9,15,27]],[[5,11,28],[1,2,4,6,7,9,15,27]],[[5,12,28],[1,2,4,6,7,9,15,27]],[[5,13,28],[1,2,4,6,7,9,15,27]],[[5,14,28],[1,2,4,6,7,9,15,27]],[[5,15,28],[1,2,4,6,7,9,15,27]],[[5,16,28],[1,2,4,6,7,9,15,27]],[[5,17,28],[1,2,4,6,7,9,15,27]],[[5,18,28],[1,2,4,6,7,9,15,27]],[[5,19,28],[1,2,4,6,7,9,15,27]],[[5,20,28],[1,2,4,6,7,9,15,27]],[[5,21,28],[1,2,4,6,7,9,15,27]],[[5,22,28],[1,2,4,6,7,9,15,27]],[[5,23,28],[1,2,4,6,7,9,15,27]],[[5,24,28],[1,2,4,6,7,9,15,27]],[[5,25,28],[1,2,4,6,7,9,15,27]],[[5,26,28],[1,2,4,6,7,9,15,27]],[[5,28,28],[1,2,4,6,7,9,15]],[[6,0,28],[1,15,27]],[[6,1,28],[1,15,27]],[[6,2,28],[1,15,27]],[[6,3,28],[1,15,27]],[[6,4,28],[1,15,27]],[[6,5,28],[1,15,27]],[[6,6,28],[1,15,27]],[[6,7,28],[1,15,27]],[[6,8,28],[1,15,27]],[[6,9,28],[1,15,27]],[[6,10,28],[1,15,27]],[[6,11,28],[1,15,27]],[[6,12,28],[1,15,27]],[[6,13,28],[1,15,27]],[[6,14,28],[1,15,27]],[[6,15,28],[1,15,27]],[[6,16,28],[1,15,27]],[[6,17,28],[1,15,27]],[[6,18,28],[1,15,27]],[[6,19,28],[1,15,27]],[[6,21,28],[1,15,27]],[[6,22,28],[1,15,27]],[[6,23,28],[1,15,27]],[[6,24,28],[1,15,27]],[[6,25,28],[1,15,27]],[[6,26,28],[1,15,27]],[[6,28,28],[1,15]],[[7,0,28],[2,3,5,9,11,16,19]],[[7,1,28],[2,3,5,9,11,16,19]],[[7,3,28],[2,3,5,9,11,16,19]],[[7,4,28],[2,3,5,9,11,16,19]],[[7,5,28],[2,3,5,9,11,16,19]],[[7,6,28],[2,3,5,9,11,16,19]],[[7,8,28],[2,3,5,9,11,16,19]],[[7,9,28],[2,3,5,9,11,16,19]],[[7,10,28],[2,3,5,9,11,16,19]],[[7,11,28],[2,3,5,9,11,16,19]],[[7,12,28],[2,3,5,9,11,16,19]],[[7,13,28],[2,3,5,9,11,16,19]],[[7,14,28],[2,3,5,9,11,16,19]],[[7,15,28],[2,3,5,9,11,16,19]],[[7,16,28],[2,3,5,9,11,16,17,19,20]],[[7,17,28],[2,3,5,9,11,16,17,19,20]],[[7,18,28],[2,3,5,9,11,16,19]],[[7,19,28],[2,3,5,9,11,16,17,19,20]],[[7,20,28],[2,3,5,9,11,16,17,19,20]],[[7,21,28],[2,3,5,9,11,16,17,19,20]],[[7,22,28],[2,3,5,9,11,16,19]],[[7,23,28],[2,3,5,9,11,16,17,19,20]],[[7,24,28],[2,3,5,9,11,16,19]],[[7,25,28],[2,3,5,9,11,16,19]],[[7,26,28],[2,3,5,9,11,16,17,19,20]],[[7,28,28],[2,3,5,9]],[[8,0,28],[2,3,4,7,10,12,27]],[[8,1,28],[2,3,4,5,7,9,10,12,27]],[[8,2,28],[2,3,4,7,10,12,27]],[[8,3,28],[2,3,4,7,10,12,27]],[[8,4,28],[2,3,4,7,10,12,27]],[[8,5,28],[2,3,4,7,10,12,27]],[[8,6,28],[2,3,4,7,10,12,27]],[[8,8,28],[2,3,4,7,10,12,27]],[[8,10,28],[2,3,4,7,10,12,27]],[[8,11,28],[2,3,4,5,7,9,10,12,27]],[[8,12,28],[2,10,27]],[[8,13,28],[2,3,4,7,10,12,27]],[[8,14,28],[2,10,27]],[[8,15,28],[2,3,4,7,10,12,27]],[[8,18,28],[2,3,4,7,10,12,27]],[[8,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,21,28],[1,2,10,27]],[[8,22,28],[2,3,4,5,7,9,10,12,27]],[[8,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,25,28],[2,3,4,5,7,9,10,12,27]],[[8,26,28],[1,2,3,4,6,7,8,10,12,20,27]],[[8,28,28],[2,3,4,5,7,9,10,12,27]],[[9,0,28],[1,2,5,27]],[[9,1,28],[2,3,5,27]],[[9,2,28],[2,3,5,27]],[[9,3,28],[1,2,5,27]],[[9,4,28],[2,3,5,27]],[[9,5,28],[1,2,3,4,5,12,27]],[[9,6,28],[2,3,5,12,27]],[[9,7,28],[2,3,5,27]],[[9,8,28],[2,5,27]],[[9,9,28],[2,3,5,27]],[[9,10,28],[2,3,5,27]],[[9,11,28],[2,3,5,27]],[[9,12,28],[2,3,5,27]],[[9,13,28],[1,2,3,4,5,12,27]],[[9,14,28],[2,3,5,27]],[[9,15,28],[2,5,27]],[[9,17,28],[2,3,5,27]],[[9,18,28],[2,3,5,27]],[[9,19,28],[2,3,5,27]],[[9,20,28],[1,2,3,4,5,12,27]],[[9,21,28],[2,3,5,27]],[[9,23,28],[2,3,5,12,27]],[[9,25,28],[1,2,3,4,5,12,27]],[[9,26,28],[1,2,3,4,5,12,27]],[[9,28,28],[1,2,3,4,5,12,27]],[[10,0,28],[1,2,4,6,7,10,15,27]],[[10,1,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,2,28],[1,2,4,6,7,10,15,27]],[[10,4,28],[1,2,4,6,7,10,15,27]],[[10,5,28],[1,2,4,6,7,10,15,27]],[[10,6,28],[1,2,4,6,7,10,15,27]],[[10,7,28],[1,2,4,6,7,10,15,27]],[[10,8,28],[1,2,4,6,7,10,15,27]],[[10,9,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,10,28],[1,2,4,6,7,10,15,27]],[[10,11,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,12,28],[1,2,4,6,7,10,15,27]],[[10,13,28],[1,2,4,6,7,10,15,27]],[[10,14,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,15,28],[1,2,4,6,7,10,15,27]],[[10,16,28],[1,2,4,6,7,10,15,27]],[[10,18,28],[1,2,4,6,7,10,15,27]],[[10,20,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,22,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,23,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,24,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,26,28],[1,2,4,6,7,10,15,27]],[[10,28,28],[1,2,4,7,15,23]],[[11,0,28],[0,1,7,27]],[[11,1,28],[27]],[[11,2,28],[7,27]],[[11,3,28],[0,1,7,27]],[[11,4,28],[27]],[[11,5,28],[0,1,7,27]],[[11,6,28],[0,27]],[[11,7,28],[27]],[[11,8,28],[7,27]],[[11,9,28],[7,27]],[[11,10,28],[7,27]],[[11,11,28],[7,27]],[[11,12,28],[7,27]],[[11,13,28],[0,1,7,27]],[[11,14,28],[7,27]],[[11,15,28],[7,27]],[[11,16,28],[7,27]],[[11,19,28],[7,27]],[[11,22,28],[0,1,7,27]],[[11,23,28],[0,27]],[[11,25,28],[0,1,7,27]],[[11,28,28],[0,1,7,27]],[[12,0,28],[2,3,4,5,6,9,11]],[[12,1,28],[2,3,4,5,6,9,11]],[[12,3,28],[2,3,4,5,6,9,11]],[[12,4,28],[2,3,4,5,6,9,11]],[[12,5,28],[2,3,4,5,6,9,11]],[[12,6,28],[2,3,4,5,6,9,11]],[[12,7,28],[2,3,4,5,6,9,11]],[[12,8,28],[2,3,4,5,6,9,11]],[[12,9,28],[2,3,4,5,6,9,11]],[[12,10,28],[2,3,4,5,6,9,11]],[[12,11,28],[2,3,4,5,6,9,11]],[[12,13,28],[2,3,4,5,6,9,11]],[[12,14,28],[2,3,4,5,6,9,11]],[[12,15,28],[2,3,4,5,6,9,11]],[[12,16,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,17,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,18,28],[2,3,4,5,6,9,11]],[[12,19,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,21,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,22,28],[2,3,4,5,6,9,11]],[[12,23,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,24,28],[2,3,4,5,6,9,11]],[[12,25,28],[2,3,4,5,6,9,11]],[[12,28,28],[2,3,4,5,6,9,11]],[[13,0,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,1,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,2,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,3,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,4,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,5,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,6,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,7,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,8,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,9,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,10,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,11,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,12,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,13,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,14,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,15,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,22,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,24,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,25,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,28,28],[1,2,3,4,5,6,7,8,9,10,12]],[[14,0,28],[4,5,6,8,27]],[[14,3,28],[4,5,6,8,27]],[[14,4,28],[5,6,8,27]],[[14,5,28],[4,5,6,8,27]],[[14,6,28],[4,5,6,8,27]],[[14,8,28],[5,6,8,27]],[[14,9,28],[5,6,8,27]],[[14,10,28],[5,6,8,27]],[[14,11,28],[5,6,8,27]],[[14,12,28],[5,6,8,27]],[[14,13,28],[4,5,6,8,27]],[[14,15,28],[5,6,8,27]],[[14,28,28],[4,5,6,8,27]],[[15,0,28],[2,8,9,27]],[[15,3,28],[2,8,9,27]],[[15,4,28],[2,8,9,27]],[[15,5,28],[2,8,9,27]],[[15,6,28],[2,8,9,27]],[[15,7,28],[2,8,9,27]],[[15,8,28],[2,8,9,27]],[[15,9,28],[2,3,4,5,6,8,9,11,27]],[[15,10,28],[2,3,4,5,6,8,9,11,27]],[[15,11,28],[2,3,4,5,6,8,9,11,27]],[[15,12,28],[2,3,4,5,6,8,9,11,27]],[[15,13,28],[2,3,4,5,6,8,9,11,27]],[[15,14,28],[2,3,4,5,6,8,9,11,27]],[[15,16,28],[2,3,4,5,6,8,9,11,27]],[[15,17,28],[2,3,4,5,6,8,9,11,27]],[[15,18,28],[2,8,9,27]],[[15,19,28],[2,3,4,5,6,8,9,11,27]],[[15,20,28],[2,3,4,5,6,8,9,11,27]],[[15,21,28],[2,3,4,5,6,8,9,11,27]],[[15,22,28],[2,3,4,5,6,8,9,11,27]],[[15,23,28],[2,3,4,5,6,8,9,11,27]],[[15,24,28],[2,8,9,27]],[[15,25,28],[2,3,4,5,6,8,9,11,27]],[[15,26,28],[2,3,4,5,6,8,9,11,27]],[[15,28,28],[2,3,4,5,6,8,9,11,27]],[[16,0,28],[0,1,7,27]],[[16,1,28],[0,27]],[[16,2,28],[0,1,7,27]],[[16,3,28],[0,1,7,27]],[[16,4,28],[0,1,7,27]],[[16,5,28],[0,1,7,27]],[[16,7,28],[0,27]],[[16,8,28],[0,1,7,27]],[[16,9,28],[0,1,7,27]],[[16,10,28],[0,1,7,27]],[[16,11,28],[0,1,7,27]],[[16,12,28],[0,1,7,27]],[[16,13,28],[0,1,7,27]],[[16,15,28],[0,1,7,27]],[[16,16,28],[0,1,7,27]],[[16,20,28],[0,1,7,27]],[[16,28,28],[0,1,7,27]],[[17,0,28],[27]],[[17,1,28],[27]],[[17,2,28],[27]],[[17,3,28],[27]],[[17,5,28],[27]],[[17,6,28],[27]],[[17,7,28],[27]],[[17,8,28],[27]],[[17,9,28],[27]],[[17,10,28],[27]],[[17,12,28],[27]],[[17,13,28],[0,27]],[[17,15,28],[27]],[[17,17,28],[27]],[[17,28,28],[0,27]],[[18,0,28],[27]],[[18,2,28],[0,1,7,27]],[[18,3,28],[27]],[[18,5,28],[27]],[[18,10,28],[0,1,7,27]],[[18,28,28],[0,1,7,27]],[[19,0,28],[0,1,7,27]],[[19,1,28],[27]],[[19,2,28],[7,27]],[[19,3,28],[0,1,7,27]],[[19,4,28],[7,27]],[[19,5,28],[0,1,7,27]],[[19,6,28],[0,1,7,27]],[[19,7,28],[27]],[[19,8,28],[7,27]],[[19,10,28],[7,27]],[[19,11,28],[7,27]],[[19,12,28],[7,27]],[[19,13,28],[0,1,7,27]],[[19,14,28],[7,27]],[[19,15,28],[7,27]],[[19,19,28],[7,27]],[[19,28,28],[0,1,7,27]],[[20,0,28],[27]],[[20,1,28],[27]],[[20,2,28],[7,27]],[[20,3,28],[27]],[[20,5,28],[27]],[[20,6,28],[27]],[[20,7,28],[27]],[[20,8,28],[27]],[[20,9,28],[7,27]],[[20,10,28],[7,27]],[[20,11,28],[7,27]],[[20,12,28],[27]],[[20,13,28],[0,1,7,27]],[[20,15,28],[27]],[[20,16,28],[7,27]],[[20,20,28],[0,1,7,27]],[[20,23,28],[0,1,7,27]],[[20,24,28],[27]],[[20,28,28],[0,1,7,27]],[[21,0,28],[0,27]],[[21,1,28],[27]],[[21,2,28],[27]],[[21,3,28],[0,27]],[[21,5,28],[0,27]],[[21,6,28],[0,27]],[[21,7,28],[27]],[[21,8,28],[27]],[[21,9,28],[27]],[[21,12,28],[27]],[[21,13,28],[0,27]],[[21,15,28],[27]],[[21,17,28],[27]],[[21,28,28],[0,27]],[[22,0,28],[0,7,27]],[[22,2,28],[7,27]],[[22,3,28],[0,7,27]],[[22,5,28],[0,1,7,27]],[[22,7,28],[27]],[[22,10,28],[7,27]],[[22,12,28],[7,27]],[[22,13,28],[0,1,7,27]],[[22,22,28],[0,1,7,27]],[[22,25,28],[0,1,7,27]],[[22,28,28],[0,7,27]],[[23,0,28],[27]],[[23,1,28],[27]],[[23,2,28],[7,27]],[[23,3,28],[27]],[[23,4,28],[27]],[[23,5,28],[27]],[[23,7,28],[27]],[[23,8,28],[27]],[[23,9,28],[7,27]],[[23,10,28],[7,27]],[[23,12,28],[7,27]],[[23,13,28],[0,1,7,27]],[[23,15,28],[27]],[[23,16,28],[7,27]],[[23,17,28],[7,27]],[[23,21,28],[7,27]],[[23,23,28],[0,1,7,27]],[[23,28,28],[0,1,7,27]],[[24,0,28],[0,1,7,27]],[[24,1,28],[7,27]],[[24,2,28],[7,27]],[[24,3,28],[0,1,7,27]],[[24,5,28],[0,1,7,27]],[[24,7,28],[7,27]],[[24,8,28],[7,27]],[[24,12,28],[7,27]],[[24,15,28],[7,27]],[[24,28,28],[0,1,7,27]],[[25,0,28],[0,7,27]],[[25,1,28],[7,27]],[[25,2,28],[7,27]],[[25,3,28],[0,7,27]],[[25,5,28],[0,1,7,27]],[[25,6,28],[0,1,7,27]],[[25,7,28],[7,27]],[[25,8,28],[7,27]],[[25,9,28],[7,27]],[[25,10,28],[7,27]],[[25,12,28],[7,27]],[[25,13,28],[0,1,7,27]],[[25,25,28],[0,1,7,27]],[[25,28,28],[0,7,27]],[[26,0,28],[7,27]],[[26,1,28],[7,27]],[[26,2,28],[7,27]],[[26,3,28],[7,27]],[[26,4,28],[7,27]],[[26,5,28],[7,27]],[[26,6,28],[7,27]],[[26,7,28],[7,27]],[[26,8,28],[7,27]],[[26,9,28],[7,27]],[[26,10,28],[7,27]],[[26,12,28],[7,27]],[[26,28,28],[7,27]],[[28,28,28],[0,2,4,5,6,7,9,10,12,13]]],J2={kind:z2,lang:H2,vocab:G2,H:V2,e:W2,C:X2,K:$2,Q:q2,E:Y2,W1:j2,W2:K2,contexts:Z2},Q2={A:1.86,B:1.14,C:1.45},p0={B:1.43,C:2.06},tg={PLA:.2824,PETG:.1883},m0=2.6,Vr=.00981,Si=(i,t,e)=>Math.max(t,Math.min(e,i)),g0=(i,t)=>i===1?!!t:i===2?!t:!1;class _l{constructor(t,e={}){this.m=t,this.V=t.vocab.length,this.words=[this.V,this.V,this.V],this.o={mu:.3,drag:0,grow:0,mat:"PLA",leaf:.5,...e},this.reset()}reset(){const t=this.m,e=n=>new Float64Array(n);this.x={A:e(t.W1.length),B:e(t.H),C:e(this.V)},this.S={B:0,C:0},this.hand={B:null,C:null},this.card=-6,this.cardTo=-6,this.load={A:e(t.W1.length),B:e(t.H)},this.blocked={B:[],C:[]}}set(t){Object.assign(this.o,t)}logic(t=this.words){const e=this.m,n=t.flatMap(r=>e.E[r]),s=Array.from({length:e.H},(r,o)=>n.some((a,l)=>g0(e.W1[l][o],a))?0:1);return{x:n,y:s,f:e.vocab.map((r,o)=>s.some((a,l)=>g0(e.W2[l][o],a))?0:1)}}get size(){const t=We,e=this.o.grow;return{T:t.tooth/2+e,slack:t.slack-2*e,back:t.slack+t.back-2*e,free:t.stroke+t.over-2*e,play:t.play-2*e,k:tg[this.o.mat]*(this.o.leaf/.5)**3}}get wedged(){const t=this.size;return t.play<0||t.slack<0}friction(t){return this.o.mu*Q2[t]*Vr+this.o.drag}step(t){const e=Math.max(1,Math.ceil(t/.004));for(let n=0;n<e;n++)this.sub(t/e)}sub(t){const{x:e,S:n,hand:s,m:r}=this,{k:o,slack:a,back:l,play:c}=this.size,h=We,d=1-Math.exp(-t/.025),f=this.wedged;for(const g of["B","C"]){const p=e[g].length;let u=s[g];if(u===null){let S=0;for(const b of e[g])S+=o*(b-n[g]);const v=this.o.mu*p0[g]*Vr;u=Math.abs(S)>v?n[g]+(S-Math.sign(S)*v)/(p*o):n[g],n[g]+=(u-n[g])*d}else n[g]+=Si(u-n[g],-14*t,14*t);n[g]=Si(n[g],-.24,h.pull+.15)}this.load.A.fill(0),this.load.B.fill(0),this.upper("B","A",r.W1,d,f),this.upper("C","B",r.W2,d,f),this.card+=Si(this.cardTo-this.card,-30*t,30*t);const m=this.words.flatMap(g=>r.E[g]),_=[];for(let g=0;g<e.A.length;g++){const p=this.friction("A")+2*this.o.mu*this.load.A[g],u=p/o;let S=Si(e.A[g],-u,u),v=o*Math.abs(e.A[g]);m[g]&&this.card>S&&(S=this.card,v=9),f&&v<9&&(S=e.A[g]);const b=this.under("A",g,S,v);m[g]&&this.card>b+.05&&_.push(b),e.A[g]+=(b-e.A[g])*(v===9?1:d)}_.length&&(this.card=Math.min(this.card,Math.min(..._)+.05)),this.cardStuck=_.length>0}upper(t,e,n,s,r){const{x:o,S:a}=this,{T:l,slack:c,back:h,free:d,play:f,k:m}=this.size,_=this.o.grow,g=We.stroke/2,p=this.friction(t),u=this.blocked[t]=[];for(let S=0;S<o[t].length;S++){const v=o[t][S];let b=-f,C=f,A=-1,R=!1;for(let P=0;P<n.length;P++){const F=n[P][S];if(!F)continue;R=!0;const V=o[e][P]-g;F===1?b=Math.max(b,V+l+_):C=Math.min(C,V-l-_),A<0&&(F===1?V+l+_>f:V-l-_<-f)&&(A=P)}A<0&&b>C+1e-9&&(A=n.findIndex(P=>P[S]));const H=v>c+f+1e-6,M=A>=0&&!H?c+f:R||t==="B"?d+f:9,T=m*(a[t]-v),N=p+(t==="B"?2*this.o.mu*this.load.B[S]:0),W=N/m;let Q=Si(v,a[t]-W,a[t]+W);r&&(Q=v),Q=Si(Q,-h-f,M),A>=0&&!H&&a[t]-W>M&&(u.push(S),this.load[e][A]+=T),o[t][S]=v+(t==="B"?this.under("B",S,Q,Math.abs(T))-v:Q-v)*s}}under(t,e,n,s){const r=t==="A"?"B":"C",o=t==="A"?this.m.W1[e]:this.m.W2[e],a=this.x[r],{T:l,slack:c,play:h}=this.size,d=this.o.grow,f=We.stroke/2,m=this.x[t][e];if(Math.abs(n-m)<1e-6)return n;for(let _=0;_<a.length;_++){if(!o[_]||a[_]<=c+.9*h)continue;const g=o[_]===1?f-l-d+h:f+l+d-h;(o[_]===1?n>g&&m<=g+.02:n<g&&m>=g-.02)&&(this.hand[r]===null&&a[_]<=c+h+We.bevel-.05&&s>2*this.friction(r)*1.9?a[_]=c+.9*h:n=g)}return n}force(t){const{k:e}=this.size,n=this.friction(t);if(this.hand[t]===null)return 0;let s=0;for(const r of this.x[t])s+=e*(this.S[t]-r);return Math.abs(s)+n*.5+this.o.mu*p0[t]*Vr}wrong(){const{x:t,y:e,f:n}=this.logic(),s=We.pull-.1,r=this.cardTo>0,o={A:[],B:[],C:[]},a=(l,c,h)=>this.x[l].forEach((d,f)=>{(h==="out"?c[f]?d<(l==="C"?1.5:2.05):d>1:Math.abs(d)>(l==="A"?.5:.45))&&o[l].push(f)});return this.card>m0-.05||this.cardStuck?a("A",t,"out"):!r&&this.card<-5&&a("A",t,"in"),this.S.B>s?a("B",e,"out"):this.S.B<.1&&a("B",e,"in"),this.S.C>s?a("C",n,"out"):this.S.C<.1&&a("C",n,"in"),o}static moves(t="push"){const e=n=>t==="push"?[[s=>{s.hand[n]=-.4},.7],[s=>{s.hand[n]=null},.25]]:[[s=>{s.hand[n]=null},.9]];return[["Drop in the cards. They push the input bars",[[n=>{n.cardTo=m0},.7]]],["Pull comb B and hold it",[[n=>{n.hand.B=We.pull},.8]]],["Pull comb C and hold it",[[n=>{n.hand.C=We.pull},.9]]],[t==="push"?"Push comb C home":"Let go of comb C",e("C")],[t==="push"?"Push comb B home":"Let go of comb B",e("B")],["Take the cards out",[[n=>{n.cardTo=-6},.8]]]]}}const Et=i=>document.querySelector(i),Ji=i=>String(i).replace(/[<>&"]/g,t=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"})[t]),_0=i=>i>.9995?"100 %":(i*100).toFixed(1)+" %",Ws={lock:"lock",click:"wheels",ball:"balls"},Qi=matchMedia("(prefers-reduced-motion: reduce)").matches,vl=new Worker(new URL(""+new URL("worker-CHXEzFFO.js",import.meta.url).href,import.meta.url),{type:"module"}),ra=new Map;let v0=0;vl.onmessage=({data:i})=>{const[t,e]=ra.get(i.n);ra.delete(i.n),i.error?e(new Error(i.error)):t(i.r)};const Ye=(i,t)=>new Promise((e,n)=>{ra.set(++v0,[e,n]),vl.postMessage({n:v0,job:i,args:t})}),st={fam:["lock","lock"],pick:{weigh1:"pocket",add1:"anyblock",decide1:"slide",weigh2:"pocket",add2:"anyblock",pick2:"popout",enter:"card",remember:"slots",chance:"you"},play:.2,set:{gap:.3,ball:4.5},own:null,poet:"fox"},Ma=[["fox","Lost fox","The smallest board, 972 poems",xa],["gloomy","Gloomy","Voice comb 1 of 4",Ym],["silly","Silly","Voice comb 2 of 4",c2],["haiku","Haiku","Voice comb 3 of 4",b2],["lullaby","Lullaby","Voice comb 4 of 4",k2],["real","Real poems","Learned from old books, rougher",J2]].map(([i,t,e,n])=>({id:i,name:t,line:e,m:n})),eg=()=>Ma.find(i=>i.id===st.poet);let De="build",ti=null,cn=null,mn="";const Re=()=>st.own&&st.own.kind==="lock"==(st.fam[0]==="lock")?st.own:st.fam[0]==="lock"?eg().m:va,ya=()=>st.fam.every(i=>Ln[i].full),ng=()=>({entry:st.pick.enter==="key"?"keys":"drums",memory:st.pick.remember==="rail"?"rail":"slots"}),Di=[["weigh1","add1","decide1"],["weigh2","add2","pick2"]],xl=i=>fl.find(t=>t.id===i.replace(/\d$/,""));function En(i,t){st.fam[i]=t;for(const e of Di[i])st.pick[e]=Ln[t][e.replace(/\d$/,"")]}function ig(i,t){const e=Pn[t],n=[],s={...st.pick};[...st.fam];const r=Di.findIndex(a=>a.includes(i));if(r>=0)mp(e,st.fam[r])||En(r,e.fam[0]),st.pick[i]=t,st.fam[r]==="lock"&&st.fam[1-r]!=="lock"&&En(1-r,"lock"),st.fam[r]!=="lock"&&st.fam[1-r]==="lock"&&En(1-r,Ln[st.fam[r]].full?st.fam[r]:"click");else if(st.pick[i]=t,e.fam.includes("lock")&&st.fam[0]!=="lock"&&!e.fam.includes("any")&&(En(0,"lock"),En(1,"lock")),!e.fam.includes("any")&&!e.fam.includes("lock")&&st.fam[0]==="lock"){const a=e.fam[0];En(0,a),En(1,a)}const o=a=>a.fam.includes("any")||st.fam.some(l=>a.fam.includes(l));for(const[a,l]of[["enter",st.fam[0]==="lock"?"card":"drum"],["remember","slots"],["chance","spinner"]])a!==i&&!o(Pn[st.pick[a]])&&(st.pick[a]=l);for(const a in st.pick)a!==i&&st.pick[a]!==s[a]&&n.push(Pn[st.pick[a]].name.toLowerCase());mn=n.length?`“${e.name}” needs other partners. Also changed to: ${[...new Set(n)].join(", ")}.`:"",Kn()}function Sa(i){i.layers.forEach((t,e)=>En(e,t)),Object.assign(st.pick,i.pick),mn="",Kn()}const he=new dl(Et("#view"),{up:.95,under:Et("#desk")});let un=0;async function Kn(){if(De==="physics")return og();ne=null,document.body.classList.remove("live");const i=++un;ei(),ba(),document.body.classList.add("busy"),Ni(),cn=null,ti=null;try{let t;if(ya()){if(t=await Ye("machine",{id:"main",model:Re(),kinds:st.fam.map(e=>Ws[e]),how:ng(),settings:st.set}),i!==un)return;he.machine(t),ti=t,cn=t.info}else{const e=Ln[st.fam[0]].full?1:0,n=Di[e].map(r=>Pn[st.pick[r]]),s=n[1].cell?n[1]:n.find(r=>r.cell);if(t=await Ye("cell",{id:"main",name:s.cell}),i!==un)return;he.sample(t),mn=""}Ea(null)}catch(t){i===un&&(mn=t.message)}i===un&&(document.body.classList.remove("busy"),document.body.classList.add("ready"),Ni())}let je=[],Xs=new Set,Ui=0,Us=!1,sg=Math.random;function x0(){if(st.fam[0]==="lock")return[["key",{key:1},"Drop in the cards: newest word, the word before, the remembered word",.9],["cards",{push1:1},"Their teeth push the input bars that are 1",.8],["b",{add1:1},"Pull comb B. Only bars that meet no tooth can follow",1.3],["c",{pick:1},"Pull comb C. The words that step back are the ones allowed next",1.3]];const i=[["key",{key:1},st.pick.enter==="key"?"Put in the keys":"Turn the drums to the last two words",1],...st.fam.includes("ball")?[["shoe",{shoe:1},"Slide the feed shoe over the plate: a ball drops into every hole",1.6]]:[],["push1",{push1:1},"Push the input bars. Teeth stop each bar that is 1 (orange)",.8]];return i.push(st.fam[0]==="ball"?["add1",{add1:1},"Open the first gate: the balls roll down and stack up",1.9]:["add1",{add1:1},"Roll the first carriage: every tooth clicks a wheel on by one",1.9],["push2",{push2:1},"Units that reached their threshold stop the next bars",.9]),st.fam[0]==="click"&&i.push(["back",{add1:0},"Roll the first carriage back: its wheels undo their clicks",1]),i.push(st.fam[1]==="ball"?["add2",{add2:1},"Open the second gate: one column for each word",1.9]:["add2",{add2:1},"Roll the second carriage: one wheel for each word",1.9],["pick",{pick:1},st.fam[1]==="ball"?"Let the bar fall: it lands on the highest column":"Lower the plate: all wheels click on together, the first flag wins",1.1]),i}const $s=i=>{Object.assign(he.pose,i),he.update()},nr=()=>({...ga,key:0,reset:0});function Ea(i){he.last=he.step,ti&&he.show(i,Re())}const rg=(i,t,e)=>new Promise(n=>{const s=Object.fromEntries(Object.keys(i).map(a=>[a,he.pose[a]])),r=performance.now(),o=a=>{if(e!==Ui)return n(!1);const l=Math.min(1,(a-r)/t/1e3);$s(Object.fromEntries(Object.keys(i).map(c=>[c,s[c]+(i[c]-s[c])*l]))),l<1?requestAnimationFrame(o):n(!0)};requestAnimationFrame(o)}),aa=(i,t)=>new Promise(e=>setTimeout(()=>e(t===Ui),i*1e3));function ei(){Ui++,Us=!1,Et("#auto").textContent="Write a poem"}function ba(){je=[Re().vocab.length],Xs=new Set,he.last=null,Et("#choice").innerHTML="",Et("#phase").textContent="",Object.assign(he.pose,nr(),{key:0}),ti&&Ea(null),Ta()}const $n=()=>je.length>1&&(je.at(-1)===Re().vocab.indexOf(".")||je.length>25);function Ta(i){const t=Re().vocab,e=je.slice(1).map((n,s)=>`${t[n].match(/^[.,]$/)?"":" "}<span class="${i&&s===je.length-2?"new":""} ${Xs.has(s+1)?"bad":""}">${Ji(t[n])}</span>`).join("");Et("#poem").innerHTML=e||"<i>Turn the crank to begin.</i>",Et("#next").disabled=$n(),Et("#auto").disabled=!1}let qs=null;async function Ml(i){if($n())return;const t=++Ui,e=er(Re()),n=gl(e,je,st.pick,st.play,sg),s=Et("#quick").checked||Qi,r=Et("#choice");if(r.innerHTML="",qs=null,Et("#next").disabled=!0,ti){he.pose.reset=0,Object.assign(he.pose,nr()),Ea(n),he.explode&&$s({});const c=i?.55:1;if(s)Et("#phase").textContent="",$s(Object.assign({},...x0().map(h=>h[1])));else for(const[,h,d,f]of x0())if(Et("#phase").textContent=d,!await rg(h,f*c,t)||!await aa(.18*c,t))return}else if(Et("#phase").textContent="",!s&&!await aa(.35,t))return;let o=n.word;const a=Re().vocab,l=e.step(je,{rng:()=>0}).tie;if(n.tie.length>1&&!i&&st.pick.chance==="you"){if(Et("#phase").textContent=`${n.tie.length} words are equally good`,r.innerHTML="<span>Choose one:</span>"+n.tie.map(c=>`<button data-w="${c}">${Ji(a[c])}</button>`).join(""),o=await new Promise(c=>{qs=c}),t!==Ui)return;r.innerHTML=""}else s||(Et("#phase").textContent=n.tie.length>1?`${n.tie.map(c=>a[c]).slice(0,7).join(", ")}: ${st.pick.chance==="spinner"?"the spinner":st.pick.chance==="galton"?"the peg board":"chance"} picks “${a[o]}”`:`Only one word fits: “${a[o]}”`);return l.includes(o)||Xs.add(je.length),je.push(o),Ta(!0),i||Et("#next").focus({preventScroll:!0}),$n()&&(Et("#phase").textContent=Xs.size?"Done. Underlined words are slips of the mechanism.":"Done.",ei()),t}async function ag(){if(Us)return ei();($n()||!je.length)&&ba(),Us=!0,Et("#auto").textContent="Pause";const i=()=>Et("#quick").checked||Qi;for(;Us&&!$n();){const t=await Ml(!0);if(!t||t!==Ui||$n()||!await aa(i()?.22:.5,t))break}$n()&&ei(),Ta(!0)}Et("#next").onclick=()=>{ei(),Ml(!1)};Et("#auto").onclick=ag;Et("#new").onclick=()=>{ei(),ba(),$s(nr())};Et("#choice").onclick=i=>{const t=i.target.closest("button");t&&qs&&qs(+t.dataset.w)};Et("#apart input").oninput=i=>{he.explode=+i.target.value,he.update(),he.fit()};let ne=null;const Dn={mu:.3,drag:0,grow:0,leaf:.5,mat:"PLA"},Ys={how:"push"};async function og(){const i=++un;ei(),document.body.classList.add("busy","live"),cn=null,ti=null,ne=null,Ni();try{const t=await Ye("machine",{id:"live",model:Nn,kinds:["lock","lock"],how:{},settings:{}});if(i!==un)return;const e=new _l(Nn,Dn);e.words=[2,1,4],ne={c:e,queue:[],count:[0,0],t:0},lg(),he.machine(t)}catch(t){i===un&&(mn=t.message)}i===un&&(document.body.classList.remove("busy"),document.body.classList.add("ready"))}function lg(){const{c:i}=ne,t=[...Nn.vocab.map(n=>n==="."?"full stop":n),"START"],e=n=>`<select data-card="${n}" aria-label="${["Newest word","Word before"][n]}">${t.map((s,r)=>`<option value="${r}" ${i.words[n]===r?"selected":""}>${Ji(s)}</option>`).join("")}</select>`;Et("#hands").innerHTML=`<div class="row"><label for="hc">Cards ${e(0)} ${e(1)}</label><input id="hc" type="range" min="-6" max="2.6" step=".1" value="-6"><button data-free="card">Take out</button></div><div class="row"><label for="hB">Pull comb B</label><input id="hB" type="range" min="0" max="${We.pull}" step=".05" value="0"><button data-free="B">Let go</button></div><div class="row"><label for="hC">Pull comb C</label><input id="hC" type="range" min="0" max="${We.pull}" step=".05" value="0"><button data-free="C">Let go</button></div><div class="acts"><button class="main" id="cycle">Do one word for me</button><button id="ten">Do ten</button><button id="clean">Reset all bars</button></div>`}const oa=()=>{ne.queue=[],ne.auto=!1};function M0(i){const{c:t}=ne;ne.queue.push([()=>{i&&(t.words=i,document.querySelectorAll("[data-card]").forEach((e,n)=>{e.value=i[n]}))},0]),_l.moves(Ys.how).forEach(([e,n],s)=>{n.forEach(([r,o],a)=>ne.queue.push([()=>{a||(ne.text=e),r(t)},o])),s===2&&ne.queue.push([()=>{const r=t.wrong(),o=!r.B.length&&!r.C.length;ne.count[o?0:1]++,ne.said=`${yl(t)}. ${o?"Right":"Wrong: the weights say "+wa(t.logic().f)}`},.8])})}const wa=i=>[...i].flatMap((t,e)=>t?[Nn.vocab[e]==="."?"full stop":Nn.vocab[e]]:[]).join(" or ")||"nothing",yl=i=>"It offers "+wa(i.x.C.map(t=>t>1.5?1:0));function cg(i){const t=ne,{c:e}=t;if(t.queue.length){for(t.t-=i;t.t<=0&&t.queue.length;){const[l,c]=t.queue.shift();l(),t.t+=c}t.queue.length||(t.t=0,t.text="")}else t.t=0;if(e.set(Dn),e.step(i),he.lockLive(e),(t.k=(t.k||0)+1)%6)return;const n=e.wrong(),s=We.pull-.1,r=n.A.length+n.B.length+n.C.length,o=e.S.C>s?`${yl(e)}. ${n.B.length||n.C.length?"Wrong: the weights say "+wa(e.logic().f):"Right"}`:e.wedged?"The bars are wider than their channels: nothing moves":e.cardStuck?"A card will not go in: a bar is caught":r?`${r} bar${r>1?"s are":" is"} not where it should be (red)`:t.text||"Every bar is where it should be";Et("#phase").textContent=o;const a=Et("#gauge");if(a&&(a.innerHTML=`<dt>Pull on comb B</dt><dd>${e.force("B").toFixed(1)} N</dd><dt>Pull on comb C</dt><dd>${e.force("C").toFixed(1)} N</dd><dt>Bar furthest from home</dt><dd>${e.S.B<.1&&e.S.C<.1&&e.hand.B===null?Math.max(...[...e.x.B,...e.x.C].map(Math.abs)).toFixed(2)+" mm":"in use"}</dd><dt>Words right</dt><dd>${t.count[0]} of ${t.count[0]+t.count[1]}</dd>`),t.queue.length)for(const[l,c]of[["hc",e.card],["hB",e.S.B],["hC",e.S.C]])Et("#"+l).value=c}Et("#hands").addEventListener("input",i=>{const t=ne==null?void 0:ne.c;if(!t)return;oa();const{id:e,value:n}=i.target;e==="hc"?t.cardTo=+n:e==="hB"||e==="hC"?t.hand[e[1]]=+n:i.target.dataset.card&&(t.words=[...t.words],t.words[+i.target.dataset.card]=+n)});Et("#hands").addEventListener("click",i=>{const t=i.target.closest("button"),e=ne==null?void 0:ne.c;if(!t||!e)return;const n=t.dataset.free;if(n)oa(),n==="card"?(e.cardTo=-6,Et("#hc").value=-6):(e.hand[n]=null,Et("#h"+n).value=0);else if(t.id==="clean"){oa(),e.reset(),ne.count=[0,0];for(const[s,r]of[["hc",-6],["hB",0],["hC",0]])Et("#"+s).value=r}else if(t.id==="cycle")M0();else for(let s=0;s<10;s++)M0([Math.floor(Math.random()*5),Math.floor(Math.random()*5),4])});const Sl=[["mu","Friction",.1,1.5,.05,i=>i.toFixed(2)],["drag","Rough sides",0,.5,.01,i=>i.toFixed(2)+" N"],["grow","Printed too fat",-.15,.15,.005,i=>(i*1e3).toFixed(0)+" µm"],["leaf","Spring leaf",.35,.65,.01,i=>i.toFixed(2)+" mm"]];function hg(){return`<p>Nothing here follows a script. Springs, friction and teeth decide where every bar goes. Pull the combs yourself in the panel under the machine, then make the print worse and see what fails first.</p>
  <h2>How well did it print?</h2>${Sl.map(([i,t,e,n,s,r])=>`<div class="row"><label for="p-${i}">${t}</label><input id="p-${i}" data-ph="${i}" type="range" min="${e}" max="${n}" step="${s}" value="${Dn[i]}"><output>${r(Dn[i])}</output></div>`).join("")}
  <div class="row"><label for="p-mat">Plastic</label><select id="p-mat" data-ph="mat">${["PLA","PETG"].map(i=>`<option ${Dn.mat===i?"selected":""}>${i}</option>`).join("")}</select><span></span></div>
  <div class="row"><label for="p-how">After a word</label><select id="p-how" data-ph="how"><option value="push" ${Ys.how==="push"?"selected":""}>Push the combs home</option><option value="let go" ${Ys.how==="let go"?"selected":""}>Only let go</option></select><span></span></div>
  <h2>Now</h2><dl id="gauge"></dl>
  <h2>What this is</h2><p>Each bar and each pulled spine moves on its own under spring force, friction and contact with the teeth it meets. “Printed too fat” counts per side. “Rough sides” is extra drag on every bar, for strings and blobs.</p><p class="soft">Bars cannot tip, climb over teeth, bend or warp in this view. A slower simulation with full contacts covers tipping and climbing; the two are compared in <code>tools/check-physics.mjs</code>. With “Only let go” this view is too kind: in the full simulation a spine also twists and catches. Friction values are guesses until somebody prints one.</p>`}Et("#panel").addEventListener("input",i=>{var e;const t=(e=i.target.dataset)==null?void 0:e.ph;!t||!ne||(t==="how"?Ys.how=i.target.value:t==="mat"?Dn.mat=i.target.value:(Dn[t]=+i.target.value,i.target.nextElementSibling.textContent=Sl.find(n=>n[0]===t)[5](Dn[t])),ne.count=[0,0])});const ug=[["build","Build"],["physics","Physics"],["compare","Compare"],["scale","Scale"],["print","Print"]],Wr=i=>`<span class="dots" role="img" aria-label="${i} of 5">${[1,2,3,4,5].map(t=>`<i class="${t<=i?"on":""}"></i>`).join("")}</span>`,El={physics:"Simulated with friction",fit:"Every position checked for collisions",estimate:"Estimated from tolerances"},Ai=i=>Math.cbrt(i.print*i.work*i.build)*2,bl=i=>i<1?Math.round(i*60)+" min":Math.round(i)+" h",Ns={};let y0="",S0=null;const dg=()=>{var t,e;const i=JSON.stringify([st.pick,st.play,st.poet,(e=(t=st.own)==null?void 0:t.vocab)==null?void 0:e.length]);return i!==y0&&(y0=i,S0=xp(Re(),st.pick,st.play)),S0};function Ni(){Et("nav").innerHTML=ug.map(([e,n])=>`<button role="tab" data-tab="${e}" aria-selected="${De===e}">${n}</button>`).join("");const i=In.find(e=>e.layers.every((n,s)=>n===st.fam[s]));Et("#what").textContent=De==="physics"?"The four-word test machine, simulated live":i?i.line:"Your own mix";const t=De==="physics"?"":[mn,fg()].filter(Boolean).join(" ");Et("#notice").hidden=!t,Et("#notice").textContent=t,Et("#body").innerHTML={build:pg,physics:hg,compare:wl,scale:_g,print:vg}[De](),De==="compare"&&mg()}const fg=()=>{if(ya())return"";const i=Ln[st.fam[0]].full?1:0,t=st.pick["add"+(i+1)],e=(i?Re().W2:Re().W1).length,n=pl(t,st.play);return`This is one unit, as a sample: there is no complete machine for it yet. At ${st.play.toFixed(2)} mm of joint play I expect it to hold about ${n} inputs; layer ${i+1} has ${e}.${n<e?" The poem shows the slips.":""}`},Xr=i=>`<button data-slot="${i}"><span>${xl(i).name}</span><b>${Pn[st.pick[i]].name}</b><em>Change</em></button>`;function pg(){const i=Re(),t=dg(),e=i.H;return`<h2>Start from a machine</h2><div class="presets">${In.map(n=>`<button data-preset="${n.id}" aria-pressed="${n.layers.every((s,r)=>s===st.fam[r])}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>
  ${st.fam[0]==="lock"&&!st.own?`<h2>Who is writing?</h2><div class="presets">${Ma.map(n=>`<button data-poet="${n.id}" aria-pressed="${n.id===st.poet}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>${i.voice?'<p class="soft">The four voices share the board, combs A and B and all cards. To change the voice you lift off comb C and lay on another.</p>':st.poet==="real"?'<p class="soft">Trained on lines from public-domain books and tested on books it never saw. It beats a look-up table of the same size by about 8 %. The lines hold for three or four words, then drift.</p>':""}`:""}
  <h2>Layer 1 <small>${i.W1.length} inputs, ${e} hidden units</small></h2><div class="slots">${Di[0].map(Xr).join("")}</div>
  <h2>Layer 2 <small>${e} hidden units, ${i.vocab.length} words</small></h2><div class="slots">${Di[1].map(Xr).join("")}</div>
  <h2>Around it</h2><div class="slots">${["enter","remember","chance"].map(Xr).join("")}</div>
  <h2>This machine</h2>${Tl()}
  <h2>How it would write <small>simulated</small></h2><div class="row"><label for="play">Loose joints</label><input id="play" type="range" min="0" max=".6" step=".05" value="${st.play}"><output>${st.play.toFixed(2)} mm</output></div>
  <dl><dt>Words right</dt><dd>${_0(t.words)}</dd><dt>Poems without a slip</dt><dd>${_0(t.poems)}</dd><dt>Different poems in 160</dt><dd>${Math.round(t.distinct*160)}</dd></dl>${st.fam[0]==="lock"?'<p class="soft">The combs stay exact up to 0.25 mm of play each way. Beyond that bars start to jam; this slider does not model jams.</p>':""}`}const Tl=()=>cn?`<dl><dt>Printed parts</dt><dd>${cn.count}${st.fam[0]==="lock"?", of which 4 are the machine and the rest are word cards":""}</dd><dt>Not printed</dt><dd>${cn.bought.join(", ")||"Nothing"}</dd><dt>Plastic</dt><dd>about ${Math.round(cn.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${bl(cn.hours)} on ${cn.plates} plates</dd></dl>`:ya()?'<p class="soft">Measuring the parts.</p>':'<p class="soft">Only a sample of this one can be printed.</p>';function wl(){const i=[...fl],t=st.play;return`<h2>Whole machines</h2><div class="scroll"><table><tr><th>Machine</th><th class="n">Parts</th><th class="n">Plastic</th><th class="n">Printing</th><th>Bought</th></tr>${In.map(e=>{const n=Ns[e.id];return`<tr><td><button data-preset="${e.id}">${e.name}</button></td>${n?`<td class="n">${n.count}</td><td class="n">${Math.round(n.grams/10)*10} g</td><td class="n">${bl(n.hours)}</td><td>${n.bought.length?"Balls":"Nothing"}</td>`:'<td colspan="4" class="soft">Measuring</td>'}</tr>`}).join("")}</table></div>
  <h2>Mechanisms, best first</h2><p>The score combines three marks out of 5: comes off the printer working, calculates reliably, and needs little assembly. The marks are my judgement; the last line of each entry says what is behind them.</p>
  ${i.map(e=>`<h2>${e.name}</h2><table><tr><th></th><th class="n">Print</th><th class="n">Work</th><th class="n">Build</th><th class="n">Score</th></tr>${_a.filter(n=>n.slot===e.id).sort((n,s)=>Ai(s)-Ai(n)).map(n=>`<tr><td><button data-look="${n.id}">${n.name}</button><small>${n.none?"No part":El[n.proof]}${Vs[n.id]?`. ${(s=>s>=300?"No limit found":"Up to "+s+" inputs")(pl(n.id,t))}`:""}${n.bought?`. Needs ${n.bought}`:""}</small></td><td class="n">${n.print}</td><td class="n">${n.work}</td><td class="n">${n.build}</td><td class="n"><b>${Ai(n).toFixed(1)}</b></td></tr>`).join("")}</table>`).join("")}
  <p class="soft">“Up to n inputs” is where one reading in a thousand goes wrong with ${t.toFixed(2)} mm of joint play, from the error estimate for that adder.</p>`}let $r=!1;async function mg(){if(!$r){for(const i of In)if(!Ns[i.id]){$r=!0;try{const t=i.layers[0]==="lock";Ns[i.id]=(await Ye("machine",{id:"cmp",model:t?xa:va,kinds:i.layers.map(e=>Ws[e]),how:{entry:i.pick.enter==="key"?"keys":"drums",memory:"slots"},settings:{}})).info}catch{Ns[i.id]=null}if($r=!1,De!=="compare")return;Et("#body").querySelector(".scroll").outerHTML=new DOMParser().parseFromString(wl(),"text/html").querySelector(".scroll").outerHTML}}}const ts={V:28,H:10},gg=[["This machine",28,10],["Bigger poems",56,46],["200 words",200,150],["1000 words",1e3,600]];function _g(){const{V:i,H:t}=ts,e=Math.ceil(Math.log2(i+1))+2,n=3*e,s=n*t+t*i,r=s*.53/1e4,o=Math.ceil(n/28)*Math.ceil(t/28)+Math.ceil(t/28)*Math.ceil(i/28),a=h=>s*{lock:.73,click:1.6,ball:2.7}[h],l=h=>h<1e3?Math.round(h/10)*10+" g":(h/1e3).toFixed(h<1e4?1:0)+" kg",c=(h,d)=>{const f=er(h),m=[];let _=7;const g=()=>(_=_*16807%2147483647)/2147483647;for(let p=0;p<d;p++)m.push(f.write({rng:g},25).words.join(" ").replace(/ ([.,])/g,"$1"));return m};return`<h2>How far does it go?</h2><p>The machine grows with the number of crossings: every input meets every unit. Double the words and the units, and it is about three to four times as big.</p>
  <div class="presets">${gg.map(([h,d,f])=>`<button data-size="${d},${f}" aria-pressed="${i===d&&t===f}"><b>${h}</b><span>${f} hidden units</span></button>`).join("")}</div>
  <div class="row"><label for="zv">Words</label><input id="zv" type="range" min="10" max="1000" step="2" value="${i}"><output>${i}</output></div><div class="row"><label for="zh">Hidden units</label><input id="zh" type="range" min="4" max="600" step="2" value="${t}"><output>${t}</output></div>
  <dl><dt>Crossings (weights)</dt><dd>${s.toLocaleString("en")}</dd><dt>Working area</dt><dd>${r<1?(r*1e4).toFixed(0)+" cm²":r.toFixed(1)+" m²"}</dd><dt>Tiles of 28 by 28</dt><dd>${o}</dd><dt>Plastic, combs</dt><dd>${l(a("lock"))}</dd><dt>Plastic, star wheels</dt><dd>${l(a("click"))}</dd><dt>Plastic, balls</dt><dd>${l(a("ball"))}</dd></dl><p class="soft">Rough figures, scaled up from the measured parts of the small machines.</p>
  <h2>What limits each kind</h2><ul><li>Combs: an extra tile adds friction, not error. They need more hidden units than counting machines, because they cannot count.</li><li>Star wheels: a wheel counts to 11. Bigger layers need a carry wheel.</li><li>Balls: tall columns. A tile 28 rows deep needs about 6 cm of slope.</li><li>Analog adders stop at 5 to 60 inputs, whatever the size of the printer.</li></ul>
  <h2>What more words buy</h2><p>A trained model of 56 words and 46 hidden units (5 tiles, simulated only) writes:</p>${c(lm,3).map(h=>`<p class="verse">${Ji(h)}</p>`).join("")}<p>The machine on the bench writes:</p>${c(xa,3).map(h=>`<p class="verse">${Ji(h)}</p>`).join("")}
  <h2>Other things than words</h2><p>The same counting layers can read handwritten digits. I trained hole-or-no-hole networks on 8 by 8 pixel digits and tested them on 450 unseen ones:</p><table><tr><th class="n">Hidden units</th><th class="n">Holes</th><th class="n">Digits right</th></tr><tr><td class="n">16</td><td class="n">316</td><td class="n">58 to 67 %</td></tr><tr><td class="n">40</td><td class="n">802</td><td class="n">81 to 83 %</td></tr><tr><td class="n">100</td><td class="n">1,834</td><td class="n">91 %</td></tr></table><p class="soft">Two training runs each. Some units add up 13, so this wants balls or a carry wheel. You would draw the digit with 64 sliders.</p>
  <h2>And GPT-2?</h2><p>124 million weights at one crossing each would cover about 6,600 m²: nearly a football pitch, printed. Its weights are also not yes or no, so in truth several pitches.</p>`}function vg(){const i=st.fam[0];return`<p class="warn"><b>Nobody has printed this yet.</b> The parts are checked in software for collisions, readings, tolerances and, for the combs, friction. Files downloaded before 22 December 2026 had cards that were too short: do not print those. Print the small test first.</p>
  <h2>1. Test print</h2><p>${i==="lock"?"A complete machine with four words. It writes “fox sings moon sings.” It has the same springs and clearances as the big one.":"One small layer, six inputs by four outputs, with the same clearances as the big one."}</p><button data-zip="test">Download test print</button>
  <h2>2. The machine</h2>${Tl()}<p></p><button class="main" data-zip="main" ${ti?"":"disabled"}>Download the machine</button>${i==="lock"&&Re().voice?' <button data-zip="swap">Only this voice’s comb C</button>':""}<p class="soft">A zip with filled plates (3MF), every part (STL) and the assembly steps.</p>
  <h2>Settings</h2><p class="soft">0.4 mm nozzle, 0.2 mm layers, two walls, 15 % infill, no supports. PETG for the combs if you have it: it bends further than PLA.</p>
  ${i==="lock"?'<p class="soft">The combs have one fixed set of clearances: 0.25 mm between tooth and pocket.</p>':`<div class="row"><label for="gap">Clearance</label><input id="gap" type="range" min=".2" max=".45" step=".05" value="${st.set.gap}"><output>${st.set.gap.toFixed(2)} mm</output></div>`}
  <h2>Your own weights</h2><p>Load a JSON file with your vocabulary and weights and the machine is cut again to fit. The download contains <code>model.json</code> as an example of the format.</p><button id="load">Load weights</button> ${st.own?'<button id="unload">Back to mine</button>':""}<input type="file" id="file" accept=".json,application/json" hidden>
  <p class="soft">The same generator runs on the command line: <code>npm run generate -- model.json machine.zip</code></p>
  <h2>Assembly</h2>${i==="lock"?"<ol><li>Lay the base board down.</li><li>Feed the tips of comb A, the inputs, under the name ledge from behind, then press its spine down over the studs.</li><li>Lay comb B across it, teeth up.</li><li>Lay comb C on top, names to the front.</li></ol><p>That is all of it. No screws, glue, axles or balls.</p>":"<p>The steps are in the README of the download: panels and pegs first, then each layer, then the drums or keys. Count on an afternoon.</p>"}`}let ee=null,js=null,Al=null,Vn=0;const xg=i=>Di.findIndex(t=>t.includes(i));function E0(i,t){Al=i,js=t||st.pick[i];const e=xl(i),n=Et("#picker");n.hidden=!1;const s=xg(i),r=_a.filter(o=>o.slot===e.id).sort((o,a)=>Ai(a)-Ai(o));n.innerHTML=`<header><h2>${e.name}</h2><button data-close>Close</button></header><div class="show"><canvas aria-label="Moving sample"></canvas><p></p></div><div id="list"><p class="soft">${e.ask}${s>=0?`, in layer ${s+1}`:""}.</p>${r.map(o=>`<div class="opt" data-id="${o.id}"><button aria-expanded="false"><h3>${o.name}<small>${Ai(o).toFixed(1)}</small></h3><p>${o.how}</p></button><div class="more"><ul><li>${o.good}</li><li class="no">${o.bad}</li></ul><div class="rate"><span>Prints well</span>${Wr(o.print)}<span>Works reliably</span>${Wr(o.work)}<span>Little assembly</span>${Wr(o.build)}</div><p class="soft">${o.none?"":El[o.proof]+". "}${o.bought?"Needs "+o.bought+".":o.none?"No part.":"Nothing to buy."}</p><div class="acts"><button class="main" data-use="${o.id}">${o.id===st.pick[i]?"In use":"Use this"}</button>${o.none?"":'<button data-zip="cell">Download this sample</button>'}</div></div></div>`).join("")}</div>`,ee=new dl(n.querySelector("canvas"),{up:.7}),Cl(js),n.querySelector("[data-close]").focus()}function la(){var i,t;Et("#picker").hidden=!0,Et("#picker").innerHTML="",ee==null||ee.clear(),ee==null||ee.r.dispose(),(t=ee==null?void 0:(i=ee.r).forceContextLoss)==null||t.call(i),ee=null,Vn++}const Rl=i=>`^(?!key|recall|dock|drum|panel|cross|tray)[a-z]+${i}(-\\d+)?$${i===2?"|^finish$|^bail$":""}`;async function Cl(i){js=i;const t=Pn[i],e=++Vn;for(const s of document.querySelectorAll(".opt")){const r=s.dataset.id===i;s.classList.toggle("on",r),s.firstElementChild.setAttribute("aria-expanded",r)}const n=Et(".show p");if(n.textContent=t.none?"Nothing to show: this one needs no part.":"Cutting the sample",ee.clear(),ee.dirty=!0,ee.loop=null,!t.none)try{if(t.cell){const s=await Ye("cell",{id:"cell",name:t.cell});if(e!==Vn)return;ee.sample(s)}else{const[s,r,o]=t.tile;if(s==="lock"){const l=await Ye("machine",{id:"cell",model:Nn,kinds:["lock","lock"],how:{},settings:{}});if(e!==Vn)return;ee.machine(l,{focus:new RegExp("^"+r)}),b0(Nn)}else if(s==="wheels"||s==="balls"){const l=await Ye("machine",{id:"cell",model:sa,kinds:[s,s],how:{entry:"keys",memory:"slots"},settings:{},only:Rl(r)});if(e!==Vn)return;ee.machine(l,{focus:o,turn:r===2?[.8,-1]:[-1,-.5]}),b0(sa)}else{const l={key:"^key-(crow|frog|moon|the|sings|stop)$",drum:"^drum",memory:"^(memory|recall-(crow|frog|fox|moon|rain|snow))$",rail:"^(rail|finder.)$"}[s],c=await Ye("machine",{id:"cell",model:va,kinds:["wheels","wheels"],how:{entry:s==="key"?"keys":"drums",memory:s==="rail"?"rail":"slots"},settings:{},only:l});if(e!==Vn)return;ee.exhibit(c)}}n.textContent=t.cell||!ee.loop?"":"A small one with four words, moving slowly"}catch(s){e===Vn&&(n.textContent=s.message)}}function b0(i){const t=er(i);let e=[t.V];const n=i.kind==="lock",s=n?[{key:1},{push1:1},{add1:1},{pick:1}]:[{shoe:1},{push1:1,push2:1},{add1:1,add2:1},{pick:1}];let r=0,o=ee;const a=()=>{o.pose={...nr(),key:n?0:1};const l=t.step(e);o.show(l,i),e.push(l.word),l.word===t.stop&&(e=[t.V])};if(a(),Qi){o.pose={...ga,key:1,push1:1,add1:1,push2:1,add2:1,pick:1,shoe:1},o.update();return}o.loop=l=>{r+=l/1.5;const c=Math.floor(r);if(c>=s.length){r>s.length+.9&&(r=0,a());return}for(let h=0;h<s.length;h++)for(const d in s[h])o.pose[d]=h<c?1:h>c?0:r-c;o.update()}}async function Mg(i,t){const e=t.textContent;t.disabled=!0,t.textContent="Packing";try{let n=i==="cell"?Pn[js].name:st.fam.map(o=>Ln[o].name).join(" + ");if(i==="test"){const o=st.fam[0],a=Ln[o].full?o:"click";n="Test print, "+Ln[a].name,await Ye("machine",a==="lock"?{id:"test",model:Nn,kinds:["lock","lock"],how:{},settings:{}}:{id:"test",model:sa,kinds:[Ws[a],Ws[a]],how:{entry:"keys"},settings:st.set,only:Rl(1)+"|^pin$|^peg$|^longpeg$"})}i==="swap"&&(n="Voice comb, "+Re().voice,await Ye("machine",{id:i,model:Re(),kinds:["lock","lock"],how:{},settings:{},only:"^combC$"}));const s=await Ye("zip",{id:i,title:n}),r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/zip"})),r.download=`poem-engine-${n.toLowerCase().replace(/[^a-z]+/g,"-")}.zip`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),9e3),t.textContent=e}catch(n){t.textContent="Could not pack: "+n.message}t.disabled=!1}Et("#panel").addEventListener("click",i=>{const t=i.target.closest("button");if(!t)return;const e=t.dataset;if(e.tab){const n=De;De=e.tab,Ni(),n!==De&&(n==="physics"||De==="physics")&&Kn(),Et("#body").scrollTop=0,document.querySelector(`[data-tab=${De}]`).focus()}else if(e.poet)st.poet=e.poet,mn="",Kn();else if(e.preset)Sa(In.find(n=>n.id===e.preset));else if(e.slot)E0(e.slot);else if("close"in e)la();else if(e.use){const n=Al;la(),st.pick[n]!==e.use&&ig(n,e.use)}else if(e.zip)Mg(e.zip,t);else if(e.look){const n=Pn[e.look].slot;E0({weigh:"weigh1",add:"add1",decide:"decide1",pick:"pick2"}[n]||n,e.look)}else e.size?([ts.V,ts.H]=e.size.split(",").map(Number),Is()):t.id==="load"?Et("#file").click():t.id==="unload"?(st.own=null,Kn()):t.parentElement.classList.contains("opt")&&Cl(t.parentElement.dataset.id)});const Is=i=>{var e;const t=Et("#body").scrollTop;Ni(),Et("#body").scrollTop=t,i&&((e=Et("#"+i))==null||e.focus())};Et("#panel").addEventListener("input",i=>{const{id:t,value:e}=i.target;t==="play"?(st.play=+e,Is(t)):t==="zv"?(ts.V=+e,Is(t)):t==="zh"?(ts.H=+e,Is(t)):t==="gap"&&(i.target.nextElementSibling.textContent=(+e).toFixed(2)+" mm")});Et("#panel").addEventListener("change",async i=>{if(i.target.id==="gap"&&(st.set.gap=+i.target.value,Kn()),i.target.id==="file"){const t=i.target.files[0];if(!t)return;try{const e=JSON.parse(await t.text()),n=yp(e);if(n.length)throw new Error(n.join(". "));if(st.own=e,e.kind==="lock"!=(st.fam[0]==="lock"))return Sa(In[e.kind==="lock"?0:1]);mn="",Kn()}catch(e){mn="Could not use that file: "+e.message,Ni()}}});addEventListener("keydown",i=>{i.key==="Escape"&&!Et("#picker").hidden&&la()});let T0=performance.now();const Ll=i=>{var e;const t=Math.min(.1,(i-T0)/1e3);T0=i,ne&&cg(t),he.render(Qi?0:t),ee&&((e=ee.loop)==null||e.call(ee,t),ee.render(Qi?0:t)),requestAnimationFrame(Ll)};requestAnimationFrame(Ll);const es=location.hash.slice(1).replace(/^m=/,""),yg=In.find(i=>i.id===es);es==="physics"&&(De=es);Ma.some(i=>i.id===es)&&(st.poet=es);Sa(yg||In[0]);
