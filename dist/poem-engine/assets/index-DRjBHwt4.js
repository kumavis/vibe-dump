(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))n(s);new MutationObserver(s=>{for(const r of s)if(r.type==="childList")for(const a of r.addedNodes)a.tagName==="LINK"&&a.rel==="modulepreload"&&n(a)}).observe(document,{childList:!0,subtree:!0});function e(s){const r={};return s.integrity&&(r.integrity=s.integrity),s.referrerPolicy&&(r.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?r.credentials="include":s.crossOrigin==="anonymous"?r.credentials="omit":r.credentials="same-origin",r}function n(s){if(s.ep)return;s.ep=!0;const r=e(s);fetch(s.href,r)}})();/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */const vo="160",ai={ROTATE:0,DOLLY:1,PAN:2},li={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},K1=0,Xo=1,Z1=2,F0=1,B0=2,fn=3,In=0,Pe=1,pn=2,Rn=0,Ri=1,$o=2,qo=3,Yo=4,J1=5,jn=100,Q1=101,tl=102,jo=103,Ko=104,el=200,nl=201,il=202,sl=203,eo=204,no=205,rl=206,ol=207,al=208,ll=209,cl=210,hl=211,ul=212,dl=213,fl=214,pl=0,ml=1,gl=2,Gs=3,_l=4,vl=5,xl=6,Ml=7,k0=0,yl=1,Sl=2,Pn=0,bl=1,El=2,wl=3,Tl=4,Al=5,Cl=6,z0=300,Ui=301,Ni=302,io=303,so=304,ir=306,ro=1e3,Ke=1001,oo=1002,Te=1003,Zo=1004,mr=1005,He=1006,Rl=1007,ts=1008,Ln=1009,Pl=1010,Ll=1011,xo=1012,H0=1013,An=1014,Cn=1015,es=1016,G0=1017,V0=1018,Jn=1020,Dl=1021,Ze=1023,Ul=1024,Nl=1025,Qn=1026,Ii=1027,Il=1028,W0=1029,Ol=1030,X0=1031,$0=1033,gr=33776,_r=33777,vr=33778,xr=33779,Jo=35840,Qo=35841,ta=35842,ea=35843,q0=36196,na=37492,ia=37496,sa=37808,ra=37809,oa=37810,aa=37811,la=37812,ca=37813,ha=37814,ua=37815,da=37816,fa=37817,pa=37818,ma=37819,ga=37820,_a=37821,Mr=36492,va=36494,xa=36495,Fl=36283,Ma=36284,ya=36285,Sa=36286,Y0=3e3,ti=3001,Bl=3200,kl=3201,j0=0,zl=1,Ve="",xe="srgb",gn="srgb-linear",Mo="display-p3",sr="display-p3-linear",Vs="linear",ee="srgb",Ws="rec709",Xs="p3",ci=7680,ba=519,Hl=512,Gl=513,Vl=514,K0=515,Wl=516,Xl=517,$l=518,ql=519,Ea=35044,wa="300 es",ao=1035,mn=2e3,$s=2001;class oi{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});const n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;const n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;const s=this._listeners[t];if(s!==void 0){const r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;const n=this._listeners[t.type];if(n!==void 0){t.target=this;const s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}}const be=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Os=Math.PI/180,lo=180/Math.PI;function rs(){const i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(be[i&255]+be[i>>8&255]+be[i>>16&255]+be[i>>24&255]+"-"+be[t&255]+be[t>>8&255]+"-"+be[t>>16&15|64]+be[t>>24&255]+"-"+be[e&63|128]+be[e>>8&255]+"-"+be[e>>16&255]+be[e>>24&255]+be[n&255]+be[n>>8&255]+be[n>>16&255]+be[n>>24&255]).toLowerCase()}function Me(i,t,e){return Math.max(t,Math.min(e,i))}function Yl(i,t){return(i%t+t)%t}function yr(i,t,e){return(1-e)*i+e*t}function Ta(i){return(i&i-1)===0&&i!==0}function co(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Vi(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ce(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}const jl={DEG2RAD:Os};class gt{constructor(t=0,e=0){gt.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){const e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){const n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}}class Wt{constructor(t,e,n,s,r,a,o,l,c){Wt.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){const h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){const e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],p=n[5],_=n[8],g=s[0],m=s[3],d=s[6],M=s[1],v=s[4],b=s[7],R=s[2],T=s[5],C=s[8];return r[0]=a*g+o*M+l*R,r[3]=a*m+o*v+l*T,r[6]=a*d+o*b+l*C,r[1]=c*g+h*M+u*R,r[4]=c*m+h*v+u*T,r[7]=c*d+h*b+u*C,r[2]=f*g+p*M+_*R,r[5]=f*m+p*v+_*T,r[8]=f*d+p*b+_*C,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*r,p=c*r-a*l,_=e*u+n*f+s*p;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);const g=1/_;return t[0]=u*g,t[1]=(s*c-h*n)*g,t[2]=(o*n-s*a)*g,t[3]=f*g,t[4]=(h*e-s*l)*g,t[5]=(s*r-o*e)*g,t[6]=p*g,t[7]=(n*l-c*e)*g,t[8]=(a*e-n*r)*g,this}transpose(){let t;const e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){const e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){const l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return this.premultiply(Sr.makeScale(t,e)),this}rotate(t){return this.premultiply(Sr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Sr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}}const Sr=new Wt;function Z0(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function qs(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Kl(){const i=qs("canvas");return i.style.display="block",i}const Aa={};function Zi(i){i in Aa||(Aa[i]=!0,console.warn(i))}const Ca=new Wt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Ra=new Wt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),cs={[gn]:{transfer:Vs,primaries:Ws,toReference:i=>i,fromReference:i=>i},[xe]:{transfer:ee,primaries:Ws,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[sr]:{transfer:Vs,primaries:Xs,toReference:i=>i.applyMatrix3(Ra),fromReference:i=>i.applyMatrix3(Ca)},[Mo]:{transfer:ee,primaries:Xs,toReference:i=>i.convertSRGBToLinear().applyMatrix3(Ra),fromReference:i=>i.applyMatrix3(Ca).convertLinearToSRGB()}},Zl=new Set([gn,sr]),Jt={enabled:!0,_workingColorSpace:gn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!Zl.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;const n=cs[t].toReference,s=cs[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return cs[i].primaries},getTransfer:function(i){return i===Ve?Vs:cs[i].transfer}};function Pi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function br(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}let hi;class J0{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{hi===void 0&&(hi=qs("canvas")),hi.width=t.width,hi.height=t.height;const n=hi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=hi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){const e=qs("canvas");e.width=t.width,e.height=t.height;const n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);const s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=Pi(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){const e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Pi(e[n]/255)*255):e[n]=Pi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}}let Jl=0;class Q0{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Jl++}),this.uuid=rs(),this.data=t,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];const n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Er(s[a].image)):r.push(Er(s[a]))}else r=Er(s);n.url=r}return e||(t.images[this.uuid]=n),n}}function Er(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?J0.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}let Ql=0;class Oe extends oi{constructor(t=Oe.DEFAULT_IMAGE,e=Oe.DEFAULT_MAPPING,n=Ke,s=Ke,r=He,a=ts,o=Ze,l=Ln,c=Oe.DEFAULT_ANISOTROPY,h=Ve){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Ql++}),this.uuid=rs(),this.name="",this.source=new Q0(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new gt(0,0),this.repeat=new gt(1,1),this.center=new gt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Wt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(Zi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===ti?xe:Ve),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){const e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];const n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==z0)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ro:t.x=t.x-Math.floor(t.x);break;case Ke:t.x=t.x<0?0:1;break;case oo:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ro:t.y=t.y-Math.floor(t.y);break;case Ke:t.y=t.y<0?0:1;break;case oo:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return Zi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===xe?ti:Y0}set encoding(t){Zi("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=t===ti?xe:Ve}}Oe.DEFAULT_IMAGE=null;Oe.DEFAULT_MAPPING=z0;Oe.DEFAULT_ANISOTROPY=1;class _e{constructor(t=0,e=0,n=0,s=1){_e.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);const e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r;const l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],p=l[5],_=l[9],g=l[2],m=l[6],d=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(_+m)<.1&&Math.abs(c+p+d-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;const v=(c+1)/2,b=(p+1)/2,R=(d+1)/2,T=(h+f)/4,C=(u+g)/4,H=(_+m)/4;return v>b&&v>R?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=T/n,r=C/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=T/s,r=H/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=C/r,s=H/r),this.set(n,s,r,e),this}let M=Math.sqrt((m-_)*(m-_)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(M)<.001&&(M=1),this.x=(m-_)/M,this.y=(u-g)/M,this.z=(f-h)/M,this.w=Math.acos((c+p+d-1)/2),this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}}class tc extends oi{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new _e(0,0,t,e),this.scissorTest=!1,this.viewport=new _e(0,0,t,e);const s={width:t,height:e,depth:1};n.encoding!==void 0&&(Zi("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===ti?xe:Ve),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:He,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new Oe(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(t,e,n=1){(this.width!==t||this.height!==e||this.depth!==n)&&(this.width=t,this.height=e,this.depth=n,this.texture.image.width=t,this.texture.image.height=e,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.texture=t.texture.clone(),this.texture.isRenderTargetTexture=!0;const e=Object.assign({},t.texture.image);return this.texture.source=new Q0(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}}class ii extends tc{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}}class t1 extends Oe{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Ke,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class ec extends Oe{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Te,this.minFilter=Te,this.wrapR=Ke,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}}class si{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3];const f=r[a+0],p=r[a+1],_=r[a+2],g=r[a+3];if(o===0){t[e+0]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u;return}if(o===1){t[e+0]=f,t[e+1]=p,t[e+2]=_,t[e+3]=g;return}if(u!==g||l!==f||c!==p||h!==_){let m=1-o;const d=l*f+c*p+h*_+u*g,M=d>=0?1:-1,v=1-d*d;if(v>Number.EPSILON){const R=Math.sqrt(v),T=Math.atan2(R,d*M);m=Math.sin(m*T)/R,o=Math.sin(o*T)/R}const b=o*M;if(l=l*m+f*b,c=c*m+p*b,h=h*m+_*b,u=u*m+g*b,m===1-o){const R=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=R,c*=R,h*=R,u*=R}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){const o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],f=r[a+1],p=r[a+2],_=r[a+3];return t[e]=o*_+h*u+l*p-c*f,t[e+1]=l*_+h*f+c*u-o*p,t[e+2]=c*_+h*p+o*f-l*u,t[e+3]=h*_-o*u-l*f-c*p,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){const n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),f=l(n/2),p=l(s/2),_=l(r/2);switch(a){case"XYZ":this._x=f*h*u+c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u-f*p*_;break;case"YXZ":this._x=f*h*u+c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u+f*p*_;break;case"ZXY":this._x=f*h*u-c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u-f*p*_;break;case"ZYX":this._x=f*h*u-c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u+f*p*_;break;case"YZX":this._x=f*h*u+c*p*_,this._y=c*p*u+f*h*_,this._z=c*h*_-f*p*u,this._w=c*h*u-f*p*_;break;case"XZY":this._x=f*h*u-c*p*_,this._y=c*p*u-f*h*_,this._z=c*h*_+f*p*u,this._w=c*h*u+f*p*_;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){const n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){const e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=n+o+u;if(f>0){const p=.5/Math.sqrt(f+1);this._w=.25/p,this._x=(h-l)*p,this._y=(r-c)*p,this._z=(a-s)*p}else if(n>o&&n>u){const p=2*Math.sqrt(1+n-o-u);this._w=(h-l)/p,this._x=.25*p,this._y=(s+a)/p,this._z=(r+c)/p}else if(o>u){const p=2*Math.sqrt(1+o-n-u);this._w=(r-c)/p,this._x=(s+a)/p,this._y=.25*p,this._z=(l+h)/p}else{const p=2*Math.sqrt(1+u-n-o);this._w=(a-s)/p,this._x=(r+c)/p,this._y=(l+h)/p,this._z=.25*p}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Me(this.dot(t),-1,1)))}rotateTowards(t,e){const n=this.angleTo(t);if(n===0)return this;const s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){const n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);const n=this._x,s=this._y,r=this._z,a=this._w;let o=a*t._w+n*t._x+s*t._y+r*t._z;if(o<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,o=-o):this.copy(t),o>=1)return this._w=a,this._x=n,this._y=s,this._z=r,this;const l=1-o*o;if(l<=Number.EPSILON){const p=1-e;return this._w=p*a+e*this._w,this._x=p*n+e*this._x,this._y=p*s+e*this._y,this._z=p*r+e*this._z,this.normalize(),this}const c=Math.sqrt(l),h=Math.atan2(c,o),u=Math.sin((1-e)*h)/c,f=Math.sin(e*h)/c;return this._w=a*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){const t=Math.random(),e=Math.sqrt(1-t),n=Math.sqrt(t),s=2*Math.PI*Math.random(),r=2*Math.PI*Math.random();return this.set(e*Math.cos(s),n*Math.sin(r),n*Math.cos(r),e*Math.sin(s))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}}class D{constructor(t=0,e=0,n=0){D.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Pa.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Pa.setFromAxisAngle(t,e))}applyMatrix3(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){const e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){const e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){const e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){const n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){const n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){const e=t.lengthSq();if(e===0)return this.set(0,0,0);const n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return wr.copy(this).projectOnVector(t),this.sub(wr)}reflect(t){return this.sub(wr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){const e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;const n=this.dot(t)/e;return Math.acos(Me(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){const e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){const s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){const e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){const e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){const t=(Math.random()-.5)*2,e=Math.random()*Math.PI*2,n=Math.sqrt(1-t**2);return this.x=n*Math.cos(e),this.y=n*Math.sin(e),this.z=t,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}}const wr=new D,Pa=new si;class _n{constructor(t=new D(1/0,1/0,1/0),e=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint($e.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint($e.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){const n=$e.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);const n=t.geometry;if(n!==void 0){const r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,$e):$e.fromBufferAttribute(r,a),$e.applyMatrix4(t.matrixWorld),this.expandByPoint($e);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),hs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),hs.copy(n.boundingBox)),hs.applyMatrix4(t.matrixWorld),this.union(hs)}const s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return!(t.x<this.min.x||t.x>this.max.x||t.y<this.min.y||t.y>this.max.y||t.z<this.min.z||t.z>this.max.z)}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return!(t.max.x<this.min.x||t.min.x>this.max.x||t.max.y<this.min.y||t.min.y>this.max.y||t.max.z<this.min.z||t.min.z>this.max.z)}intersectsSphere(t){return this.clampPoint(t.center,$e),$e.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Wi),us.subVectors(this.max,Wi),ui.subVectors(t.a,Wi),di.subVectors(t.b,Wi),fi.subVectors(t.c,Wi),xn.subVectors(di,ui),Mn.subVectors(fi,di),Vn.subVectors(ui,fi);let e=[0,-xn.z,xn.y,0,-Mn.z,Mn.y,0,-Vn.z,Vn.y,xn.z,0,-xn.x,Mn.z,0,-Mn.x,Vn.z,0,-Vn.x,-xn.y,xn.x,0,-Mn.y,Mn.x,0,-Vn.y,Vn.x,0];return!Tr(e,ui,di,fi,us)||(e=[1,0,0,0,1,0,0,0,1],!Tr(e,ui,di,fi,us))?!1:(ds.crossVectors(xn,Mn),e=[ds.x,ds.y,ds.z],Tr(e,ui,di,fi,us))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,$e).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize($e).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(an[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),an[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),an[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),an[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),an[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),an[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),an[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),an[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(an),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}}const an=[new D,new D,new D,new D,new D,new D,new D,new D],$e=new D,hs=new _n,ui=new D,di=new D,fi=new D,xn=new D,Mn=new D,Vn=new D,Wi=new D,us=new D,ds=new D,Wn=new D;function Tr(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Wn.fromArray(i,r);const o=s.x*Math.abs(Wn.x)+s.y*Math.abs(Wn.y)+s.z*Math.abs(Wn.z),l=t.dot(Wn),c=e.dot(Wn),h=n.dot(Wn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}const nc=new _n,Xi=new D,Ar=new D;class os{constructor(t=new D,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){const n=this.center;e!==void 0?n.copy(e):nc.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){const e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){const n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Xi.subVectors(t,this.center);const e=Xi.lengthSq();if(e>this.radius*this.radius){const n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Xi,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ar.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Xi.copy(t.center).add(Ar)),this.expandByPoint(Xi.copy(t.center).sub(Ar))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}}const ln=new D,Cr=new D,fs=new D,yn=new D,Rr=new D,ps=new D,Pr=new D;class e1{constructor(t=new D,e=new D(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,ln)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);const n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){const e=ln.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(ln.copy(this.origin).addScaledVector(this.direction,e),ln.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Cr.copy(t).add(e).multiplyScalar(.5),fs.copy(e).sub(t).normalize(),yn.copy(this.origin).sub(Cr);const r=t.distanceTo(e)*.5,a=-this.direction.dot(fs),o=yn.dot(this.direction),l=-yn.dot(fs),c=yn.lengthSq(),h=Math.abs(1-a*a);let u,f,p,_;if(h>0)if(u=a*l-o,f=a*o-l,_=r*h,u>=0)if(f>=-_)if(f<=_){const g=1/h;u*=g,f*=g,p=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;else f<=-_?(u=Math.max(0,-(-a*r+o)),f=u>0?-r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c):f<=_?(u=0,f=Math.min(Math.max(-r,-l),r),p=f*(f+2*l)+c):(u=Math.max(0,-(a*r+o)),f=u>0?r:Math.min(Math.max(-r,-l),r),p=-u*u+f*(f+2*l)+c);else f=a>0?-r:r,u=Math.max(0,-(a*f+o)),p=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(Cr).addScaledVector(fs,f),p}intersectSphere(t,e){ln.subVectors(t.center,this.origin);const n=ln.dot(this.direction),s=ln.dot(ln)-n*n,r=t.radius*t.radius;if(s>r)return null;const a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){const e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;const n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){const n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){const e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l;const c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(t.min.x-f.x)*c,s=(t.max.x-f.x)*c):(n=(t.max.x-f.x)*c,s=(t.min.x-f.x)*c),h>=0?(r=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,ln)!==null}intersectTriangle(t,e,n,s,r){Rr.subVectors(e,t),ps.subVectors(n,t),Pr.crossVectors(Rr,ps);let a=this.direction.dot(Pr),o;if(a>0){if(s)return null;o=1}else if(a<0)o=-1,a=-a;else return null;yn.subVectors(this.origin,t);const l=o*this.direction.dot(ps.crossVectors(yn,ps));if(l<0)return null;const c=o*this.direction.dot(Rr.cross(yn));if(c<0||l+c>a)return null;const h=-o*yn.dot(Pr);return h<0?null:this.at(h/a,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}}class Xt{constructor(t,e,n,s,r,a,o,l,c,h,u,f,p,_,g,m){Xt.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,f,p,_,g,m)}set(t,e,n,s,r,a,o,l,c,h,u,f,p,_,g,m){const d=this.elements;return d[0]=t,d[4]=e,d[8]=n,d[12]=s,d[1]=r,d[5]=a,d[9]=o,d[13]=l,d[2]=c,d[6]=h,d[10]=u,d[14]=f,d[3]=p,d[7]=_,d[11]=g,d[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Xt().fromArray(this.elements)}copy(t){const e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){const e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){const e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){const e=this.elements,n=t.elements,s=1/pi.setFromMatrixColumn(t,0).length(),r=1/pi.setFromMatrixColumn(t,1).length(),a=1/pi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){const e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){const f=a*h,p=a*u,_=o*h,g=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=p+_*c,e[5]=f-g*c,e[9]=-o*l,e[2]=g-f*c,e[6]=_+p*c,e[10]=a*l}else if(t.order==="YXZ"){const f=l*h,p=l*u,_=c*h,g=c*u;e[0]=f+g*o,e[4]=_*o-p,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=p*o-_,e[6]=g+f*o,e[10]=a*l}else if(t.order==="ZXY"){const f=l*h,p=l*u,_=c*h,g=c*u;e[0]=f-g*o,e[4]=-a*u,e[8]=_+p*o,e[1]=p+_*o,e[5]=a*h,e[9]=g-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){const f=a*h,p=a*u,_=o*h,g=o*u;e[0]=l*h,e[4]=_*c-p,e[8]=f*c+g,e[1]=l*u,e[5]=g*c+f,e[9]=p*c-_,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){const f=a*l,p=a*c,_=o*l,g=o*c;e[0]=l*h,e[4]=g-f*u,e[8]=_*u+p,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=p*u+_,e[10]=f-g*u}else if(t.order==="XZY"){const f=a*l,p=a*c,_=o*l,g=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+g,e[5]=a*h,e[9]=p*u-_,e[2]=_*u-p,e[6]=o*h,e[10]=g*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ic,t,sc)}lookAt(t,e,n){const s=this.elements;return Ue.subVectors(t,e),Ue.lengthSq()===0&&(Ue.z=1),Ue.normalize(),Sn.crossVectors(n,Ue),Sn.lengthSq()===0&&(Math.abs(n.z)===1?Ue.x+=1e-4:Ue.z+=1e-4,Ue.normalize(),Sn.crossVectors(n,Ue)),Sn.normalize(),ms.crossVectors(Ue,Sn),s[0]=Sn.x,s[4]=ms.x,s[8]=Ue.x,s[1]=Sn.y,s[5]=ms.y,s[9]=Ue.y,s[2]=Sn.z,s[6]=ms.z,s[10]=Ue.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){const n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],p=n[13],_=n[2],g=n[6],m=n[10],d=n[14],M=n[3],v=n[7],b=n[11],R=n[15],T=s[0],C=s[4],H=s[8],y=s[12],w=s[1],N=s[5],W=s[9],Q=s[13],L=s[2],F=s[6],V=s[10],q=s[14],$=s[3],X=s[7],j=s[11],nt=s[15];return r[0]=a*T+o*w+l*L+c*$,r[4]=a*C+o*N+l*F+c*X,r[8]=a*H+o*W+l*V+c*j,r[12]=a*y+o*Q+l*q+c*nt,r[1]=h*T+u*w+f*L+p*$,r[5]=h*C+u*N+f*F+p*X,r[9]=h*H+u*W+f*V+p*j,r[13]=h*y+u*Q+f*q+p*nt,r[2]=_*T+g*w+m*L+d*$,r[6]=_*C+g*N+m*F+d*X,r[10]=_*H+g*W+m*V+d*j,r[14]=_*y+g*Q+m*q+d*nt,r[3]=M*T+v*w+b*L+R*$,r[7]=M*C+v*N+b*F+R*X,r[11]=M*H+v*W+b*V+R*j,r[15]=M*y+v*Q+b*q+R*nt,this}multiplyScalar(t){const e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){const t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],p=t[14],_=t[3],g=t[7],m=t[11],d=t[15];return _*(+r*l*u-s*c*u-r*o*f+n*c*f+s*o*p-n*l*p)+g*(+e*l*p-e*c*f+r*a*f-s*a*p+s*c*h-r*l*h)+m*(+e*c*u-e*o*p-r*a*u+n*a*p+r*o*h-n*c*h)+d*(-s*o*h-e*l*u+e*o*f+s*a*u-n*a*f+n*l*h)}transpose(){const t=this.elements;let e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){const s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){const t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],p=t[11],_=t[12],g=t[13],m=t[14],d=t[15],M=u*m*c-g*f*c+g*l*p-o*m*p-u*l*d+o*f*d,v=_*f*c-h*m*c-_*l*p+a*m*p+h*l*d-a*f*d,b=h*g*c-_*u*c+_*o*p-a*g*p-h*o*d+a*u*d,R=_*u*l-h*g*l-_*o*f+a*g*f+h*o*m-a*u*m,T=e*M+n*v+s*b+r*R;if(T===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);const C=1/T;return t[0]=M*C,t[1]=(g*f*r-u*m*r-g*s*p+n*m*p+u*s*d-n*f*d)*C,t[2]=(o*m*r-g*l*r+g*s*c-n*m*c-o*s*d+n*l*d)*C,t[3]=(u*l*r-o*f*r-u*s*c+n*f*c+o*s*p-n*l*p)*C,t[4]=v*C,t[5]=(h*m*r-_*f*r+_*s*p-e*m*p-h*s*d+e*f*d)*C,t[6]=(_*l*r-a*m*r-_*s*c+e*m*c+a*s*d-e*l*d)*C,t[7]=(a*f*r-h*l*r+h*s*c-e*f*c-a*s*p+e*l*p)*C,t[8]=b*C,t[9]=(_*u*r-h*g*r-_*n*p+e*g*p+h*n*d-e*u*d)*C,t[10]=(a*g*r-_*o*r+_*n*c-e*g*c-a*n*d+e*o*d)*C,t[11]=(h*o*r-a*u*r-h*n*c+e*u*c+a*n*p-e*o*p)*C,t[12]=R*C,t[13]=(h*g*s-_*u*s+_*n*f-e*g*f-h*n*m+e*u*m)*C,t[14]=(_*o*s-a*g*s-_*n*l+e*g*l+a*n*m-e*o*m)*C,t[15]=(a*u*s-h*o*s+h*n*l-e*u*l-a*n*f+e*o*f)*C,this}scale(t){const e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){const t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){const e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){const e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){const n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){const s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,f=r*c,p=r*h,_=r*u,g=a*h,m=a*u,d=o*u,M=l*c,v=l*h,b=l*u,R=n.x,T=n.y,C=n.z;return s[0]=(1-(g+d))*R,s[1]=(p+b)*R,s[2]=(_-v)*R,s[3]=0,s[4]=(p-b)*T,s[5]=(1-(f+d))*T,s[6]=(m+M)*T,s[7]=0,s[8]=(_+v)*C,s[9]=(m-M)*C,s[10]=(1-(f+g))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){const s=this.elements;let r=pi.set(s[0],s[1],s[2]).length();const a=pi.set(s[4],s[5],s[6]).length(),o=pi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],qe.copy(this);const c=1/r,h=1/a,u=1/o;return qe.elements[0]*=c,qe.elements[1]*=c,qe.elements[2]*=c,qe.elements[4]*=h,qe.elements[5]*=h,qe.elements[6]*=h,qe.elements[8]*=u,qe.elements[9]*=u,qe.elements[10]*=u,e.setFromRotationMatrix(qe),n.x=r,n.y=a,n.z=o,this}makePerspective(t,e,n,s,r,a,o=mn){const l=this.elements,c=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s);let p,_;if(o===mn)p=-(a+r)/(a-r),_=-2*a*r/(a-r);else if(o===$s)p=-a/(a-r),_=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=c,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=h,l[9]=f,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=_,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=mn){const l=this.elements,c=1/(e-t),h=1/(n-s),u=1/(a-r),f=(e+t)*c,p=(n+s)*h;let _,g;if(o===mn)_=(a+r)*u,g=-2*u;else if(o===$s)_=r*u,g=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-f,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-p,l[2]=0,l[6]=0,l[10]=g,l[14]=-_,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){const e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){const n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}}const pi=new D,qe=new Xt,ic=new D(0,0,0),sc=new D(1,1,1),Sn=new D,ms=new D,Ue=new D,La=new Xt,Da=new si;class rr{constructor(t=0,e=0,n=0,s=rr.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){const s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],f=s[6],p=s[10];switch(e){case"XYZ":this._y=Math.asin(Me(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,p),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Me(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,p),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Me(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,p),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Me(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,p),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Me(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,p));break;case"XZY":this._z=Math.asin(-Me(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,p),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return La.makeRotationFromQuaternion(t),this.setFromRotationMatrix(La,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Da.setFromEuler(this),this.setFromQuaternion(Da,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}}rr.DEFAULT_ORDER="XYZ";class n1{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}}let rc=0;const Ua=new D,mi=new si,cn=new Xt,gs=new D,$i=new D,oc=new D,ac=new si,Na=new D(1,0,0),Ia=new D(0,1,0),Oa=new D(0,0,1),lc={type:"added"},cc={type:"removed"};class ye extends oi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rc++}),this.uuid=rs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=ye.DEFAULT_UP.clone();const t=new D,e=new rr,n=new si,s=new D(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Xt},normalMatrix:{value:new Wt}}),this.matrix=new Xt,this.matrixWorld=new Xt,this.matrixAutoUpdate=ye.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new n1,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return mi.setFromAxisAngle(t,e),this.quaternion.multiply(mi),this}rotateOnWorldAxis(t,e){return mi.setFromAxisAngle(t,e),this.quaternion.premultiply(mi),this}rotateX(t){return this.rotateOnAxis(Na,t)}rotateY(t){return this.rotateOnAxis(Ia,t)}rotateZ(t){return this.rotateOnAxis(Oa,t)}translateOnAxis(t,e){return Ua.copy(t).applyQuaternion(this.quaternion),this.position.add(Ua.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Na,t)}translateY(t){return this.translateOnAxis(Ia,t)}translateZ(t){return this.translateOnAxis(Oa,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(cn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?gs.copy(t):gs.set(t,e,n);const s=this.parent;this.updateWorldMatrix(!0,!1),$i.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?cn.lookAt($i,gs,this.up):cn.lookAt(gs,$i,this.up),this.quaternion.setFromRotationMatrix(cn),s&&(cn.extractRotation(s.matrixWorld),mi.setFromRotationMatrix(cn),this.quaternion.premultiply(mi.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.parent!==null&&t.parent.remove(t),t.parent=this,this.children.push(t),t.dispatchEvent(lc)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}const e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(cc)),this}removeFromParent(){const t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),cn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),cn.multiply(t.parent.matrixWorld)),t.applyMatrix4(cn),this.add(t),t.updateWorldMatrix(!1,!0),this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){const a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);const s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,t,oc),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($i,ac,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);const e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);const e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){const e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,t=!0);const e=this.children;for(let n=0,s=e.length;n<s;n++){const r=e[n];(r.matrixWorldAutoUpdate===!0||t===!0)&&r.updateMatrixWorld(t)}}updateWorldMatrix(t,e){const n=this.parent;if(t===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),e===!0){const s=this.children;for(let r=0,a=s.length;r<a;r++){const o=s[r];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(t){const e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});const s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()})),s.maxGeometryCount=this._maxGeometryCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);const o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){const l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){const u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){const o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){const l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){const o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),p=a(t.animations),_=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),p.length>0&&(n.animations=p),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){const l=[];for(const c in o){const h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){const s=t.children[n];this.add(s.clone())}return this}}ye.DEFAULT_UP=new D(0,1,0);ye.DEFAULT_MATRIX_AUTO_UPDATE=!0;ye.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;const Ye=new D,hn=new D,Lr=new D,un=new D,gi=new D,_i=new D,Fa=new D,Dr=new D,Ur=new D,Nr=new D;let _s=!1;class je{constructor(t=new D,e=new D,n=new D){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Ye.subVectors(t,e),s.cross(Ye);const r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Ye.subVectors(s,e),hn.subVectors(n,e),Lr.subVectors(t,e);const a=Ye.dot(Ye),o=Ye.dot(hn),l=Ye.dot(Lr),c=hn.dot(hn),h=hn.dot(Lr),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;const f=1/u,p=(c*l-o*h)*f,_=(a*h-o*l)*f;return r.set(1-p-_,_,p)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,un)===null?!1:un.x>=0&&un.y>=0&&un.x+un.y<=1}static getUV(t,e,n,s,r,a,o,l){return _s===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),_s=!0),this.getInterpolation(t,e,n,s,r,a,o,l)}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,un)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,un.x),l.addScaledVector(a,un.y),l.addScaledVector(o,un.z),l)}static isFrontFacing(t,e,n,s){return Ye.subVectors(n,e),hn.subVectors(t,e),Ye.cross(hn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Ye.subVectors(this.c,this.b),hn.subVectors(this.a,this.b),Ye.cross(hn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return je.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return je.getBarycoord(t,this.a,this.b,this.c,e)}getUV(t,e,n,s,r){return _s===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),_s=!0),je.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}getInterpolation(t,e,n,s,r){return je.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return je.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return je.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){const n=this.a,s=this.b,r=this.c;let a,o;gi.subVectors(s,n),_i.subVectors(r,n),Dr.subVectors(t,n);const l=gi.dot(Dr),c=_i.dot(Dr);if(l<=0&&c<=0)return e.copy(n);Ur.subVectors(t,s);const h=gi.dot(Ur),u=_i.dot(Ur);if(h>=0&&u<=h)return e.copy(s);const f=l*u-h*c;if(f<=0&&l>=0&&h<=0)return a=l/(l-h),e.copy(n).addScaledVector(gi,a);Nr.subVectors(t,r);const p=gi.dot(Nr),_=_i.dot(Nr);if(_>=0&&p<=_)return e.copy(r);const g=p*c-l*_;if(g<=0&&c>=0&&_<=0)return o=c/(c-_),e.copy(n).addScaledVector(_i,o);const m=h*_-p*u;if(m<=0&&u-h>=0&&p-_>=0)return Fa.subVectors(r,s),o=(u-h)/(u-h+(p-_)),e.copy(s).addScaledVector(Fa,o);const d=1/(m+g+f);return a=g*d,o=f*d,e.copy(n).addScaledVector(gi,a).addScaledVector(_i,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}}const i1={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},bn={h:0,s:0,l:0},vs={h:0,s:0,l:0};function Ir(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}class Ot{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){const s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=xe){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Jt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Jt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Jt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Jt.workingColorSpace){if(t=Yl(t,1),e=Me(e,0,1),n=Me(n,0,1),e===0)this.r=this.g=this.b=n;else{const r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=Ir(a,r,t+1/3),this.g=Ir(a,r,t),this.b=Ir(a,r,t-1/3)}return Jt.toWorkingColorSpace(this,s),this}setStyle(t,e=xe){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r;const a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){const r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=xe){const n=i1[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Pi(t.r),this.g=Pi(t.g),this.b=Pi(t.b),this}copyLinearToSRGB(t){return this.r=br(t.r),this.g=br(t.g),this.b=br(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=xe){return Jt.fromWorkingColorSpace(Ee.copy(this),t),Math.round(Me(Ee.r*255,0,255))*65536+Math.round(Me(Ee.g*255,0,255))*256+Math.round(Me(Ee.b*255,0,255))}getHexString(t=xe){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Jt.workingColorSpace){Jt.fromWorkingColorSpace(Ee.copy(this),e);const n=Ee.r,s=Ee.g,r=Ee.b,a=Math.max(n,s,r),o=Math.min(n,s,r);let l,c;const h=(o+a)/2;if(o===a)l=0,c=0;else{const u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Jt.workingColorSpace){return Jt.fromWorkingColorSpace(Ee.copy(this),e),t.r=Ee.r,t.g=Ee.g,t.b=Ee.b,t}getStyle(t=xe){Jt.fromWorkingColorSpace(Ee.copy(this),t);const e=Ee.r,n=Ee.g,s=Ee.b;return t!==xe?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(bn),this.setHSL(bn.h+t,bn.s+e,bn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(bn),t.getHSL(vs);const n=yr(bn.h,vs.h,e),s=yr(bn.s,vs.s,e),r=yr(bn.l,vs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){const e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}}const Ee=new Ot;Ot.NAMES=i1;let hc=0;class ki extends oi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hc++}),this.uuid=rs(),this.name="",this.type="Material",this.blending=Ri,this.side=In,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=eo,this.blendDst=no,this.blendEquation=jn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ot(0,0,0),this.blendAlpha=0,this.depthFunc=Gs,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ba,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ci,this.stencilZFail=ci,this.stencilZPass=ci,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(const e in t){const n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}const s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){const e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});const n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Ri&&(n.blending=this.blending),this.side!==In&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==eo&&(n.blendSrc=this.blendSrc),this.blendDst!==no&&(n.blendDst=this.blendDst),this.blendEquation!==jn&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Gs&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ba&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==ci&&(n.stencilFail=this.stencilFail),this.stencilZFail!==ci&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==ci&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){const a=[];for(const o in r){const l=r[o];delete l.metadata,a.push(l)}return a}if(e){const r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;const e=t.clippingPlanes;let n=null;if(e!==null){const s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}}class s1 extends ki{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=k0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}}const ue=new D,xs=new gt;class Ae{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Ea,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=Cn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)xs.fromBufferAttribute(this,e),xs.applyMatrix3(t),this.setXY(e,xs.x,xs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyMatrix3(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyMatrix4(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.applyNormalMatrix(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)ue.fromBufferAttribute(this,e),ue.transformDirection(t),this.setXYZ(e,ue.x,ue.y,ue.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Vi(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ce(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Vi(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Vi(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Vi(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Vi(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array),s=Ce(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array),s=Ce(s,this.array),r=Ce(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){const t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Ea&&(t.usage=this.usage),t}}class r1 extends Ae{constructor(t,e,n){super(new Uint16Array(t),e,n)}}class o1 extends Ae{constructor(t,e,n){super(new Uint32Array(t),e,n)}}class Fe extends Ae{constructor(t,e,n){super(new Float32Array(t),e,n)}}let uc=0;const ke=new Xt,Or=new ye,vi=new D,Ne=new _n,qi=new _n,me=new D;class Qe extends oi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:uc++}),this.uuid=rs(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Z0(t)?o1:r1)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){const e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);const n=this.attributes.normal;if(n!==void 0){const r=new Wt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}const s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ke.makeRotationFromQuaternion(t),this.applyMatrix4(ke),this}rotateX(t){return ke.makeRotationX(t),this.applyMatrix4(ke),this}rotateY(t){return ke.makeRotationY(t),this.applyMatrix4(ke),this}rotateZ(t){return ke.makeRotationZ(t),this.applyMatrix4(ke),this}translate(t,e,n){return ke.makeTranslation(t,e,n),this.applyMatrix4(ke),this}scale(t,e,n){return ke.makeScale(t,e,n),this.applyMatrix4(ke),this}lookAt(t){return Or.lookAt(t),Or.updateMatrix(),this.applyMatrix4(Or.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(vi).negate(),this.translate(vi.x,vi.y,vi.z),this}setFromPoints(t){const e=[];for(let n=0,s=t.length;n<s;n++){const r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Fe(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new _n);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){const r=e[n];Ne.setFromBufferAttribute(r),this.morphTargetsRelative?(me.addVectors(this.boundingBox.min,Ne.min),this.boundingBox.expandByPoint(me),me.addVectors(this.boundingBox.max,Ne.max),this.boundingBox.expandByPoint(me)):(this.boundingBox.expandByPoint(Ne.min),this.boundingBox.expandByPoint(Ne.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new os);const t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),this.boundingSphere.set(new D,1/0);return}if(t){const n=this.boundingSphere.center;if(Ne.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){const o=e[r];qi.setFromBufferAttribute(o),this.morphTargetsRelative?(me.addVectors(Ne.min,qi.min),Ne.expandByPoint(me),me.addVectors(Ne.max,qi.max),Ne.expandByPoint(me)):(Ne.expandByPoint(qi.min),Ne.expandByPoint(qi.max))}Ne.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)me.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(me));if(e)for(let r=0,a=e.length;r<a;r++){const o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)me.fromBufferAttribute(o,c),l&&(vi.fromBufferAttribute(t,c),me.add(vi)),s=Math.max(s,n.distanceToSquared(me))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){const t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}const n=t.array,s=e.position.array,r=e.normal.array,a=e.uv.array,o=s.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ae(new Float32Array(4*o),4));const l=this.getAttribute("tangent").array,c=[],h=[];for(let w=0;w<o;w++)c[w]=new D,h[w]=new D;const u=new D,f=new D,p=new D,_=new gt,g=new gt,m=new gt,d=new D,M=new D;function v(w,N,W){u.fromArray(s,w*3),f.fromArray(s,N*3),p.fromArray(s,W*3),_.fromArray(a,w*2),g.fromArray(a,N*2),m.fromArray(a,W*2),f.sub(u),p.sub(u),g.sub(_),m.sub(_);const Q=1/(g.x*m.y-m.x*g.y);isFinite(Q)&&(d.copy(f).multiplyScalar(m.y).addScaledVector(p,-g.y).multiplyScalar(Q),M.copy(p).multiplyScalar(g.x).addScaledVector(f,-m.x).multiplyScalar(Q),c[w].add(d),c[N].add(d),c[W].add(d),h[w].add(M),h[N].add(M),h[W].add(M))}let b=this.groups;b.length===0&&(b=[{start:0,count:n.length}]);for(let w=0,N=b.length;w<N;++w){const W=b[w],Q=W.start,L=W.count;for(let F=Q,V=Q+L;F<V;F+=3)v(n[F+0],n[F+1],n[F+2])}const R=new D,T=new D,C=new D,H=new D;function y(w){C.fromArray(r,w*3),H.copy(C);const N=c[w];R.copy(N),R.sub(C.multiplyScalar(C.dot(N))).normalize(),T.crossVectors(H,N);const Q=T.dot(h[w])<0?-1:1;l[w*4]=R.x,l[w*4+1]=R.y,l[w*4+2]=R.z,l[w*4+3]=Q}for(let w=0,N=b.length;w<N;++w){const W=b[w],Q=W.start,L=W.count;for(let F=Q,V=Q+L;F<V;F+=3)y(n[F+0]),y(n[F+1]),y(n[F+2])}}computeVertexNormals(){const t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ae(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,p=n.count;f<p;f++)n.setXYZ(f,0,0,0);const s=new D,r=new D,a=new D,o=new D,l=new D,c=new D,h=new D,u=new D;if(t)for(let f=0,p=t.count;f<p;f+=3){const _=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,g),a.fromBufferAttribute(e,m),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,_),l.fromBufferAttribute(n,g),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(g,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,p=e.count;f<p;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){const t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)me.fromBufferAttribute(t,e),me.normalize(),t.setXYZ(e,me.x,me.y,me.z)}toNonIndexed(){function t(o,l){const c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h);let p=0,_=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?p=l[g]*o.data.stride+o.offset:p=l[g]*h;for(let d=0;d<h;d++)f[_++]=c[p++]}return new Ae(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;const e=new Qe,n=this.index.array,s=this.attributes;for(const o in s){const l=s[o],c=t(l,n);e.setAttribute(o,c)}const r=this.morphAttributes;for(const o in r){const l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){const f=c[h],p=t(f,n);l.push(p)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;const a=this.groups;for(let o=0,l=a.length;o<l;o++){const c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){const t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){const l=this.parameters;for(const c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};const e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});const n=this.attributes;for(const l in n){const c=n[l];t.data.attributes[l]=c.toJSON(t.data)}const s={};let r=!1;for(const l in this.morphAttributes){const c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){const p=c[u];h.push(p.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);const a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));const o=this.boundingSphere;return o!==null&&(t.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;const e={};this.name=t.name;const n=t.index;n!==null&&this.setIndex(n.clone(e));const s=t.attributes;for(const c in s){const h=s[c];this.setAttribute(c,h.clone(e))}const r=t.morphAttributes;for(const c in r){const h=[],u=r[c];for(let f=0,p=u.length;f<p;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;const a=t.groups;for(let c=0,h=a.length;c<h;c++){const u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}const o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());const l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}}const Ba=new Xt,Xn=new e1,Ms=new os,ka=new D,xi=new D,Mi=new D,yi=new D,Fr=new D,ys=new D,Ss=new gt,bs=new gt,Es=new gt,za=new D,Ha=new D,Ga=new D,ws=new D,Ts=new D;class We extends ye{constructor(t=new Qe,e=new s1){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){const e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){const s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){const o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){const n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);const o=this.morphTargetInfluences;if(r&&o){ys.set(0,0,0);for(let l=0,c=r.length;l<c;l++){const h=o[l],u=r[l];h!==0&&(Fr.fromBufferAttribute(u,t),a?ys.addScaledVector(Fr,h):ys.addScaledVector(Fr.sub(e),h))}e.add(ys)}return e}raycast(t,e){const n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ms.copy(n.boundingSphere),Ms.applyMatrix4(r),Xn.copy(t.ray).recast(t.near),!(Ms.containsPoint(Xn.origin)===!1&&(Xn.intersectSphere(Ms,ka)===null||Xn.origin.distanceToSquared(ka)>(t.far-t.near)**2))&&(Ba.copy(r).invert(),Xn.copy(t.ray).applyMatrix4(Ba),!(n.boundingBox!==null&&Xn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Xn)))}_computeIntersections(t,e,n){let s;const r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,p=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],d=a[m.materialIndex],M=Math.max(m.start,p.start),v=Math.min(o.count,Math.min(m.start+m.count,p.start+p.count));for(let b=M,R=v;b<R;b+=3){const T=o.getX(b),C=o.getX(b+1),H=o.getX(b+2);s=As(this,d,t,n,c,h,u,T,C,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(o.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){const M=o.getX(m),v=o.getX(m+1),b=o.getX(m+2);s=As(this,a,t,n,c,h,u,M,v,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let _=0,g=f.length;_<g;_++){const m=f[_],d=a[m.materialIndex],M=Math.max(m.start,p.start),v=Math.min(l.count,Math.min(m.start+m.count,p.start+p.count));for(let b=M,R=v;b<R;b+=3){const T=b,C=b+1,H=b+2;s=As(this,d,t,n,c,h,u,T,C,H),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{const _=Math.max(0,p.start),g=Math.min(l.count,p.start+p.count);for(let m=_,d=g;m<d;m+=3){const M=m,v=m+1,b=m+2;s=As(this,a,t,n,c,h,u,M,v,b),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}}function dc(i,t,e,n,s,r,a,o){let l;if(t.side===Pe?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===In,o),l===null)return null;Ts.copy(o),Ts.applyMatrix4(i.matrixWorld);const c=e.ray.origin.distanceTo(Ts);return c<e.near||c>e.far?null:{distance:c,point:Ts.clone(),object:i}}function As(i,t,e,n,s,r,a,o,l,c){i.getVertexPosition(o,xi),i.getVertexPosition(l,Mi),i.getVertexPosition(c,yi);const h=dc(i,t,e,n,xi,Mi,yi,ws);if(h){s&&(Ss.fromBufferAttribute(s,o),bs.fromBufferAttribute(s,l),Es.fromBufferAttribute(s,c),h.uv=je.getInterpolation(ws,xi,Mi,yi,Ss,bs,Es,new gt)),r&&(Ss.fromBufferAttribute(r,o),bs.fromBufferAttribute(r,l),Es.fromBufferAttribute(r,c),h.uv1=je.getInterpolation(ws,xi,Mi,yi,Ss,bs,Es,new gt),h.uv2=h.uv1),a&&(za.fromBufferAttribute(a,o),Ha.fromBufferAttribute(a,l),Ga.fromBufferAttribute(a,c),h.normal=je.getInterpolation(ws,xi,Mi,yi,za,Ha,Ga,new D),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));const u={a:o,b:l,c,normal:new D,materialIndex:0};je.getNormal(xi,Mi,yi,u.normal),h.face=u}return h}class zi extends Qe{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};const o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);const l=[],c=[],h=[],u=[];let f=0,p=0;_("z","y","x",-1,-1,n,e,t,a,r,0),_("z","y","x",1,-1,n,e,-t,a,r,1),_("x","z","y",1,1,t,n,e,s,a,2),_("x","z","y",1,-1,t,n,-e,s,a,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Fe(c,3)),this.setAttribute("normal",new Fe(h,3)),this.setAttribute("uv",new Fe(u,2));function _(g,m,d,M,v,b,R,T,C,H,y){const w=b/C,N=R/H,W=b/2,Q=R/2,L=T/2,F=C+1,V=H+1;let q=0,$=0;const X=new D;for(let j=0;j<V;j++){const nt=j*N-Q;for(let ht=0;ht<F;ht++){const G=ht*w-W;X[g]=G*M,X[m]=nt*v,X[d]=L,c.push(X.x,X.y,X.z),X[g]=0,X[m]=0,X[d]=T>0?1:-1,h.push(X.x,X.y,X.z),u.push(ht/C),u.push(1-j/H),q+=1}}for(let j=0;j<H;j++)for(let nt=0;nt<C;nt++){const ht=f+nt+F*j,G=f+nt+F*(j+1),Y=f+(nt+1)+F*(j+1),ct=f+(nt+1)+F*j;l.push(ht,G,ct),l.push(G,Y,ct),$+=6}o.addGroup(p,$,y),p+=$,f+=q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new zi(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}}function Oi(i){const t={};for(const e in i){t[e]={};for(const n in i[e]){const s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function we(i){const t={};for(let e=0;e<i.length;e++){const n=Oi(i[e]);for(const s in n)t[s]=n[s]}return t}function fc(i){const t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function a1(i){return i.getRenderTarget()===null?i.outputColorSpace:Jt.workingColorSpace}const pc={clone:Oi,merge:we};var mc=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,gc=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`;class ri extends ki{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mc,this.fragmentShader=gc,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Oi(t.uniforms),this.uniformsGroups=fc(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){const e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(const s in this.uniforms){const a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;const n={};for(const s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}}class l1 extends ye{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Xt,this.projectionMatrix=new Xt,this.projectionMatrixInverse=new Xt,this.coordinateSystem=mn}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}}class Ge extends l1{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){const e=.5*this.getFilmHeight()/t;this.fov=lo*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){const t=Math.tan(Os*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return lo*2*Math.atan(Math.tan(Os*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=this.near;let e=t*Math.tan(Os*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s;const a=this.view;if(this.view!==null&&this.view.enabled){const l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}const o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}}const Si=-90,bi=1;class _c extends ye{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;const s=new Ge(Si,bi,t,e);s.layers=this.layers,this.add(s);const r=new Ge(Si,bi,t,e);r.layers=this.layers,this.add(r);const a=new Ge(Si,bi,t,e);a.layers=this.layers,this.add(a);const o=new Ge(Si,bi,t,e);o.layers=this.layers,this.add(o);const l=new Ge(Si,bi,t,e);l.layers=this.layers,this.add(l);const c=new Ge(Si,bi,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){const t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(const c of e)this.remove(c);if(t===mn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===$s)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(const c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();const{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());const[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),p=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;const g=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,a),t.setRenderTarget(n,2,s),t.render(e,o),t.setRenderTarget(n,3,s),t.render(e,l),t.setRenderTarget(n,4,s),t.render(e,c),n.texture.generateMipmaps=g,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,p),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}}class c1 extends Oe{constructor(t,e,n,s,r,a,o,l,c,h){t=t!==void 0?t:[],e=e!==void 0?e:Ui,super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}}class vc extends ii{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;const n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];e.encoding!==void 0&&(Zi("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),e.colorSpace=e.encoding===ti?xe:Ve),this.texture=new c1(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:He}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;const n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new zi(5,5,5),r=new ri({name:"CubemapFromEquirect",uniforms:Oi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Pe,blending:Rn});r.uniforms.tEquirect.value=e;const a=new We(s,r),o=e.minFilter;return e.minFilter===ts&&(e.minFilter=He),new _c(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e,n,s){const r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}}const Br=new D,xc=new D,Mc=new Wt;class Tn{constructor(t=new D(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){const s=Br.subVectors(n,e).cross(xc.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){const t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){const n=t.delta(Br),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;const r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){const e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){const n=e||Mc.getNormalMatrix(t),s=this.coplanarPoint(Br).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}}const $n=new os,Cs=new D;class yo{constructor(t=new Tn,e=new Tn,n=new Tn,s=new Tn,r=new Tn,a=new Tn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){const o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){const e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=mn){const n=this.planes,s=t.elements,r=s[0],a=s[1],o=s[2],l=s[3],c=s[4],h=s[5],u=s[6],f=s[7],p=s[8],_=s[9],g=s[10],m=s[11],d=s[12],M=s[13],v=s[14],b=s[15];if(n[0].setComponents(l-r,f-c,m-p,b-d).normalize(),n[1].setComponents(l+r,f+c,m+p,b+d).normalize(),n[2].setComponents(l+a,f+h,m+_,b+M).normalize(),n[3].setComponents(l-a,f-h,m-_,b-M).normalize(),n[4].setComponents(l-o,f-u,m-g,b-v).normalize(),e===mn)n[5].setComponents(l+o,f+u,m+g,b+v).normalize();else if(e===$s)n[5].setComponents(o,u,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),$n.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{const e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),$n.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere($n)}intersectsSprite(t){return $n.center.set(0,0,0),$n.radius=.7071067811865476,$n.applyMatrix4(t.matrixWorld),this.intersectsSphere($n)}intersectsSphere(t){const e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){const e=this.planes;for(let n=0;n<6;n++){const s=e[n];if(Cs.x=s.normal.x>0?t.max.x:t.min.x,Cs.y=s.normal.y>0?t.max.y:t.min.y,Cs.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Cs)<0)return!1}return!0}containsPoint(t){const e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}}function h1(){let i=null,t=!1,e=null,n=null;function s(r,a){e(r,a),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function yc(i,t){const e=t.isWebGL2,n=new WeakMap;function s(c,h){const u=c.array,f=c.usage,p=u.byteLength,_=i.createBuffer();i.bindBuffer(h,_),i.bufferData(h,u,f),c.onUploadCallback();let g;if(u instanceof Float32Array)g=i.FLOAT;else if(u instanceof Uint16Array)if(c.isFloat16BufferAttribute)if(e)g=i.HALF_FLOAT;else throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");else g=i.UNSIGNED_SHORT;else if(u instanceof Int16Array)g=i.SHORT;else if(u instanceof Uint32Array)g=i.UNSIGNED_INT;else if(u instanceof Int32Array)g=i.INT;else if(u instanceof Int8Array)g=i.BYTE;else if(u instanceof Uint8Array)g=i.UNSIGNED_BYTE;else if(u instanceof Uint8ClampedArray)g=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+u);return{buffer:_,type:g,bytesPerElement:u.BYTES_PER_ELEMENT,version:c.version,size:p}}function r(c,h,u){const f=h.array,p=h._updateRange,_=h.updateRanges;if(i.bindBuffer(u,c),p.count===-1&&_.length===0&&i.bufferSubData(u,0,f),_.length!==0){for(let g=0,m=_.length;g<m;g++){const d=_[g];e?i.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f,d.start,d.count):i.bufferSubData(u,d.start*f.BYTES_PER_ELEMENT,f.subarray(d.start,d.start+d.count))}h.clearUpdateRanges()}p.count!==-1&&(e?i.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f,p.offset,p.count):i.bufferSubData(u,p.offset*f.BYTES_PER_ELEMENT,f.subarray(p.offset,p.offset+p.count)),p.count=-1),h.onUploadCallback()}function a(c){return c.isInterleavedBufferAttribute&&(c=c.data),n.get(c)}function o(c){c.isInterleavedBufferAttribute&&(c=c.data);const h=n.get(c);h&&(i.deleteBuffer(h.buffer),n.delete(c))}function l(c,h){if(c.isGLBufferAttribute){const f=n.get(c);(!f||f.version<c.version)&&n.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}c.isInterleavedBufferAttribute&&(c=c.data);const u=n.get(c);if(u===void 0)n.set(c,s(c,h));else if(u.version<c.version){if(u.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");r(u.buffer,c,h),u.version=c.version}}return{get:a,remove:o,update:l}}class or extends Qe{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};const r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,f=e/l,p=[],_=[],g=[],m=[];for(let d=0;d<h;d++){const M=d*f-a;for(let v=0;v<c;v++){const b=v*u-r;_.push(b,-M,0),g.push(0,0,1),m.push(v/o),m.push(1-d/l)}}for(let d=0;d<l;d++)for(let M=0;M<o;M++){const v=M+c*d,b=M+c*(d+1),R=M+1+c*(d+1),T=M+1+c*d;p.push(v,b,T),p.push(b,R,T)}this.setIndex(p),this.setAttribute("position",new Fe(_,3)),this.setAttribute("normal",new Fe(g,3)),this.setAttribute("uv",new Fe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new or(t.width,t.height,t.widthSegments,t.heightSegments)}}var Sc=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,bc=`#ifdef USE_ALPHAHASH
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
#endif`,Ec=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,wc=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Tc=`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,Ac=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Cc=`#ifdef USE_AOMAP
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
#endif`,Rc=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Pc=`#ifdef USE_BATCHING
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
#endif`,Lc=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,Dc=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Uc=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Nc=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ic=`#ifdef USE_IRIDESCENCE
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
#endif`,Oc=`#ifdef USE_BUMPMAP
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
#endif`,Fc=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Bc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,kc=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,zc=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hc=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Vc=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,Wc=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,Xc=`#define PI 3.141592653589793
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
} // validated`,$c=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,qc=`vec3 transformedNormal = objectNormal;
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
#endif`,Yc=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,jc=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Kc=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Zc=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Jc="gl_FragColor = linearToOutputTexel( gl_FragColor );",Qc=`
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
}`,th=`#ifdef USE_ENVMAP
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
#endif`,eh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,nh=`#ifdef USE_ENVMAP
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
#endif`,ih=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,sh=`#ifdef USE_ENVMAP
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
#endif`,rh=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,oh=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,ah=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,lh=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,ch=`#ifdef USE_GRADIENTMAP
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
}`,hh=`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,uh=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,dh=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,fh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,ph=`uniform bool receiveShadow;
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
#endif`,mh=`#ifdef USE_ENVMAP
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
#endif`,gh=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,_h=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,vh=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,xh=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Mh=`PhysicalMaterial material;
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
#endif`,yh=`struct PhysicalMaterial {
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
}`,Sh=`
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
#endif`,bh=`#if defined( RE_IndirectDiffuse )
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
#endif`,Eh=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,wh=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Th=`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ah=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,Ch=`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,Rh=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Ph=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Lh=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Dh=`#if defined( USE_POINTS_UV )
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
#endif`,Uh=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Nh=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ih=`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Oh=`#ifdef USE_MORPHNORMALS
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
#endif`,Fh=`#ifdef USE_MORPHTARGETS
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
#endif`,Bh=`#ifdef USE_MORPHTARGETS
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
#endif`,kh=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,zh=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Hh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gh=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Vh=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Wh=`#ifdef USE_NORMALMAP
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
#endif`,Xh=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,$h=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,qh=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Yh=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,jh=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Kh=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Zh=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jh=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Qh=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,tu=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,eu=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,nu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,iu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,su=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ru=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ou=`float getShadowMask() {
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
}`,au=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lu=`#ifdef USE_SKINNING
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
#endif`,cu=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,hu=`#ifdef USE_SKINNING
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
#endif`,uu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,du=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,fu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,pu=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,mu=`#ifdef USE_TRANSMISSION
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
#endif`,gu=`#ifdef USE_TRANSMISSION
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
#endif`,_u=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,xu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Mu=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`;const yu=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Su=`uniform sampler2D t2D;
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
}`,bu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Eu=`#ifdef ENVMAP_TYPE_CUBE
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
}`,wu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Tu=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Au=`#include <common>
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
}`,Cu=`#if DEPTH_PACKING == 3200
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
}`,Ru=`#define DISTANCE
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
}`,Pu=`#define DISTANCE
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
}`,Lu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Du=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Uu=`uniform float scale;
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
}`,Nu=`uniform vec3 diffuse;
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
}`,Iu=`#include <common>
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
}`,Ou=`uniform vec3 diffuse;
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
}`,Fu=`#define LAMBERT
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
}`,Bu=`#define LAMBERT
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
}`,ku=`#define MATCAP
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
}`,zu=`#define MATCAP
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
}`,Hu=`#define NORMAL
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
}`,Gu=`#define NORMAL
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
}`,Vu=`#define PHONG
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
}`,Wu=`#define PHONG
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
}`,Xu=`#define STANDARD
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
}`,$u=`#define STANDARD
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
}`,qu=`#define TOON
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
}`,Yu=`#define TOON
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
}`,ju=`uniform float size;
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
}`,Ku=`uniform vec3 diffuse;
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
}`,Zu=`#include <common>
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
}`,Ju=`uniform vec3 color;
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
}`,Qu=`uniform float rotation;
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
}`,td=`uniform vec3 diffuse;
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
}`,zt={alphahash_fragment:Sc,alphahash_pars_fragment:bc,alphamap_fragment:Ec,alphamap_pars_fragment:wc,alphatest_fragment:Tc,alphatest_pars_fragment:Ac,aomap_fragment:Cc,aomap_pars_fragment:Rc,batching_pars_vertex:Pc,batching_vertex:Lc,begin_vertex:Dc,beginnormal_vertex:Uc,bsdfs:Nc,iridescence_fragment:Ic,bumpmap_pars_fragment:Oc,clipping_planes_fragment:Fc,clipping_planes_pars_fragment:Bc,clipping_planes_pars_vertex:kc,clipping_planes_vertex:zc,color_fragment:Hc,color_pars_fragment:Gc,color_pars_vertex:Vc,color_vertex:Wc,common:Xc,cube_uv_reflection_fragment:$c,defaultnormal_vertex:qc,displacementmap_pars_vertex:Yc,displacementmap_vertex:jc,emissivemap_fragment:Kc,emissivemap_pars_fragment:Zc,colorspace_fragment:Jc,colorspace_pars_fragment:Qc,envmap_fragment:th,envmap_common_pars_fragment:eh,envmap_pars_fragment:nh,envmap_pars_vertex:ih,envmap_physical_pars_fragment:mh,envmap_vertex:sh,fog_vertex:rh,fog_pars_vertex:oh,fog_fragment:ah,fog_pars_fragment:lh,gradientmap_pars_fragment:ch,lightmap_fragment:hh,lightmap_pars_fragment:uh,lights_lambert_fragment:dh,lights_lambert_pars_fragment:fh,lights_pars_begin:ph,lights_toon_fragment:gh,lights_toon_pars_fragment:_h,lights_phong_fragment:vh,lights_phong_pars_fragment:xh,lights_physical_fragment:Mh,lights_physical_pars_fragment:yh,lights_fragment_begin:Sh,lights_fragment_maps:bh,lights_fragment_end:Eh,logdepthbuf_fragment:wh,logdepthbuf_pars_fragment:Th,logdepthbuf_pars_vertex:Ah,logdepthbuf_vertex:Ch,map_fragment:Rh,map_pars_fragment:Ph,map_particle_fragment:Lh,map_particle_pars_fragment:Dh,metalnessmap_fragment:Uh,metalnessmap_pars_fragment:Nh,morphcolor_vertex:Ih,morphnormal_vertex:Oh,morphtarget_pars_vertex:Fh,morphtarget_vertex:Bh,normal_fragment_begin:kh,normal_fragment_maps:zh,normal_pars_fragment:Hh,normal_pars_vertex:Gh,normal_vertex:Vh,normalmap_pars_fragment:Wh,clearcoat_normal_fragment_begin:Xh,clearcoat_normal_fragment_maps:$h,clearcoat_pars_fragment:qh,iridescence_pars_fragment:Yh,opaque_fragment:jh,packing:Kh,premultiplied_alpha_fragment:Zh,project_vertex:Jh,dithering_fragment:Qh,dithering_pars_fragment:tu,roughnessmap_fragment:eu,roughnessmap_pars_fragment:nu,shadowmap_pars_fragment:iu,shadowmap_pars_vertex:su,shadowmap_vertex:ru,shadowmask_pars_fragment:ou,skinbase_vertex:au,skinning_pars_vertex:lu,skinning_vertex:cu,skinnormal_vertex:hu,specularmap_fragment:uu,specularmap_pars_fragment:du,tonemapping_fragment:fu,tonemapping_pars_fragment:pu,transmission_fragment:mu,transmission_pars_fragment:gu,uv_pars_fragment:_u,uv_pars_vertex:vu,uv_vertex:xu,worldpos_vertex:Mu,background_vert:yu,background_frag:Su,backgroundCube_vert:bu,backgroundCube_frag:Eu,cube_vert:wu,cube_frag:Tu,depth_vert:Au,depth_frag:Cu,distanceRGBA_vert:Ru,distanceRGBA_frag:Pu,equirect_vert:Lu,equirect_frag:Du,linedashed_vert:Uu,linedashed_frag:Nu,meshbasic_vert:Iu,meshbasic_frag:Ou,meshlambert_vert:Fu,meshlambert_frag:Bu,meshmatcap_vert:ku,meshmatcap_frag:zu,meshnormal_vert:Hu,meshnormal_frag:Gu,meshphong_vert:Vu,meshphong_frag:Wu,meshphysical_vert:Xu,meshphysical_frag:$u,meshtoon_vert:qu,meshtoon_frag:Yu,points_vert:ju,points_frag:Ku,shadow_vert:Zu,shadow_frag:Ju,sprite_vert:Qu,sprite_frag:td},ot={common:{diffuse:{value:new Ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Wt}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Wt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Wt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Wt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Wt},normalScale:{value:new gt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Wt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Wt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Wt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Wt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ot(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0},uvTransform:{value:new Wt}},sprite:{diffuse:{value:new Ot(16777215)},opacity:{value:1},center:{value:new gt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Wt},alphaMap:{value:null},alphaMapTransform:{value:new Wt},alphaTest:{value:0}}},nn={basic:{uniforms:we([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.fog]),vertexShader:zt.meshbasic_vert,fragmentShader:zt.meshbasic_frag},lambert:{uniforms:we([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)}}]),vertexShader:zt.meshlambert_vert,fragmentShader:zt.meshlambert_frag},phong:{uniforms:we([ot.common,ot.specularmap,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)},specular:{value:new Ot(1118481)},shininess:{value:30}}]),vertexShader:zt.meshphong_vert,fragmentShader:zt.meshphong_frag},standard:{uniforms:we([ot.common,ot.envmap,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.roughnessmap,ot.metalnessmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag},toon:{uniforms:we([ot.common,ot.aomap,ot.lightmap,ot.emissivemap,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.gradientmap,ot.fog,ot.lights,{emissive:{value:new Ot(0)}}]),vertexShader:zt.meshtoon_vert,fragmentShader:zt.meshtoon_frag},matcap:{uniforms:we([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,ot.fog,{matcap:{value:null}}]),vertexShader:zt.meshmatcap_vert,fragmentShader:zt.meshmatcap_frag},points:{uniforms:we([ot.points,ot.fog]),vertexShader:zt.points_vert,fragmentShader:zt.points_frag},dashed:{uniforms:we([ot.common,ot.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:zt.linedashed_vert,fragmentShader:zt.linedashed_frag},depth:{uniforms:we([ot.common,ot.displacementmap]),vertexShader:zt.depth_vert,fragmentShader:zt.depth_frag},normal:{uniforms:we([ot.common,ot.bumpmap,ot.normalmap,ot.displacementmap,{opacity:{value:1}}]),vertexShader:zt.meshnormal_vert,fragmentShader:zt.meshnormal_frag},sprite:{uniforms:we([ot.sprite,ot.fog]),vertexShader:zt.sprite_vert,fragmentShader:zt.sprite_frag},background:{uniforms:{uvTransform:{value:new Wt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:zt.background_vert,fragmentShader:zt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:zt.backgroundCube_vert,fragmentShader:zt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:zt.cube_vert,fragmentShader:zt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:zt.equirect_vert,fragmentShader:zt.equirect_frag},distanceRGBA:{uniforms:we([ot.common,ot.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:zt.distanceRGBA_vert,fragmentShader:zt.distanceRGBA_frag},shadow:{uniforms:we([ot.lights,ot.fog,{color:{value:new Ot(0)},opacity:{value:1}}]),vertexShader:zt.shadow_vert,fragmentShader:zt.shadow_frag}};nn.physical={uniforms:we([nn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Wt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Wt},clearcoatNormalScale:{value:new gt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Wt},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Wt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Wt},sheen:{value:0},sheenColor:{value:new Ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Wt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Wt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Wt},transmissionSamplerSize:{value:new gt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Wt},attenuationDistance:{value:0},attenuationColor:{value:new Ot(0)},specularColor:{value:new Ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Wt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Wt},anisotropyVector:{value:new gt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Wt}}]),vertexShader:zt.meshphysical_vert,fragmentShader:zt.meshphysical_frag};const Rs={r:0,b:0,g:0};function ed(i,t,e,n,s,r,a){const o=new Ot(0);let l=r===!0?0:1,c,h,u=null,f=0,p=null;function _(m,d){let M=!1,v=d.isScene===!0?d.background:null;v&&v.isTexture&&(v=(d.backgroundBlurriness>0?e:t).get(v)),v===null?g(o,l):v&&v.isColor&&(g(v,1),M=!0);const b=i.xr.getEnvironmentBlendMode();b==="additive"?n.buffers.color.setClear(0,0,0,1,a):b==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||M)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),v&&(v.isCubeTexture||v.mapping===ir)?(h===void 0&&(h=new We(new zi(1,1,1),new ri({name:"BackgroundCubeMaterial",uniforms:Oi(nn.backgroundCube.uniforms),vertexShader:nn.backgroundCube.vertexShader,fragmentShader:nn.backgroundCube.fragmentShader,side:Pe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(R,T,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),h.material.uniforms.envMap.value=v,h.material.uniforms.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=d.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,h.material.toneMapped=Jt.getTransfer(v.colorSpace)!==ee,(u!==v||f!==v.version||p!==i.toneMapping)&&(h.material.needsUpdate=!0,u=v,f=v.version,p=i.toneMapping),h.layers.enableAll(),m.unshift(h,h.geometry,h.material,0,0,null)):v&&v.isTexture&&(c===void 0&&(c=new We(new or(2,2),new ri({name:"BackgroundMaterial",uniforms:Oi(nn.background.uniforms),vertexShader:nn.background.vertexShader,fragmentShader:nn.background.fragmentShader,side:In,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(c)),c.material.uniforms.t2D.value=v,c.material.uniforms.backgroundIntensity.value=d.backgroundIntensity,c.material.toneMapped=Jt.getTransfer(v.colorSpace)!==ee,v.matrixAutoUpdate===!0&&v.updateMatrix(),c.material.uniforms.uvTransform.value.copy(v.matrix),(u!==v||f!==v.version||p!==i.toneMapping)&&(c.material.needsUpdate=!0,u=v,f=v.version,p=i.toneMapping),c.layers.enableAll(),m.unshift(c,c.geometry,c.material,0,0,null))}function g(m,d){m.getRGB(Rs,a1(i)),n.buffers.color.setClear(Rs.r,Rs.g,Rs.b,d,a)}return{getClearColor:function(){return o},setClearColor:function(m,d=1){o.set(m),l=d,g(o,l)},getClearAlpha:function(){return l},setClearAlpha:function(m){l=m,g(o,l)},render:_}}function nd(i,t,e,n){const s=i.getParameter(i.MAX_VERTEX_ATTRIBS),r=n.isWebGL2?null:t.get("OES_vertex_array_object"),a=n.isWebGL2||r!==null,o={},l=m(null);let c=l,h=!1;function u(L,F,V,q,$){let X=!1;if(a){const j=g(q,V,F);c!==j&&(c=j,p(c.object)),X=d(L,q,V,$),X&&M(L,q,V,$)}else{const j=F.wireframe===!0;(c.geometry!==q.id||c.program!==V.id||c.wireframe!==j)&&(c.geometry=q.id,c.program=V.id,c.wireframe=j,X=!0)}$!==null&&e.update($,i.ELEMENT_ARRAY_BUFFER),(X||h)&&(h=!1,H(L,F,V,q),$!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get($).buffer))}function f(){return n.isWebGL2?i.createVertexArray():r.createVertexArrayOES()}function p(L){return n.isWebGL2?i.bindVertexArray(L):r.bindVertexArrayOES(L)}function _(L){return n.isWebGL2?i.deleteVertexArray(L):r.deleteVertexArrayOES(L)}function g(L,F,V){const q=V.wireframe===!0;let $=o[L.id];$===void 0&&($={},o[L.id]=$);let X=$[F.id];X===void 0&&(X={},$[F.id]=X);let j=X[q];return j===void 0&&(j=m(f()),X[q]=j),j}function m(L){const F=[],V=[],q=[];for(let $=0;$<s;$++)F[$]=0,V[$]=0,q[$]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:V,attributeDivisors:q,object:L,attributes:{},index:null}}function d(L,F,V,q){const $=c.attributes,X=F.attributes;let j=0;const nt=V.getAttributes();for(const ht in nt)if(nt[ht].location>=0){const Y=$[ht];let ct=X[ht];if(ct===void 0&&(ht==="instanceMatrix"&&L.instanceMatrix&&(ct=L.instanceMatrix),ht==="instanceColor"&&L.instanceColor&&(ct=L.instanceColor)),Y===void 0||Y.attribute!==ct||ct&&Y.data!==ct.data)return!0;j++}return c.attributesNum!==j||c.index!==q}function M(L,F,V,q){const $={},X=F.attributes;let j=0;const nt=V.getAttributes();for(const ht in nt)if(nt[ht].location>=0){let Y=X[ht];Y===void 0&&(ht==="instanceMatrix"&&L.instanceMatrix&&(Y=L.instanceMatrix),ht==="instanceColor"&&L.instanceColor&&(Y=L.instanceColor));const ct={};ct.attribute=Y,Y&&Y.data&&(ct.data=Y.data),$[ht]=ct,j++}c.attributes=$,c.attributesNum=j,c.index=q}function v(){const L=c.newAttributes;for(let F=0,V=L.length;F<V;F++)L[F]=0}function b(L){R(L,0)}function R(L,F){const V=c.newAttributes,q=c.enabledAttributes,$=c.attributeDivisors;V[L]=1,q[L]===0&&(i.enableVertexAttribArray(L),q[L]=1),$[L]!==F&&((n.isWebGL2?i:t.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](L,F),$[L]=F)}function T(){const L=c.newAttributes,F=c.enabledAttributes;for(let V=0,q=F.length;V<q;V++)F[V]!==L[V]&&(i.disableVertexAttribArray(V),F[V]=0)}function C(L,F,V,q,$,X,j){j===!0?i.vertexAttribIPointer(L,F,V,$,X):i.vertexAttribPointer(L,F,V,q,$,X)}function H(L,F,V,q){if(n.isWebGL2===!1&&(L.isInstancedMesh||q.isInstancedBufferGeometry)&&t.get("ANGLE_instanced_arrays")===null)return;v();const $=q.attributes,X=V.getAttributes(),j=F.defaultAttributeValues;for(const nt in X){const ht=X[nt];if(ht.location>=0){let G=$[nt];if(G===void 0&&(nt==="instanceMatrix"&&L.instanceMatrix&&(G=L.instanceMatrix),nt==="instanceColor"&&L.instanceColor&&(G=L.instanceColor)),G!==void 0){const Y=G.normalized,ct=G.itemSize,yt=e.get(G);if(yt===void 0)continue;const xt=yt.buffer,Ut=yt.type,Nt=yt.bytesPerElement,At=n.isWebGL2===!0&&(Ut===i.INT||Ut===i.UNSIGNED_INT||G.gpuType===H0);if(G.isInterleavedBufferAttribute){const $t=G.data,O=$t.stride,ve=G.offset;if($t.isInstancedInterleavedBuffer){for(let Et=0;Et<ht.locationSize;Et++)R(ht.location+Et,$t.meshPerAttribute);L.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=$t.meshPerAttribute*$t.count)}else for(let Et=0;Et<ht.locationSize;Et++)b(ht.location+Et);i.bindBuffer(i.ARRAY_BUFFER,xt);for(let Et=0;Et<ht.locationSize;Et++)C(ht.location+Et,ct/ht.locationSize,Ut,Y,O*Nt,(ve+ct/ht.locationSize*Et)*Nt,At)}else{if(G.isInstancedBufferAttribute){for(let $t=0;$t<ht.locationSize;$t++)R(ht.location+$t,G.meshPerAttribute);L.isInstancedMesh!==!0&&q._maxInstanceCount===void 0&&(q._maxInstanceCount=G.meshPerAttribute*G.count)}else for(let $t=0;$t<ht.locationSize;$t++)b(ht.location+$t);i.bindBuffer(i.ARRAY_BUFFER,xt);for(let $t=0;$t<ht.locationSize;$t++)C(ht.location+$t,ct/ht.locationSize,Ut,Y,ct*Nt,ct/ht.locationSize*$t*Nt,At)}}else if(j!==void 0){const Y=j[nt];if(Y!==void 0)switch(Y.length){case 2:i.vertexAttrib2fv(ht.location,Y);break;case 3:i.vertexAttrib3fv(ht.location,Y);break;case 4:i.vertexAttrib4fv(ht.location,Y);break;default:i.vertexAttrib1fv(ht.location,Y)}}}}T()}function y(){W();for(const L in o){const F=o[L];for(const V in F){const q=F[V];for(const $ in q)_(q[$].object),delete q[$];delete F[V]}delete o[L]}}function w(L){if(o[L.id]===void 0)return;const F=o[L.id];for(const V in F){const q=F[V];for(const $ in q)_(q[$].object),delete q[$];delete F[V]}delete o[L.id]}function N(L){for(const F in o){const V=o[F];if(V[L.id]===void 0)continue;const q=V[L.id];for(const $ in q)_(q[$].object),delete q[$];delete V[L.id]}}function W(){Q(),h=!0,c!==l&&(c=l,p(c.object))}function Q(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:u,reset:W,resetDefaultState:Q,dispose:y,releaseStatesOfGeometry:w,releaseStatesOfProgram:N,initAttributes:v,enableAttribute:b,disableUnusedAttributes:T}}function id(i,t,e,n){const s=n.isWebGL2;let r;function a(h){r=h}function o(h,u){i.drawArrays(r,h,u),e.update(u,r,1)}function l(h,u,f){if(f===0)return;let p,_;if(s)p=i,_="drawArraysInstanced";else if(p=t.get("ANGLE_instanced_arrays"),_="drawArraysInstancedANGLE",p===null){console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}p[_](r,h,u,f),e.update(u,r,f)}function c(h,u,f){if(f===0)return;const p=t.get("WEBGL_multi_draw");if(p===null)for(let _=0;_<f;_++)this.render(h[_],u[_]);else{p.multiDrawArraysWEBGL(r,h,0,u,0,f);let _=0;for(let g=0;g<f;g++)_+=u[g];e.update(_,r,1)}}this.setMode=a,this.render=o,this.renderInstances=l,this.renderMultiDraw=c}function sd(i,t,e){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){const C=t.get("EXT_texture_filter_anisotropic");n=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function r(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}const a=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext";let o=e.precision!==void 0?e.precision:"highp";const l=r(o);l!==o&&(console.warn("THREE.WebGLRenderer:",o,"not supported, using",l,"instead."),o=l);const c=a||t.has("WEBGL_draw_buffers"),h=e.logarithmicDepthBuffer===!0,u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_TEXTURE_SIZE),_=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),m=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),d=i.getParameter(i.MAX_VARYING_VECTORS),M=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),v=f>0,b=a||t.has("OES_texture_float"),R=v&&b,T=a?i.getParameter(i.MAX_SAMPLES):0;return{isWebGL2:a,drawBuffers:c,getMaxAnisotropy:s,getMaxPrecision:r,precision:o,logarithmicDepthBuffer:h,maxTextures:u,maxVertexTextures:f,maxTextureSize:p,maxCubemapSize:_,maxAttributes:g,maxVertexUniforms:m,maxVaryings:d,maxFragmentUniforms:M,vertexTextures:v,floatFragmentTextures:b,floatVertexTextures:R,maxSamples:T}}function rd(i){const t=this;let e=null,n=0,s=!1,r=!1;const a=new Tn,o=new Wt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){const p=u.length!==0||f||n!==0||s;return s=f,n=u.length,p},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,p){const _=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,d=i.get(u);if(!s||_===null||_.length===0||r&&!m)r?h(null):c();else{const M=r?0:n,v=M*4;let b=d.clippingState||null;l.value=b,b=h(_,f,v,p);for(let R=0;R!==v;++R)b[R]=e[R];d.clippingState=b,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=M}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,p,_){const g=u!==null?u.length:0;let m=null;if(g!==0){if(m=l.value,_!==!0||m===null){const d=p+g*4,M=f.matrixWorldInverse;o.getNormalMatrix(M),(m===null||m.length<d)&&(m=new Float32Array(d));for(let v=0,b=p;v!==g;++v,b+=4)a.copy(u[v]).applyMatrix4(M,o),a.normal.toArray(m,b),m[b+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}function od(i){let t=new WeakMap;function e(a,o){return o===io?a.mapping=Ui:o===so&&(a.mapping=Ni),a}function n(a){if(a&&a.isTexture){const o=a.mapping;if(o===io||o===so)if(t.has(a)){const l=t.get(a).texture;return e(l,a.mapping)}else{const l=a.image;if(l&&l.height>0){const c=new vc(l.height/2);return c.fromEquirectangularTexture(i,a),t.set(a,c),a.addEventListener("dispose",s),e(c.texture,a.mapping)}else return null}}return a}function s(a){const o=a.target;o.removeEventListener("dispose",s);const l=t.get(o);l!==void 0&&(t.delete(o),l.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}class u1 extends l1{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){const t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2;let r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){const c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){const e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}}const Ai=4,Va=[.125,.215,.35,.446,.526,.582],Kn=20,kr=new u1,Wa=new Ot;let zr=null,Hr=0,Gr=0;const qn=(1+Math.sqrt(5))/2,Ei=1/qn,Xa=[new D(1,1,1),new D(-1,1,1),new D(1,1,-1),new D(-1,1,-1),new D(0,qn,Ei),new D(0,qn,-Ei),new D(Ei,0,qn),new D(-Ei,0,qn),new D(qn,Ei,0),new D(-qn,Ei,0)];class $a{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){zr=this._renderer.getRenderTarget(),Hr=this._renderer.getActiveCubeFace(),Gr=this._renderer.getActiveMipmapLevel(),this._setSize(256);const r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ja(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ya(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(zr,Hr,Gr),t.scissorTest=!1,Ps(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ui||t.mapping===Ni?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),zr=this._renderer.getRenderTarget(),Hr=this._renderer.getActiveCubeFace(),Gr=this._renderer.getActiveMipmapLevel();const n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){const t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:He,minFilter:He,generateMipmaps:!1,type:es,format:Ze,colorSpace:gn,depthBuffer:!1},s=qa(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=qa(t,e,n);const{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=ad(r)),this._blurMaterial=ld(r,t,e)}return s}_compileMaterial(t){const e=new We(this._lodPlanes[0],t);this._renderer.compile(e,kr)}_sceneToCubeUV(t,e,n,s){const o=new Ge(90,1,e,n),l=[1,-1,1,1,1,1],c=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Wa),h.toneMapping=Pn,h.autoClear=!1;const p=new s1({name:"PMREM.Background",side:Pe,depthWrite:!1,depthTest:!1}),_=new We(new zi,p);let g=!1;const m=t.background;m?m.isColor&&(p.color.copy(m),t.background=null,g=!0):(p.color.copy(Wa),g=!0);for(let d=0;d<6;d++){const M=d%3;M===0?(o.up.set(0,l[d],0),o.lookAt(c[d],0,0)):M===1?(o.up.set(0,0,l[d]),o.lookAt(0,c[d],0)):(o.up.set(0,l[d],0),o.lookAt(0,0,c[d]));const v=this._cubeSize;Ps(s,M*v,d>2?v:0,v,v),h.setRenderTarget(s),g&&h.render(_,o),h.render(t,o)}_.geometry.dispose(),_.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=m}_textureToCubeUV(t,e){const n=this._renderer,s=t.mapping===Ui||t.mapping===Ni;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=ja()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ya());const r=s?this._cubemapMaterial:this._equirectMaterial,a=new We(this._lodPlanes[0],r),o=r.uniforms;o.envMap.value=t;const l=this._cubeSize;Ps(e,0,0,3*l,2*l),n.setRenderTarget(e),n.render(a,kr)}_applyPMREM(t){const e=this._renderer,n=e.autoClear;e.autoClear=!1;for(let s=1;s<this._lodPlanes.length;s++){const r=Math.sqrt(this._sigmas[s]*this._sigmas[s]-this._sigmas[s-1]*this._sigmas[s-1]),a=Xa[(s-1)%Xa.length];this._blur(t,s-1,s,r,a)}e.autoClear=n}_blur(t,e,n,s,r){const a=this._pingPongRenderTarget;this._halfBlur(t,a,e,n,s,"latitudinal",r),this._halfBlur(a,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,a,o){const l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");const h=3,u=new We(this._lodPlanes[s],c),f=c.uniforms,p=this._sizeLods[n]-1,_=isFinite(r)?Math.PI/(2*p):2*Math.PI/(2*Kn-1),g=r/_,m=isFinite(r)?1+Math.floor(h*g):Kn;m>Kn&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${m} samples when the maximum is set to ${Kn}`);const d=[];let M=0;for(let C=0;C<Kn;++C){const H=C/g,y=Math.exp(-H*H/2);d.push(y),C===0?M+=y:C<m&&(M+=2*y)}for(let C=0;C<d.length;C++)d[C]=d[C]/M;f.envMap.value=t.texture,f.samples.value=m,f.weights.value=d,f.latitudinal.value=a==="latitudinal",o&&(f.poleAxis.value=o);const{_lodMax:v}=this;f.dTheta.value=_,f.mipInt.value=v-n;const b=this._sizeLods[s],R=3*b*(s>v-Ai?s-v+Ai:0),T=4*(this._cubeSize-b);Ps(e,R,T,3*b,2*b),l.setRenderTarget(e),l.render(u,kr)}}function ad(i){const t=[],e=[],n=[];let s=i;const r=i-Ai+1+Va.length;for(let a=0;a<r;a++){const o=Math.pow(2,s);e.push(o);let l=1/o;a>i-Ai?l=Va[a-i+Ai-1]:a===0&&(l=0),n.push(l);const c=1/(o-2),h=-c,u=1+c,f=[h,h,u,h,u,u,h,h,u,u,h,u],p=6,_=6,g=3,m=2,d=1,M=new Float32Array(g*_*p),v=new Float32Array(m*_*p),b=new Float32Array(d*_*p);for(let T=0;T<p;T++){const C=T%3*2/3-1,H=T>2?0:-1,y=[C,H,0,C+2/3,H,0,C+2/3,H+1,0,C,H,0,C+2/3,H+1,0,C,H+1,0];M.set(y,g*_*T),v.set(f,m*_*T);const w=[T,T,T,T,T,T];b.set(w,d*_*T)}const R=new Qe;R.setAttribute("position",new Ae(M,g)),R.setAttribute("uv",new Ae(v,m)),R.setAttribute("faceIndex",new Ae(b,d)),t.push(R),s>Ai&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function qa(i,t,e){const n=new ii(i,t,e);return n.texture.mapping=ir,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ps(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function ld(i,t,e){const n=new Float32Array(Kn),s=new D(0,1,0);return new ri({name:"SphericalGaussianBlur",defines:{n:Kn,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:So(),fragmentShader:`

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
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function Ya(){return new ri({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:So(),fragmentShader:`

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
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function ja(){return new ri({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:So(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Rn,depthTest:!1,depthWrite:!1})}function So(){return`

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
	`}function cd(i){let t=new WeakMap,e=null;function n(o){if(o&&o.isTexture){const l=o.mapping,c=l===io||l===so,h=l===Ui||l===Ni;if(c||h)if(o.isRenderTargetTexture&&o.needsPMREMUpdate===!0){o.needsPMREMUpdate=!1;let u=t.get(o);return e===null&&(e=new $a(i)),u=c?e.fromEquirectangular(o,u):e.fromCubemap(o,u),t.set(o,u),u.texture}else{if(t.has(o))return t.get(o).texture;{const u=o.image;if(c&&u&&u.height>0||h&&u&&s(u)){e===null&&(e=new $a(i));const f=c?e.fromEquirectangular(o):e.fromCubemap(o);return t.set(o,f),o.addEventListener("dispose",r),f.texture}else return null}}}return o}function s(o){let l=0;const c=6;for(let h=0;h<c;h++)o[h]!==void 0&&l++;return l===c}function r(o){const l=o.target;l.removeEventListener("dispose",r);const c=t.get(l);c!==void 0&&(t.delete(l),c.dispose())}function a(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:a}}function hd(i){const t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(n){n.isWebGL2?(e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance")):(e("WEBGL_depth_texture"),e("OES_texture_float"),e("OES_texture_half_float"),e("OES_texture_half_float_linear"),e("OES_standard_derivatives"),e("OES_element_index_uint"),e("OES_vertex_array_object"),e("ANGLE_instanced_arrays")),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture")},get:function(n){const s=e(n);return s===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function ud(i,t,e,n){const s={},r=new WeakMap;function a(u){const f=u.target;f.index!==null&&t.remove(f.index);for(const _ in f.attributes)t.remove(f.attributes[_]);for(const _ in f.morphAttributes){const g=f.morphAttributes[_];for(let m=0,d=g.length;m<d;m++)t.remove(g[m])}f.removeEventListener("dispose",a),delete s[f.id];const p=r.get(f);p&&(t.remove(p),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function o(u,f){return s[f.id]===!0||(f.addEventListener("dispose",a),s[f.id]=!0,e.memory.geometries++),f}function l(u){const f=u.attributes;for(const _ in f)t.update(f[_],i.ARRAY_BUFFER);const p=u.morphAttributes;for(const _ in p){const g=p[_];for(let m=0,d=g.length;m<d;m++)t.update(g[m],i.ARRAY_BUFFER)}}function c(u){const f=[],p=u.index,_=u.attributes.position;let g=0;if(p!==null){const M=p.array;g=p.version;for(let v=0,b=M.length;v<b;v+=3){const R=M[v+0],T=M[v+1],C=M[v+2];f.push(R,T,T,C,C,R)}}else if(_!==void 0){const M=_.array;g=_.version;for(let v=0,b=M.length/3-1;v<b;v+=3){const R=v+0,T=v+1,C=v+2;f.push(R,T,T,C,C,R)}}else return;const m=new(Z0(f)?o1:r1)(f,1);m.version=g;const d=r.get(u);d&&t.remove(d),r.set(u,m)}function h(u){const f=r.get(u);if(f){const p=u.index;p!==null&&f.version<p.version&&c(u)}else c(u);return r.get(u)}return{get:o,update:l,getWireframeAttribute:h}}function dd(i,t,e,n){const s=n.isWebGL2;let r;function a(p){r=p}let o,l;function c(p){o=p.type,l=p.bytesPerElement}function h(p,_){i.drawElements(r,_,o,p*l),e.update(_,r,1)}function u(p,_,g){if(g===0)return;let m,d;if(s)m=i,d="drawElementsInstanced";else if(m=t.get("ANGLE_instanced_arrays"),d="drawElementsInstancedANGLE",m===null){console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");return}m[d](r,_,o,p*l,g),e.update(_,r,g)}function f(p,_,g){if(g===0)return;const m=t.get("WEBGL_multi_draw");if(m===null)for(let d=0;d<g;d++)this.render(p[d]/l,_[d]);else{m.multiDrawElementsWEBGL(r,_,0,o,p,0,g);let d=0;for(let M=0;M<g;M++)d+=_[M];e.update(d,r,1)}}this.setMode=a,this.setIndex=c,this.render=h,this.renderInstances=u,this.renderMultiDraw=f}function fd(i){const t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function pd(i,t){return i[0]-t[0]}function md(i,t){return Math.abs(t[1])-Math.abs(i[1])}function gd(i,t,e){const n={},s=new Float32Array(8),r=new WeakMap,a=new _e,o=[];for(let c=0;c<8;c++)o[c]=[c,0];function l(c,h,u){const f=c.morphTargetInfluences;if(t.isWebGL2===!0){const p=h.morphAttributes.position||h.morphAttributes.normal||h.morphAttributes.color,_=p!==void 0?p.length:0;let g=r.get(h);if(g===void 0||g.count!==_){let L=function(){W.dispose(),r.delete(h),h.removeEventListener("dispose",L)};g!==void 0&&g.texture.dispose();const M=h.morphAttributes.position!==void 0,v=h.morphAttributes.normal!==void 0,b=h.morphAttributes.color!==void 0,R=h.morphAttributes.position||[],T=h.morphAttributes.normal||[],C=h.morphAttributes.color||[];let H=0;M===!0&&(H=1),v===!0&&(H=2),b===!0&&(H=3);let y=h.attributes.position.count*H,w=1;y>t.maxTextureSize&&(w=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);const N=new Float32Array(y*w*4*_),W=new t1(N,y,w,_);W.type=Cn,W.needsUpdate=!0;const Q=H*4;for(let F=0;F<_;F++){const V=R[F],q=T[F],$=C[F],X=y*w*4*F;for(let j=0;j<V.count;j++){const nt=j*Q;M===!0&&(a.fromBufferAttribute(V,j),N[X+nt+0]=a.x,N[X+nt+1]=a.y,N[X+nt+2]=a.z,N[X+nt+3]=0),v===!0&&(a.fromBufferAttribute(q,j),N[X+nt+4]=a.x,N[X+nt+5]=a.y,N[X+nt+6]=a.z,N[X+nt+7]=0),b===!0&&(a.fromBufferAttribute($,j),N[X+nt+8]=a.x,N[X+nt+9]=a.y,N[X+nt+10]=a.z,N[X+nt+11]=$.itemSize===4?a.w:1)}}g={count:_,texture:W,size:new gt(y,w)},r.set(h,g),h.addEventListener("dispose",L)}let m=0;for(let M=0;M<f.length;M++)m+=f[M];const d=h.morphTargetsRelative?1:1-m;u.getUniforms().setValue(i,"morphTargetBaseInfluence",d),u.getUniforms().setValue(i,"morphTargetInfluences",f),u.getUniforms().setValue(i,"morphTargetsTexture",g.texture,e),u.getUniforms().setValue(i,"morphTargetsTextureSize",g.size)}else{const p=f===void 0?0:f.length;let _=n[h.id];if(_===void 0||_.length!==p){_=[];for(let v=0;v<p;v++)_[v]=[v,0];n[h.id]=_}for(let v=0;v<p;v++){const b=_[v];b[0]=v,b[1]=f[v]}_.sort(md);for(let v=0;v<8;v++)v<p&&_[v][1]?(o[v][0]=_[v][0],o[v][1]=_[v][1]):(o[v][0]=Number.MAX_SAFE_INTEGER,o[v][1]=0);o.sort(pd);const g=h.morphAttributes.position,m=h.morphAttributes.normal;let d=0;for(let v=0;v<8;v++){const b=o[v],R=b[0],T=b[1];R!==Number.MAX_SAFE_INTEGER&&T?(g&&h.getAttribute("morphTarget"+v)!==g[R]&&h.setAttribute("morphTarget"+v,g[R]),m&&h.getAttribute("morphNormal"+v)!==m[R]&&h.setAttribute("morphNormal"+v,m[R]),s[v]=T,d+=T):(g&&h.hasAttribute("morphTarget"+v)===!0&&h.deleteAttribute("morphTarget"+v),m&&h.hasAttribute("morphNormal"+v)===!0&&h.deleteAttribute("morphNormal"+v),s[v]=0)}const M=h.morphTargetsRelative?1:1-d;u.getUniforms().setValue(i,"morphTargetBaseInfluence",M),u.getUniforms().setValue(i,"morphTargetInfluences",s)}}return{update:l}}function _d(i,t,e,n){let s=new WeakMap;function r(l){const c=n.render.frame,h=l.geometry,u=t.get(l,h);if(s.get(u)!==c&&(t.update(u),s.set(u,c)),l.isInstancedMesh&&(l.hasEventListener("dispose",o)===!1&&l.addEventListener("dispose",o),s.get(l)!==c&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),s.set(l,c))),l.isSkinnedMesh){const f=l.skeleton;s.get(f)!==c&&(f.update(),s.set(f,c))}return u}function a(){s=new WeakMap}function o(l){const c=l.target;c.removeEventListener("dispose",o),e.remove(c.instanceMatrix),c.instanceColor!==null&&e.remove(c.instanceColor)}return{update:r,dispose:a}}class d1 extends Oe{constructor(t,e,n,s,r,a,o,l,c,h){if(h=h!==void 0?h:Qn,h!==Qn&&h!==Ii)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Qn&&(n=An),n===void 0&&h===Ii&&(n=Jn),super(null,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=o!==void 0?o:Te,this.minFilter=l!==void 0?l:Te,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){const e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}}const f1=new Oe,p1=new d1(1,1);p1.compareFunction=K0;const m1=new t1,g1=new ec,_1=new c1,Ka=[],Za=[],Ja=new Float32Array(16),Qa=new Float32Array(9),t0=new Float32Array(4);function Hi(i,t,e){const n=i[0];if(n<=0||n>0)return i;const s=t*e;let r=Ka[s];if(r===void 0&&(r=new Float32Array(s),Ka[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function de(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function fe(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ar(i,t){let e=Za[t];e===void 0&&(e=new Int32Array(t),Za[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function vd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function xd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(de(e,t))return;i.uniform2fv(this.addr,t),fe(e,t)}}function Md(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(de(e,t))return;i.uniform3fv(this.addr,t),fe(e,t)}}function yd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(de(e,t))return;i.uniform4fv(this.addr,t),fe(e,t)}}function Sd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(de(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),fe(e,t)}else{if(de(e,n))return;t0.set(n),i.uniformMatrix2fv(this.addr,!1,t0),fe(e,n)}}function bd(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(de(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),fe(e,t)}else{if(de(e,n))return;Qa.set(n),i.uniformMatrix3fv(this.addr,!1,Qa),fe(e,n)}}function Ed(i,t){const e=this.cache,n=t.elements;if(n===void 0){if(de(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),fe(e,t)}else{if(de(e,n))return;Ja.set(n),i.uniformMatrix4fv(this.addr,!1,Ja),fe(e,n)}}function wd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Td(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(de(e,t))return;i.uniform2iv(this.addr,t),fe(e,t)}}function Ad(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(de(e,t))return;i.uniform3iv(this.addr,t),fe(e,t)}}function Cd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(de(e,t))return;i.uniform4iv(this.addr,t),fe(e,t)}}function Rd(i,t){const e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Pd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(de(e,t))return;i.uniform2uiv(this.addr,t),fe(e,t)}}function Ld(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(de(e,t))return;i.uniform3uiv(this.addr,t),fe(e,t)}}function Dd(i,t){const e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(de(e,t))return;i.uniform4uiv(this.addr,t),fe(e,t)}}function Ud(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);const r=this.type===i.SAMPLER_2D_SHADOW?p1:f1;e.setTexture2D(t||r,s)}function Nd(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||g1,s)}function Id(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||_1,s)}function Od(i,t,e){const n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||m1,s)}function Fd(i){switch(i){case 5126:return vd;case 35664:return xd;case 35665:return Md;case 35666:return yd;case 35674:return Sd;case 35675:return bd;case 35676:return Ed;case 5124:case 35670:return wd;case 35667:case 35671:return Td;case 35668:case 35672:return Ad;case 35669:case 35673:return Cd;case 5125:return Rd;case 36294:return Pd;case 36295:return Ld;case 36296:return Dd;case 35678:case 36198:case 36298:case 36306:case 35682:return Ud;case 35679:case 36299:case 36307:return Nd;case 35680:case 36300:case 36308:case 36293:return Id;case 36289:case 36303:case 36311:case 36292:return Od}}function Bd(i,t){i.uniform1fv(this.addr,t)}function kd(i,t){const e=Hi(t,this.size,2);i.uniform2fv(this.addr,e)}function zd(i,t){const e=Hi(t,this.size,3);i.uniform3fv(this.addr,e)}function Hd(i,t){const e=Hi(t,this.size,4);i.uniform4fv(this.addr,e)}function Gd(i,t){const e=Hi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Vd(i,t){const e=Hi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Wd(i,t){const e=Hi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Xd(i,t){i.uniform1iv(this.addr,t)}function $d(i,t){i.uniform2iv(this.addr,t)}function qd(i,t){i.uniform3iv(this.addr,t)}function Yd(i,t){i.uniform4iv(this.addr,t)}function jd(i,t){i.uniform1uiv(this.addr,t)}function Kd(i,t){i.uniform2uiv(this.addr,t)}function Zd(i,t){i.uniform3uiv(this.addr,t)}function Jd(i,t){i.uniform4uiv(this.addr,t)}function Qd(i,t,e){const n=this.cache,s=t.length,r=ar(e,s);de(n,r)||(i.uniform1iv(this.addr,r),fe(n,r));for(let a=0;a!==s;++a)e.setTexture2D(t[a]||f1,r[a])}function tf(i,t,e){const n=this.cache,s=t.length,r=ar(e,s);de(n,r)||(i.uniform1iv(this.addr,r),fe(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||g1,r[a])}function ef(i,t,e){const n=this.cache,s=t.length,r=ar(e,s);de(n,r)||(i.uniform1iv(this.addr,r),fe(n,r));for(let a=0;a!==s;++a)e.setTextureCube(t[a]||_1,r[a])}function nf(i,t,e){const n=this.cache,s=t.length,r=ar(e,s);de(n,r)||(i.uniform1iv(this.addr,r),fe(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||m1,r[a])}function sf(i){switch(i){case 5126:return Bd;case 35664:return kd;case 35665:return zd;case 35666:return Hd;case 35674:return Gd;case 35675:return Vd;case 35676:return Wd;case 5124:case 35670:return Xd;case 35667:case 35671:return $d;case 35668:case 35672:return qd;case 35669:case 35673:return Yd;case 5125:return jd;case 36294:return Kd;case 36295:return Zd;case 36296:return Jd;case 35678:case 36198:case 36298:case 36306:case 35682:return Qd;case 35679:case 36299:case 36307:return tf;case 35680:case 36300:case 36308:case 36293:return ef;case 36289:case 36303:case 36311:case 36292:return nf}}class rf{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Fd(e.type)}}class of{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=sf(e.type)}}class af{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){const s=this.seq;for(let r=0,a=s.length;r!==a;++r){const o=s[r];o.setValue(t,e[o.id],n)}}}const Vr=/(\w+)(\])?(\[|\.)?/g;function e0(i,t){i.seq.push(t),i.map[t.id]=t}function lf(i,t,e){const n=i.name,s=n.length;for(Vr.lastIndex=0;;){const r=Vr.exec(n),a=Vr.lastIndex;let o=r[1];const l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){e0(e,c===void 0?new rf(o,i,t):new of(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new af(o),e0(e,u)),e=u}}}class Fs{constructor(t,e){this.seq=[],this.map={};const n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){const r=t.getActiveUniform(e,s),a=t.getUniformLocation(e,r.name);lf(r,a,this)}}setValue(t,e,n,s){const r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){const s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){const o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){const n=[];for(let s=0,r=t.length;s!==r;++s){const a=t[s];a.id in e&&n.push(a)}return n}}function n0(i,t,e){const n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}const cf=37297;let hf=0;function uf(i,t){const e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){const o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}function df(i){const t=Jt.getPrimaries(Jt.workingColorSpace),e=Jt.getPrimaries(i);let n;switch(t===e?n="":t===Xs&&e===Ws?n="LinearDisplayP3ToLinearSRGB":t===Ws&&e===Xs&&(n="LinearSRGBToLinearDisplayP3"),i){case gn:case sr:return[n,"LinearTransferOETF"];case xe:case Mo:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function i0(i,t,e){const n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";const r=/ERROR: 0:(\d+)/.exec(s);if(r){const a=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+uf(i.getShaderSource(t),a)}else return s}function ff(i,t){const e=df(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function pf(i,t){let e;switch(t){case bl:e="Linear";break;case El:e="Reinhard";break;case wl:e="OptimizedCineon";break;case Tl:e="ACESFilmic";break;case Cl:e="AgX";break;case Al:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}function mf(i){return[i.extensionDerivatives||i.envMapCubeUVHeight||i.bumpMap||i.normalMapTangentSpace||i.clearcoatNormalMap||i.flatShading||i.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(i.extensionFragDepth||i.logarithmicDepthBuffer)&&i.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",i.extensionDrawBuffers&&i.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(i.extensionShaderTextureLOD||i.envMap||i.transmission)&&i.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(Ci).join(`
`)}function gf(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(Ci).join(`
`)}function _f(i){const t=[];for(const e in i){const n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function vf(i,t){const e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){const r=i.getActiveAttrib(t,s),a=r.name;let o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Ci(i){return i!==""}function s0(i,t){const e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function r0(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}const xf=/^[ \t]*#include +<([\w\d./]+)>/gm;function ho(i){return i.replace(xf,yf)}const Mf=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function yf(i,t){let e=zt[t];if(e===void 0){const n=Mf.get(t);if(n!==void 0)e=zt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return ho(e)}const Sf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function o0(i){return i.replace(Sf,bf)}function bf(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function a0(i){let t="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function Ef(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===F0?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===B0?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===fn&&(t="SHADOWMAP_TYPE_VSM"),t}function wf(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ui:case Ni:t="ENVMAP_TYPE_CUBE";break;case ir:t="ENVMAP_TYPE_CUBE_UV";break}return t}function Tf(i){let t="ENVMAP_MODE_REFLECTION";if(i.envMap)switch(i.envMapMode){case Ni:t="ENVMAP_MODE_REFRACTION";break}return t}function Af(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case k0:t="ENVMAP_BLENDING_MULTIPLY";break;case yl:t="ENVMAP_BLENDING_MIX";break;case Sl:t="ENVMAP_BLENDING_ADD";break}return t}function Cf(i){const t=i.envMapCubeUVHeight;if(t===null)return null;const e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),7*16)),texelHeight:n,maxMip:e}}function Rf(i,t,e,n){const s=i.getContext(),r=e.defines;let a=e.vertexShader,o=e.fragmentShader;const l=Ef(e),c=wf(e),h=Tf(e),u=Af(e),f=Cf(e),p=e.isWebGL2?"":mf(e),_=gf(e),g=_f(r),m=s.createProgram();let d,M,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ci).join(`
`),d.length>0&&(d+=`
`),M=[p,"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(Ci).join(`
`),M.length>0&&(M+=`
`)):(d=[a0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors&&e.isWebGL2?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0&&e.isWebGL2?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ci).join(`
`),M=[p,a0(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.useLegacyLights?"#define LEGACY_LIGHTS":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.logarithmicDepthBuffer&&e.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Pn?"#define TONE_MAPPING":"",e.toneMapping!==Pn?zt.tonemapping_pars_fragment:"",e.toneMapping!==Pn?pf("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",zt.colorspace_pars_fragment,ff("linearToOutputTexel",e.outputColorSpace),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ci).join(`
`)),a=ho(a),a=s0(a,e),a=r0(a,e),o=ho(o),o=s0(o,e),o=r0(o,e),a=o0(a),o=o0(o),e.isWebGL2&&e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,d=[_,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,M=["precision mediump sampler2DArray;","#define varying in",e.glslVersion===wa?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===wa?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+M);const b=v+d+a,R=v+M+o,T=n0(s,s.VERTEX_SHADER,b),C=n0(s,s.FRAGMENT_SHADER,R);s.attachShader(m,T),s.attachShader(m,C),e.index0AttributeName!==void 0?s.bindAttribLocation(m,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(m,0,"position"),s.linkProgram(m);function H(W){if(i.debug.checkShaderErrors){const Q=s.getProgramInfoLog(m).trim(),L=s.getShaderInfoLog(T).trim(),F=s.getShaderInfoLog(C).trim();let V=!0,q=!0;if(s.getProgramParameter(m,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,m,T,C);else{const $=i0(s,T,"vertex"),X=i0(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(m,s.VALIDATE_STATUS)+`

Program Info Log: `+Q+`
`+$+`
`+X)}else Q!==""?console.warn("THREE.WebGLProgram: Program Info Log:",Q):(L===""||F==="")&&(q=!1);q&&(W.diagnostics={runnable:V,programLog:Q,vertexShader:{log:L,prefix:d},fragmentShader:{log:F,prefix:M}})}s.deleteShader(T),s.deleteShader(C),y=new Fs(s,m),w=vf(s,m)}let y;this.getUniforms=function(){return y===void 0&&H(this),y};let w;this.getAttributes=function(){return w===void 0&&H(this),w};let N=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return N===!1&&(N=s.getProgramParameter(m,cf)),N},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=hf++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=T,this.fragmentShader=C,this}let Pf=0;class Lf{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){const e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),a=this._getShaderCacheForMaterial(t);return a.has(s)===!1&&(a.add(s),s.usedTimes++),a.has(r)===!1&&(a.add(r),r.usedTimes++),this}remove(t){const e=this.materialCache.get(t);for(const n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){const e=this.materialCache;let n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){const e=this.shaderCache;let n=e.get(t);return n===void 0&&(n=new Df(t),e.set(t,n)),n}}class Df{constructor(t){this.id=Pf++,this.code=t,this.usedTimes=0}}function Uf(i,t,e,n,s,r,a){const o=new n1,l=new Lf,c=[],h=s.isWebGL2,u=s.logarithmicDepthBuffer,f=s.vertexTextures;let p=s.precision;const _={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(y){return y===0?"uv":`uv${y}`}function m(y,w,N,W,Q){const L=W.fog,F=Q.geometry,V=y.isMeshStandardMaterial?W.environment:null,q=(y.isMeshStandardMaterial?e:t).get(y.envMap||V),$=q&&q.mapping===ir?q.image.height:null,X=_[y.type];y.precision!==null&&(p=s.getMaxPrecision(y.precision),p!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",p,"instead."));const j=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,nt=j!==void 0?j.length:0;let ht=0;F.morphAttributes.position!==void 0&&(ht=1),F.morphAttributes.normal!==void 0&&(ht=2),F.morphAttributes.color!==void 0&&(ht=3);let G,Y,ct,yt;if(X){const ae=nn[X];G=ae.vertexShader,Y=ae.fragmentShader}else G=y.vertexShader,Y=y.fragmentShader,l.update(y),ct=l.getVertexShaderID(y),yt=l.getFragmentShaderID(y);const xt=i.getRenderTarget(),Ut=Q.isInstancedMesh===!0,Nt=Q.isBatchedMesh===!0,At=!!y.map,$t=!!y.matcap,O=!!q,ve=!!y.aoMap,Et=!!y.lightMap,Pt=!!y.bumpMap,_t=!!y.normalMap,te=!!y.displacementMap,Ft=!!y.emissiveMap,E=!!y.metalnessMap,x=!!y.roughnessMap,I=y.anisotropy>0,tt=y.clearcoat>0,Z=y.iridescence>0,et=y.sheen>0,vt=y.transmission>0,lt=I&&!!y.anisotropyMap,mt=tt&&!!y.clearcoatMap,Tt=tt&&!!y.clearcoatNormalMap,Bt=tt&&!!y.clearcoatRoughnessMap,K=Z&&!!y.iridescenceMap,Zt=Z&&!!y.iridescenceThicknessMap,Ht=et&&!!y.sheenColorMap,Lt=et&&!!y.sheenRoughnessMap,bt=!!y.specularMap,ut=!!y.specularColorMap,A=!!y.specularIntensityMap,it=vt&&!!y.transmissionMap,Mt=vt&&!!y.thicknessMap,pt=!!y.gradientMap,J=!!y.alphaMap,P=y.alphaTest>0,rt=!!y.alphaHash,at=!!y.extensions,Ct=!!F.attributes.uv1,wt=!!F.attributes.uv2,qt=!!F.attributes.uv3;let Yt=Pn;return y.toneMapped&&(xt===null||xt.isXRRenderTarget===!0)&&(Yt=i.toneMapping),{isWebGL2:h,shaderID:X,shaderType:y.type,shaderName:y.name,vertexShader:G,fragmentShader:Y,defines:y.defines,customVertexShaderID:ct,customFragmentShaderID:yt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:p,batching:Nt,instancing:Ut,instancingColor:Ut&&Q.instanceColor!==null,supportsVertexTextures:f,outputColorSpace:xt===null?i.outputColorSpace:xt.isXRRenderTarget===!0?xt.texture.colorSpace:gn,map:At,matcap:$t,envMap:O,envMapMode:O&&q.mapping,envMapCubeUVHeight:$,aoMap:ve,lightMap:Et,bumpMap:Pt,normalMap:_t,displacementMap:f&&te,emissiveMap:Ft,normalMapObjectSpace:_t&&y.normalMapType===zl,normalMapTangentSpace:_t&&y.normalMapType===j0,metalnessMap:E,roughnessMap:x,anisotropy:I,anisotropyMap:lt,clearcoat:tt,clearcoatMap:mt,clearcoatNormalMap:Tt,clearcoatRoughnessMap:Bt,iridescence:Z,iridescenceMap:K,iridescenceThicknessMap:Zt,sheen:et,sheenColorMap:Ht,sheenRoughnessMap:Lt,specularMap:bt,specularColorMap:ut,specularIntensityMap:A,transmission:vt,transmissionMap:it,thicknessMap:Mt,gradientMap:pt,opaque:y.transparent===!1&&y.blending===Ri,alphaMap:J,alphaTest:P,alphaHash:rt,combine:y.combine,mapUv:At&&g(y.map.channel),aoMapUv:ve&&g(y.aoMap.channel),lightMapUv:Et&&g(y.lightMap.channel),bumpMapUv:Pt&&g(y.bumpMap.channel),normalMapUv:_t&&g(y.normalMap.channel),displacementMapUv:te&&g(y.displacementMap.channel),emissiveMapUv:Ft&&g(y.emissiveMap.channel),metalnessMapUv:E&&g(y.metalnessMap.channel),roughnessMapUv:x&&g(y.roughnessMap.channel),anisotropyMapUv:lt&&g(y.anisotropyMap.channel),clearcoatMapUv:mt&&g(y.clearcoatMap.channel),clearcoatNormalMapUv:Tt&&g(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Bt&&g(y.clearcoatRoughnessMap.channel),iridescenceMapUv:K&&g(y.iridescenceMap.channel),iridescenceThicknessMapUv:Zt&&g(y.iridescenceThicknessMap.channel),sheenColorMapUv:Ht&&g(y.sheenColorMap.channel),sheenRoughnessMapUv:Lt&&g(y.sheenRoughnessMap.channel),specularMapUv:bt&&g(y.specularMap.channel),specularColorMapUv:ut&&g(y.specularColorMap.channel),specularIntensityMapUv:A&&g(y.specularIntensityMap.channel),transmissionMapUv:it&&g(y.transmissionMap.channel),thicknessMapUv:Mt&&g(y.thicknessMap.channel),alphaMapUv:J&&g(y.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(_t||I),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,vertexUv1s:Ct,vertexUv2s:wt,vertexUv3s:qt,pointsUvs:Q.isPoints===!0&&!!F.attributes.uv&&(At||J),fog:!!L,useFog:y.fog===!0,fogExp2:L&&L.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,skinning:Q.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:ht,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbes:w.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&N.length>0,shadowMapType:i.shadowMap.type,toneMapping:Yt,useLegacyLights:i._useLegacyLights,decodeVideoTexture:At&&y.map.isVideoTexture===!0&&Jt.getTransfer(y.map.colorSpace)===ee,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===pn,flipSided:y.side===Pe,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionDerivatives:at&&y.extensions.derivatives===!0,extensionFragDepth:at&&y.extensions.fragDepth===!0,extensionDrawBuffers:at&&y.extensions.drawBuffers===!0,extensionShaderTextureLOD:at&&y.extensions.shaderTextureLOD===!0,extensionClipCullDistance:at&&y.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()}}function d(y){const w=[];if(y.shaderID?w.push(y.shaderID):(w.push(y.customVertexShaderID),w.push(y.customFragmentShaderID)),y.defines!==void 0)for(const N in y.defines)w.push(N),w.push(y.defines[N]);return y.isRawShaderMaterial===!1&&(M(w,y),v(w,y),w.push(i.outputColorSpace)),w.push(y.customProgramCacheKey),w.join()}function M(y,w){y.push(w.precision),y.push(w.outputColorSpace),y.push(w.envMapMode),y.push(w.envMapCubeUVHeight),y.push(w.mapUv),y.push(w.alphaMapUv),y.push(w.lightMapUv),y.push(w.aoMapUv),y.push(w.bumpMapUv),y.push(w.normalMapUv),y.push(w.displacementMapUv),y.push(w.emissiveMapUv),y.push(w.metalnessMapUv),y.push(w.roughnessMapUv),y.push(w.anisotropyMapUv),y.push(w.clearcoatMapUv),y.push(w.clearcoatNormalMapUv),y.push(w.clearcoatRoughnessMapUv),y.push(w.iridescenceMapUv),y.push(w.iridescenceThicknessMapUv),y.push(w.sheenColorMapUv),y.push(w.sheenRoughnessMapUv),y.push(w.specularMapUv),y.push(w.specularColorMapUv),y.push(w.specularIntensityMapUv),y.push(w.transmissionMapUv),y.push(w.thicknessMapUv),y.push(w.combine),y.push(w.fogExp2),y.push(w.sizeAttenuation),y.push(w.morphTargetsCount),y.push(w.morphAttributeCount),y.push(w.numDirLights),y.push(w.numPointLights),y.push(w.numSpotLights),y.push(w.numSpotLightMaps),y.push(w.numHemiLights),y.push(w.numRectAreaLights),y.push(w.numDirLightShadows),y.push(w.numPointLightShadows),y.push(w.numSpotLightShadows),y.push(w.numSpotLightShadowsWithMaps),y.push(w.numLightProbes),y.push(w.shadowMapType),y.push(w.toneMapping),y.push(w.numClippingPlanes),y.push(w.numClipIntersection),y.push(w.depthPacking)}function v(y,w){o.disableAll(),w.isWebGL2&&o.enable(0),w.supportsVertexTextures&&o.enable(1),w.instancing&&o.enable(2),w.instancingColor&&o.enable(3),w.matcap&&o.enable(4),w.envMap&&o.enable(5),w.normalMapObjectSpace&&o.enable(6),w.normalMapTangentSpace&&o.enable(7),w.clearcoat&&o.enable(8),w.iridescence&&o.enable(9),w.alphaTest&&o.enable(10),w.vertexColors&&o.enable(11),w.vertexAlphas&&o.enable(12),w.vertexUv1s&&o.enable(13),w.vertexUv2s&&o.enable(14),w.vertexUv3s&&o.enable(15),w.vertexTangents&&o.enable(16),w.anisotropy&&o.enable(17),w.alphaHash&&o.enable(18),w.batching&&o.enable(19),y.push(o.mask),o.disableAll(),w.fog&&o.enable(0),w.useFog&&o.enable(1),w.flatShading&&o.enable(2),w.logarithmicDepthBuffer&&o.enable(3),w.skinning&&o.enable(4),w.morphTargets&&o.enable(5),w.morphNormals&&o.enable(6),w.morphColors&&o.enable(7),w.premultipliedAlpha&&o.enable(8),w.shadowMapEnabled&&o.enable(9),w.useLegacyLights&&o.enable(10),w.doubleSided&&o.enable(11),w.flipSided&&o.enable(12),w.useDepthPacking&&o.enable(13),w.dithering&&o.enable(14),w.transmission&&o.enable(15),w.sheen&&o.enable(16),w.opaque&&o.enable(17),w.pointsUvs&&o.enable(18),w.decodeVideoTexture&&o.enable(19),y.push(o.mask)}function b(y){const w=_[y.type];let N;if(w){const W=nn[w];N=pc.clone(W.uniforms)}else N=y.uniforms;return N}function R(y,w){let N;for(let W=0,Q=c.length;W<Q;W++){const L=c[W];if(L.cacheKey===w){N=L,++N.usedTimes;break}}return N===void 0&&(N=new Rf(i,w,y,r),c.push(N)),N}function T(y){if(--y.usedTimes===0){const w=c.indexOf(y);c[w]=c[c.length-1],c.pop(),y.destroy()}}function C(y){l.remove(y)}function H(){l.dispose()}return{getParameters:m,getProgramCacheKey:d,getUniforms:b,acquireProgram:R,releaseProgram:T,releaseShaderCache:C,programs:c,dispose:H}}function Nf(){let i=new WeakMap;function t(r){let a=i.get(r);return a===void 0&&(a={},i.set(r,a)),a}function e(r){i.delete(r)}function n(r,a,o){i.get(r)[a]=o}function s(){i=new WeakMap}return{get:t,remove:e,update:n,dispose:s}}function If(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function l0(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function c0(){const i=[];let t=0;const e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u,f,p,_,g,m){let d=i[t];return d===void 0?(d={id:u.id,object:u,geometry:f,material:p,groupOrder:_,renderOrder:u.renderOrder,z:g,group:m},i[t]=d):(d.id=u.id,d.object=u,d.geometry=f,d.material=p,d.groupOrder=_,d.renderOrder=u.renderOrder,d.z=g,d.group=m),t++,d}function o(u,f,p,_,g,m){const d=a(u,f,p,_,g,m);p.transmission>0?n.push(d):p.transparent===!0?s.push(d):e.push(d)}function l(u,f,p,_,g,m){const d=a(u,f,p,_,g,m);p.transmission>0?n.unshift(d):p.transparent===!0?s.unshift(d):e.unshift(d)}function c(u,f){e.length>1&&e.sort(u||If),n.length>1&&n.sort(f||l0),s.length>1&&s.sort(f||l0)}function h(){for(let u=t,f=i.length;u<f;u++){const p=i[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:o,unshift:l,finish:h,sort:c}}function Of(){let i=new WeakMap;function t(n,s){const r=i.get(n);let a;return r===void 0?(a=new c0,i.set(n,[a])):s>=r.length?(a=new c0,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ff(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new D,color:new Ot};break;case"SpotLight":e={position:new D,direction:new D,color:new Ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new D,color:new Ot,distance:0,decay:0};break;case"HemisphereLight":e={direction:new D,skyColor:new Ot,groundColor:new Ot};break;case"RectAreaLight":e={color:new Ot,position:new D,halfWidth:new D,halfHeight:new D};break}return i[t.id]=e,e}}}function Bf(){const i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"SpotLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt};break;case"PointLight":e={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new gt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}let kf=0;function zf(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Hf(i,t){const e=new Ff,n=Bf(),s={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let h=0;h<9;h++)s.probe.push(new D);const r=new D,a=new Xt,o=new Xt;function l(h,u){let f=0,p=0,_=0;for(let W=0;W<9;W++)s.probe[W].set(0,0,0);let g=0,m=0,d=0,M=0,v=0,b=0,R=0,T=0,C=0,H=0,y=0;h.sort(zf);const w=u===!0?Math.PI:1;for(let W=0,Q=h.length;W<Q;W++){const L=h[W],F=L.color,V=L.intensity,q=L.distance,$=L.shadow&&L.shadow.map?L.shadow.map.texture:null;if(L.isAmbientLight)f+=F.r*V*w,p+=F.g*V*w,_+=F.b*V*w;else if(L.isLightProbe){for(let X=0;X<9;X++)s.probe[X].addScaledVector(L.sh.coefficients[X],V);y++}else if(L.isDirectionalLight){const X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity*w),L.castShadow){const j=L.shadow,nt=n.get(L);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,s.directionalShadow[g]=nt,s.directionalShadowMap[g]=$,s.directionalShadowMatrix[g]=L.shadow.matrix,b++}s.directional[g]=X,g++}else if(L.isSpotLight){const X=e.get(L);X.position.setFromMatrixPosition(L.matrixWorld),X.color.copy(F).multiplyScalar(V*w),X.distance=q,X.coneCos=Math.cos(L.angle),X.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),X.decay=L.decay,s.spot[d]=X;const j=L.shadow;if(L.map&&(s.spotLightMap[C]=L.map,C++,j.updateMatrices(L),L.castShadow&&H++),s.spotLightMatrix[d]=j.matrix,L.castShadow){const nt=n.get(L);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,s.spotShadow[d]=nt,s.spotShadowMap[d]=$,T++}d++}else if(L.isRectAreaLight){const X=e.get(L);X.color.copy(F).multiplyScalar(V),X.halfWidth.set(L.width*.5,0,0),X.halfHeight.set(0,L.height*.5,0),s.rectArea[M]=X,M++}else if(L.isPointLight){const X=e.get(L);if(X.color.copy(L.color).multiplyScalar(L.intensity*w),X.distance=L.distance,X.decay=L.decay,L.castShadow){const j=L.shadow,nt=n.get(L);nt.shadowBias=j.bias,nt.shadowNormalBias=j.normalBias,nt.shadowRadius=j.radius,nt.shadowMapSize=j.mapSize,nt.shadowCameraNear=j.camera.near,nt.shadowCameraFar=j.camera.far,s.pointShadow[m]=nt,s.pointShadowMap[m]=$,s.pointShadowMatrix[m]=L.shadow.matrix,R++}s.point[m]=X,m++}else if(L.isHemisphereLight){const X=e.get(L);X.skyColor.copy(L.color).multiplyScalar(V*w),X.groundColor.copy(L.groundColor).multiplyScalar(V*w),s.hemi[v]=X,v++}}M>0&&(t.isWebGL2?i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_FLOAT_1,s.rectAreaLTC2=ot.LTC_FLOAT_2):(s.rectAreaLTC1=ot.LTC_HALF_1,s.rectAreaLTC2=ot.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_FLOAT_1,s.rectAreaLTC2=ot.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(s.rectAreaLTC1=ot.LTC_HALF_1,s.rectAreaLTC2=ot.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),s.ambient[0]=f,s.ambient[1]=p,s.ambient[2]=_;const N=s.hash;(N.directionalLength!==g||N.pointLength!==m||N.spotLength!==d||N.rectAreaLength!==M||N.hemiLength!==v||N.numDirectionalShadows!==b||N.numPointShadows!==R||N.numSpotShadows!==T||N.numSpotMaps!==C||N.numLightProbes!==y)&&(s.directional.length=g,s.spot.length=d,s.rectArea.length=M,s.point.length=m,s.hemi.length=v,s.directionalShadow.length=b,s.directionalShadowMap.length=b,s.pointShadow.length=R,s.pointShadowMap.length=R,s.spotShadow.length=T,s.spotShadowMap.length=T,s.directionalShadowMatrix.length=b,s.pointShadowMatrix.length=R,s.spotLightMatrix.length=T+C-H,s.spotLightMap.length=C,s.numSpotLightShadowsWithMaps=H,s.numLightProbes=y,N.directionalLength=g,N.pointLength=m,N.spotLength=d,N.rectAreaLength=M,N.hemiLength=v,N.numDirectionalShadows=b,N.numPointShadows=R,N.numSpotShadows=T,N.numSpotMaps=C,N.numLightProbes=y,s.version=kf++)}function c(h,u){let f=0,p=0,_=0,g=0,m=0;const d=u.matrixWorldInverse;for(let M=0,v=h.length;M<v;M++){const b=h[M];if(b.isDirectionalLight){const R=s.directional[f];R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(d),f++}else if(b.isSpotLight){const R=s.spot[_];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(d),R.direction.setFromMatrixPosition(b.matrixWorld),r.setFromMatrixPosition(b.target.matrixWorld),R.direction.sub(r),R.direction.transformDirection(d),_++}else if(b.isRectAreaLight){const R=s.rectArea[g];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(d),o.identity(),a.copy(b.matrixWorld),a.premultiply(d),o.extractRotation(a),R.halfWidth.set(b.width*.5,0,0),R.halfHeight.set(0,b.height*.5,0),R.halfWidth.applyMatrix4(o),R.halfHeight.applyMatrix4(o),g++}else if(b.isPointLight){const R=s.point[p];R.position.setFromMatrixPosition(b.matrixWorld),R.position.applyMatrix4(d),p++}else if(b.isHemisphereLight){const R=s.hemi[m];R.direction.setFromMatrixPosition(b.matrixWorld),R.direction.transformDirection(d),m++}}}return{setup:l,setupView:c,state:s}}function h0(i,t){const e=new Hf(i,t),n=[],s=[];function r(){n.length=0,s.length=0}function a(u){n.push(u)}function o(u){s.push(u)}function l(u){e.setup(n,u)}function c(u){e.setupView(n,u)}return{init:r,state:{lightsArray:n,shadowsArray:s,lights:e},setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Gf(i,t){let e=new WeakMap;function n(r,a=0){const o=e.get(r);let l;return o===void 0?(l=new h0(i,t),e.set(r,[l])):a>=o.length?(l=new h0(i,t),o.push(l)):l=o[a],l}function s(){e=new WeakMap}return{get:n,dispose:s}}class Vf extends ki{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Bl,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}}class Wf extends ki{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}}const Xf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,$f=`uniform sampler2D shadow_pass;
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
}`;function qf(i,t,e){let n=new yo;const s=new gt,r=new gt,a=new _e,o=new Vf({depthPacking:kl}),l=new Wf,c={},h=e.maxTextureSize,u={[In]:Pe,[Pe]:In,[pn]:pn},f=new ri({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new gt},radius:{value:4}},vertexShader:Xf,fragmentShader:$f}),p=f.clone();p.defines.HORIZONTAL_PASS=1;const _=new Qe;_.setAttribute("position",new Ae(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));const g=new We(_,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=F0;let d=this.type;this.render=function(T,C,H){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||T.length===0)return;const y=i.getRenderTarget(),w=i.getActiveCubeFace(),N=i.getActiveMipmapLevel(),W=i.state;W.setBlending(Rn),W.buffers.color.setClear(1,1,1,1),W.buffers.depth.setTest(!0),W.setScissorTest(!1);const Q=d!==fn&&this.type===fn,L=d===fn&&this.type!==fn;for(let F=0,V=T.length;F<V;F++){const q=T[F],$=q.shadow;if($===void 0){console.warn("THREE.WebGLShadowMap:",q,"has no shadow.");continue}if($.autoUpdate===!1&&$.needsUpdate===!1)continue;s.copy($.mapSize);const X=$.getFrameExtents();if(s.multiply(X),r.copy($.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/X.x),s.x=r.x*X.x,$.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/X.y),s.y=r.y*X.y,$.mapSize.y=r.y)),$.map===null||Q===!0||L===!0){const nt=this.type!==fn?{minFilter:Te,magFilter:Te}:{};$.map!==null&&$.map.dispose(),$.map=new ii(s.x,s.y,nt),$.map.texture.name=q.name+".shadowMap",$.camera.updateProjectionMatrix()}i.setRenderTarget($.map),i.clear();const j=$.getViewportCount();for(let nt=0;nt<j;nt++){const ht=$.getViewport(nt);a.set(r.x*ht.x,r.y*ht.y,r.x*ht.z,r.y*ht.w),W.viewport(a),$.updateMatrices(q,nt),n=$.getFrustum(),b(C,H,$.camera,q,this.type)}$.isPointLightShadow!==!0&&this.type===fn&&M($,H),$.needsUpdate=!1}d=this.type,m.needsUpdate=!1,i.setRenderTarget(y,w,N)};function M(T,C){const H=t.update(g);f.defines.VSM_SAMPLES!==T.blurSamples&&(f.defines.VSM_SAMPLES=T.blurSamples,p.defines.VSM_SAMPLES=T.blurSamples,f.needsUpdate=!0,p.needsUpdate=!0),T.mapPass===null&&(T.mapPass=new ii(s.x,s.y)),f.uniforms.shadow_pass.value=T.map.texture,f.uniforms.resolution.value=T.mapSize,f.uniforms.radius.value=T.radius,i.setRenderTarget(T.mapPass),i.clear(),i.renderBufferDirect(C,null,H,f,g,null),p.uniforms.shadow_pass.value=T.mapPass.texture,p.uniforms.resolution.value=T.mapSize,p.uniforms.radius.value=T.radius,i.setRenderTarget(T.map),i.clear(),i.renderBufferDirect(C,null,H,p,g,null)}function v(T,C,H,y){let w=null;const N=H.isPointLight===!0?T.customDistanceMaterial:T.customDepthMaterial;if(N!==void 0)w=N;else if(w=H.isPointLight===!0?l:o,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){const W=w.uuid,Q=C.uuid;let L=c[W];L===void 0&&(L={},c[W]=L);let F=L[Q];F===void 0&&(F=w.clone(),L[Q]=F,C.addEventListener("dispose",R)),w=F}if(w.visible=C.visible,w.wireframe=C.wireframe,y===fn?w.side=C.shadowSide!==null?C.shadowSide:C.side:w.side=C.shadowSide!==null?C.shadowSide:u[C.side],w.alphaMap=C.alphaMap,w.alphaTest=C.alphaTest,w.map=C.map,w.clipShadows=C.clipShadows,w.clippingPlanes=C.clippingPlanes,w.clipIntersection=C.clipIntersection,w.displacementMap=C.displacementMap,w.displacementScale=C.displacementScale,w.displacementBias=C.displacementBias,w.wireframeLinewidth=C.wireframeLinewidth,w.linewidth=C.linewidth,H.isPointLight===!0&&w.isMeshDistanceMaterial===!0){const W=i.properties.get(w);W.light=H}return w}function b(T,C,H,y,w){if(T.visible===!1)return;if(T.layers.test(C.layers)&&(T.isMesh||T.isLine||T.isPoints)&&(T.castShadow||T.receiveShadow&&w===fn)&&(!T.frustumCulled||n.intersectsObject(T))){T.modelViewMatrix.multiplyMatrices(H.matrixWorldInverse,T.matrixWorld);const Q=t.update(T),L=T.material;if(Array.isArray(L)){const F=Q.groups;for(let V=0,q=F.length;V<q;V++){const $=F[V],X=L[$.materialIndex];if(X&&X.visible){const j=v(T,X,y,w);T.onBeforeShadow(i,T,C,H,Q,j,$),i.renderBufferDirect(H,null,Q,j,T,$),T.onAfterShadow(i,T,C,H,Q,j,$)}}}else if(L.visible){const F=v(T,L,y,w);T.onBeforeShadow(i,T,C,H,Q,F,null),i.renderBufferDirect(H,null,Q,F,T,null),T.onAfterShadow(i,T,C,H,Q,F,null)}}const W=T.children;for(let Q=0,L=W.length;Q<L;Q++)b(W[Q],C,H,y,w)}function R(T){T.target.removeEventListener("dispose",R);for(const H in c){const y=c[H],w=T.target.uuid;w in y&&(y[w].dispose(),delete y[w])}}}function Yf(i,t,e){const n=e.isWebGL2;function s(){let P=!1;const rt=new _e;let at=null;const Ct=new _e(0,0,0,0);return{setMask:function(wt){at!==wt&&!P&&(i.colorMask(wt,wt,wt,wt),at=wt)},setLocked:function(wt){P=wt},setClear:function(wt,qt,Yt,re,ae){ae===!0&&(wt*=re,qt*=re,Yt*=re),rt.set(wt,qt,Yt,re),Ct.equals(rt)===!1&&(i.clearColor(wt,qt,Yt,re),Ct.copy(rt))},reset:function(){P=!1,at=null,Ct.set(-1,0,0,0)}}}function r(){let P=!1,rt=null,at=null,Ct=null;return{setTest:function(wt){wt?Nt(i.DEPTH_TEST):At(i.DEPTH_TEST)},setMask:function(wt){rt!==wt&&!P&&(i.depthMask(wt),rt=wt)},setFunc:function(wt){if(at!==wt){switch(wt){case pl:i.depthFunc(i.NEVER);break;case ml:i.depthFunc(i.ALWAYS);break;case gl:i.depthFunc(i.LESS);break;case Gs:i.depthFunc(i.LEQUAL);break;case _l:i.depthFunc(i.EQUAL);break;case vl:i.depthFunc(i.GEQUAL);break;case xl:i.depthFunc(i.GREATER);break;case Ml:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}at=wt}},setLocked:function(wt){P=wt},setClear:function(wt){Ct!==wt&&(i.clearDepth(wt),Ct=wt)},reset:function(){P=!1,rt=null,at=null,Ct=null}}}function a(){let P=!1,rt=null,at=null,Ct=null,wt=null,qt=null,Yt=null,re=null,ae=null;return{setTest:function(Kt){P||(Kt?Nt(i.STENCIL_TEST):At(i.STENCIL_TEST))},setMask:function(Kt){rt!==Kt&&!P&&(i.stencilMask(Kt),rt=Kt)},setFunc:function(Kt,he,tn){(at!==Kt||Ct!==he||wt!==tn)&&(i.stencilFunc(Kt,he,tn),at=Kt,Ct=he,wt=tn)},setOp:function(Kt,he,tn){(qt!==Kt||Yt!==he||re!==tn)&&(i.stencilOp(Kt,he,tn),qt=Kt,Yt=he,re=tn)},setLocked:function(Kt){P=Kt},setClear:function(Kt){ae!==Kt&&(i.clearStencil(Kt),ae=Kt)},reset:function(){P=!1,rt=null,at=null,Ct=null,wt=null,qt=null,Yt=null,re=null,ae=null}}}const o=new s,l=new r,c=new a,h=new WeakMap,u=new WeakMap;let f={},p={},_=new WeakMap,g=[],m=null,d=!1,M=null,v=null,b=null,R=null,T=null,C=null,H=null,y=new Ot(0,0,0),w=0,N=!1,W=null,Q=null,L=null,F=null,V=null;const q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS);let $=!1,X=0;const j=i.getParameter(i.VERSION);j.indexOf("WebGL")!==-1?(X=parseFloat(/^WebGL (\d)/.exec(j)[1]),$=X>=1):j.indexOf("OpenGL ES")!==-1&&(X=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),$=X>=2);let nt=null,ht={};const G=i.getParameter(i.SCISSOR_BOX),Y=i.getParameter(i.VIEWPORT),ct=new _e().fromArray(G),yt=new _e().fromArray(Y);function xt(P,rt,at,Ct){const wt=new Uint8Array(4),qt=i.createTexture();i.bindTexture(P,qt),i.texParameteri(P,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(P,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Yt=0;Yt<at;Yt++)n&&(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)?i.texImage3D(rt,0,i.RGBA,1,1,Ct,0,i.RGBA,i.UNSIGNED_BYTE,wt):i.texImage2D(rt+Yt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,wt);return qt}const Ut={};Ut[i.TEXTURE_2D]=xt(i.TEXTURE_2D,i.TEXTURE_2D,1),Ut[i.TEXTURE_CUBE_MAP]=xt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(Ut[i.TEXTURE_2D_ARRAY]=xt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Ut[i.TEXTURE_3D]=xt(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),o.setClear(0,0,0,1),l.setClear(1),c.setClear(0),Nt(i.DEPTH_TEST),l.setFunc(Gs),Ft(!1),E(Xo),Nt(i.CULL_FACE),_t(Rn);function Nt(P){f[P]!==!0&&(i.enable(P),f[P]=!0)}function At(P){f[P]!==!1&&(i.disable(P),f[P]=!1)}function $t(P,rt){return p[P]!==rt?(i.bindFramebuffer(P,rt),p[P]=rt,n&&(P===i.DRAW_FRAMEBUFFER&&(p[i.FRAMEBUFFER]=rt),P===i.FRAMEBUFFER&&(p[i.DRAW_FRAMEBUFFER]=rt)),!0):!1}function O(P,rt){let at=g,Ct=!1;if(P)if(at=_.get(rt),at===void 0&&(at=[],_.set(rt,at)),P.isWebGLMultipleRenderTargets){const wt=P.texture;if(at.length!==wt.length||at[0]!==i.COLOR_ATTACHMENT0){for(let qt=0,Yt=wt.length;qt<Yt;qt++)at[qt]=i.COLOR_ATTACHMENT0+qt;at.length=wt.length,Ct=!0}}else at[0]!==i.COLOR_ATTACHMENT0&&(at[0]=i.COLOR_ATTACHMENT0,Ct=!0);else at[0]!==i.BACK&&(at[0]=i.BACK,Ct=!0);Ct&&(e.isWebGL2?i.drawBuffers(at):t.get("WEBGL_draw_buffers").drawBuffersWEBGL(at))}function ve(P){return m!==P?(i.useProgram(P),m=P,!0):!1}const Et={[jn]:i.FUNC_ADD,[Q1]:i.FUNC_SUBTRACT,[tl]:i.FUNC_REVERSE_SUBTRACT};if(n)Et[jo]=i.MIN,Et[Ko]=i.MAX;else{const P=t.get("EXT_blend_minmax");P!==null&&(Et[jo]=P.MIN_EXT,Et[Ko]=P.MAX_EXT)}const Pt={[el]:i.ZERO,[nl]:i.ONE,[il]:i.SRC_COLOR,[eo]:i.SRC_ALPHA,[cl]:i.SRC_ALPHA_SATURATE,[al]:i.DST_COLOR,[rl]:i.DST_ALPHA,[sl]:i.ONE_MINUS_SRC_COLOR,[no]:i.ONE_MINUS_SRC_ALPHA,[ll]:i.ONE_MINUS_DST_COLOR,[ol]:i.ONE_MINUS_DST_ALPHA,[hl]:i.CONSTANT_COLOR,[ul]:i.ONE_MINUS_CONSTANT_COLOR,[dl]:i.CONSTANT_ALPHA,[fl]:i.ONE_MINUS_CONSTANT_ALPHA};function _t(P,rt,at,Ct,wt,qt,Yt,re,ae,Kt){if(P===Rn){d===!0&&(At(i.BLEND),d=!1);return}if(d===!1&&(Nt(i.BLEND),d=!0),P!==J1){if(P!==M||Kt!==N){if((v!==jn||T!==jn)&&(i.blendEquation(i.FUNC_ADD),v=jn,T=jn),Kt)switch(P){case Ri:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case $o:i.blendFunc(i.ONE,i.ONE);break;case qo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Yo:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}else switch(P){case Ri:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case $o:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case qo:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case Yo:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",P);break}b=null,R=null,C=null,H=null,y.set(0,0,0),w=0,M=P,N=Kt}return}wt=wt||rt,qt=qt||at,Yt=Yt||Ct,(rt!==v||wt!==T)&&(i.blendEquationSeparate(Et[rt],Et[wt]),v=rt,T=wt),(at!==b||Ct!==R||qt!==C||Yt!==H)&&(i.blendFuncSeparate(Pt[at],Pt[Ct],Pt[qt],Pt[Yt]),b=at,R=Ct,C=qt,H=Yt),(re.equals(y)===!1||ae!==w)&&(i.blendColor(re.r,re.g,re.b,ae),y.copy(re),w=ae),M=P,N=!1}function te(P,rt){P.side===pn?At(i.CULL_FACE):Nt(i.CULL_FACE);let at=P.side===Pe;rt&&(at=!at),Ft(at),P.blending===Ri&&P.transparent===!1?_t(Rn):_t(P.blending,P.blendEquation,P.blendSrc,P.blendDst,P.blendEquationAlpha,P.blendSrcAlpha,P.blendDstAlpha,P.blendColor,P.blendAlpha,P.premultipliedAlpha),l.setFunc(P.depthFunc),l.setTest(P.depthTest),l.setMask(P.depthWrite),o.setMask(P.colorWrite);const Ct=P.stencilWrite;c.setTest(Ct),Ct&&(c.setMask(P.stencilWriteMask),c.setFunc(P.stencilFunc,P.stencilRef,P.stencilFuncMask),c.setOp(P.stencilFail,P.stencilZFail,P.stencilZPass)),I(P.polygonOffset,P.polygonOffsetFactor,P.polygonOffsetUnits),P.alphaToCoverage===!0?Nt(i.SAMPLE_ALPHA_TO_COVERAGE):At(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ft(P){W!==P&&(P?i.frontFace(i.CW):i.frontFace(i.CCW),W=P)}function E(P){P!==K1?(Nt(i.CULL_FACE),P!==Q&&(P===Xo?i.cullFace(i.BACK):P===Z1?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):At(i.CULL_FACE),Q=P}function x(P){P!==L&&($&&i.lineWidth(P),L=P)}function I(P,rt,at){P?(Nt(i.POLYGON_OFFSET_FILL),(F!==rt||V!==at)&&(i.polygonOffset(rt,at),F=rt,V=at)):At(i.POLYGON_OFFSET_FILL)}function tt(P){P?Nt(i.SCISSOR_TEST):At(i.SCISSOR_TEST)}function Z(P){P===void 0&&(P=i.TEXTURE0+q-1),nt!==P&&(i.activeTexture(P),nt=P)}function et(P,rt,at){at===void 0&&(nt===null?at=i.TEXTURE0+q-1:at=nt);let Ct=ht[at];Ct===void 0&&(Ct={type:void 0,texture:void 0},ht[at]=Ct),(Ct.type!==P||Ct.texture!==rt)&&(nt!==at&&(i.activeTexture(at),nt=at),i.bindTexture(P,rt||Ut[P]),Ct.type=P,Ct.texture=rt)}function vt(){const P=ht[nt];P!==void 0&&P.type!==void 0&&(i.bindTexture(P.type,null),P.type=void 0,P.texture=void 0)}function lt(){try{i.compressedTexImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function mt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Tt(){try{i.texSubImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Bt(){try{i.texSubImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function K(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Zt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Ht(){try{i.texStorage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function Lt(){try{i.texStorage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function bt(){try{i.texImage2D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function ut(){try{i.texImage3D.apply(i,arguments)}catch(P){console.error("THREE.WebGLState:",P)}}function A(P){ct.equals(P)===!1&&(i.scissor(P.x,P.y,P.z,P.w),ct.copy(P))}function it(P){yt.equals(P)===!1&&(i.viewport(P.x,P.y,P.z,P.w),yt.copy(P))}function Mt(P,rt){let at=u.get(rt);at===void 0&&(at=new WeakMap,u.set(rt,at));let Ct=at.get(P);Ct===void 0&&(Ct=i.getUniformBlockIndex(rt,P.name),at.set(P,Ct))}function pt(P,rt){const Ct=u.get(rt).get(P);h.get(rt)!==Ct&&(i.uniformBlockBinding(rt,Ct,P.__bindingPointIndex),h.set(rt,Ct))}function J(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),f={},nt=null,ht={},p={},_=new WeakMap,g=[],m=null,d=!1,M=null,v=null,b=null,R=null,T=null,C=null,H=null,y=new Ot(0,0,0),w=0,N=!1,W=null,Q=null,L=null,F=null,V=null,ct.set(0,0,i.canvas.width,i.canvas.height),yt.set(0,0,i.canvas.width,i.canvas.height),o.reset(),l.reset(),c.reset()}return{buffers:{color:o,depth:l,stencil:c},enable:Nt,disable:At,bindFramebuffer:$t,drawBuffers:O,useProgram:ve,setBlending:_t,setMaterial:te,setFlipSided:Ft,setCullFace:E,setLineWidth:x,setPolygonOffset:I,setScissorTest:tt,activeTexture:Z,bindTexture:et,unbindTexture:vt,compressedTexImage2D:lt,compressedTexImage3D:mt,texImage2D:bt,texImage3D:ut,updateUBOMapping:Mt,uniformBlockBinding:pt,texStorage2D:Ht,texStorage3D:Lt,texSubImage2D:Tt,texSubImage3D:Bt,compressedTexSubImage2D:K,compressedTexSubImage3D:Zt,scissor:A,viewport:it,reset:J}}function jf(i,t,e,n,s,r,a){const o=s.isWebGL2,l=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap;let u;const f=new WeakMap;let p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function _(E,x){return p?new OffscreenCanvas(E,x):qs("canvas")}function g(E,x,I,tt){let Z=1;if((E.width>tt||E.height>tt)&&(Z=tt/Math.max(E.width,E.height)),Z<1||x===!0)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){const et=x?co:Math.floor,vt=et(Z*E.width),lt=et(Z*E.height);u===void 0&&(u=_(vt,lt));const mt=I?_(vt,lt):u;return mt.width=vt,mt.height=lt,mt.getContext("2d").drawImage(E,0,0,vt,lt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+vt+"x"+lt+")."),mt}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E;return E}function m(E){return Ta(E.width)&&Ta(E.height)}function d(E){return o?!1:E.wrapS!==Ke||E.wrapT!==Ke||E.minFilter!==Te&&E.minFilter!==He}function M(E,x){return E.generateMipmaps&&x&&E.minFilter!==Te&&E.minFilter!==He}function v(E){i.generateMipmap(E)}function b(E,x,I,tt,Z=!1){if(o===!1)return x;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let et=x;if(x===i.RED&&(I===i.FLOAT&&(et=i.R32F),I===i.HALF_FLOAT&&(et=i.R16F),I===i.UNSIGNED_BYTE&&(et=i.R8)),x===i.RED_INTEGER&&(I===i.UNSIGNED_BYTE&&(et=i.R8UI),I===i.UNSIGNED_SHORT&&(et=i.R16UI),I===i.UNSIGNED_INT&&(et=i.R32UI),I===i.BYTE&&(et=i.R8I),I===i.SHORT&&(et=i.R16I),I===i.INT&&(et=i.R32I)),x===i.RG&&(I===i.FLOAT&&(et=i.RG32F),I===i.HALF_FLOAT&&(et=i.RG16F),I===i.UNSIGNED_BYTE&&(et=i.RG8)),x===i.RGBA){const vt=Z?Vs:Jt.getTransfer(tt);I===i.FLOAT&&(et=i.RGBA32F),I===i.HALF_FLOAT&&(et=i.RGBA16F),I===i.UNSIGNED_BYTE&&(et=vt===ee?i.SRGB8_ALPHA8:i.RGBA8),I===i.UNSIGNED_SHORT_4_4_4_4&&(et=i.RGBA4),I===i.UNSIGNED_SHORT_5_5_5_1&&(et=i.RGB5_A1)}return(et===i.R16F||et===i.R32F||et===i.RG16F||et===i.RG32F||et===i.RGBA16F||et===i.RGBA32F)&&t.get("EXT_color_buffer_float"),et}function R(E,x,I){return M(E,I)===!0||E.isFramebufferTexture&&E.minFilter!==Te&&E.minFilter!==He?Math.log2(Math.max(x.width,x.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?x.mipmaps.length:1}function T(E){return E===Te||E===Zo||E===mr?i.NEAREST:i.LINEAR}function C(E){const x=E.target;x.removeEventListener("dispose",C),y(x),x.isVideoTexture&&h.delete(x)}function H(E){const x=E.target;x.removeEventListener("dispose",H),N(x)}function y(E){const x=n.get(E);if(x.__webglInit===void 0)return;const I=E.source,tt=f.get(I);if(tt){const Z=tt[x.__cacheKey];Z.usedTimes--,Z.usedTimes===0&&w(E),Object.keys(tt).length===0&&f.delete(I)}n.remove(E)}function w(E){const x=n.get(E);i.deleteTexture(x.__webglTexture);const I=E.source,tt=f.get(I);delete tt[x.__cacheKey],a.memory.textures--}function N(E){const x=E.texture,I=n.get(E),tt=n.get(x);if(tt.__webglTexture!==void 0&&(i.deleteTexture(tt.__webglTexture),a.memory.textures--),E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(I.__webglFramebuffer[Z]))for(let et=0;et<I.__webglFramebuffer[Z].length;et++)i.deleteFramebuffer(I.__webglFramebuffer[Z][et]);else i.deleteFramebuffer(I.__webglFramebuffer[Z]);I.__webglDepthbuffer&&i.deleteRenderbuffer(I.__webglDepthbuffer[Z])}else{if(Array.isArray(I.__webglFramebuffer))for(let Z=0;Z<I.__webglFramebuffer.length;Z++)i.deleteFramebuffer(I.__webglFramebuffer[Z]);else i.deleteFramebuffer(I.__webglFramebuffer);if(I.__webglDepthbuffer&&i.deleteRenderbuffer(I.__webglDepthbuffer),I.__webglMultisampledFramebuffer&&i.deleteFramebuffer(I.__webglMultisampledFramebuffer),I.__webglColorRenderbuffer)for(let Z=0;Z<I.__webglColorRenderbuffer.length;Z++)I.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(I.__webglColorRenderbuffer[Z]);I.__webglDepthRenderbuffer&&i.deleteRenderbuffer(I.__webglDepthRenderbuffer)}if(E.isWebGLMultipleRenderTargets)for(let Z=0,et=x.length;Z<et;Z++){const vt=n.get(x[Z]);vt.__webglTexture&&(i.deleteTexture(vt.__webglTexture),a.memory.textures--),n.remove(x[Z])}n.remove(x),n.remove(E)}let W=0;function Q(){W=0}function L(){const E=W;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),W+=1,E}function F(E){const x=[];return x.push(E.wrapS),x.push(E.wrapT),x.push(E.wrapR||0),x.push(E.magFilter),x.push(E.minFilter),x.push(E.anisotropy),x.push(E.internalFormat),x.push(E.format),x.push(E.type),x.push(E.generateMipmaps),x.push(E.premultiplyAlpha),x.push(E.flipY),x.push(E.unpackAlignment),x.push(E.colorSpace),x.join()}function V(E,x){const I=n.get(E);if(E.isVideoTexture&&te(E),E.isRenderTargetTexture===!1&&E.version>0&&I.__version!==E.version){const tt=E.image;if(tt===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{ct(I,E,x);return}}e.bindTexture(i.TEXTURE_2D,I.__webglTexture,i.TEXTURE0+x)}function q(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){ct(I,E,x);return}e.bindTexture(i.TEXTURE_2D_ARRAY,I.__webglTexture,i.TEXTURE0+x)}function $(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){ct(I,E,x);return}e.bindTexture(i.TEXTURE_3D,I.__webglTexture,i.TEXTURE0+x)}function X(E,x){const I=n.get(E);if(E.version>0&&I.__version!==E.version){yt(I,E,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+x)}const j={[ro]:i.REPEAT,[Ke]:i.CLAMP_TO_EDGE,[oo]:i.MIRRORED_REPEAT},nt={[Te]:i.NEAREST,[Zo]:i.NEAREST_MIPMAP_NEAREST,[mr]:i.NEAREST_MIPMAP_LINEAR,[He]:i.LINEAR,[Rl]:i.LINEAR_MIPMAP_NEAREST,[ts]:i.LINEAR_MIPMAP_LINEAR},ht={[Hl]:i.NEVER,[ql]:i.ALWAYS,[Gl]:i.LESS,[K0]:i.LEQUAL,[Vl]:i.EQUAL,[$l]:i.GEQUAL,[Wl]:i.GREATER,[Xl]:i.NOTEQUAL};function G(E,x,I){if(I?(i.texParameteri(E,i.TEXTURE_WRAP_S,j[x.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,j[x.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,j[x.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,nt[x.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,nt[x.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),(x.wrapS!==Ke||x.wrapT!==Ke)&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,T(x.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,T(x.minFilter)),x.minFilter!==Te&&x.minFilter!==He&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),x.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ht[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){const tt=t.get("EXT_texture_filter_anisotropic");if(x.magFilter===Te||x.minFilter!==mr&&x.minFilter!==ts||x.type===Cn&&t.has("OES_texture_float_linear")===!1||o===!1&&x.type===es&&t.has("OES_texture_half_float_linear")===!1)return;(x.anisotropy>1||n.get(x).__currentAnisotropy)&&(i.texParameterf(E,tt.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy)}}function Y(E,x){let I=!1;E.__webglInit===void 0&&(E.__webglInit=!0,x.addEventListener("dispose",C));const tt=x.source;let Z=f.get(tt);Z===void 0&&(Z={},f.set(tt,Z));const et=F(x);if(et!==E.__cacheKey){Z[et]===void 0&&(Z[et]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,I=!0),Z[et].usedTimes++;const vt=Z[E.__cacheKey];vt!==void 0&&(Z[E.__cacheKey].usedTimes--,vt.usedTimes===0&&w(x)),E.__cacheKey=et,E.__webglTexture=Z[et].texture}return I}function ct(E,x,I){let tt=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(tt=i.TEXTURE_3D);const Z=Y(E,x),et=x.source;e.bindTexture(tt,E.__webglTexture,i.TEXTURE0+I);const vt=n.get(et);if(et.version!==vt.__version||Z===!0){e.activeTexture(i.TEXTURE0+I);const lt=Jt.getPrimaries(Jt.workingColorSpace),mt=x.colorSpace===Ve?null:Jt.getPrimaries(x.colorSpace),Tt=x.colorSpace===Ve||lt===mt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt);const Bt=d(x)&&m(x.image)===!1;let K=g(x.image,Bt,!1,s.maxTextureSize);K=Ft(x,K);const Zt=m(K)||o,Ht=r.convert(x.format,x.colorSpace);let Lt=r.convert(x.type),bt=b(x.internalFormat,Ht,Lt,x.colorSpace,x.isVideoTexture);G(tt,x,Zt);let ut;const A=x.mipmaps,it=o&&x.isVideoTexture!==!0&&bt!==q0,Mt=vt.__version===void 0||Z===!0,pt=R(x,K,Zt);if(x.isDepthTexture)bt=i.DEPTH_COMPONENT,o?x.type===Cn?bt=i.DEPTH_COMPONENT32F:x.type===An?bt=i.DEPTH_COMPONENT24:x.type===Jn?bt=i.DEPTH24_STENCIL8:bt=i.DEPTH_COMPONENT16:x.type===Cn&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),x.format===Qn&&bt===i.DEPTH_COMPONENT&&x.type!==xo&&x.type!==An&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),x.type=An,Lt=r.convert(x.type)),x.format===Ii&&bt===i.DEPTH_COMPONENT&&(bt=i.DEPTH_STENCIL,x.type!==Jn&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),x.type=Jn,Lt=r.convert(x.type))),Mt&&(it?e.texStorage2D(i.TEXTURE_2D,1,bt,K.width,K.height):e.texImage2D(i.TEXTURE_2D,0,bt,K.width,K.height,0,Ht,Lt,null));else if(x.isDataTexture)if(A.length>0&&Zt){it&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,bt,A[0].width,A[0].height);for(let J=0,P=A.length;J<P;J++)ut=A[J],it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,Lt,ut.data):e.texImage2D(i.TEXTURE_2D,J,bt,ut.width,ut.height,0,Ht,Lt,ut.data);x.generateMipmaps=!1}else it?(Mt&&e.texStorage2D(i.TEXTURE_2D,pt,bt,K.width,K.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,K.width,K.height,Ht,Lt,K.data)):e.texImage2D(i.TEXTURE_2D,0,bt,K.width,K.height,0,Ht,Lt,K.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){it&&Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,bt,A[0].width,A[0].height,K.depth);for(let J=0,P=A.length;J<P;J++)ut=A[J],x.format!==Ze?Ht!==null?it?e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ut.width,ut.height,K.depth,Ht,ut.data,0,0):e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,J,bt,ut.width,ut.height,K.depth,0,ut.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?e.texSubImage3D(i.TEXTURE_2D_ARRAY,J,0,0,0,ut.width,ut.height,K.depth,Ht,Lt,ut.data):e.texImage3D(i.TEXTURE_2D_ARRAY,J,bt,ut.width,ut.height,K.depth,0,Ht,Lt,ut.data)}else{it&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,bt,A[0].width,A[0].height);for(let J=0,P=A.length;J<P;J++)ut=A[J],x.format!==Ze?Ht!==null?it?e.compressedTexSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,ut.data):e.compressedTexImage2D(i.TEXTURE_2D,J,bt,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,ut.width,ut.height,Ht,Lt,ut.data):e.texImage2D(i.TEXTURE_2D,J,bt,ut.width,ut.height,0,Ht,Lt,ut.data)}else if(x.isDataArrayTexture)it?(Mt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,pt,bt,K.width,K.height,K.depth),e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,Ht,Lt,K.data)):e.texImage3D(i.TEXTURE_2D_ARRAY,0,bt,K.width,K.height,K.depth,0,Ht,Lt,K.data);else if(x.isData3DTexture)it?(Mt&&e.texStorage3D(i.TEXTURE_3D,pt,bt,K.width,K.height,K.depth),e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,Ht,Lt,K.data)):e.texImage3D(i.TEXTURE_3D,0,bt,K.width,K.height,K.depth,0,Ht,Lt,K.data);else if(x.isFramebufferTexture){if(Mt)if(it)e.texStorage2D(i.TEXTURE_2D,pt,bt,K.width,K.height);else{let J=K.width,P=K.height;for(let rt=0;rt<pt;rt++)e.texImage2D(i.TEXTURE_2D,rt,bt,J,P,0,Ht,Lt,null),J>>=1,P>>=1}}else if(A.length>0&&Zt){it&&Mt&&e.texStorage2D(i.TEXTURE_2D,pt,bt,A[0].width,A[0].height);for(let J=0,P=A.length;J<P;J++)ut=A[J],it?e.texSubImage2D(i.TEXTURE_2D,J,0,0,Ht,Lt,ut):e.texImage2D(i.TEXTURE_2D,J,bt,Ht,Lt,ut);x.generateMipmaps=!1}else it?(Mt&&e.texStorage2D(i.TEXTURE_2D,pt,bt,K.width,K.height),e.texSubImage2D(i.TEXTURE_2D,0,0,0,Ht,Lt,K)):e.texImage2D(i.TEXTURE_2D,0,bt,Ht,Lt,K);M(x,Zt)&&v(tt),vt.__version=et.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function yt(E,x,I){if(x.image.length!==6)return;const tt=Y(E,x),Z=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+I);const et=n.get(Z);if(Z.version!==et.__version||tt===!0){e.activeTexture(i.TEXTURE0+I);const vt=Jt.getPrimaries(Jt.workingColorSpace),lt=x.colorSpace===Ve?null:Jt.getPrimaries(x.colorSpace),mt=x.colorSpace===Ve||vt===lt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,mt);const Tt=x.isCompressedTexture||x.image[0].isCompressedTexture,Bt=x.image[0]&&x.image[0].isDataTexture,K=[];for(let J=0;J<6;J++)!Tt&&!Bt?K[J]=g(x.image[J],!1,!0,s.maxCubemapSize):K[J]=Bt?x.image[J].image:x.image[J],K[J]=Ft(x,K[J]);const Zt=K[0],Ht=m(Zt)||o,Lt=r.convert(x.format,x.colorSpace),bt=r.convert(x.type),ut=b(x.internalFormat,Lt,bt,x.colorSpace),A=o&&x.isVideoTexture!==!0,it=et.__version===void 0||tt===!0;let Mt=R(x,Zt,Ht);G(i.TEXTURE_CUBE_MAP,x,Ht);let pt;if(Tt){A&&it&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,ut,Zt.width,Zt.height);for(let J=0;J<6;J++){pt=K[J].mipmaps;for(let P=0;P<pt.length;P++){const rt=pt[P];x.format!==Ze?Lt!==null?A?e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P,0,0,rt.width,rt.height,Lt,rt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P,ut,rt.width,rt.height,0,rt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P,0,0,rt.width,rt.height,Lt,bt,rt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P,ut,rt.width,rt.height,0,Lt,bt,rt.data)}}}else{pt=x.mipmaps,A&&it&&(pt.length>0&&Mt++,e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,ut,K[0].width,K[0].height));for(let J=0;J<6;J++)if(Bt){A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,K[J].width,K[J].height,Lt,bt,K[J].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ut,K[J].width,K[J].height,0,Lt,bt,K[J].data);for(let P=0;P<pt.length;P++){const at=pt[P].image[J].image;A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P+1,0,0,at.width,at.height,Lt,bt,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P+1,ut,at.width,at.height,0,Lt,bt,at.data)}}else{A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,0,0,Lt,bt,K[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,0,ut,Lt,bt,K[J]);for(let P=0;P<pt.length;P++){const rt=pt[P];A?e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P+1,0,0,Lt,bt,rt.image[J]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+J,P+1,ut,Lt,bt,rt.image[J])}}}M(x,Ht)&&v(i.TEXTURE_CUBE_MAP),et.__version=Z.version,x.onUpdate&&x.onUpdate(x)}E.__version=x.version}function xt(E,x,I,tt,Z,et){const vt=r.convert(I.format,I.colorSpace),lt=r.convert(I.type),mt=b(I.internalFormat,vt,lt,I.colorSpace);if(!n.get(x).__hasExternalTextures){const Bt=Math.max(1,x.width>>et),K=Math.max(1,x.height>>et);Z===i.TEXTURE_3D||Z===i.TEXTURE_2D_ARRAY?e.texImage3D(Z,et,mt,Bt,K,x.depth,0,vt,lt,null):e.texImage2D(Z,et,mt,Bt,K,0,vt,lt,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),_t(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,Z,n.get(I).__webglTexture,0,Pt(x)):(Z===i.TEXTURE_2D||Z>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Z<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,Z,n.get(I).__webglTexture,et),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ut(E,x,I){if(i.bindRenderbuffer(i.RENDERBUFFER,E),x.depthBuffer&&!x.stencilBuffer){let tt=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(I||_t(x)){const Z=x.depthTexture;Z&&Z.isDepthTexture&&(Z.type===Cn?tt=i.DEPTH_COMPONENT32F:Z.type===An&&(tt=i.DEPTH_COMPONENT24));const et=Pt(x);_t(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,et,tt,x.width,x.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,et,tt,x.width,x.height)}else i.renderbufferStorage(i.RENDERBUFFER,tt,x.width,x.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(x.depthBuffer&&x.stencilBuffer){const tt=Pt(x);I&&_t(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,tt,i.DEPTH24_STENCIL8,x.width,x.height):_t(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,tt,i.DEPTH24_STENCIL8,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{const tt=x.isWebGLMultipleRenderTargets===!0?x.texture:[x.texture];for(let Z=0;Z<tt.length;Z++){const et=tt[Z],vt=r.convert(et.format,et.colorSpace),lt=r.convert(et.type),mt=b(et.internalFormat,vt,lt,et.colorSpace),Tt=Pt(x);I&&_t(x)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Tt,mt,x.width,x.height):_t(x)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Tt,mt,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,mt,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Nt(E,x){if(x&&x.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(x.depthTexture).__webglTexture||x.depthTexture.image.width!==x.width||x.depthTexture.image.height!==x.height)&&(x.depthTexture.image.width=x.width,x.depthTexture.image.height=x.height,x.depthTexture.needsUpdate=!0),V(x.depthTexture,0);const tt=n.get(x.depthTexture).__webglTexture,Z=Pt(x);if(x.depthTexture.format===Qn)_t(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0);else if(x.depthTexture.format===Ii)_t(x)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function At(E){const x=n.get(E),I=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!x.__autoAllocateDepthBuffer){if(I)throw new Error("target.depthTexture not supported in Cube render targets");Nt(x.__webglFramebuffer,E)}else if(I){x.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[tt]),x.__webglDepthbuffer[tt]=i.createRenderbuffer(),Ut(x.__webglDepthbuffer[tt],E,!1)}else e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer=i.createRenderbuffer(),Ut(x.__webglDepthbuffer,E,!1);e.bindFramebuffer(i.FRAMEBUFFER,null)}function $t(E,x,I){const tt=n.get(E);x!==void 0&&xt(tt.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),I!==void 0&&At(E)}function O(E){const x=E.texture,I=n.get(E),tt=n.get(x);E.addEventListener("dispose",H),E.isWebGLMultipleRenderTargets!==!0&&(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=x.version,a.memory.textures++);const Z=E.isWebGLCubeRenderTarget===!0,et=E.isWebGLMultipleRenderTargets===!0,vt=m(E)||o;if(Z){I.__webglFramebuffer=[];for(let lt=0;lt<6;lt++)if(o&&x.mipmaps&&x.mipmaps.length>0){I.__webglFramebuffer[lt]=[];for(let mt=0;mt<x.mipmaps.length;mt++)I.__webglFramebuffer[lt][mt]=i.createFramebuffer()}else I.__webglFramebuffer[lt]=i.createFramebuffer()}else{if(o&&x.mipmaps&&x.mipmaps.length>0){I.__webglFramebuffer=[];for(let lt=0;lt<x.mipmaps.length;lt++)I.__webglFramebuffer[lt]=i.createFramebuffer()}else I.__webglFramebuffer=i.createFramebuffer();if(et)if(s.drawBuffers){const lt=E.texture;for(let mt=0,Tt=lt.length;mt<Tt;mt++){const Bt=n.get(lt[mt]);Bt.__webglTexture===void 0&&(Bt.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&_t(E)===!1){const lt=et?x:[x];I.__webglMultisampledFramebuffer=i.createFramebuffer(),I.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,I.__webglMultisampledFramebuffer);for(let mt=0;mt<lt.length;mt++){const Tt=lt[mt];I.__webglColorRenderbuffer[mt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,I.__webglColorRenderbuffer[mt]);const Bt=r.convert(Tt.format,Tt.colorSpace),K=r.convert(Tt.type),Zt=b(Tt.internalFormat,Bt,K,Tt.colorSpace,E.isXRRenderTarget===!0),Ht=Pt(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Ht,Zt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+mt,i.RENDERBUFFER,I.__webglColorRenderbuffer[mt])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(I.__webglDepthRenderbuffer=i.createRenderbuffer(),Ut(I.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),G(i.TEXTURE_CUBE_MAP,x,vt);for(let lt=0;lt<6;lt++)if(o&&x.mipmaps&&x.mipmaps.length>0)for(let mt=0;mt<x.mipmaps.length;mt++)xt(I.__webglFramebuffer[lt][mt],E,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,mt);else xt(I.__webglFramebuffer[lt],E,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+lt,0);M(x,vt)&&v(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(et){const lt=E.texture;for(let mt=0,Tt=lt.length;mt<Tt;mt++){const Bt=lt[mt],K=n.get(Bt);e.bindTexture(i.TEXTURE_2D,K.__webglTexture),G(i.TEXTURE_2D,Bt,vt),xt(I.__webglFramebuffer,E,Bt,i.COLOR_ATTACHMENT0+mt,i.TEXTURE_2D,0),M(Bt,vt)&&v(i.TEXTURE_2D)}e.unbindTexture()}else{let lt=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?lt=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),e.bindTexture(lt,tt.__webglTexture),G(lt,x,vt),o&&x.mipmaps&&x.mipmaps.length>0)for(let mt=0;mt<x.mipmaps.length;mt++)xt(I.__webglFramebuffer[mt],E,x,i.COLOR_ATTACHMENT0,lt,mt);else xt(I.__webglFramebuffer,E,x,i.COLOR_ATTACHMENT0,lt,0);M(x,vt)&&v(lt),e.unbindTexture()}E.depthBuffer&&At(E)}function ve(E){const x=m(E)||o,I=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let tt=0,Z=I.length;tt<Z;tt++){const et=I[tt];if(M(et,x)){const vt=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,lt=n.get(et).__webglTexture;e.bindTexture(vt,lt),v(vt),e.unbindTexture()}}}function Et(E){if(o&&E.samples>0&&_t(E)===!1){const x=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],I=E.width,tt=E.height;let Z=i.COLOR_BUFFER_BIT;const et=[],vt=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,lt=n.get(E),mt=E.isWebGLMultipleRenderTargets===!0;if(mt)for(let Tt=0;Tt<x.length;Tt++)e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,lt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglFramebuffer);for(let Tt=0;Tt<x.length;Tt++){et.push(i.COLOR_ATTACHMENT0+Tt),E.depthBuffer&&et.push(vt);const Bt=lt.__ignoreDepthValues!==void 0?lt.__ignoreDepthValues:!1;if(Bt===!1&&(E.depthBuffer&&(Z|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(Z|=i.STENCIL_BUFFER_BIT)),mt&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,lt.__webglColorRenderbuffer[Tt]),Bt===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[vt]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[vt])),mt){const K=n.get(x[Tt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,K,0)}i.blitFramebuffer(0,0,I,tt,0,0,I,tt,Z,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,et)}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),mt)for(let Tt=0;Tt<x.length;Tt++){e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.RENDERBUFFER,lt.__webglColorRenderbuffer[Tt]);const Bt=n.get(x[Tt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,lt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Tt,i.TEXTURE_2D,Bt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,lt.__webglMultisampledFramebuffer)}}function Pt(E){return Math.min(s.maxSamples,E.samples)}function _t(E){const x=n.get(E);return o&&E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function te(E){const x=a.render.frame;h.get(E)!==x&&(h.set(E,x),E.update())}function Ft(E,x){const I=E.colorSpace,tt=E.format,Z=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===ao||I!==gn&&I!==Ve&&(Jt.getTransfer(I)===ee?o===!1?t.has("EXT_sRGB")===!0&&tt===Ze?(E.format=ao,E.minFilter=He,E.generateMipmaps=!1):x=J0.sRGBToLinear(x):(tt!==Ze||Z!==Ln)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",I)),x}this.allocateTextureUnit=L,this.resetTextureUnits=Q,this.setTexture2D=V,this.setTexture2DArray=q,this.setTexture3D=$,this.setTextureCube=X,this.rebindTextures=$t,this.setupRenderTarget=O,this.updateRenderTargetMipmap=ve,this.updateMultisampleRenderTarget=Et,this.setupDepthRenderbuffer=At,this.setupFrameBufferTexture=xt,this.useMultisampledRTT=_t}function Kf(i,t,e){const n=e.isWebGL2;function s(r,a=Ve){let o;const l=Jt.getTransfer(a);if(r===Ln)return i.UNSIGNED_BYTE;if(r===G0)return i.UNSIGNED_SHORT_4_4_4_4;if(r===V0)return i.UNSIGNED_SHORT_5_5_5_1;if(r===Pl)return i.BYTE;if(r===Ll)return i.SHORT;if(r===xo)return i.UNSIGNED_SHORT;if(r===H0)return i.INT;if(r===An)return i.UNSIGNED_INT;if(r===Cn)return i.FLOAT;if(r===es)return n?i.HALF_FLOAT:(o=t.get("OES_texture_half_float"),o!==null?o.HALF_FLOAT_OES:null);if(r===Dl)return i.ALPHA;if(r===Ze)return i.RGBA;if(r===Ul)return i.LUMINANCE;if(r===Nl)return i.LUMINANCE_ALPHA;if(r===Qn)return i.DEPTH_COMPONENT;if(r===Ii)return i.DEPTH_STENCIL;if(r===ao)return o=t.get("EXT_sRGB"),o!==null?o.SRGB_ALPHA_EXT:null;if(r===Il)return i.RED;if(r===W0)return i.RED_INTEGER;if(r===Ol)return i.RG;if(r===X0)return i.RG_INTEGER;if(r===$0)return i.RGBA_INTEGER;if(r===gr||r===_r||r===vr||r===xr)if(l===ee)if(o=t.get("WEBGL_compressed_texture_s3tc_srgb"),o!==null){if(r===gr)return o.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===_r)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===vr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===xr)return o.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(o=t.get("WEBGL_compressed_texture_s3tc"),o!==null){if(r===gr)return o.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===_r)return o.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===vr)return o.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===xr)return o.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(r===Jo||r===Qo||r===ta||r===ea)if(o=t.get("WEBGL_compressed_texture_pvrtc"),o!==null){if(r===Jo)return o.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Qo)return o.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===ta)return o.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===ea)return o.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(r===q0)return o=t.get("WEBGL_compressed_texture_etc1"),o!==null?o.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===na||r===ia)if(o=t.get("WEBGL_compressed_texture_etc"),o!==null){if(r===na)return l===ee?o.COMPRESSED_SRGB8_ETC2:o.COMPRESSED_RGB8_ETC2;if(r===ia)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:o.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(r===sa||r===ra||r===oa||r===aa||r===la||r===ca||r===ha||r===ua||r===da||r===fa||r===pa||r===ma||r===ga||r===_a)if(o=t.get("WEBGL_compressed_texture_astc"),o!==null){if(r===sa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:o.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===ra)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:o.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===oa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:o.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===aa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:o.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===la)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:o.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===ca)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:o.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===ha)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:o.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===ua)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:o.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===da)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:o.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===fa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:o.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===pa)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:o.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===ma)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:o.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===ga)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:o.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===_a)return l===ee?o.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:o.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(r===Mr||r===va||r===xa)if(o=t.get("EXT_texture_compression_bptc"),o!==null){if(r===Mr)return l===ee?o.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:o.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===va)return o.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===xa)return o.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(r===Fl||r===Ma||r===ya||r===Sa)if(o=t.get("EXT_texture_compression_rgtc"),o!==null){if(r===Mr)return o.COMPRESSED_RED_RGTC1_EXT;if(r===Ma)return o.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===ya)return o.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===Sa)return o.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return r===Jn?n?i.UNSIGNED_INT_24_8:(o=t.get("WEBGL_depth_texture"),o!==null?o.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}return{convert:s}}class Zf extends Ge{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}}class Ki extends ye{constructor(){super(),this.isGroup=!0,this.type="Group"}}const Jf={type:"move"};class Wr{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ki,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ki,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ki,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){const e=this._hand;if(e)for(const n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null;const o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(const g of t.hand.values()){const m=e.getJointPose(g,n),d=this._getHandJoint(c,g);m!==null&&(d.matrix.fromArray(m.transform.matrix),d.matrix.decompose(d.position,d.rotation,d.scale),d.matrixWorldNeedsUpdate=!0,d.jointRadius=m.radius),d.visible=m!==null}const h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),p=.02,_=.005;c.inputState.pinching&&f>p+_?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=p-_&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Jf)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){const n=new Ki;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}}class Qf extends oi{constructor(t,e){super();const n=this;let s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,p=null,_=null;const g=e.getContextAttributes();let m=null,d=null;const M=[],v=[],b=new gt;let R=null;const T=new Ge;T.layers.enable(1),T.viewport=new _e;const C=new Ge;C.layers.enable(2),C.viewport=new _e;const H=[T,C],y=new Zf;y.layers.enable(1),y.layers.enable(2);let w=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let Y=M[G];return Y===void 0&&(Y=new Wr,M[G]=Y),Y.getTargetRaySpace()},this.getControllerGrip=function(G){let Y=M[G];return Y===void 0&&(Y=new Wr,M[G]=Y),Y.getGripSpace()},this.getHand=function(G){let Y=M[G];return Y===void 0&&(Y=new Wr,M[G]=Y),Y.getHandSpace()};function W(G){const Y=v.indexOf(G.inputSource);if(Y===-1)return;const ct=M[Y];ct!==void 0&&(ct.update(G.inputSource,G.frame,c||a),ct.dispatchEvent({type:G.type,data:G.inputSource}))}function Q(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",Q),s.removeEventListener("inputsourceschange",L);for(let G=0;G<M.length;G++){const Y=v[G];Y!==null&&(v[G]=null,M[G].disconnect(Y))}w=null,N=null,t.setRenderTarget(m),p=null,f=null,u=null,s=null,d=null,ht.stop(),n.isPresenting=!1,t.setPixelRatio(R),t.setSize(b.width,b.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){o=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(G){c=G},this.getBaseLayer=function(){return f!==null?f:p},this.getBinding=function(){return u},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",Q),s.addEventListener("inputsourceschange",L),g.xrCompatible!==!0&&await e.makeXRCompatible(),R=t.getPixelRatio(),t.getSize(b),s.renderState.layers===void 0||t.capabilities.isWebGL2===!1){const Y={antialias:s.renderState.layers===void 0?g.antialias:!0,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};p=new XRWebGLLayer(s,e,Y),s.updateRenderState({baseLayer:p}),t.setPixelRatio(1),t.setSize(p.framebufferWidth,p.framebufferHeight,!1),d=new ii(p.framebufferWidth,p.framebufferHeight,{format:Ze,type:Ln,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let Y=null,ct=null,yt=null;g.depth&&(yt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Y=g.stencil?Ii:Qn,ct=g.stencil?Jn:An);const xt={colorFormat:e.RGBA8,depthFormat:yt,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(xt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),d=new ii(f.textureWidth,f.textureHeight,{format:Ze,type:Ln,depthTexture:new d1(f.textureWidth,f.textureHeight,ct,void 0,void 0,void 0,void 0,void 0,void 0,Y),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0});const Ut=t.properties.get(d);Ut.__ignoreDepthValues=f.ignoreDepthValues}d.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),ht.setContext(s),ht.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode};function L(G){for(let Y=0;Y<G.removed.length;Y++){const ct=G.removed[Y],yt=v.indexOf(ct);yt>=0&&(v[yt]=null,M[yt].disconnect(ct))}for(let Y=0;Y<G.added.length;Y++){const ct=G.added[Y];let yt=v.indexOf(ct);if(yt===-1){for(let Ut=0;Ut<M.length;Ut++)if(Ut>=v.length){v.push(ct),yt=Ut;break}else if(v[Ut]===null){v[Ut]=ct,yt=Ut;break}if(yt===-1)break}const xt=M[yt];xt&&xt.connect(ct)}}const F=new D,V=new D;function q(G,Y,ct){F.setFromMatrixPosition(Y.matrixWorld),V.setFromMatrixPosition(ct.matrixWorld);const yt=F.distanceTo(V),xt=Y.projectionMatrix.elements,Ut=ct.projectionMatrix.elements,Nt=xt[14]/(xt[10]-1),At=xt[14]/(xt[10]+1),$t=(xt[9]+1)/xt[5],O=(xt[9]-1)/xt[5],ve=(xt[8]-1)/xt[0],Et=(Ut[8]+1)/Ut[0],Pt=Nt*ve,_t=Nt*Et,te=yt/(-ve+Et),Ft=te*-ve;Y.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(Ft),G.translateZ(te),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert();const E=Nt+te,x=At+te,I=Pt-Ft,tt=_t+(yt-Ft),Z=$t*At/x*E,et=O*At/x*E;G.projectionMatrix.makePerspective(I,tt,Z,et,E,x),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}function $(G,Y){Y===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(Y.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;y.near=C.near=T.near=G.near,y.far=C.far=T.far=G.far,(w!==y.near||N!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),w=y.near,N=y.far);const Y=G.parent,ct=y.cameras;$(y,Y);for(let yt=0;yt<ct.length;yt++)$(ct[yt],Y);ct.length===2?q(y,T,C):y.projectionMatrix.copy(T.projectionMatrix),X(G,y,Y)};function X(G,Y,ct){ct===null?G.matrix.copy(Y.matrixWorld):(G.matrix.copy(ct.matrixWorld),G.matrix.invert(),G.matrix.multiply(Y.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(Y.projectionMatrix),G.projectionMatrixInverse.copy(Y.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=lo*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&p===null))return l},this.setFoveation=function(G){l=G,f!==null&&(f.fixedFoveation=G),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=G)};let j=null;function nt(G,Y){if(h=Y.getViewerPose(c||a),_=Y,h!==null){const ct=h.views;p!==null&&(t.setRenderTargetFramebuffer(d,p.framebuffer),t.setRenderTarget(d));let yt=!1;ct.length!==y.cameras.length&&(y.cameras.length=0,yt=!0);for(let xt=0;xt<ct.length;xt++){const Ut=ct[xt];let Nt=null;if(p!==null)Nt=p.getViewport(Ut);else{const $t=u.getViewSubImage(f,Ut);Nt=$t.viewport,xt===0&&(t.setRenderTargetTextures(d,$t.colorTexture,f.ignoreDepthValues?void 0:$t.depthStencilTexture),t.setRenderTarget(d))}let At=H[xt];At===void 0&&(At=new Ge,At.layers.enable(xt),At.viewport=new _e,H[xt]=At),At.matrix.fromArray(Ut.transform.matrix),At.matrix.decompose(At.position,At.quaternion,At.scale),At.projectionMatrix.fromArray(Ut.projectionMatrix),At.projectionMatrixInverse.copy(At.projectionMatrix).invert(),At.viewport.set(Nt.x,Nt.y,Nt.width,Nt.height),xt===0&&(y.matrix.copy(At.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),yt===!0&&y.cameras.push(At)}}for(let ct=0;ct<M.length;ct++){const yt=v[ct],xt=M[ct];yt!==null&&xt!==void 0&&xt.update(yt,Y,c||a)}j&&j(G,Y),Y.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Y}),_=null}const ht=new h1;ht.setAnimationLoop(nt),this.setAnimationLoop=function(G){j=G},this.dispose=function(){}}}function tp(i,t){function e(m,d){m.matrixAutoUpdate===!0&&m.updateMatrix(),d.value.copy(m.matrix)}function n(m,d){d.color.getRGB(m.fogColor.value,a1(i)),d.isFog?(m.fogNear.value=d.near,m.fogFar.value=d.far):d.isFogExp2&&(m.fogDensity.value=d.density)}function s(m,d,M,v,b){d.isMeshBasicMaterial||d.isMeshLambertMaterial?r(m,d):d.isMeshToonMaterial?(r(m,d),u(m,d)):d.isMeshPhongMaterial?(r(m,d),h(m,d)):d.isMeshStandardMaterial?(r(m,d),f(m,d),d.isMeshPhysicalMaterial&&p(m,d,b)):d.isMeshMatcapMaterial?(r(m,d),_(m,d)):d.isMeshDepthMaterial?r(m,d):d.isMeshDistanceMaterial?(r(m,d),g(m,d)):d.isMeshNormalMaterial?r(m,d):d.isLineBasicMaterial?(a(m,d),d.isLineDashedMaterial&&o(m,d)):d.isPointsMaterial?l(m,d,M,v):d.isSpriteMaterial?c(m,d):d.isShadowMaterial?(m.color.value.copy(d.color),m.opacity.value=d.opacity):d.isShaderMaterial&&(d.uniformsNeedUpdate=!1)}function r(m,d){m.opacity.value=d.opacity,d.color&&m.diffuse.value.copy(d.color),d.emissive&&m.emissive.value.copy(d.emissive).multiplyScalar(d.emissiveIntensity),d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.bumpMap&&(m.bumpMap.value=d.bumpMap,e(d.bumpMap,m.bumpMapTransform),m.bumpScale.value=d.bumpScale,d.side===Pe&&(m.bumpScale.value*=-1)),d.normalMap&&(m.normalMap.value=d.normalMap,e(d.normalMap,m.normalMapTransform),m.normalScale.value.copy(d.normalScale),d.side===Pe&&m.normalScale.value.negate()),d.displacementMap&&(m.displacementMap.value=d.displacementMap,e(d.displacementMap,m.displacementMapTransform),m.displacementScale.value=d.displacementScale,m.displacementBias.value=d.displacementBias),d.emissiveMap&&(m.emissiveMap.value=d.emissiveMap,e(d.emissiveMap,m.emissiveMapTransform)),d.specularMap&&(m.specularMap.value=d.specularMap,e(d.specularMap,m.specularMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest);const M=t.get(d).envMap;if(M&&(m.envMap.value=M,m.flipEnvMap.value=M.isCubeTexture&&M.isRenderTargetTexture===!1?-1:1,m.reflectivity.value=d.reflectivity,m.ior.value=d.ior,m.refractionRatio.value=d.refractionRatio),d.lightMap){m.lightMap.value=d.lightMap;const v=i._useLegacyLights===!0?Math.PI:1;m.lightMapIntensity.value=d.lightMapIntensity*v,e(d.lightMap,m.lightMapTransform)}d.aoMap&&(m.aoMap.value=d.aoMap,m.aoMapIntensity.value=d.aoMapIntensity,e(d.aoMap,m.aoMapTransform))}function a(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform))}function o(m,d){m.dashSize.value=d.dashSize,m.totalSize.value=d.dashSize+d.gapSize,m.scale.value=d.scale}function l(m,d,M,v){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.size.value=d.size*M,m.scale.value=v*.5,d.map&&(m.map.value=d.map,e(d.map,m.uvTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function c(m,d){m.diffuse.value.copy(d.color),m.opacity.value=d.opacity,m.rotation.value=d.rotation,d.map&&(m.map.value=d.map,e(d.map,m.mapTransform)),d.alphaMap&&(m.alphaMap.value=d.alphaMap,e(d.alphaMap,m.alphaMapTransform)),d.alphaTest>0&&(m.alphaTest.value=d.alphaTest)}function h(m,d){m.specular.value.copy(d.specular),m.shininess.value=Math.max(d.shininess,1e-4)}function u(m,d){d.gradientMap&&(m.gradientMap.value=d.gradientMap)}function f(m,d){m.metalness.value=d.metalness,d.metalnessMap&&(m.metalnessMap.value=d.metalnessMap,e(d.metalnessMap,m.metalnessMapTransform)),m.roughness.value=d.roughness,d.roughnessMap&&(m.roughnessMap.value=d.roughnessMap,e(d.roughnessMap,m.roughnessMapTransform)),t.get(d).envMap&&(m.envMapIntensity.value=d.envMapIntensity)}function p(m,d,M){m.ior.value=d.ior,d.sheen>0&&(m.sheenColor.value.copy(d.sheenColor).multiplyScalar(d.sheen),m.sheenRoughness.value=d.sheenRoughness,d.sheenColorMap&&(m.sheenColorMap.value=d.sheenColorMap,e(d.sheenColorMap,m.sheenColorMapTransform)),d.sheenRoughnessMap&&(m.sheenRoughnessMap.value=d.sheenRoughnessMap,e(d.sheenRoughnessMap,m.sheenRoughnessMapTransform))),d.clearcoat>0&&(m.clearcoat.value=d.clearcoat,m.clearcoatRoughness.value=d.clearcoatRoughness,d.clearcoatMap&&(m.clearcoatMap.value=d.clearcoatMap,e(d.clearcoatMap,m.clearcoatMapTransform)),d.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=d.clearcoatRoughnessMap,e(d.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),d.clearcoatNormalMap&&(m.clearcoatNormalMap.value=d.clearcoatNormalMap,e(d.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(d.clearcoatNormalScale),d.side===Pe&&m.clearcoatNormalScale.value.negate())),d.iridescence>0&&(m.iridescence.value=d.iridescence,m.iridescenceIOR.value=d.iridescenceIOR,m.iridescenceThicknessMinimum.value=d.iridescenceThicknessRange[0],m.iridescenceThicknessMaximum.value=d.iridescenceThicknessRange[1],d.iridescenceMap&&(m.iridescenceMap.value=d.iridescenceMap,e(d.iridescenceMap,m.iridescenceMapTransform)),d.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=d.iridescenceThicknessMap,e(d.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),d.transmission>0&&(m.transmission.value=d.transmission,m.transmissionSamplerMap.value=M.texture,m.transmissionSamplerSize.value.set(M.width,M.height),d.transmissionMap&&(m.transmissionMap.value=d.transmissionMap,e(d.transmissionMap,m.transmissionMapTransform)),m.thickness.value=d.thickness,d.thicknessMap&&(m.thicknessMap.value=d.thicknessMap,e(d.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=d.attenuationDistance,m.attenuationColor.value.copy(d.attenuationColor)),d.anisotropy>0&&(m.anisotropyVector.value.set(d.anisotropy*Math.cos(d.anisotropyRotation),d.anisotropy*Math.sin(d.anisotropyRotation)),d.anisotropyMap&&(m.anisotropyMap.value=d.anisotropyMap,e(d.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=d.specularIntensity,m.specularColor.value.copy(d.specularColor),d.specularColorMap&&(m.specularColorMap.value=d.specularColorMap,e(d.specularColorMap,m.specularColorMapTransform)),d.specularIntensityMap&&(m.specularIntensityMap.value=d.specularIntensityMap,e(d.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,d){d.matcap&&(m.matcap.value=d.matcap)}function g(m,d){const M=t.get(d).light;m.referencePosition.value.setFromMatrixPosition(M.matrixWorld),m.nearDistance.value=M.shadow.camera.near,m.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function ep(i,t,e,n){let s={},r={},a=[];const o=e.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(M,v){const b=v.program;n.uniformBlockBinding(M,b)}function c(M,v){let b=s[M.id];b===void 0&&(_(M),b=h(M),s[M.id]=b,M.addEventListener("dispose",m));const R=v.program;n.updateUBOMapping(M,R);const T=t.render.frame;r[M.id]!==T&&(f(M),r[M.id]=T)}function h(M){const v=u();M.__bindingPointIndex=v;const b=i.createBuffer(),R=M.__size,T=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,T),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,b),b}function u(){for(let M=0;M<o;M++)if(a.indexOf(M)===-1)return a.push(M),M;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(M){const v=s[M.id],b=M.uniforms,R=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let T=0,C=b.length;T<C;T++){const H=Array.isArray(b[T])?b[T]:[b[T]];for(let y=0,w=H.length;y<w;y++){const N=H[y];if(p(N,T,y,R)===!0){const W=N.__offset,Q=Array.isArray(N.value)?N.value:[N.value];let L=0;for(let F=0;F<Q.length;F++){const V=Q[F],q=g(V);typeof V=="number"||typeof V=="boolean"?(N.__data[0]=V,i.bufferSubData(i.UNIFORM_BUFFER,W+L,N.__data)):V.isMatrix3?(N.__data[0]=V.elements[0],N.__data[1]=V.elements[1],N.__data[2]=V.elements[2],N.__data[3]=0,N.__data[4]=V.elements[3],N.__data[5]=V.elements[4],N.__data[6]=V.elements[5],N.__data[7]=0,N.__data[8]=V.elements[6],N.__data[9]=V.elements[7],N.__data[10]=V.elements[8],N.__data[11]=0):(V.toArray(N.__data,L),L+=q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,W,N.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function p(M,v,b,R){const T=M.value,C=v+"_"+b;if(R[C]===void 0)return typeof T=="number"||typeof T=="boolean"?R[C]=T:R[C]=T.clone(),!0;{const H=R[C];if(typeof T=="number"||typeof T=="boolean"){if(H!==T)return R[C]=T,!0}else if(H.equals(T)===!1)return H.copy(T),!0}return!1}function _(M){const v=M.uniforms;let b=0;const R=16;for(let C=0,H=v.length;C<H;C++){const y=Array.isArray(v[C])?v[C]:[v[C]];for(let w=0,N=y.length;w<N;w++){const W=y[w],Q=Array.isArray(W.value)?W.value:[W.value];for(let L=0,F=Q.length;L<F;L++){const V=Q[L],q=g(V),$=b%R;$!==0&&R-$<q.boundary&&(b+=R-$),W.__data=new Float32Array(q.storage/Float32Array.BYTES_PER_ELEMENT),W.__offset=b,b+=q.storage}}}const T=b%R;return T>0&&(b+=R-T),M.__size=b,M.__cache={},this}function g(M){const v={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(v.boundary=4,v.storage=4):M.isVector2?(v.boundary=8,v.storage=8):M.isVector3||M.isColor?(v.boundary=16,v.storage=12):M.isVector4?(v.boundary=16,v.storage=16):M.isMatrix3?(v.boundary=48,v.storage=48):M.isMatrix4?(v.boundary=64,v.storage=64):M.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",M),v}function m(M){const v=M.target;v.removeEventListener("dispose",m);const b=a.indexOf(v.__bindingPointIndex);a.splice(b,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function d(){for(const M in s)i.deleteBuffer(s[M]);a=[],s={},r={}}return{bind:l,update:c,dispose:d}}class v1{constructor(t={}){const{canvas:e=Kl(),context:n=null,depth:s=!0,stencil:r=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1}=t;this.isWebGLRenderer=!0;let f;n!==null?f=n.getContextAttributes().alpha:f=a;const p=new Uint32Array(4),_=new Int32Array(4);let g=null,m=null;const d=[],M=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=xe,this._useLegacyLights=!1,this.toneMapping=Pn,this.toneMappingExposure=1;const v=this;let b=!1,R=0,T=0,C=null,H=-1,y=null;const w=new _e,N=new _e;let W=null;const Q=new Ot(0);let L=0,F=e.width,V=e.height,q=1,$=null,X=null;const j=new _e(0,0,F,V),nt=new _e(0,0,F,V);let ht=!1;const G=new yo;let Y=!1,ct=!1,yt=null;const xt=new Xt,Ut=new gt,Nt=new D,At={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function $t(){return C===null?q:1}let O=n;function ve(S,U){for(let k=0;k<S.length;k++){const z=S[k],B=e.getContext(z,U);if(B!==null)return B}return null}try{const S={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${vo}`),e.addEventListener("webglcontextlost",J,!1),e.addEventListener("webglcontextrestored",P,!1),e.addEventListener("webglcontextcreationerror",rt,!1),O===null){const U=["webgl2","webgl","experimental-webgl"];if(v.isWebGL1Renderer===!0&&U.shift(),O=ve(U,S),O===null)throw ve(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&O instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),O.getShaderPrecisionFormat===void 0&&(O.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(S){throw console.error("THREE.WebGLRenderer: "+S.message),S}let Et,Pt,_t,te,Ft,E,x,I,tt,Z,et,vt,lt,mt,Tt,Bt,K,Zt,Ht,Lt,bt,ut,A,it;function Mt(){Et=new hd(O),Pt=new sd(O,Et,t),Et.init(Pt),ut=new Kf(O,Et,Pt),_t=new Yf(O,Et,Pt),te=new fd(O),Ft=new Nf,E=new jf(O,Et,_t,Ft,Pt,ut,te),x=new od(v),I=new cd(v),tt=new yc(O,Pt),A=new nd(O,Et,tt,Pt),Z=new ud(O,tt,te,A),et=new _d(O,Z,tt,te),Ht=new gd(O,Pt,E),Bt=new rd(Ft),vt=new Uf(v,x,I,Et,Pt,A,Bt),lt=new tp(v,Ft),mt=new Of,Tt=new Gf(Et,Pt),Zt=new ed(v,x,I,_t,et,f,l),K=new qf(v,et,Pt),it=new ep(O,te,Pt,_t),Lt=new id(O,Et,te,Pt),bt=new dd(O,Et,te,Pt),te.programs=vt.programs,v.capabilities=Pt,v.extensions=Et,v.properties=Ft,v.renderLists=mt,v.shadowMap=K,v.state=_t,v.info=te}Mt();const pt=new Qf(v,O);this.xr=pt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){const S=Et.get("WEBGL_lose_context");S&&S.loseContext()},this.forceContextRestore=function(){const S=Et.get("WEBGL_lose_context");S&&S.restoreContext()},this.getPixelRatio=function(){return q},this.setPixelRatio=function(S){S!==void 0&&(q=S,this.setSize(F,V,!1))},this.getSize=function(S){return S.set(F,V)},this.setSize=function(S,U,k=!0){if(pt.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}F=S,V=U,e.width=Math.floor(S*q),e.height=Math.floor(U*q),k===!0&&(e.style.width=S+"px",e.style.height=U+"px"),this.setViewport(0,0,S,U)},this.getDrawingBufferSize=function(S){return S.set(F*q,V*q).floor()},this.setDrawingBufferSize=function(S,U,k){F=S,V=U,q=k,e.width=Math.floor(S*k),e.height=Math.floor(U*k),this.setViewport(0,0,S,U)},this.getCurrentViewport=function(S){return S.copy(w)},this.getViewport=function(S){return S.copy(j)},this.setViewport=function(S,U,k,z){S.isVector4?j.set(S.x,S.y,S.z,S.w):j.set(S,U,k,z),_t.viewport(w.copy(j).multiplyScalar(q).floor())},this.getScissor=function(S){return S.copy(nt)},this.setScissor=function(S,U,k,z){S.isVector4?nt.set(S.x,S.y,S.z,S.w):nt.set(S,U,k,z),_t.scissor(N.copy(nt).multiplyScalar(q).floor())},this.getScissorTest=function(){return ht},this.setScissorTest=function(S){_t.setScissorTest(ht=S)},this.setOpaqueSort=function(S){$=S},this.setTransparentSort=function(S){X=S},this.getClearColor=function(S){return S.copy(Zt.getClearColor())},this.setClearColor=function(){Zt.setClearColor.apply(Zt,arguments)},this.getClearAlpha=function(){return Zt.getClearAlpha()},this.setClearAlpha=function(){Zt.setClearAlpha.apply(Zt,arguments)},this.clear=function(S=!0,U=!0,k=!0){let z=0;if(S){let B=!1;if(C!==null){const dt=C.texture.format;B=dt===$0||dt===X0||dt===W0}if(B){const dt=C.texture.type,St=dt===Ln||dt===An||dt===xo||dt===Jn||dt===G0||dt===V0,Rt=Zt.getClearColor(),Dt=Zt.getClearAlpha(),Gt=Rt.r,It=Rt.g,kt=Rt.b;St?(p[0]=Gt,p[1]=It,p[2]=kt,p[3]=Dt,O.clearBufferuiv(O.COLOR,0,p)):(_[0]=Gt,_[1]=It,_[2]=kt,_[3]=Dt,O.clearBufferiv(O.COLOR,0,_))}else z|=O.COLOR_BUFFER_BIT}U&&(z|=O.DEPTH_BUFFER_BIT),k&&(z|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),O.clear(z)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",J,!1),e.removeEventListener("webglcontextrestored",P,!1),e.removeEventListener("webglcontextcreationerror",rt,!1),mt.dispose(),Tt.dispose(),Ft.dispose(),x.dispose(),I.dispose(),et.dispose(),A.dispose(),it.dispose(),vt.dispose(),pt.dispose(),pt.removeEventListener("sessionstart",ae),pt.removeEventListener("sessionend",Kt),yt&&(yt.dispose(),yt=null),he.stop()};function J(S){S.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function P(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;const S=te.autoReset,U=K.enabled,k=K.autoUpdate,z=K.needsUpdate,B=K.type;Mt(),te.autoReset=S,K.enabled=U,K.autoUpdate=k,K.needsUpdate=z,K.type=B}function rt(S){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",S.statusMessage)}function at(S){const U=S.target;U.removeEventListener("dispose",at),Ct(U)}function Ct(S){wt(S),Ft.remove(S)}function wt(S){const U=Ft.get(S).programs;U!==void 0&&(U.forEach(function(k){vt.releaseProgram(k)}),S.isShaderMaterial&&vt.releaseShaderCache(S))}this.renderBufferDirect=function(S,U,k,z,B,dt){U===null&&(U=At);const St=B.isMesh&&B.matrixWorld.determinant()<0,Rt=$1(S,U,k,z,B);_t.setMaterial(z,St);let Dt=k.index,Gt=1;if(z.wireframe===!0){if(Dt=Z.getWireframeAttribute(k),Dt===void 0)return;Gt=2}const It=k.drawRange,kt=k.attributes.position;let le=It.start*Gt,De=(It.start+It.count)*Gt;dt!==null&&(le=Math.max(le,dt.start*Gt),De=Math.min(De,(dt.start+dt.count)*Gt)),Dt!==null?(le=Math.max(le,0),De=Math.min(De,Dt.count)):kt!=null&&(le=Math.max(le,0),De=Math.min(De,kt.count));const pe=De-le;if(pe<0||pe===1/0)return;A.setup(B,z,Rt,k,Dt);let on,se=Lt;if(Dt!==null&&(on=tt.get(Dt),se=bt,se.setIndex(on)),B.isMesh)z.wireframe===!0?(_t.setLineWidth(z.wireframeLinewidth*$t()),se.setMode(O.LINES)):se.setMode(O.TRIANGLES);else if(B.isLine){let Vt=z.linewidth;Vt===void 0&&(Vt=1),_t.setLineWidth(Vt*$t()),B.isLineSegments?se.setMode(O.LINES):B.isLineLoop?se.setMode(O.LINE_LOOP):se.setMode(O.LINE_STRIP)}else B.isPoints?se.setMode(O.POINTS):B.isSprite&&se.setMode(O.TRIANGLES);if(B.isBatchedMesh)se.renderMultiDraw(B._multiDrawStarts,B._multiDrawCounts,B._multiDrawCount);else if(B.isInstancedMesh)se.renderInstances(le,pe,B.count);else if(k.isInstancedBufferGeometry){const Vt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,ur=Math.min(k.instanceCount,Vt);se.renderInstances(le,pe,ur)}else se.render(le,pe)};function qt(S,U,k){S.transparent===!0&&S.side===pn&&S.forceSinglePass===!1?(S.side=Pe,S.needsUpdate=!0,ls(S,U,k),S.side=In,S.needsUpdate=!0,ls(S,U,k),S.side=pn):ls(S,U,k)}this.compile=function(S,U,k=null){k===null&&(k=S),m=Tt.get(k),m.init(),M.push(m),k.traverseVisible(function(B){B.isLight&&B.layers.test(U.layers)&&(m.pushLight(B),B.castShadow&&m.pushShadow(B))}),S!==k&&S.traverseVisible(function(B){B.isLight&&B.layers.test(U.layers)&&(m.pushLight(B),B.castShadow&&m.pushShadow(B))}),m.setupLights(v._useLegacyLights);const z=new Set;return S.traverse(function(B){const dt=B.material;if(dt)if(Array.isArray(dt))for(let St=0;St<dt.length;St++){const Rt=dt[St];qt(Rt,k,B),z.add(Rt)}else qt(dt,k,B),z.add(dt)}),M.pop(),m=null,z},this.compileAsync=function(S,U,k=null){const z=this.compile(S,U,k);return new Promise(B=>{function dt(){if(z.forEach(function(St){Ft.get(St).currentProgram.isReady()&&z.delete(St)}),z.size===0){B(S);return}setTimeout(dt,10)}Et.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let Yt=null;function re(S){Yt&&Yt(S)}function ae(){he.stop()}function Kt(){he.start()}const he=new h1;he.setAnimationLoop(re),typeof self<"u"&&he.setContext(self),this.setAnimationLoop=function(S){Yt=S,pt.setAnimationLoop(S),S===null?he.stop():he.start()},pt.addEventListener("sessionstart",ae),pt.addEventListener("sessionend",Kt),this.render=function(S,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;S.matrixWorldAutoUpdate===!0&&S.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),pt.enabled===!0&&pt.isPresenting===!0&&(pt.cameraAutoUpdate===!0&&pt.updateCamera(U),U=pt.getCamera()),S.isScene===!0&&S.onBeforeRender(v,S,U,C),m=Tt.get(S,M.length),m.init(),M.push(m),xt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),G.setFromProjectionMatrix(xt),ct=this.localClippingEnabled,Y=Bt.init(this.clippingPlanes,ct),g=mt.get(S,d.length),g.init(),d.push(g),tn(S,U,0,v.sortObjects),g.finish(),v.sortObjects===!0&&g.sort($,X),this.info.render.frame++,Y===!0&&Bt.beginShadows();const k=m.state.shadowsArray;if(K.render(k,S,U),Y===!0&&Bt.endShadows(),this.info.autoReset===!0&&this.info.reset(),Zt.render(g,S),m.setupLights(v._useLegacyLights),U.isArrayCamera){const z=U.cameras;for(let B=0,dt=z.length;B<dt;B++){const St=z[B];ko(g,S,St,St.viewport)}}else ko(g,S,U);C!==null&&(E.updateMultisampleRenderTarget(C),E.updateRenderTargetMipmap(C)),S.isScene===!0&&S.onAfterRender(v,S,U),A.resetDefaultState(),H=-1,y=null,M.pop(),M.length>0?m=M[M.length-1]:m=null,d.pop(),d.length>0?g=d[d.length-1]:g=null};function tn(S,U,k,z){if(S.visible===!1)return;if(S.layers.test(U.layers)){if(S.isGroup)k=S.renderOrder;else if(S.isLOD)S.autoUpdate===!0&&S.update(U);else if(S.isLight)m.pushLight(S),S.castShadow&&m.pushShadow(S);else if(S.isSprite){if(!S.frustumCulled||G.intersectsSprite(S)){z&&Nt.setFromMatrixPosition(S.matrixWorld).applyMatrix4(xt);const St=et.update(S),Rt=S.material;Rt.visible&&g.push(S,St,Rt,k,Nt.z,null)}}else if((S.isMesh||S.isLine||S.isPoints)&&(!S.frustumCulled||G.intersectsObject(S))){const St=et.update(S),Rt=S.material;if(z&&(S.boundingSphere!==void 0?(S.boundingSphere===null&&S.computeBoundingSphere(),Nt.copy(S.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),Nt.copy(St.boundingSphere.center)),Nt.applyMatrix4(S.matrixWorld).applyMatrix4(xt)),Array.isArray(Rt)){const Dt=St.groups;for(let Gt=0,It=Dt.length;Gt<It;Gt++){const kt=Dt[Gt],le=Rt[kt.materialIndex];le&&le.visible&&g.push(S,St,le,k,Nt.z,kt)}}else Rt.visible&&g.push(S,St,Rt,k,Nt.z,null)}}const dt=S.children;for(let St=0,Rt=dt.length;St<Rt;St++)tn(dt[St],U,k,z)}function ko(S,U,k,z){const B=S.opaque,dt=S.transmissive,St=S.transparent;m.setupLightsView(k),Y===!0&&Bt.setGlobalState(v.clippingPlanes,k),dt.length>0&&X1(B,dt,U,k),z&&_t.viewport(w.copy(z)),B.length>0&&as(B,U,k),dt.length>0&&as(dt,U,k),St.length>0&&as(St,U,k),_t.buffers.depth.setTest(!0),_t.buffers.depth.setMask(!0),_t.buffers.color.setMask(!0),_t.setPolygonOffset(!1)}function X1(S,U,k,z){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;const dt=Pt.isWebGL2;yt===null&&(yt=new ii(1,1,{generateMipmaps:!0,type:Et.has("EXT_color_buffer_half_float")?es:Ln,minFilter:ts,samples:dt?4:0})),v.getDrawingBufferSize(Ut),dt?yt.setSize(Ut.x,Ut.y):yt.setSize(co(Ut.x),co(Ut.y));const St=v.getRenderTarget();v.setRenderTarget(yt),v.getClearColor(Q),L=v.getClearAlpha(),L<1&&v.setClearColor(16777215,.5),v.clear();const Rt=v.toneMapping;v.toneMapping=Pn,as(S,k,z),E.updateMultisampleRenderTarget(yt),E.updateRenderTargetMipmap(yt);let Dt=!1;for(let Gt=0,It=U.length;Gt<It;Gt++){const kt=U[Gt],le=kt.object,De=kt.geometry,pe=kt.material,on=kt.group;if(pe.side===pn&&le.layers.test(z.layers)){const se=pe.side;pe.side=Pe,pe.needsUpdate=!0,zo(le,k,z,De,pe,on),pe.side=se,pe.needsUpdate=!0,Dt=!0}}Dt===!0&&(E.updateMultisampleRenderTarget(yt),E.updateRenderTargetMipmap(yt)),v.setRenderTarget(St),v.setClearColor(Q,L),v.toneMapping=Rt}function as(S,U,k){const z=U.isScene===!0?U.overrideMaterial:null;for(let B=0,dt=S.length;B<dt;B++){const St=S[B],Rt=St.object,Dt=St.geometry,Gt=z===null?St.material:z,It=St.group;Rt.layers.test(k.layers)&&zo(Rt,U,k,Dt,Gt,It)}}function zo(S,U,k,z,B,dt){S.onBeforeRender(v,U,k,z,B,dt),S.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,S.matrixWorld),S.normalMatrix.getNormalMatrix(S.modelViewMatrix),B.onBeforeRender(v,U,k,z,S,dt),B.transparent===!0&&B.side===pn&&B.forceSinglePass===!1?(B.side=Pe,B.needsUpdate=!0,v.renderBufferDirect(k,U,z,B,S,dt),B.side=In,B.needsUpdate=!0,v.renderBufferDirect(k,U,z,B,S,dt),B.side=pn):v.renderBufferDirect(k,U,z,B,S,dt),S.onAfterRender(v,U,k,z,B,dt)}function ls(S,U,k){U.isScene!==!0&&(U=At);const z=Ft.get(S),B=m.state.lights,dt=m.state.shadowsArray,St=B.state.version,Rt=vt.getParameters(S,B.state,dt,U,k),Dt=vt.getProgramCacheKey(Rt);let Gt=z.programs;z.environment=S.isMeshStandardMaterial?U.environment:null,z.fog=U.fog,z.envMap=(S.isMeshStandardMaterial?I:x).get(S.envMap||z.environment),Gt===void 0&&(S.addEventListener("dispose",at),Gt=new Map,z.programs=Gt);let It=Gt.get(Dt);if(It!==void 0){if(z.currentProgram===It&&z.lightsStateVersion===St)return Go(S,Rt),It}else Rt.uniforms=vt.getUniforms(S),S.onBuild(k,Rt,v),S.onBeforeCompile(Rt,v),It=vt.acquireProgram(Rt,Dt),Gt.set(Dt,It),z.uniforms=Rt.uniforms;const kt=z.uniforms;return(!S.isShaderMaterial&&!S.isRawShaderMaterial||S.clipping===!0)&&(kt.clippingPlanes=Bt.uniform),Go(S,Rt),z.needsLights=Y1(S),z.lightsStateVersion=St,z.needsLights&&(kt.ambientLightColor.value=B.state.ambient,kt.lightProbe.value=B.state.probe,kt.directionalLights.value=B.state.directional,kt.directionalLightShadows.value=B.state.directionalShadow,kt.spotLights.value=B.state.spot,kt.spotLightShadows.value=B.state.spotShadow,kt.rectAreaLights.value=B.state.rectArea,kt.ltc_1.value=B.state.rectAreaLTC1,kt.ltc_2.value=B.state.rectAreaLTC2,kt.pointLights.value=B.state.point,kt.pointLightShadows.value=B.state.pointShadow,kt.hemisphereLights.value=B.state.hemi,kt.directionalShadowMap.value=B.state.directionalShadowMap,kt.directionalShadowMatrix.value=B.state.directionalShadowMatrix,kt.spotShadowMap.value=B.state.spotShadowMap,kt.spotLightMatrix.value=B.state.spotLightMatrix,kt.spotLightMap.value=B.state.spotLightMap,kt.pointShadowMap.value=B.state.pointShadowMap,kt.pointShadowMatrix.value=B.state.pointShadowMatrix),z.currentProgram=It,z.uniformsList=null,It}function Ho(S){if(S.uniformsList===null){const U=S.currentProgram.getUniforms();S.uniformsList=Fs.seqWithValue(U.seq,S.uniforms)}return S.uniformsList}function Go(S,U){const k=Ft.get(S);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function $1(S,U,k,z,B){U.isScene!==!0&&(U=At),E.resetTextureUnits();const dt=U.fog,St=z.isMeshStandardMaterial?U.environment:null,Rt=C===null?v.outputColorSpace:C.isXRRenderTarget===!0?C.texture.colorSpace:gn,Dt=(z.isMeshStandardMaterial?I:x).get(z.envMap||St),Gt=z.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,It=!!k.attributes.tangent&&(!!z.normalMap||z.anisotropy>0),kt=!!k.morphAttributes.position,le=!!k.morphAttributes.normal,De=!!k.morphAttributes.color;let pe=Pn;z.toneMapped&&(C===null||C.isXRRenderTarget===!0)&&(pe=v.toneMapping);const on=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,se=on!==void 0?on.length:0,Vt=Ft.get(z),ur=m.state.lights;if(Y===!0&&(ct===!0||S!==y)){const Be=S===y&&z.id===H;Bt.setState(z,S,Be)}let oe=!1;z.version===Vt.__version?(Vt.needsLights&&Vt.lightsStateVersion!==ur.state.version||Vt.outputColorSpace!==Rt||B.isBatchedMesh&&Vt.batching===!1||!B.isBatchedMesh&&Vt.batching===!0||B.isInstancedMesh&&Vt.instancing===!1||!B.isInstancedMesh&&Vt.instancing===!0||B.isSkinnedMesh&&Vt.skinning===!1||!B.isSkinnedMesh&&Vt.skinning===!0||B.isInstancedMesh&&Vt.instancingColor===!0&&B.instanceColor===null||B.isInstancedMesh&&Vt.instancingColor===!1&&B.instanceColor!==null||Vt.envMap!==Dt||z.fog===!0&&Vt.fog!==dt||Vt.numClippingPlanes!==void 0&&(Vt.numClippingPlanes!==Bt.numPlanes||Vt.numIntersection!==Bt.numIntersection)||Vt.vertexAlphas!==Gt||Vt.vertexTangents!==It||Vt.morphTargets!==kt||Vt.morphNormals!==le||Vt.morphColors!==De||Vt.toneMapping!==pe||Pt.isWebGL2===!0&&Vt.morphTargetsCount!==se)&&(oe=!0):(oe=!0,Vt.__version=z.version);let Hn=Vt.currentProgram;oe===!0&&(Hn=ls(z,U,B));let Vo=!1,Gi=!1,dr=!1;const Se=Hn.getUniforms(),Gn=Vt.uniforms;if(_t.useProgram(Hn.program)&&(Vo=!0,Gi=!0,dr=!0),z.id!==H&&(H=z.id,Gi=!0),Vo||y!==S){Se.setValue(O,"projectionMatrix",S.projectionMatrix),Se.setValue(O,"viewMatrix",S.matrixWorldInverse);const Be=Se.map.cameraPosition;Be!==void 0&&Be.setValue(O,Nt.setFromMatrixPosition(S.matrixWorld)),Pt.logarithmicDepthBuffer&&Se.setValue(O,"logDepthBufFC",2/(Math.log(S.far+1)/Math.LN2)),(z.isMeshPhongMaterial||z.isMeshToonMaterial||z.isMeshLambertMaterial||z.isMeshBasicMaterial||z.isMeshStandardMaterial||z.isShaderMaterial)&&Se.setValue(O,"isOrthographic",S.isOrthographicCamera===!0),y!==S&&(y=S,Gi=!0,dr=!0)}if(B.isSkinnedMesh){Se.setOptional(O,B,"bindMatrix"),Se.setOptional(O,B,"bindMatrixInverse");const Be=B.skeleton;Be&&(Pt.floatVertexTextures?(Be.boneTexture===null&&Be.computeBoneTexture(),Se.setValue(O,"boneTexture",Be.boneTexture,E)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}B.isBatchedMesh&&(Se.setOptional(O,B,"batchingTexture"),Se.setValue(O,"batchingTexture",B._matricesTexture,E));const fr=k.morphAttributes;if((fr.position!==void 0||fr.normal!==void 0||fr.color!==void 0&&Pt.isWebGL2===!0)&&Ht.update(B,k,Hn),(Gi||Vt.receiveShadow!==B.receiveShadow)&&(Vt.receiveShadow=B.receiveShadow,Se.setValue(O,"receiveShadow",B.receiveShadow)),z.isMeshGouraudMaterial&&z.envMap!==null&&(Gn.envMap.value=Dt,Gn.flipEnvMap.value=Dt.isCubeTexture&&Dt.isRenderTargetTexture===!1?-1:1),Gi&&(Se.setValue(O,"toneMappingExposure",v.toneMappingExposure),Vt.needsLights&&q1(Gn,dr),dt&&z.fog===!0&&lt.refreshFogUniforms(Gn,dt),lt.refreshMaterialUniforms(Gn,z,q,V,yt),Fs.upload(O,Ho(Vt),Gn,E)),z.isShaderMaterial&&z.uniformsNeedUpdate===!0&&(Fs.upload(O,Ho(Vt),Gn,E),z.uniformsNeedUpdate=!1),z.isSpriteMaterial&&Se.setValue(O,"center",B.center),Se.setValue(O,"modelViewMatrix",B.modelViewMatrix),Se.setValue(O,"normalMatrix",B.normalMatrix),Se.setValue(O,"modelMatrix",B.matrixWorld),z.isShaderMaterial||z.isRawShaderMaterial){const Be=z.uniformsGroups;for(let pr=0,j1=Be.length;pr<j1;pr++)if(Pt.isWebGL2){const Wo=Be[pr];it.update(Wo,Hn),it.bind(Wo,Hn)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return Hn}function q1(S,U){S.ambientLightColor.needsUpdate=U,S.lightProbe.needsUpdate=U,S.directionalLights.needsUpdate=U,S.directionalLightShadows.needsUpdate=U,S.pointLights.needsUpdate=U,S.pointLightShadows.needsUpdate=U,S.spotLights.needsUpdate=U,S.spotLightShadows.needsUpdate=U,S.rectAreaLights.needsUpdate=U,S.hemisphereLights.needsUpdate=U}function Y1(S){return S.isMeshLambertMaterial||S.isMeshToonMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isShadowMaterial||S.isShaderMaterial&&S.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return T},this.getRenderTarget=function(){return C},this.setRenderTargetTextures=function(S,U,k){Ft.get(S.texture).__webglTexture=U,Ft.get(S.depthTexture).__webglTexture=k;const z=Ft.get(S);z.__hasExternalTextures=!0,z.__hasExternalTextures&&(z.__autoAllocateDepthBuffer=k===void 0,z.__autoAllocateDepthBuffer||Et.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),z.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(S,U){const k=Ft.get(S);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(S,U=0,k=0){C=S,R=U,T=k;let z=!0,B=null,dt=!1,St=!1;if(S){const Dt=Ft.get(S);Dt.__useDefaultFramebuffer!==void 0?(_t.bindFramebuffer(O.FRAMEBUFFER,null),z=!1):Dt.__webglFramebuffer===void 0?E.setupRenderTarget(S):Dt.__hasExternalTextures&&E.rebindTextures(S,Ft.get(S.texture).__webglTexture,Ft.get(S.depthTexture).__webglTexture);const Gt=S.texture;(Gt.isData3DTexture||Gt.isDataArrayTexture||Gt.isCompressedArrayTexture)&&(St=!0);const It=Ft.get(S).__webglFramebuffer;S.isWebGLCubeRenderTarget?(Array.isArray(It[U])?B=It[U][k]:B=It[U],dt=!0):Pt.isWebGL2&&S.samples>0&&E.useMultisampledRTT(S)===!1?B=Ft.get(S).__webglMultisampledFramebuffer:Array.isArray(It)?B=It[k]:B=It,w.copy(S.viewport),N.copy(S.scissor),W=S.scissorTest}else w.copy(j).multiplyScalar(q).floor(),N.copy(nt).multiplyScalar(q).floor(),W=ht;if(_t.bindFramebuffer(O.FRAMEBUFFER,B)&&Pt.drawBuffers&&z&&_t.drawBuffers(S,B),_t.viewport(w),_t.scissor(N),_t.setScissorTest(W),dt){const Dt=Ft.get(S.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+U,Dt.__webglTexture,k)}else if(St){const Dt=Ft.get(S.texture),Gt=U||0;O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,Dt.__webglTexture,k||0,Gt)}H=-1},this.readRenderTargetPixels=function(S,U,k,z,B,dt,St){if(!(S&&S.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=Ft.get(S).__webglFramebuffer;if(S.isWebGLCubeRenderTarget&&St!==void 0&&(Rt=Rt[St]),Rt){_t.bindFramebuffer(O.FRAMEBUFFER,Rt);try{const Dt=S.texture,Gt=Dt.format,It=Dt.type;if(Gt!==Ze&&ut.convert(Gt)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_FORMAT)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}const kt=It===es&&(Et.has("EXT_color_buffer_half_float")||Pt.isWebGL2&&Et.has("EXT_color_buffer_float"));if(It!==Ln&&ut.convert(It)!==O.getParameter(O.IMPLEMENTATION_COLOR_READ_TYPE)&&!(It===Cn&&(Pt.isWebGL2||Et.has("OES_texture_float")||Et.has("WEBGL_color_buffer_float")))&&!kt){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=S.width-z&&k>=0&&k<=S.height-B&&O.readPixels(U,k,z,B,ut.convert(Gt),ut.convert(It),dt)}finally{const Dt=C!==null?Ft.get(C).__webglFramebuffer:null;_t.bindFramebuffer(O.FRAMEBUFFER,Dt)}}},this.copyFramebufferToTexture=function(S,U,k=0){const z=Math.pow(2,-k),B=Math.floor(U.image.width*z),dt=Math.floor(U.image.height*z);E.setTexture2D(U,0),O.copyTexSubImage2D(O.TEXTURE_2D,k,0,0,S.x,S.y,B,dt),_t.unbindTexture()},this.copyTextureToTexture=function(S,U,k,z=0){const B=U.image.width,dt=U.image.height,St=ut.convert(k.format),Rt=ut.convert(k.type);E.setTexture2D(k,0),O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,k.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,k.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,k.unpackAlignment),U.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,z,S.x,S.y,B,dt,St,Rt,U.image.data):U.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,z,S.x,S.y,U.mipmaps[0].width,U.mipmaps[0].height,St,U.mipmaps[0].data):O.texSubImage2D(O.TEXTURE_2D,z,S.x,S.y,St,Rt,U.image),z===0&&k.generateMipmaps&&O.generateMipmap(O.TEXTURE_2D),_t.unbindTexture()},this.copyTextureToTexture3D=function(S,U,k,z,B=0){if(v.isWebGL1Renderer){console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");return}const dt=S.max.x-S.min.x+1,St=S.max.y-S.min.y+1,Rt=S.max.z-S.min.z+1,Dt=ut.convert(z.format),Gt=ut.convert(z.type);let It;if(z.isData3DTexture)E.setTexture3D(z,0),It=O.TEXTURE_3D;else if(z.isDataArrayTexture||z.isCompressedArrayTexture)E.setTexture2DArray(z,0),It=O.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}O.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,z.flipY),O.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),O.pixelStorei(O.UNPACK_ALIGNMENT,z.unpackAlignment);const kt=O.getParameter(O.UNPACK_ROW_LENGTH),le=O.getParameter(O.UNPACK_IMAGE_HEIGHT),De=O.getParameter(O.UNPACK_SKIP_PIXELS),pe=O.getParameter(O.UNPACK_SKIP_ROWS),on=O.getParameter(O.UNPACK_SKIP_IMAGES),se=k.isCompressedTexture?k.mipmaps[B]:k.image;O.pixelStorei(O.UNPACK_ROW_LENGTH,se.width),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,se.height),O.pixelStorei(O.UNPACK_SKIP_PIXELS,S.min.x),O.pixelStorei(O.UNPACK_SKIP_ROWS,S.min.y),O.pixelStorei(O.UNPACK_SKIP_IMAGES,S.min.z),k.isDataTexture||k.isData3DTexture?O.texSubImage3D(It,B,U.x,U.y,U.z,dt,St,Rt,Dt,Gt,se.data):k.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),O.compressedTexSubImage3D(It,B,U.x,U.y,U.z,dt,St,Rt,Dt,se.data)):O.texSubImage3D(It,B,U.x,U.y,U.z,dt,St,Rt,Dt,Gt,se),O.pixelStorei(O.UNPACK_ROW_LENGTH,kt),O.pixelStorei(O.UNPACK_IMAGE_HEIGHT,le),O.pixelStorei(O.UNPACK_SKIP_PIXELS,De),O.pixelStorei(O.UNPACK_SKIP_ROWS,pe),O.pixelStorei(O.UNPACK_SKIP_IMAGES,on),B===0&&z.generateMipmaps&&O.generateMipmap(It),_t.unbindTexture()},this.initTexture=function(S){S.isCubeTexture?E.setTextureCube(S,0):S.isData3DTexture?E.setTexture3D(S,0):S.isDataArrayTexture||S.isCompressedArrayTexture?E.setTexture2DArray(S,0):E.setTexture2D(S,0),_t.unbindTexture()},this.resetState=function(){R=0,T=0,C=null,_t.reset(),A.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return mn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;const e=this.getContext();e.drawingBufferColorSpace=t===Mo?"display-p3":"srgb",e.unpackColorSpace=Jt.workingColorSpace===sr?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===xe?ti:Y0}set outputEncoding(t){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=t===ti?xe:gn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(t){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=t}}class np extends v1{}np.prototype.isWebGL1Renderer=!0;class ip extends ye{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){const e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e}}class u0 extends Ae{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){const t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}}const wi=new Xt,d0=new Xt,Ls=[],f0=new _n,sp=new Xt,Yi=new We,ji=new os;class rp extends We{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new u0(new Float32Array(n*16),16),this.instanceColor=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,sp)}computeBoundingBox(){const t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new _n),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,wi),f0.copy(t.boundingBox).applyMatrix4(wi),this.boundingBox.union(f0)}computeBoundingSphere(){const t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new os),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,wi),ji.copy(t.boundingSphere).applyMatrix4(wi),this.boundingSphere.union(ji)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}raycast(t,e){const n=this.matrixWorld,s=this.count;if(Yi.geometry=this.geometry,Yi.material=this.material,Yi.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ji.copy(this.boundingSphere),ji.applyMatrix4(n),t.ray.intersectsSphere(ji)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,wi),d0.multiplyMatrices(n,wi),Yi.matrixWorld=d0,Yi.raycast(t,Ls);for(let a=0,o=Ls.length;a<o;a++){const l=Ls[a];l.instanceId=r,l.object=this,e.push(l)}Ls.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new u0(new Float32Array(this.instanceMatrix.count*3),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}updateMorphTargets(){}dispose(){this.dispatchEvent({type:"dispose"})}}class rn{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){const n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){const e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){const t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;const e=[];let n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){const n=this.getLengths();let s=0;const r=n.length;let a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);const h=n[s],f=n[s+1]-h,p=(a-h)/f;return(s+p)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);const a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new gt:new D);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){const n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){const n=new D,s=[],r=[],a=[],o=new D,l=new Xt;for(let p=0;p<=t;p++){const _=p/t;s[p]=this.getTangentAt(_,new D)}r[0]=new D,a[0]=new D;let c=Number.MAX_VALUE;const h=Math.abs(s[0].x),u=Math.abs(s[0].y),f=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let p=1;p<=t;p++){if(r[p]=r[p-1].clone(),a[p]=a[p-1].clone(),o.crossVectors(s[p-1],s[p]),o.length()>Number.EPSILON){o.normalize();const _=Math.acos(Me(s[p-1].dot(s[p]),-1,1));r[p].applyMatrix4(l.makeRotationAxis(o,_))}a[p].crossVectors(s[p],r[p])}if(e===!0){let p=Math.acos(Me(r[0].dot(r[t]),-1,1));p/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(p=-p);for(let _=1;_<=t;_++)r[_].applyMatrix4(l.makeRotationAxis(s[_],p*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){const t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}}class x1 extends rn{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e){const n=e||new gt,s=Math.PI*2;let r=this.aEndAngle-this.aStartAngle;const a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);const o=this.aStartAngle+t*r;let l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){const h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,p=c-this.aY;l=f*h-p*u+this.aX,c=f*u+p*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){const t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}}class op extends x1{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}}function bo(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let f=(a-r)/c-(o-r)/(c+h)+(o-a)/h,p=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,p*=h,s(a,o,f,p)},calc:function(r){const a=r*r,o=a*r;return i+t*r+e*a+n*o}}}const Ds=new D,Xr=new bo,$r=new bo,qr=new bo;class ap extends rn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new D){const n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t;let o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Ds.subVectors(s[0],s[1]).add(s[0]),c=Ds);const u=s[o%r],f=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ds.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ds),this.curveType==="centripetal"||this.curveType==="chordal"){const p=this.curveType==="chordal"?.5:.25;let _=Math.pow(c.distanceToSquared(u),p),g=Math.pow(u.distanceToSquared(f),p),m=Math.pow(f.distanceToSquared(h),p);g<1e-4&&(g=1),_<1e-4&&(_=g),m<1e-4&&(m=g),Xr.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,_,g,m),$r.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,_,g,m),qr.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,_,g,m)}else this.curveType==="catmullrom"&&(Xr.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),$r.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),qr.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(Xr.calc(l),$r.calc(l),qr.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new D().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}}function p0(i,t,e,n,s){const r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function lp(i,t){const e=1-i;return e*e*t}function cp(i,t){return 2*(1-i)*i*t}function hp(i,t){return i*i*t}function Ji(i,t,e,n){return lp(i,t)+cp(i,e)+hp(i,n)}function up(i,t){const e=1-i;return e*e*e*t}function dp(i,t){const e=1-i;return 3*e*e*i*t}function fp(i,t){return 3*(1-i)*i*i*t}function pp(i,t){return i*i*i*t}function Qi(i,t,e,n,s){return up(i,t)+dp(i,e)+fp(i,n)+pp(i,s)}class mp extends rn{constructor(t=new gt,e=new gt,n=new gt,s=new gt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Qi(t,s.x,r.x,a.x,o.x),Qi(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class gp extends rn{constructor(t=new D,e=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(Qi(t,s.x,r.x,a.x,o.x),Qi(t,s.y,r.y,a.y,o.y),Qi(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}}class _p extends rn{constructor(t=new gt,e=new gt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new gt){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new gt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class M1 extends rn{constructor(t=new D,e=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new D){const n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new D){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class vp extends rn{constructor(t=new gt,e=new gt,n=new gt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new gt){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ji(t,s.x,r.x,a.x),Ji(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class y1 extends rn{constructor(t=new D,e=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new D){const n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(Ji(t,s.x,r.x,a.x),Ji(t,s.y,r.y,a.y),Ji(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){const t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}}class xp extends rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new gt){const n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(p0(o,l.x,c.x,h.x,u.x),p0(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(s.clone())}return this}toJSON(){const t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){const s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){const s=t.points[e];this.points.push(new gt().fromArray(s))}return this}}var uo=Object.freeze({__proto__:null,ArcCurve:op,CatmullRomCurve3:ap,CubicBezierCurve:mp,CubicBezierCurve3:gp,EllipseCurve:x1,LineCurve:_p,LineCurve3:M1,QuadraticBezierCurve:vp,QuadraticBezierCurve3:y1,SplineCurve:xp});class Mp extends rn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){const t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){const n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new uo[n](e,t))}return this}getPoint(t,e){const n=t*this.getLength(),s=this.getCurveLengths();let r=0;for(;r<s.length;){if(s[r]>=n){const a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){const t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;const t=[];let e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){const e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){const e=[];let n;for(let s=0,r=this.curves;s<r.length;s++){const a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){const h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){const t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){const s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){const s=t.curves[e];this.curves.push(new uo[s.type]().fromJSON(s))}return this}}class Ys extends Qe{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));const l=Math.min(a+o,Math.PI);let c=0;const h=[],u=new D,f=new D,p=[],_=[],g=[],m=[];for(let d=0;d<=n;d++){const M=[],v=d/n;let b=0;d===0&&a===0?b=.5/e:d===n&&l===Math.PI&&(b=-.5/e);for(let R=0;R<=e;R++){const T=R/e;u.x=-t*Math.cos(s+T*r)*Math.sin(a+v*o),u.y=t*Math.cos(a+v*o),u.z=t*Math.sin(s+T*r)*Math.sin(a+v*o),_.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),m.push(T+b,1-v),M.push(c++)}h.push(M)}for(let d=0;d<n;d++)for(let M=0;M<e;M++){const v=h[d][M+1],b=h[d][M],R=h[d+1][M],T=h[d+1][M+1];(d!==0||a>0)&&p.push(v,b,T),(d!==n-1||l<Math.PI)&&p.push(b,R,T)}this.setIndex(p),this.setAttribute("position",new Fe(_,3)),this.setAttribute("normal",new Fe(g,3)),this.setAttribute("uv",new Fe(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new Ys(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}}class Eo extends Qe{constructor(t=new y1(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};const a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;const o=new D,l=new D,c=new gt;let h=new D;const u=[],f=[],p=[],_=[];g(),this.setIndex(_),this.setAttribute("position",new Fe(u,3)),this.setAttribute("normal",new Fe(f,3)),this.setAttribute("uv",new Fe(p,2));function g(){for(let v=0;v<e;v++)m(v);m(r===!1?e:0),M(),d()}function m(v){h=t.getPointAt(v/e,h);const b=a.normals[v],R=a.binormals[v];for(let T=0;T<=s;T++){const C=T/s*Math.PI*2,H=Math.sin(C),y=-Math.cos(C);l.x=y*b.x+H*R.x,l.y=y*b.y+H*R.y,l.z=y*b.z+H*R.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,u.push(o.x,o.y,o.z)}}function d(){for(let v=1;v<=e;v++)for(let b=1;b<=s;b++){const R=(s+1)*(v-1)+(b-1),T=(s+1)*v+(b-1),C=(s+1)*v+b,H=(s+1)*(v-1)+b;_.push(R,T,H),_.push(T,C,H)}}function M(){for(let v=0;v<=e;v++)for(let b=0;b<=s;b++)c.x=v/e,c.y=b/s,p.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){const t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new Eo(new uo[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}}class yp extends ki{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Ot(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}}class m0 extends ki{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Ot(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=j0,this.normalScale=new gt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}}class S1 extends ye{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ot(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){const e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),e}}class Sp extends S1{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ot(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}}const Yr=new Xt,g0=new D,_0=new D;class bp{constructor(t){this.camera=t,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new gt(512,512),this.map=null,this.mapPass=null,this.matrix=new Xt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new yo,this._frameExtents=new gt(1,1),this._viewportCount=1,this._viewports=[new _e(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){const e=this.camera,n=this.matrix;g0.setFromMatrixPosition(t.matrixWorld),e.position.copy(g0),_0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(_0),e.updateMatrixWorld(),Yr.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Yr),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Yr)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){const t={};return this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}}class Ep extends bp{constructor(){super(new u1(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}}class v0 extends S1{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ye.DEFAULT_UP),this.updateMatrix(),this.target=new ye,this.shadow=new Ep}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}}class x0{constructor(t=1,e=0,n=0){return this.radius=t,this.phi=e,this.theta=n,this}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Math.max(1e-6,Math.min(Math.PI-1e-6,this.phi)),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(Me(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:vo}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__=vo);const M0={type:"change"},jr={type:"start"},y0={type:"end"},Us=new e1,S0=new Tn,wp=Math.cos(70*jl.DEG2RAD);class Tp extends oi{constructor(t,e){super(),this.object=t,this.domElement=e,this.domElement.style.touchAction="none",this.enabled=!0,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ai.ROTATE,MIDDLE:ai.DOLLY,RIGHT:ai.PAN},this.touches={ONE:li.ROTATE,TWO:li.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this.getPolarAngle=function(){return o.phi},this.getAzimuthalAngle=function(){return o.theta},this.getDistance=function(){return this.object.position.distanceTo(this.target)},this.listenToKeyEvents=function(A){A.addEventListener("keydown",Tt),this._domElementKeyEvents=A},this.stopListenToKeyEvents=function(){this._domElementKeyEvents.removeEventListener("keydown",Tt),this._domElementKeyEvents=null},this.saveState=function(){n.target0.copy(n.target),n.position0.copy(n.object.position),n.zoom0=n.object.zoom},this.reset=function(){n.target.copy(n.target0),n.object.position.copy(n.position0),n.object.zoom=n.zoom0,n.object.updateProjectionMatrix(),n.dispatchEvent(M0),n.update(),r=s.NONE},this.update=function(){const A=new D,it=new si().setFromUnitVectors(t.up,new D(0,1,0)),Mt=it.clone().invert(),pt=new D,J=new si,P=new D,rt=2*Math.PI;return function(Ct=null){const wt=n.object.position;A.copy(wt).sub(n.target),A.applyQuaternion(it),o.setFromVector3(A),n.autoRotate&&r===s.NONE&&W(w(Ct)),n.enableDamping?(o.theta+=l.theta*n.dampingFactor,o.phi+=l.phi*n.dampingFactor):(o.theta+=l.theta,o.phi+=l.phi);let qt=n.minAzimuthAngle,Yt=n.maxAzimuthAngle;isFinite(qt)&&isFinite(Yt)&&(qt<-Math.PI?qt+=rt:qt>Math.PI&&(qt-=rt),Yt<-Math.PI?Yt+=rt:Yt>Math.PI&&(Yt-=rt),qt<=Yt?o.theta=Math.max(qt,Math.min(Yt,o.theta)):o.theta=o.theta>(qt+Yt)/2?Math.max(qt,o.theta):Math.min(Yt,o.theta)),o.phi=Math.max(n.minPolarAngle,Math.min(n.maxPolarAngle,o.phi)),o.makeSafe(),n.enableDamping===!0?n.target.addScaledVector(h,n.dampingFactor):n.target.add(h),n.target.sub(n.cursor),n.target.clampLength(n.minTargetRadius,n.maxTargetRadius),n.target.add(n.cursor),n.zoomToCursor&&T||n.object.isOrthographicCamera?o.radius=j(o.radius):o.radius=j(o.radius*c),A.setFromSpherical(o),A.applyQuaternion(Mt),wt.copy(n.target).add(A),n.object.lookAt(n.target),n.enableDamping===!0?(l.theta*=1-n.dampingFactor,l.phi*=1-n.dampingFactor,h.multiplyScalar(1-n.dampingFactor)):(l.set(0,0,0),h.set(0,0,0));let re=!1;if(n.zoomToCursor&&T){let ae=null;if(n.object.isPerspectiveCamera){const Kt=A.length();ae=j(Kt*c);const he=Kt-ae;n.object.position.addScaledVector(b,he),n.object.updateMatrixWorld()}else if(n.object.isOrthographicCamera){const Kt=new D(R.x,R.y,0);Kt.unproject(n.object),n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),re=!0;const he=new D(R.x,R.y,0);he.unproject(n.object),n.object.position.sub(he).add(Kt),n.object.updateMatrixWorld(),ae=A.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),n.zoomToCursor=!1;ae!==null&&(this.screenSpacePanning?n.target.set(0,0,-1).transformDirection(n.object.matrix).multiplyScalar(ae).add(n.object.position):(Us.origin.copy(n.object.position),Us.direction.set(0,0,-1).transformDirection(n.object.matrix),Math.abs(n.object.up.dot(Us.direction))<wp?t.lookAt(n.target):(S0.setFromNormalAndCoplanarPoint(n.object.up,n.target),Us.intersectPlane(S0,n.target))))}else n.object.isOrthographicCamera&&(n.object.zoom=Math.max(n.minZoom,Math.min(n.maxZoom,n.object.zoom/c)),n.object.updateProjectionMatrix(),re=!0);return c=1,T=!1,re||pt.distanceToSquared(n.object.position)>a||8*(1-J.dot(n.object.quaternion))>a||P.distanceToSquared(n.target)>0?(n.dispatchEvent(M0),pt.copy(n.object.position),J.copy(n.object.quaternion),P.copy(n.target),!0):!1}}(),this.dispose=function(){n.domElement.removeEventListener("contextmenu",Zt),n.domElement.removeEventListener("pointerdown",E),n.domElement.removeEventListener("pointercancel",I),n.domElement.removeEventListener("wheel",et),n.domElement.removeEventListener("pointermove",x),n.domElement.removeEventListener("pointerup",I),n._domElementKeyEvents!==null&&(n._domElementKeyEvents.removeEventListener("keydown",Tt),n._domElementKeyEvents=null)};const n=this,s={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6};let r=s.NONE;const a=1e-6,o=new x0,l=new x0;let c=1;const h=new D,u=new gt,f=new gt,p=new gt,_=new gt,g=new gt,m=new gt,d=new gt,M=new gt,v=new gt,b=new D,R=new gt;let T=!1;const C=[],H={};let y=!1;function w(A){return A!==null?2*Math.PI/60*n.autoRotateSpeed*A:2*Math.PI/60/60*n.autoRotateSpeed}function N(A){const it=Math.abs(A*.01);return Math.pow(.95,n.zoomSpeed*it)}function W(A){l.theta-=A}function Q(A){l.phi-=A}const L=function(){const A=new D;return function(Mt,pt){A.setFromMatrixColumn(pt,0),A.multiplyScalar(-Mt),h.add(A)}}(),F=function(){const A=new D;return function(Mt,pt){n.screenSpacePanning===!0?A.setFromMatrixColumn(pt,1):(A.setFromMatrixColumn(pt,0),A.crossVectors(n.object.up,A)),A.multiplyScalar(Mt),h.add(A)}}(),V=function(){const A=new D;return function(Mt,pt){const J=n.domElement;if(n.object.isPerspectiveCamera){const P=n.object.position;A.copy(P).sub(n.target);let rt=A.length();rt*=Math.tan(n.object.fov/2*Math.PI/180),L(2*Mt*rt/J.clientHeight,n.object.matrix),F(2*pt*rt/J.clientHeight,n.object.matrix)}else n.object.isOrthographicCamera?(L(Mt*(n.object.right-n.object.left)/n.object.zoom/J.clientWidth,n.object.matrix),F(pt*(n.object.top-n.object.bottom)/n.object.zoom/J.clientHeight,n.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),n.enablePan=!1)}}();function q(A){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c/=A:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function $(A){n.object.isPerspectiveCamera||n.object.isOrthographicCamera?c*=A:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),n.enableZoom=!1)}function X(A,it){if(!n.zoomToCursor)return;T=!0;const Mt=n.domElement.getBoundingClientRect(),pt=A-Mt.left,J=it-Mt.top,P=Mt.width,rt=Mt.height;R.x=pt/P*2-1,R.y=-(J/rt)*2+1,b.set(R.x,R.y,1).unproject(n.object).sub(n.object.position).normalize()}function j(A){return Math.max(n.minDistance,Math.min(n.maxDistance,A))}function nt(A){u.set(A.clientX,A.clientY)}function ht(A){X(A.clientX,A.clientX),d.set(A.clientX,A.clientY)}function G(A){_.set(A.clientX,A.clientY)}function Y(A){f.set(A.clientX,A.clientY),p.subVectors(f,u).multiplyScalar(n.rotateSpeed);const it=n.domElement;W(2*Math.PI*p.x/it.clientHeight),Q(2*Math.PI*p.y/it.clientHeight),u.copy(f),n.update()}function ct(A){M.set(A.clientX,A.clientY),v.subVectors(M,d),v.y>0?q(N(v.y)):v.y<0&&$(N(v.y)),d.copy(M),n.update()}function yt(A){g.set(A.clientX,A.clientY),m.subVectors(g,_).multiplyScalar(n.panSpeed),V(m.x,m.y),_.copy(g),n.update()}function xt(A){X(A.clientX,A.clientY),A.deltaY<0?$(N(A.deltaY)):A.deltaY>0&&q(N(A.deltaY)),n.update()}function Ut(A){let it=!1;switch(A.code){case n.keys.UP:A.ctrlKey||A.metaKey||A.shiftKey?Q(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(0,n.keyPanSpeed),it=!0;break;case n.keys.BOTTOM:A.ctrlKey||A.metaKey||A.shiftKey?Q(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(0,-n.keyPanSpeed),it=!0;break;case n.keys.LEFT:A.ctrlKey||A.metaKey||A.shiftKey?W(2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(n.keyPanSpeed,0),it=!0;break;case n.keys.RIGHT:A.ctrlKey||A.metaKey||A.shiftKey?W(-2*Math.PI*n.rotateSpeed/n.domElement.clientHeight):V(-n.keyPanSpeed,0),it=!0;break}it&&(A.preventDefault(),n.update())}function Nt(A){if(C.length===1)u.set(A.pageX,A.pageY);else{const it=ut(A),Mt=.5*(A.pageX+it.x),pt=.5*(A.pageY+it.y);u.set(Mt,pt)}}function At(A){if(C.length===1)_.set(A.pageX,A.pageY);else{const it=ut(A),Mt=.5*(A.pageX+it.x),pt=.5*(A.pageY+it.y);_.set(Mt,pt)}}function $t(A){const it=ut(A),Mt=A.pageX-it.x,pt=A.pageY-it.y,J=Math.sqrt(Mt*Mt+pt*pt);d.set(0,J)}function O(A){n.enableZoom&&$t(A),n.enablePan&&At(A)}function ve(A){n.enableZoom&&$t(A),n.enableRotate&&Nt(A)}function Et(A){if(C.length==1)f.set(A.pageX,A.pageY);else{const Mt=ut(A),pt=.5*(A.pageX+Mt.x),J=.5*(A.pageY+Mt.y);f.set(pt,J)}p.subVectors(f,u).multiplyScalar(n.rotateSpeed);const it=n.domElement;W(2*Math.PI*p.x/it.clientHeight),Q(2*Math.PI*p.y/it.clientHeight),u.copy(f)}function Pt(A){if(C.length===1)g.set(A.pageX,A.pageY);else{const it=ut(A),Mt=.5*(A.pageX+it.x),pt=.5*(A.pageY+it.y);g.set(Mt,pt)}m.subVectors(g,_).multiplyScalar(n.panSpeed),V(m.x,m.y),_.copy(g)}function _t(A){const it=ut(A),Mt=A.pageX-it.x,pt=A.pageY-it.y,J=Math.sqrt(Mt*Mt+pt*pt);M.set(0,J),v.set(0,Math.pow(M.y/d.y,n.zoomSpeed)),q(v.y),d.copy(M);const P=(A.pageX+it.x)*.5,rt=(A.pageY+it.y)*.5;X(P,rt)}function te(A){n.enableZoom&&_t(A),n.enablePan&&Pt(A)}function Ft(A){n.enableZoom&&_t(A),n.enableRotate&&Et(A)}function E(A){n.enabled!==!1&&(C.length===0&&(n.domElement.setPointerCapture(A.pointerId),n.domElement.addEventListener("pointermove",x),n.domElement.addEventListener("pointerup",I)),Ht(A),A.pointerType==="touch"?Bt(A):tt(A))}function x(A){n.enabled!==!1&&(A.pointerType==="touch"?K(A):Z(A))}function I(A){Lt(A),C.length===0&&(n.domElement.releasePointerCapture(A.pointerId),n.domElement.removeEventListener("pointermove",x),n.domElement.removeEventListener("pointerup",I)),n.dispatchEvent(y0),r=s.NONE}function tt(A){let it;switch(A.button){case 0:it=n.mouseButtons.LEFT;break;case 1:it=n.mouseButtons.MIDDLE;break;case 2:it=n.mouseButtons.RIGHT;break;default:it=-1}switch(it){case ai.DOLLY:if(n.enableZoom===!1)return;ht(A),r=s.DOLLY;break;case ai.ROTATE:if(A.ctrlKey||A.metaKey||A.shiftKey){if(n.enablePan===!1)return;G(A),r=s.PAN}else{if(n.enableRotate===!1)return;nt(A),r=s.ROTATE}break;case ai.PAN:if(A.ctrlKey||A.metaKey||A.shiftKey){if(n.enableRotate===!1)return;nt(A),r=s.ROTATE}else{if(n.enablePan===!1)return;G(A),r=s.PAN}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(jr)}function Z(A){switch(r){case s.ROTATE:if(n.enableRotate===!1)return;Y(A);break;case s.DOLLY:if(n.enableZoom===!1)return;ct(A);break;case s.PAN:if(n.enablePan===!1)return;yt(A);break}}function et(A){n.enabled===!1||n.enableZoom===!1||r!==s.NONE||(A.preventDefault(),n.dispatchEvent(jr),xt(vt(A)),n.dispatchEvent(y0))}function vt(A){const it=A.deltaMode,Mt={clientX:A.clientX,clientY:A.clientY,deltaY:A.deltaY};switch(it){case 1:Mt.deltaY*=16;break;case 2:Mt.deltaY*=100;break}return A.ctrlKey&&!y&&(Mt.deltaY*=10),Mt}function lt(A){A.key==="Control"&&(y=!0,document.addEventListener("keyup",mt,{passive:!0,capture:!0}))}function mt(A){A.key==="Control"&&(y=!1,document.removeEventListener("keyup",mt,{passive:!0,capture:!0}))}function Tt(A){n.enabled===!1||n.enablePan===!1||Ut(A)}function Bt(A){switch(bt(A),C.length){case 1:switch(n.touches.ONE){case li.ROTATE:if(n.enableRotate===!1)return;Nt(A),r=s.TOUCH_ROTATE;break;case li.PAN:if(n.enablePan===!1)return;At(A),r=s.TOUCH_PAN;break;default:r=s.NONE}break;case 2:switch(n.touches.TWO){case li.DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;O(A),r=s.TOUCH_DOLLY_PAN;break;case li.DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;ve(A),r=s.TOUCH_DOLLY_ROTATE;break;default:r=s.NONE}break;default:r=s.NONE}r!==s.NONE&&n.dispatchEvent(jr)}function K(A){switch(bt(A),r){case s.TOUCH_ROTATE:if(n.enableRotate===!1)return;Et(A),n.update();break;case s.TOUCH_PAN:if(n.enablePan===!1)return;Pt(A),n.update();break;case s.TOUCH_DOLLY_PAN:if(n.enableZoom===!1&&n.enablePan===!1)return;te(A),n.update();break;case s.TOUCH_DOLLY_ROTATE:if(n.enableZoom===!1&&n.enableRotate===!1)return;Ft(A),n.update();break;default:r=s.NONE}}function Zt(A){n.enabled!==!1&&A.preventDefault()}function Ht(A){C.push(A.pointerId)}function Lt(A){delete H[A.pointerId];for(let it=0;it<C.length;it++)if(C[it]==A.pointerId){C.splice(it,1);return}}function bt(A){let it=H[A.pointerId];it===void 0&&(it=new gt,H[A.pointerId]=it),it.set(A.pageX,A.pageY)}function ut(A){const it=A.pointerId===C[0]?C[1]:C[0];return H[it]}n.domElement.addEventListener("contextmenu",Zt),n.domElement.addEventListener("pointerdown",E),n.domElement.addEventListener("pointercancel",I),n.domElement.addEventListener("wheel",et,{passive:!1}),document.addEventListener("keydown",lt,{passive:!0,capture:!0}),this.update()}}const Kr={frame:"#DAD7CC",moving:"#1F7A8C",weights:"#E0752D",register:"#F0C24B",keys:"#C9483B"},Ap=["#DAD7CC","#1F7A8C","#E0752D","#8E979C","#BFD9DF","#3E8EDE"],Ns=new Ot("#E0752D"),Cp=new Ot("#FFE14D"),wo={key:1,shoe:0,push1:0,add1:0,push2:0,add2:0,pick:0},en=(i,t=0,e=1)=>i<t?t:i>e?e:i,dn=i=>(i=en(i),i*i*(3-2*i)),En=i=>new Xt().fromArray(i);class b1{constructor(t,{up:e=.62,under:n=null}={}){this.under=n,this.canvas=t;const s=this.r=new v1({canvas:t,antialias:!0,alpha:!0});s.setPixelRatio(Math.min(devicePixelRatio,2)),s.shadowMap.enabled=!0,s.shadowMap.type=B0,s.shadowMap.autoUpdate=!1;const r=this.scene=new ip;this.cam=new Ge(30,1,5,9e3),this.cam.up.set(0,0,1),this.ctl=new Tp(this.cam,t),this.ctl.enableDamping=!0,this.up=e,this.ctl.maxPolarAngle=1.75,r.add(new Sp("#ffffff","#9aa5a2",1.55));const a=this.sun=new v0("#fff6e6",2.6);a.castShadow=!0,a.shadow.mapSize.set(2048,2048),a.shadow.bias=-6e-4,a.shadow.normalBias=.4,r.add(a,a.target);const o=new v0("#cfe4ff",.7);o.position.set(-3,4,1.5),r.add(o),this.floor=new We(new or(1,1),new yp({opacity:.17})),this.floor.receiveShadow=!0,r.add(this.floor),this.root=new Ki,r.add(this.root),this.pose={...wo},this.explode=0,this.dirty=!0,this.ctl.addEventListener("start",()=>{this.held=!0}),this.ctl.addEventListener("change",()=>{this.dirty=!0}),new ResizeObserver(()=>this.size()).observe(t.parentElement),this.size()}size(){const t=this.canvas.parentElement.getBoundingClientRect();!t.width||!t.height||(this.r.setSize(t.width,t.height,!1),this.w=t.width,this.h=t.height,this.cam.aspect=t.width/t.height,this.cam.updateProjectionMatrix(),this.box&&this.frame(),this.dirty=!0)}clear(){this.held=!1,this.root.traverse(t=>{(t.isMesh||t.isInstancedMesh)&&(t.geometry.dispose(),t.material.dispose())}),this.root.clear(),this.items=[],this.combs=null,this.balls=null,this.m=null,this.cell=null,this.dirty=this.shadows=!0}mat(t,e={}){return new m0({color:t,roughness:.62,metalness:.02,flatShading:!0,...e})}geo({p:t,t:e}){const n=new Qe;return n.setAttribute("position",new Ae(t,3)),n.setIndex(new Ae(e,1)),n}mesh(t,e){const n=new We(t,e);return n.castShadow=n.receiveShadow=!0,n.matrixAutoUpdate=!1,this.root.add(n),n}machine(t,{focus:e=null,turn:n=[-.62,-1]}={}){this.clear(),this.m=t,this.turn=n;const s=r=>this.mat(e&&!e.test(r.id)?"#AEB7B4":Kr[r.group]||"#ccc",e&&!e.test(r.id)?{transparent:!0,opacity:.5}:{});if(t.lock)this.lockParts(t,s);else{for(const o of t.parts){const l=this.geo(o.mesh),c=h=>{const u=this.mesh(l,s(o));return this.items.push({p:o,i:h,o:u,base:En(o.place[h]||new Xt().toArray()),color:u.material.color.clone()}),u};if(o.place.forEach((h,u)=>c(u)),!o.place.length){const h=c(0);o.id==="memory"?this.items.at(-1).side=!0:(h.visible=!1,this.items.at(-1).loose=!0,o.tablet!=null&&(c(0).visible=!1,this.items.at(-1).loose=!0,this.items.at(-1).second=!0))}}this.has={1:t.parts.some(o=>o.id==="block1"),2:t.parts.some(o=>o.id==="block2")},this.L={1:En(t.W1L),2:En(t.W2L)};const r=new Ys(t.P.real/2,14,10),a=900;this.balls=new rp(r,new m0({color:"#AEB6BB",metalness:.85,roughness:.28}),a),this.balls.castShadow=!0,this.balls.frustumCulled=!1,this.balls.count=0,this.root.add(this.balls)}this.step=null,this.update(),this.fit()}show(t,e){this.step=t,this.model=e;const n=this.m;if(n){if(!n.lock&&t){const s=n.e01,r=new Array(n.D1.R).fill(0),a=new Array(n.D2.R).fill(0);t.x.forEach((c,h)=>{r[h+(h>=s?n.gap1:0)]=c}),t.y.forEach((c,h)=>{a[h+(h>=n.H?n.gap:0)]=c});const o=Array.from({length:n.D1.R},()=>new Array(n.H).fill(0)),l=Array.from({length:n.D2.R},()=>new Array(n.V).fill(0));e.W1.forEach((c,h)=>c.forEach((u,f)=>{o[h+(h>=s?n.gap1:0)][n.H-1-f]=u})),e.W2.forEach((c,h)=>{l[h+(h>=n.H?n.gap:0)]=c}),this.X={1:r,2:a},this.W={1:o,2:l},this.rolls={};for(const c of[1,2])this.rolls[c]=this.rollPlan(c)}this.update()}}rollPlan(t){const{m:e}=this,n=t===1?e.floor1:e.floor2;if(!n)return null;const s=e["D"+t],r=e.P.pitch,a=this.X[t],o=[],l=h=>-e.P.dep-Math.max(0,h)*e.P.tan,c=s.x1+.2+e.P.regT-e.P.regBack-e.P.real/2-.3;return this.W[t][0].forEach((h,u)=>{let f=0;const p=[];for(let _=s.R-1;_>=0;_--)this.W[t][_][u]&&p.push(_);t===2&&this.model.c[u];for(const _ of p){const g=(_+.5)*r,m=(u+.5)*r,d=e.P.zPlate+e.P.real/2+.1;if(!a[_]){o.push({x:g,y:m,z0:d,stay:!0});continue}const M=l(g)+e.P.real/2,v=l(c)+e.P.real/2,b=n[u]+e.stack[++f];o.push({x:g,y:m,z0:d,zf:M,xe:c,ze:v,zb:b,a:d-M,b:c-g,c:Math.max(0,v-b),row:_})}}),o.max=Math.max(1,...o.filter(h=>!h.stay).map(h=>h.a*.6+h.b+h.c*.5)),o}update(){var d,M;const{m:t,pose:e,step:n}=this;if(this.dirty=this.shadows=!0,!t)return;if(t.lock)return this.lockPose();const s=t.P,r=new Xt,a=new Xt,o=new Xt,l=t.Q,c=this.explode,h=new D,u=this.X||{1:[],2:[]},f=v=>v===1?e.add1:e.add2,p=v=>v===1?e.push1:e.push2,_=v=>dn(f(v))*(t["D"+v].park-l.start),g=n?Math.max(0,t.goal-Math.max(...n.L)):0,m={frame:0,selector:1,gate:1.7,weights:2.4,comb:1,carriage:2.6,wheel:2.6,shoe:3.4};for(const v of this.items){const{p:b,o:R}=v,T=b.layer||1,C=[0,0,0];let H=0,y=null;if(R.material.color.copy(v.color),v.side){r.makeTranslation(t.D2.X+70,-10,t.table),R.matrix.copy(r);continue}if(v.loose){const N=this.keyUse(v);R.visible=!!N&&!c,N&&R.matrix.copy(N);continue}const w=b.move==="selector"?u[T][b.rows[b.rows.length>1?v.i:0]]:0;if(b.move==="comb")C[1]=-s.travel*p(T);else if(b.move==="selector")C[1]=w?0:-s.travel*p(T),w?R.material.color.lerp(Ns,b.group==="weights"?0:.8):b.group==="weights"&&n&&R.material.color.lerp(new Ot("#D9B79D"),.75);else if(b.move==="gate")C[0]=-s.half*(1-en(f(T)*8));else if(b.move==="shoe"){const N=t["D"+T];C[0]=(1-Math.abs(1-2*e.shoe))*(N.X+s.porch-2)}else if(b.move==="carriage"||b.move==="wheel"){if(C[0]=_(T),b.move==="wheel"&&n){y="y";const N=l.start+C[0];let W=0;this.W[T].forEach((Q,L)=>{u[T][L]&&Q[b.lane]&&(W+=en((N-(L+.5)*s.pitch)/5+.5))}),T===2&&(W+=g*e.pick,e.pick>.97&&n.tie.includes(b.lane)&&R.material.color.copy(Cp)),H=W*Math.PI/6}}else if(b.move==="finish")C[2]=-(t.finish-0)*0-g*s.pitch*e.pick-0;else if(b.move==="drum"&&n){y="z";const N=t.V+1,W=b.slot?n.prev:n.cur,Q=b.slot?((d=this.last)==null?void 0:d.prev)??W:((M=this.last)==null?void 0:M.cur)??W;let L=W-Q;L>N/2&&(L-=N),L<-N/2&&(L+=N),H=-(Q+L*dn(e.key))*2*Math.PI/N}if(b.move==="bail"&&n){const N=Math.max(...n.balls.map((W,Q)=>t.floor2[Q]+t.stack[Math.min(W,15)]));this.bailZ=Math.min(0,N+s.real/2-(t.D2.exitZ??this.exitZ(2))+3.2)*dn(e.pick)}h.set(...C).transformDirection(this.L[T]).multiplyScalar(Math.hypot(...C)),r.makeTranslation(h.x,h.y,h.z+(b.move==="bail"&&this.bailZ||0)+c*((m[b.move]??m[b.group]??0)*34+(T===1&&b.move!==void 0,0))),c&&((/^(register|bias|bail|finish|fingers)/.test(b.id)||!1)&&(h.set(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:50,0,0).transformDirection(this.L[T]).multiplyScalar(c*(b.id.startsWith("fingers")?0:/^bias/.test(b.id)?90:45)),o.makeTranslation(h.x,h.y,b.id.startsWith("fingers")?c*50:0),r.multiply(o)),T===1&&(h.set(-1,0,0).transformDirection(this.L[1]),o.makeTranslation(h.x*c*130,h.y*c*130,0),r.premultiply(o))),R.matrix.copy(r).multiply(v.base),y&&R.matrix.multiply(y==="y"?a.makeRotationY(H):a.makeRotationZ(H))}this.placeBalls()}exitZ(t){const e=this.m["D"+t];return-this.m.P.dep-e.x1*this.m.P.tan}keyUse({p:t,second:e}){const{m:n,step:s,pose:r}=this;if(!s)return null;const a=new Xt().makeTranslation(0,-34*(1-dn(r.key)),0),o=(l,c)=>this.L[l].clone().multiply(a).multiply(En(c));return t.key!=null?t.key===s.cur?o(1,n.seats.now[0]):t.key===s.prev?o(1,n.seats.before[0]):null:t.tablet===s.rec?e?o(2,n.seats.rec2):o(1,n.seats.rec1):null}placeBalls(){const{m:t,balls:e,pose:n,step:s}=this;if(!e)return;let r=0;const a=new Xt,o=new D;if(s&&!this.explode)for(const l of[1,2]){const c=this.rolls[l];if(!c||!this.has[l])continue;const h=t["D"+l],u=l===1?n.add1:n.add2,f=(1-Math.abs(1-2*n.shoe))*(h.X+t.P.porch),p=g=>n.shoe>=.5||g.x<f-6;let _=en(u*1.12-.06)*c.max;if(!n.reset){for(const g of c)if(!(!p(g)||r>=900)){if(g.stay)o.set(g.x,g.y,g.z0-en(u*10)*1.9);else{let m=_;const d=g.a*.6,M=g.b,v=g.c*.5;if(m<d)o.set(g.x,g.y,g.z0-g.a*(m/d)**1.6);else if(m<d+M){const b=m-d;o.set(g.x+b,g.y,g.zf+(g.ze-g.zf)*b/M)}else{const b=en((m-d-M)/Math.max(v,.01));o.set(g.xe,g.y,g.ze-g.c*b)}}o.applyMatrix4(this.L[l]),a.makeTranslation(o.x,o.y,o.z),e.setMatrixAt(r++,a)}}}e.count=r,e.instanceMatrix.needsUpdate=!0}lockParts(t,e){const{D:n}=t,s=n.L.pitch;this.combs={};for(const r of t.parts){if(r.key!=null){for(let M=0;M<3;M++){const v=this.mesh(this.geo({p:r.mesh.p,t:r.mesh.t}),e(r));v.visible=!1,this.items.push({p:r,o:v,slot:M,color:v.material.color.clone()})}continue}const a=this.geo(r.mesh),o=e(r),l=this.mesh(a,o);if(this.items.push({p:r,o:l,base:En(r.place[0]),color:o.color.clone()}),r.id==="base")continue;const c=r.id.at(-1),h=c==="B",u=r.mesh.p.length/3,f=new Int16Array(u),p=new Float32Array(u),_=(h?n.X:n.Y)+3,g=c==="A"?n.R:c==="B"?n.H:n.V;for(let M=0;M<u;M++){const v=r.mesh.p[M*3],b=r.mesh.p[M*3+1],R=h?v:b,T=h?b:v;f[M]=en(Math.floor(T/s),0,g-1),p[M]=en((R-_)/(n.spring-.2))}const m=new Float32Array(u*3).fill(1);a.setAttribute("color",new Ae(m,3)),o.vertexColors=!0;const d=o.color.clone();o.color.set("#fff"),this.combs[c]={rest:r.mesh.p.slice(),g:a,idx:f,w:p,axis:h?0:1,n:u,tone:d}}}lockPose(){const{m:t,pose:e,step:n,explode:s}=this,{D:r}=t,a=r.L,o=a.stroke,l=dn(e.push1),c=dn(e.add1)*a.pull,h=dn(e.pick)*a.pull,u={base:0,combA:1,combB:2,combC:3};for(const d of this.items){if(d.p.key!=null){const M=n&&[n.cur,n.prev,n.rec][d.slot];d.o.visible=!!n&&M===d.p.key,d.o.visible&&d.o.matrix.copy(En(t.seats[d.slot])).premultiply(new Xt().makeTranslation(0,-7*(1-l)-30*(1-dn(e.key)),16*(1-dn(e.key))+2*(l>0&&l<1?1:0)+s*60));continue}d.o.matrix.copy(d.base).premultiply(new Xt().makeTranslation(0,0,s*46*u[d.p.id]))}if(!this.combs.A)return;const f=(...d)=>this.slide(...d),p=n?n.x:new Array(r.R).fill(0),_=n?n.y:new Array(r.H).fill(0),g=n?n.free:new Array(r.V).fill(0),m=.3;f("A",p.map(d=>d?o*l:0),0,d=>p[d]?l:0,Ns),f("B",_.map(d=>d?Math.min(c,o):Math.min(c,m)),c,d=>_[d]&&c>o?.55:0,new Ot("#fff")),f("C",g.map(d=>d?Math.min(h,o):Math.min(h,m)),h,d=>g[d]&&h>o?1:0,new Ot("#fff"))}slide(t,e,n,s,r,a){const{rest:o,g:l,idx:c,w:h,axis:u,n:f,tone:p}=this.combs[t],_=l.attributes.position.array,g=l.attributes.color.array,m=new Ot,d=e.map((v,b)=>{const R=s(b);return R===2?a.toArray():R>0?m.copy(p).lerp(r,R).toArray():p.toArray()}),M=p.toArray();for(let v=0;v<f;v++){const b=c[v],R=v*3;_[R+u]=o[R+u]+e[b]+(n-e[b])*h[v];const T=h[v]>0?M:d[b];g[R]=T[0],g[R+1]=T[1],g[R+2]=T[2]}l.attributes.position.needsUpdate=l.attributes.color.needsUpdate=!0,l.computeBoundingSphere()}crankParts(t,e){this.clear(),this.turn=[.35,-1],this.combs={},this.crankD=e;const{p:n}=e;for(const s of t.parts){const r=this.geo(s.mesh),a=this.mat(Kr[s.group],s.id==="cam disc"?{transparent:!0,opacity:.38}:{}),o=this.mesh(r,a),l=new Xt().makeTranslation(...s.at);if(s.id==="cam disc"&&(o.castShadow=!1),o.matrix.copy(l),this.items.push({p:s,o,base:l}),!"ABDGC".includes(s.id))continue;const c="BDG".includes(s.id),h=s.mesh.p.length/3,u=new Int16Array(h),f=new Float32Array(h),p=(c?e.X:e.Y)+3,_=e.P.count[s.id],g=d=>s.id==="B"?d/n:s.id==="D"?-d/n:-(d-e.rowG(0)-n/2)/n;for(let d=0;d<h;d++){const M=s.mesh.p[d*3],v=s.mesh.p[d*3+1];u[d]=en(Math.floor(c?g(v):M/n),0,_-1),f[d]=en(((c?M:v)-p)/(e.spring-.2))}r.setAttribute("color",new Ae(new Float32Array(h*3).fill(1),3)),a.vertexColors=!0;const m=a.color.clone();a.color.set("#fff"),this.combs[s.id]={rest:s.mesh.p.slice(),g:r,idx:u,w:f,axis:c?0:1,n:h,tone:m}}this.shadows=!0,this.fit()}crankLive(t,e){const n=this.crankD,s=t.angle*Math.PI/180,r=new Ot("#fff"),a=Xt,o=(l,c,h=0)=>new a().makeTranslation(l,c,h);this.dirty=this.shadows=!0;for(const l of"ABDGC")this.slide(l,[...t.pos[l]],t.spine[l],c=>t.pos[l][c]>t.L.mid?l==="A"||l==="C"?1:.55:0,l==="A"?Ns:r);for(const l of this.items){const c=l.p.id,h=l.o.matrix;if(c==="L")h.copy(l.base).premultiply(o(t.pos.L[0],0));else if(c==="cam disc")h.copy(l.base).multiply(new a().makeRotationZ(s));else if(c==="knob")h.copy(l.base).premultiply(o(-n.xc,-n.yc)).premultiply(new a().makeRotationZ(s)).premultiply(o(n.xc,n.yc));else if(c==="noise disc")h.copy(l.base).multiply(new a().makeRotationZ(e));else if(c.startsWith("lever")){const u=c.at(-1),[f,p]=n.lever[u].pivot;h.copy(l.base).premultiply(o(-f,-p)).premultiply(new a().makeRotationZ(n.tilt(u,t.drive[u])-n.tilt(u,0))).premultiply(o(f,p))}}}lockLive(t){const{m:e}=this,n=t.wrong(),s=new Ot("#D8321F");this.dirty=this.shadows=!0;for(const r of this.items)r.p.key!=null?(r.o.visible=t.words[r.slot]===r.p.key&&t.card>-5.9,r.o.visible&&r.o.matrix.copy(En(e.seats[r.slot])).premultiply(new Xt().makeTranslation(0,t.card-2.6,0))):r.o.matrix.copy(r.base);for(const[r,a]of[["A",t.x.A.map(o=>o>2?1:0)],["B",t.x.B.map(o=>o>2?.55:0)],["C",t.x.C.map(o=>o>2?1:0)]]){const o=new Set(n[r]),l=r==="A"?Ns:new Ot("#fff");this.slide(r,[...t.x[r]],r==="A"?0:t.S[r],c=>o.has(c)?2:a[c],l,s)}}exhibit(t){this.clear(),this.turn=[-.35,-1];let e=0,n=0,s=0;for(const r of t.parts){const a=this.geo(r.mesh);a.computeBoundingBox();const o=r.move==="drum",l=o?new Xt().makeRotationY(Math.PI/2):new Xt,c=a.boundingBox.clone().applyMatrix4(l),h=c.getSize(new D);e&&e+h.x>150&&(e=0,n-=s+8,s=0);const u=this.mesh(a,this.mat(Kr[r.group]));u.matrix.makeTranslation(e-c.min.x,n-c.max.y,-c.min.z).multiply(l),e+=h.x+8,s=Math.max(s,h.y),this.items.push({p:r,o:u})}this.shadows=!0,this.fit()}sample(t){this.clear(),this.cell=t,this.turn=t.parts.some(n=>n.fluid)?[.7,1]:[-.5,-1];const e=new _n;for(const n of t.parts){const s=n.tint===5?"#3E8EDE":Ap[n.tint]||"#ccc",r=n.tint>=4?{transparent:!0,opacity:n.tint===5?.75:.3,depthWrite:!1}:n.bought||n.ball?{metalness:.8,roughness:.3,color:"#AEB6BB"}:{};if(n.fluid)this.items.push({p:n,boxes:Array.from({length:Math.max(...n.fluid.map(a=>a.length))},()=>{const a=this.mesh(new zi(1,1,1),this.mat(s,r));return a.castShadow=!1,a})});else if(n.cord){const a=this.mesh(new Qe,this.mat("#33434A"));this.items.push({p:n,cord:a})}else if(n.ball)this.items.push({p:n,list:Array.from({length:Math.max(...n.at.map(a=>a.length))},()=>this.mesh(new Ys(2.2,20,14),this.mat("#AEB6BB",{metalness:.85,roughness:.28,flatShading:!1})))});else if(n.frames){const a=n.frames.map(l=>this.geo(l)),o=this.mesh(a[0],this.mat(s,r));a[0].computeBoundingBox(),e.union(a[0].boundingBox),this.items.push({p:n,geos:a,o})}else{const a=this.geo(n.mesh);a.computeBoundingBox(),this.items.push({p:n,inst:Array.from({length:Math.max(...n.at.map(o=>o.length))},()=>this.mesh(a,this.mat(s,r)))}),n.at.forEach(o=>o.forEach(l=>e.union(a.boundingBox.clone().applyMatrix4(En(l)))))}}this.time=0,this.cellBox=e.isEmpty()?null:e,this.cellAt(0),this.fit()}cellAt(t){const e=n=>{const s=t*n.length,r=Math.floor(s)%n.length,a=(r+1)%n.length;return[n[r],n[a],s-Math.floor(s),r]};for(const n of this.items){const{p:s}=n;if(n.boxes){const[r]=e(s.fluid);n.boxes.forEach((a,o)=>{const l=r[o];a.visible=!!l&&l[5]-l[4]>.05,a.visible&&a.matrix.makeTranslation((l[0]+l[1])/2,(l[2]+l[3])/2,(l[4]+l[5])/2).multiply(new Xt().makeScale(l[1]-l[0]-.05,l[3]-l[2],l[5]-l[4]))})}else if(n.cord){const[r]=e(s.cord),a=new Mp;for(let o=1;o<r.length;o++)a.add(new M1(new D(...r[o-1]),new D(...r[o])));n.cord.geometry.dispose(),n.cord.geometry=new Eo(a,r.length*3,.45,6)}else if(n.list){const[r]=e(s.at);n.list.forEach((a,o)=>{a.visible=!!r[o],r[o]&&a.matrix.makeTranslation(...r[o])})}else if(n.geos)n.o.geometry=n.geos[Math.floor(t*n.geos.length)%n.geos.length];else{const[r,a,o]=e(s.at);n.inst.forEach((l,c)=>{l.visible=!!r[c],r[c]&&l.matrix.fromArray(r.length===a.length?r[c].map((h,u)=>h+(a[c][u]-h)*o):r[c])})}}this.dirty=this.shadows=!0}fit(){var a;this.root.updateMatrixWorld(!0);const t=this.cellBox&&this.cell?this.cellBox.clone():new _n;if(!this.cell)for(const o of this.items)(a=o.o)!=null&&a.visible&&!o.side&&(o.o.updateMatrixWorld(!0),o.o.geometry.boundingBox||o.o.geometry.computeBoundingBox(),t.union(o.o.geometry.boundingBox.clone().applyMatrix4(o.o.matrix)));if(t.isEmpty())return;this.box=t;const e=t.getCenter(new D),n=t.getSize(new D),s=n.length()/2;this.floor.scale.set(s*14,s*14,1),this.floor.position.set(e.x,e.y,t.min.z-.2),this.sun.position.set(e.x-s*1.1,e.y-s*1.2,e.z+s*2.4),this.sun.target.position.copy(e);const r=this.sun.shadow.camera;r.left=r.bottom=-s*1.5,r.right=r.top=s*1.5,r.near=s*.3,r.far=s*6,r.updateProjectionMatrix(),this.frame()}frame(){const t=this.under?Math.min(this.h*.5,this.under.offsetHeight+26):0,e=this.under?70:0,n=Math.max(.3,1-(t+e)/this.h);this.cam.setViewOffset(this.w,this.h,0,(t-e)/2,this.w,this.h);const s=this.box,r=s.getCenter(new D),[a,o]=this.turn,l=this.held?this.cam.position.clone().sub(this.ctl.target).normalize():new D(a,o,this.up).normalize(),c=l.clone(),h=new D(0,0,1).cross(c).normalize(),u=c.clone().cross(h),f=Math.tan(this.cam.fov*Math.PI/360)*.9;let p=0;for(let _=0;_<8;_++){const g=new D(_&1?s.max.x:s.min.x,_&2?s.max.y:s.min.y,_&4?s.max.z:s.min.z).sub(r),m=g.dot(c);p=Math.max(p,m+Math.abs(g.dot(h))/(f*this.cam.aspect),m+Math.abs(g.dot(u))/(f*n))}this.ctl.target.copy(r),this.cam.position.copy(r).addScaledVector(l,p),this.cam.near=p/40,this.cam.far=p*12,this.cam.updateProjectionMatrix(),this.ctl.update(),this.dirty=!0}render(t){this.ctl.update(),this.cell&&(this.time=(this.time+t/7)%1,this.cellAt(this.time)),this.dirty&&(this.dirty=!1,this.shadows&&(this.r.shadowMap.needsUpdate=!0,this.shadows=!1),this.r.render(this.scene,this.cam))}}const E1=[{id:"enter",name:"Enter a word",ask:"Turn a word into bars that are in or out"},{id:"weigh",name:"Multiply",ask:"Let an input count for its weight, or not"},{id:"add",name:"Add up",ask:"Collect everything that arrives at one unit"},{id:"decide",name:"Decide",ask:"Enough? Then the next bar counts as 1"},{id:"pick",name:"Pick the word",ask:"Find the word with the highest total"},{id:"remember",name:"Remember",ask:"Bring back an earlier word (attention)"},{id:"chance",name:"Chance",ask:"Make the next poem different"}],Dn={lock:{name:"Locks",color:"#7A5AA6",full:!0,weigh:"pocket",add:"anyblock",decide:"slide",pick:"popout",enter:"card"},click:{name:"Clicks",color:"#1F7A8C",full:!0,weigh:"tooth",add:"star",decide:"cam",pick:"race"},ball:{name:"Balls",color:"#5B6770",full:!0,weigh:"hole",add:"column",decide:"finger",pick:"bail"},water:{name:"Water",color:"#2F7FD0",weigh:"cup",add:"tank",decide:"siphon",pick:"rocker"},force:{name:"Weights",color:"#8A6D3B",weigh:"puck",add:"beam",decide:"tip",pick:"rocker"},travel:{name:"Travel",color:"#3F7D4E",weigh:"step",add:"cord",decide:"magnet",pick:"rocker"}},jt=(i,t,e,n,s,r,a,o,l,c,h,u={})=>({id:i,slot:t,fam:[].concat(e),name:n,how:s,good:r,bad:a,print:o,work:l,build:c,proof:h,...u}),To=[jt("card","enter","lock","Word cards","Teeth on the edge of a card push the bars that are 1. A ridge holds the card down.","Flat, loose parts only","A card per word, printed twice",5,4,5,"fit",{tile:["lock","card"]}),jt("key","enter",["click","ball","water","force","travel"],"Word keys","A flat key with teeth. One edge says “newest word”, the other “word before”.","Flat; quick to change the vocabulary","29 keys to keep in order",5,5,4,"fit",{tile:["key"]}),jt("drum","enter",["click","ball","water","force","travel"],"Word drums","The teeth of all words stand around one roller. Turn it until your word is on top.","Two parts replace 29 keys","Tall print; teeth must be cleaned of strings",4,5,5,"fit",{tile:["drum"]}),jt("pocket","weigh","lock","Pocket shapes","A tooth sits in a pocket. Its shape is the weight: open, blocked at 1, or blocked at 0.","All weights of a layer are one print","Only three weight values",5,4,5,"fit",{tile:["lock","combB"]}),jt("tooth","weigh","click","Teeth on a bar","A 1 is a tooth. Slide the bar and its teeth line up with the wheels, or miss them.","Each input and its weights are one flat part","A bar per input",5,5,4,"physics",{tile:["wheels",1,/^bar/]}),jt("hole","weigh","ball","Holes in a plate","A 1 is a hole that holds one steel ball. A slider opens the row if the input is 1.","One plate per layer; every ball is the same","Needs balls; look for empty holes before you open the gate",5,4,4,"physics",{tile:["balls",1,/^weights/],bought:"steel balls, 4.5 mm"}),jt("step","weigh","travel","Stepped tablet","A feeler sinks onto a step. The height of the step is the weight, so any value is possible.","Real-valued weights","Layer height rounds the value; a feeler per weight",4,3,2,"estimate",{cell:"stepCell",solo:!0}),jt("puck","weigh","force","Pucks on an arm","A puck hung further out pulls harder. The distance is the weight.","Real-valued weights; can also be negative","One loose puck per weight",4,3,1,"estimate",{cell:"beamCell"}),jt("cup","weigh","water","Measuring cups","The size of a cup is the weight. If the input is 1, it is emptied into the tank.","Real-valued weights","A drop stays behind in every cup",3,3,2,"estimate",{cell:"siphonCell",bought:"water"}),jt("anyblock","add","lock","Any block stops it","No adding at all: the bar slides only if every crossing lets it. That is a logical AND.","No error builds up, however many inputs","Cannot count, so the model needs more units",5,4,5,"fit",{tile:["lock","combB"]}),jt("star","add","click","Star wheel","Every tooth it rolls over clicks the wheel on by exactly one step. Rolling back undoes them all.","Exact, all printed, resets itself","Counts to 11, then starts again",4,5,3,"physics",{tile:["wheels",1,/^wheel/]}),jt("column","add","ball","Ball column","Balls roll down a lane and stack up. The height of the stack is the sum.","Exact; a whole layer adds in half a second","Tall machine; the slope must be over 12°",4,5,4,"physics",{tile:["balls",1,/^(register|block)/],bought:"steel balls, 4.5 mm"}),jt("beam","add","force","Balance beam","Every puck adds its pull to the beam.","Adds and decides in one part","Pivot friction hides small differences",4,3,2,"estimate",{cell:"beamCell"}),jt("tank","add","water","Water level","Pour everything into one tank. The level is the sum.","Adds any amounts, in any order","Channels under 5 mm clog with surface tension, so it gets big",2,4,3,"estimate",{cell:"siphonCell",bought:"water"}),jt("cord","add","travel","Cord over pulleys","Each slide takes up twice its travel of cord. The free end moves by the sum.","Full travel for every input, as in the Answering Machine","Cord is not printed; threading takes hours",4,4,1,"estimate",{cell:"cordCell",bought:"fishing line"}),jt("gears","add","travel","Pinions between racks","Each rack moves twice its input, less the rack before.","All printed, no loss of travel","Friction multiplies: about ten inputs at most",3,3,2,"estimate",{cell:"gearCell"}),jt("tree","add","travel","Whiffletree","The middle of a bar moves by the average of its ends. Bars on bars average everything.","Flat and simple","The average shrinks as inputs grow: under ten inputs only",5,2,3,"estimate",{cell:"treeCell"}),jt("slide","decide","lock","The bar itself","A bar that slid counts as 1. Its teeth are the inputs of the next comb.","No extra part","Needs a spring for every bar",5,4,5,"fit",{tile:["lock","combC"]}),jt("cam","decide","click","Notched disc","The edge of the wheel has a notch for “too few”. The next bar slips in, or is stopped.","The threshold is part of the wheel","A different wheel for every threshold",5,5,4,"fit",{tile:["wheels",1,/^wheel/]}),jt("finger","decide","ball","Finger on the stack","The next bar pokes the column at a fixed height and is stopped if a ball stands there.","Forgives 1.5 mm of error in height","One plate of floor heights sets every threshold",5,5,4,"physics",{tile:["balls",1,/^bias/]}),jt("tip","decide","force","Tipping beam","The beam falls to the heavier side and rests on a stop.","Free with the balance beam","Weak push; the next layer needs help",4,3,4,"estimate",{cell:"beamCell"}),jt("siphon","decide","water","Siphon","At the crest the siphon starts and empties the whole tank.","A sharp threshold that resets itself, no moving parts","Leaks at every seam; a slow fill can dribble over",2,4,4,"estimate",{cell:"siphonCell",bought:"water, sealant"}),jt("snap","decide","travel","Snap spring","Two bowed leaves jump to the other side once pushed past the middle.","One print, no assembly","Plastic creeps and tires after some thousand snaps",4,3,5,"estimate",{cell:"snapCell"}),jt("magnet","decide","travel","Magnet latch","Magnets at both ends pull the slide home once it is past the middle.","Never tires; crisp","Four magnets a unit, and each has to go in the right way round",4,4,2,"estimate",{cell:"magnetCell",bought:"disc magnets"}),jt("popout","pick","lock","Bars that slide","Pull the last comb. The words that are allowed next step back from the row.","Shows every good word at once","All of them count the same",5,4,5,"fit",{tile:["lock","combC"]}),jt("race","pick","click","Race to the flag","A plate clicks all word wheels on together. The first pointer to stand up wins.","Exact, and ties are easy to see","A few more strokes per word",4,5,4,"fit",{tile:["wheels",2,/^(finish|fingers)/]}),jt("bail","pick","ball","Falling bar","A bar comes down over all columns and lands on the tallest.","One part, one move","Must stay level across 28 columns",4,4,5,"fit",{tile:["balls",2,/^bail/]}),jt("rocker","pick",["water","force","travel"],"Rocker","Two heights push up the ends of a rocker. It points to the higher one.","Works with any height","One fewer rockers than words, in rounds",4,3,2,"estimate",{cell:"rockerCell"}),jt("slots","remember","any","One compartment per kind","Every word has a kind. Its card goes in the compartment of that kind, on top of the last one.","Attention for free: the newest of each kind is always at hand","Only finds the latest word of a kind",5,5,5,"fit",{tile:["memory"]}),jt("rail","remember",["click","ball","water","force","travel"],"Rail and finder","The poem lies on a rail. A finder slides back and drops into the first card with a hole on its track.","Closest to real attention","A card for every word of the poem",4,4,3,"fit",{tile:["rail"]}),jt("window","remember","any","Nothing","Only the last two words are known.","Nothing to print","The poem forgets who it is about",5,2,5,"physics",{none:!0}),jt("you","chance","any","You choose","When several words tie, take the one you like.","Nothing to print; the poem becomes yours","Not random",5,5,5,"physics",{none:!0}),jt("spinner","chance","any","Spinner","Spin to choose between tied words.","Two parts, fair","One more step",5,5,5,"fit",{cell:"spinnerCell"}),jt("scoop","chance","ball","Scoop of balls","Scatter a few extra balls over the word columns.","A real temperature: more balls, wilder words","Too many balls break the grammar",5,3,5,"fit",{cell:"spoonCell",bought:"steel balls, 4.5 mm"}),jt("galton","chance","any","Peg board","A ball falls through pegs. The compartment it lands in picks the word.","Lovely to watch","Favours the middle",5,4,5,"fit",{cell:"galtonCell",bought:"a steel ball, 4.5 mm"})],Un=Object.fromEntries(To.map(i=>[i.id,i])),Rp=(i,t)=>i.fam.includes("any")||i.fam.includes(t),zn=[{id:"lock",name:"Three combs",line:"Least assembly: four plates and a stack of cards",layers:["lock","lock"],pick:{enter:"card",remember:"slots",chance:"you"}},{id:"click",name:"Star wheels",line:"Counts exactly, everything printed",layers:["click","click"],pick:{enter:"drum",remember:"slots",chance:"spinner"}},{id:"ball",name:"Steel balls",line:"Fastest sum, most fun to watch",layers:["ball","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}},{id:"mixed",name:"Mixed",line:"Star wheels think, balls vote",layers:["click","ball"],pick:{enter:"drum",remember:"slots",chance:"scoop"}}],js={star:(i,t,e)=>e>.45?.25*Math.sqrt(i)*(e-.4)*8:0,column:(i,t,e)=>.012*Math.sqrt(i),anyblock:()=>0,beam:(i,t,e)=>Math.hypot(.03*Math.sqrt(i),.29*.3*1.8/40*(i+10)*(1+e*4)),tank:i=>.05*Math.sqrt(i),cord:(i,t,e)=>Math.hypot(Math.sqrt(t)*.58*e/9.5,.004*i),gears:(i,t,e)=>Math.sqrt(2*t)*.29*(e+.1)*2/9.5*(1+t/25),tree:(i,t,e)=>.29*e*1.4/(4.75/t)},Pp=i=>{if(i<1e-6)return 0;const t=.5/i/Math.SQRT2,e=1/(1+.3275911*t);return((((1.061405429*e-1.453152027)*e+1.421413741)*e-.284496736)*e+.254829592)*e*Math.exp(-t*t)},w1=(i,t)=>{for(let e=2;e<=400;e++)if(Pp(js[i](e/2,e,t))>.001)return e-1;return 400},Ao=i=>{let t=i>>>0||1;return()=>{t|=0,t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}};class T1{constructor(t){this.m=t,this.V=t.vocab.length,this.H=t.H,this.stop=t.vocab.indexOf(".")}recall(t){const e=this.m.Q[t.at(-1)];if(e<this.m.C){for(let n=t.length-2;n>=1;n--)if(this.m.K[t[n]]===e)return n}return-1}step(t,{sprinkle:e=0,miss:n=0,rng:s=Math.random}={}){const{m:r,V:a,H:o}=this,[l,c,h]=r.E,u=this.recall(t),f=u<0?a:t[u],p=t.at(-1),_=t.length>1?t.at(-2):a,g=(H,y,w)=>{const N=new Array(w).fill(0);return H.forEach((W,Q)=>{if(y[Q])for(let L=0;L<w;L++)W[L]&&!(n&&s()<n)&&N[L]++}),N},m=[...l[p],...c[_],...h[f]],d=g(r.W1,m,o),M=[...d.map((H,y)=>H>=r.th[y]?1:0),...h[f]],v=g(r.W2,M,a),b=new Array(a).fill(0);for(let H=0;H<e;H++)b[Math.floor(s()*a)]++;const R=v.map((H,y)=>H+r.c[y]+b[y]),T=Math.max(...R),C=R.flatMap((H,y)=>H===T?[y]:[]);return{cur:p,prev:_,rec:f,at:u,x:m,z:d,y:M,balls:v,extra:b,L:R,word:C[Math.floor(s()*C.length)],tie:C}}write(t={},e=24){const n=[this.V],s=[];for(;n.length<=e;){const r=this.step(n,t);if(s.push(r),n.push(r.word),r.word===this.stop)break}return{ctx:n,steps:s,words:n.slice(1).map(r=>this.m.vocab[r])}}}class Lp extends T1{bits(t){const e=this.recall(t),n=e<0?this.V:t[e],s=t.at(-1),r=t.length>1?t.at(-2):this.V;return{at:e,rec:n,cur:s,prev:r,x:[...this.m.E[s],...this.m.E[r],...this.m.E[n]]}}step(t,{rng:e=Math.random}={}){const{m:n}=this,s=this.bits(t),r=(c,h)=>c===1?h:c===2?!h:!1,a=Array.from({length:n.H},(c,h)=>s.x.some((u,f)=>r(n.W1[f][h],u))?0:1),o=n.vocab.map((c,h)=>a.some((u,f)=>r(n.W2[f][h],u))?0:1),l=o.flatMap((c,h)=>c?[h]:[]);return{...s,y:a,free:o,tie:l,word:l.length?l[Math.floor(e()*l.length)]:this.stop}}}const b0=i=>Math.sqrt(-2*Math.log(1-i()))*Math.cos(2*Math.PI*i()),lr=i=>new(i.kind==="lock"?Lp:T1)(i);function A1(i,t,e,n,s){const r=e.remember==="window",a=i.recall;r&&(i.recall=()=>-1);let o=i.step(t,{rng:s,sprinkle:e.chance==="scoop"?3:0});if(r&&(i.recall=a),i.m.kind==="lock")return o;const l=js[e.add1],c=js[e.add2],h=i.m,u=h.W1.length,f=h.W2.length,p=o.z.map(R=>R+b0(s)*l(R,u,n)),_=[...p.map((R,T)=>R>h.th[T]-.5?1:0),...h.E[2][o.rec]],g=h.c.map((R,T)=>_.reduce((C,H,y)=>C+H*h.W2[y][T],0)),m=g.map((R,T)=>R+h.c[T]+o.extra[T]+b0(s)*c(R,f,n)),d=m.some(R=>Math.abs(R-Math.round(R))>.2),M=Math.max(...m),v=d?.15:.3,b=m.flatMap((R,T)=>R>M-v?[T]:[]);return{...o,y:_,balls:g,L:m.map(Math.round),tie:b,word:b[Math.floor(s()*b.length)]}}function Dp(i,t,e,n=160){const s=lr(i),r=Ao(21);let a=0,o=0,l=0;const c=new Set;for(let h=0;h<n;h++){const u=[s.V];let f=!0;for(;u.length<26;){const p=A1(s,u,t,e,r),_=s.step(u,{rng:()=>0}).tie;if(a++,_.includes(p.word)?o++:f=!1,u.push(p.word),p.word===s.stop)break}f&&(l++,c.add(u.join()))}return{words:o/a,poems:l/n,distinct:c.size/n}}const ze={pitch:7.3,bar:5.9,h:3.6,gap:.3,stroke:2.8,pull:3.6,tooth:1.3,slack:.25,play:.25,over:.1,back:.45,toothH:1.8,pocket:2.2,leaf:.5,springH:2,legs:12,legPitch:1.7,floor:2,bevel:.4,home:.25,bed:256};function Up(i,t){const e=i.stroke,n=i.tooth/2+i.slack,s=e/2+n+i.over,r=-e-i.tooth/2-i.over,a=n+i.back;return[[-n,a,-s,s],[r,a,t===2?0:-s,t===1?0:s]]}const Np=i=>i.kind==="lock";function Ip(i){var s,r,a;const t=[],e=(s=i==null?void 0:i.vocab)==null?void 0:s.length,n=(o,l,c,h,u)=>{(!Array.isArray(o)||o.length!==l||o.some(f=>f.length!==c||f.some(p=>!Number.isInteger(p)||p<0||p>h)))&&t.push(`${u} must be ${l} rows of ${c} whole numbers from 0 to ${h}`)};if(!e)return["vocab must be a list of words"];if(i.vocab.includes(".")||t.push('vocab needs "." to end a poem'),i.H>0||t.push("H must be the number of hidden units"),(!Array.isArray(i.K)||i.K.length<e||!Array.isArray(i.Q)||i.Q.length!==e+1)&&t.push("K (kind of each word) and Q (kind each word asks for, one extra for START) are missing"),t.length)return t;if(Np(i))n(i.E,e+1,i.e,1,"E"),n(i.W1,3*i.e,i.H,2,"W1"),n(i.W2,i.H,e,2,"W2");else{if(!Array.isArray(i.e)||i.e.length!==3)return["e must be three code lengths"];i.e.forEach((l,c)=>{var h;return n((h=i.E)==null?void 0:h[c],e+1,l,1,`E[${c}]`)});const o=i.e[0]+i.e[1]+i.e[2];n(i.W1,o,i.H,1,"W1"),n(i.W2,i.H+i.e[2],e,1,"W2"),((r=i.th)==null?void 0:r.length)!==i.H&&t.push("th needs one threshold for each hidden unit"),((a=i.c)==null?void 0:a.length)!==e&&t.push("c needs one bias for each word")}return t}const Op="starter",Fp=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],Bp=12,kp=[7,7,6],zp=4,Hp=[[[0,1,1,0,0,1,1],[1,1,1,0,1,1,1],[1,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,1,0,1,0,1],[0,1,0,1,0,0,1],[1,0,1,1,0,0,1],[0,0,1,1,0,1,1],[0,1,0,0,1,0,1],[1,1,0,0,0,0,1],[0,0,1,1,0,1,1],[1,0,1,0,1,0,0],[1,0,1,0,0,0,1],[1,1,0,0,0,0,0],[1,0,1,0,0,1,0],[1,0,0,1,0,0,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,0,1,1],[1,0,0,1,1,0,1],[1,0,0,1,1,1,1],[1,0,0,1,1,0,1],[0,1,1,0,0,0,0],[0,1,0,1,1,0,0],[1,1,1,0,0,0,1],[1,0,0,1,1,0,0],[1,1,0,0,1,0,0],[1,1,0,0,1,0,1],[1,1,1,1,1,0,0]],[[0,1,0,0,1,0,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,1,0,0,1,0,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,1,1],[0,0,0,0,1,0,1],[1,0,0,1,1,0,1],[1,0,0,0,1,1,0],[1,1,0,0,1,0,1],[0,1,1,1,0,1,1],[1,1,1,1,0,0,0],[0,1,0,1,0,1,1],[1,1,0,1,0,1,0],[0,0,1,0,0,0,0],[0,0,1,1,0,0,0],[0,0,1,1,0,0,0],[0,0,1,0,0,0,0],[0,1,1,0,0,1,1],[0,1,1,1,0,0,0],[0,1,0,1,0,1,0],[1,1,0,1,0,1,0],[1,0,1,1,0,0,0],[0,1,0,0,0,1,0],[1,1,0,1,1,0,0],[1,1,0,0,0,0,0],[1,0,0,1,0,1,1],[0,0,0,0,0,1,1]],[[1,1,1,0,1,1],[0,1,1,1,0,1],[0,1,0,0,1,1],[0,0,0,1,1,0],[1,0,0,1,0,1],[1,0,1,0,1,0],[0,1,0,0,1,0],[1,1,0,1,0,0],[0,1,0,1,1,0],[0,1,1,0,0,0],[0,0,0,0,1,1],[1,1,0,1,1,1],[0,0,0,0,1,0],[0,0,0,0,0,0],[1,1,0,0,0,0],[0,0,0,0,0,1],[0,1,0,1,1,0],[0,0,0,0,0,0],[0,0,0,0,0,0],[0,0,1,0,1,0],[0,1,0,1,1,0],[0,0,0,1,0,0],[1,1,0,1,0,1],[1,0,1,0,0,0],[0,1,0,0,1,0],[1,0,1,0,1,1],[0,0,0,1,1,1],[1,0,1,1,0,1],[0,0,0,0,0,0]]],Gp=[[0,0,1,1,0,0,0,0,1,0,0,1],[1,1,1,1,0,0,1,1,0,1,0,1],[1,0,0,0,1,0,1,1,1,0,0,0],[0,0,0,1,0,1,0,0,0,1,1,0],[0,0,1,0,0,0,0,0,1,1,1,1],[0,0,1,0,0,1,0,0,0,1,0,0],[0,0,1,0,1,0,1,0,0,1,0,0],[0,1,0,0,1,1,0,0,0,0,0,0],[1,1,0,1,0,0,0,1,1,1,1,0],[1,0,0,0,0,1,1,0,0,1,1,1],[1,1,0,0,1,1,1,1,0,1,0,0],[0,0,1,1,1,1,1,0,1,1,0,0],[1,1,0,0,0,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,1,0],[0,0,1,0,1,1,0,0,0,1,1,1],[1,1,0,0,1,1,0,0,0,0,1,0],[1,1,0,1,0,0,0,0,0,1,1,0],[1,1,0,0,1,1,1,0,0,0,0,0],[0,1,0,1,1,0,1,0,0,0,0,0],[0,1,0,0,0,1,0,0,0,1,0,1]],Vp=[4,3,3,3,2,3,4,3,2,5,3,3],Wp=[[0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,1,0,1,1,0,0],[1,1,1,1,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1,1,0,1,1,0,1,0,0,1],[0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,1,1,1,1,1],[0,1,1,1,0,1,1,1,1,1,1,1,0,0,0,1,1,0,0,0,0,0,1,0,0,1,1,1],[1,1,0,0,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,1,1,1,1],[1,0,1,0,1,0,0,0,1,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,0,1,1],[0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,0,0,1,1,0,1],[1,1,1,1,1,1,0,1,0,0,0,1,1,0,0,1,1,1,1,0,0,0,1,0,1,1,0,1],[0,0,1,1,1,1,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,1,1,0,0,1,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,1,1],[1,1,0,0,0,1,1,1,1,1,1,0,0,1,1,1,1,1,1,0,0,0,1,0,1,0,1,0],[0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0],[1,0,0,1,1,1,1,0,0,1,1,0,1,0,0,1,0,0,0,1,1,1,1,1,1,0,0,1],[1,0,0,0,0,0,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,1,0,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,1,1,1,0],[0,1,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,1,0,1],[0,0,1,1,0,1,1,0,1,0,1,0,1,1,0,1,1,0,0,0,1,0,0,0,1,0,0,1],[0,1,1,0,1,0,0,1,0,0,1,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,0,1]],Xp=[3,2,2,2,1,2,2,3,2,2,2,3,3,4,4,0,0,1,0,2,3,2,1,4,0,2,2,0],$p=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],qp=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],Yp=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],Co={lang:Op,vocab:Fp,H:Bp,e:kp,C:zp,E:Hp,W1:Gp,th:Vp,W2:Wp,c:Xp,K:$p,Q:qp,contexts:Yp},jp="lock",Kp="starter",Zp=["crow","frog","fox","moth","ghost","cat","moon","rain","snow","star","wind","gray","pale","small","lost","sleeps","sings","waits","calls","falls","fades","burns","the","no","dreams","of","—","."],Jp=10,Qp=7,tm=4,em=[0,2,2,2,2,2,1,3,1,1,1,0,2,1,2,3,3,1,1,0,0,0,0,3,2,3,3,0,1],nm=[4,4,4,1,1,1,4,4,4,4,4,4,4,4,4,3,3,3,3,4,4,4,2,1,4,1,4,4,4],im=[[1,1,0,0,1,0,1],[0,0,0,0,1,1,1],[1,1,1,1,1,0,1],[1,1,0,0,0,0,1],[1,1,0,1,1,1,1],[1,0,1,0,0,1,1],[0,0,1,0,1,1,1],[0,1,0,1,0,1,1],[0,0,0,0,0,0,1],[0,0,1,1,0,0,1],[0,0,0,0,0,1,1],[0,0,0,0,1,1,0],[0,0,1,1,1,0,0],[0,0,0,1,1,1,0],[1,0,0,0,1,0,0],[1,0,1,0,0,1,0],[1,1,1,0,0,1,0],[0,0,0,1,1,1,0],[0,0,0,1,1,1,0],[0,1,0,0,0,0,0],[0,0,1,0,1,0,0],[0,0,1,1,1,0,0],[0,1,1,0,1,1,0],[1,1,0,0,0,0,0],[1,1,0,1,1,1,0],[0,0,1,0,0,0,0],[1,1,1,0,1,1,0],[0,0,1,0,1,0,1],[1,0,0,1,1,1,0]],sm=[[1,0,1,2,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[2,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,1,0,0,0],[0,0,0,2,0,0,0,0,0,2],[0,0,0,0,0,0,0,2,0,0],[0,2,0,0,0,0,1,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,2,0,0,0],[0,0,0,0,1,1,1,1,0,1],[0,0,0,0,0,0,0,0,0,0],[0,0,1,0,0,0,0,1,0,0],[1,0,0,0,0,0,0,0,1,0],[0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,0,0,0,2,0],[0,0,0,0,0,0,1,0,0,0]],rm=[[0,0,1,0,0,1,1,0,0,1,0,0,2,0,0,1,0,0,1,0,0,2,0,0,0,0,0,0],[0,0,1,0,0,1,1,0,1,1,1,0,0,0,0,2,2,2,2,0,0,0,1,0,2,0,0,1],[0,0,1,1,0,0,0,0,1,1,0,0,0,2,2,0,0,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,0,0,0,0,2,1,0],[0,1,0,1,0,0,1,0,1,0,1,2,0,0,0,0,0,0,0,2,2,2,0,1,0,0,1,1],[2,2,2,0,0,2,2,0,2,2,2,1,1,1,1,0,0,0,0,1,0,0,1,1,2,0,1,1],[2,0,0,1,0,0,0,2,0,0,0,2,2,2,2,0,0,0,0,0,0,0,1,2,1,0,0,0],[0,2,0,0,1,2,0,0,0,0,0,0,0,0,0,0,2,0,0,0,2,0,0,0,0,1,0,0],[0,2,0,0,2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,1,1,0,2,0,0,2,1],[2,0,2,2,2,0,1,1,1,1,1,0,2,0,0,0,0,0,2,1,0,0,2,0,0,1,0,0]],om=[[[28,28,28],[22]],[[22,28,28],[11,12,13,14]],[[14,22,28],[0,2,4]],[[4,14,28],[16,17,18]],[[17,4,28],[26]],[[26,17,28],[23]],[[23,26,17],[6,7,8,9,10]],[[9,23,28],[19,21]],[[19,9,28],[26]],[[26,19,28],[22]],[[22,26,4],[4]],[[4,22,9],[16,17,18,24]],[[24,4,28],[25]],[[25,24,9],[9]],[[9,25,28],[27]],[[11,22,28],[0,1,5]],[[5,11,28],[15,16,17]],[[17,5,28],[26]],[[8,23,28],[19]],[[19,8,28],[26]],[[22,26,5],[5]],[[5,22,8],[15,16,17,24]],[[24,5,28],[25]],[[25,24,8],[8]],[[8,25,28],[27]],[[0,11,28],[17,18]],[[18,0,28],[26]],[[26,18,28],[23]],[[23,26,18],[6,7,8,9,10]],[[10,23,28],[19,20]],[[20,10,28],[26]],[[26,20,28],[22]],[[22,26,28],[0]],[[0,22,28],[17,18,24]],[[17,0,26],[27]],[[13,22,28],[1,2,3,5]],[[3,13,13],[15,17]],[[17,3,28],[26]],[[21,9,28],[26]],[[26,21,28],[22]],[[22,26,3],[3]],[[3,22,9],[15,17,24]],[[24,3,28],[25]],[[12,22,28],[3,4]],[[3,12,28],[15,17]],[[7,23,28],[19,20]],[[19,7,28],[26]],[[3,22,17],[15,17,24]],[[25,24,17],[7]],[[7,25,28],[27]],[[2,14,28],[17,18]],[[17,2,28],[26]],[[22,26,2],[2]],[[2,22,28],[17,18,24]],[[24,2,28],[25]],[[25,24,10],[10]],[[10,25,28],[27]],[[5,13,13],[15,16,17]],[[15,5,28],[26]],[[26,15,28],[23]],[[23,26,13],[6,7,8,9,10]],[[5,22,10],[15,16,17,24]],[[2,13,28],[17,18]],[[0,14,28],[17,18]],[[17,0,28],[26]],[[6,23,28],[20,21]],[[20,6,28],[26]],[[22,26,14],[0]],[[18,0,26],[27]],[[1,11,28],[15,16,18]],[[16,1,28],[26]],[[26,16,28],[23]],[[23,26,28],[6,7,8,9,10]],[[22,26,1],[1]],[[1,22,28],[15,16,18,24]],[[24,1,28],[25]],[[18,1,28],[26]],[[21,6,28],[26]],[[25,24,6],[6]],[[6,25,28],[27]],[[15,1,28],[26]],[[15,3,28],[26]],[[3,22,10],[15,17,24]],[[17,3,26],[27]],[[3,22,6],[15,17,24]],[[4,12,28],[16,17,18]],[[16,4,28],[26]],[[17,4,26],[27]],[[20,7,28],[26]],[[5,22,28],[15,16,17,24]],[[25,24,28],[7]],[[1,13,28],[15,16,18]],[[15,1,26],[27]],[[19,10,28],[26]],[[4,22,8],[16,17,18,24]],[[16,4,26],[27]],[[3,22,8],[15,17,24]],[[4,22,6],[16,17,18,24]],[[18,4,26],[27]],[[17,5,26],[27]],[[24,0,28],[25]],[[15,3,26],[27]],[[18,2,28],[26]],[[18,2,26],[27]],[[18,4,28],[26]],[[4,22,10],[16,17,18,24]],[[25,24,13],[7]],[[16,1,26],[27]],[[4,22,17],[16,17,18,24]],[[25,24,18],[7]],[[16,5,28],[26]],[[16,5,26],[27]],[[17,2,26],[27]],[[18,1,26],[27]],[[5,22,17],[15,16,17,24]],[[5,22,6],[15,16,17,24]],[[4,22,28],[16,17,18,24]],[[5,22,13],[15,16,17,24]],[[5,22,9],[15,16,17,24]],[[3,22,13],[15,17,24]],[[3,22,28],[15,17,24]],[[15,5,26],[27]],[[4,22,18],[16,17,18,24]]],Ro={kind:jp,lang:Kp,vocab:Zp,H:Jp,e:Qp,C:tm,K:em,Q:nm,E:im,W1:sm,W2:rm,contexts:om},am=[6.746,4.806,1.835,1.216,.749,.749,4.241,.853,2.873,.477,1.41,1.528,2.542,1.216,1.216,1.516,1.922,1.922,4.734,1.753,1.102,.812,1.655,1.582,3.021,.892,1.346,1.335,3.7,2.278,.584,1.695,1.049,1.402,1.82,1.132,.958,1.312,1.041,1.731,1.393,1.241,1.795,2.916,2.203,2.203,1.632,1.926,1.926,1.789,1.363,.934,1.565,1.652,1.641,2.031,.981,2.165,2.165,1.78,1.506,.831,1.21,4.111,1.142,3.141,1.886,2.063,.444,1.841,1.197,1.511,1.511,3.258,1.063,2.215,.84,.408,1.204,.729,1.377,.958,1.689,.812,1.112,1.329,1.783,2.338,2.338,.289,1.306,.798,1.46,1.462,.831,1.363,1.407,2.522,2.522,1.86,1.457,1.457,1.115,1.197,1.197,1.473,1.742,1.866,2.083,2.083,1.57,.675,1.349,1.426,1.808,2.564,.453,1.835,1.455,1.045,1.776,1.3,1.312,2.337,.261,1.295,.749,1.139,1.172,.275,1.81,1.194,.871,.628,.849,1.377,1.332,1.194,1.194,1.833,1.452,1.62,1.62,1.61,1.219,1.188,.697,1.613,1.268,1.268,1.78,1.256,.858,1.657,1.596,2.573,.95,2.33,.812,1.733,1.045,.875,1.704,1.538,.359,1.57,.875,.326,1.746,1.262,1.358,1.639,1.204,1.768,1.785,.958,.993,1.639,1.47,1.03,.515,1.088,.905,1.213,1.204,.515,1.814,1.142,1.155,1.155,1.155,.359,1.332,.769,1.695,1.711,.84,1.023,1.295,1.253,1.47,1.312,1.823,2.222,2.222,1.673,1.872,1.872,.485,1.498,.875,.195,1.338,1.253,1.253,1.363,1.428,1.428,.686,.686,.597,1.68,1.139,.892,1.241,1.61,1.511,.84,1.412,1.82,.469,1.797,1.473,.389,.88,1.292,.469,1.142,.946,.739,1.496,1.541,.875,.954,.427,1.431,1.102,1.835,1.818,.871,.844,.744,1.533,1.48,.764,1.324,.723,.275,1.168,1.802,1.001,.862,1.159,.812,1.582,.551,.88,.918,1.241,.985,1.312,.578,.302,.564,1.418,1.034,.88,.408,.515,.23,.866,.88,1.259,1.059,.84,.798,.88,.261,.444,.453,.922,.723,.95,.38,1.056,.603,.564,1.056,1.056,.897,.485,.954,1.28,1.28,1.326,1.326,.68,.793,.769,.551,1.503,.954,.966,.38,.669,.669,.544,.844,.901,1.122,.289,.669,.858,.399,1.056,.985,.793,.584,.314,.93,.337,.897,.399,.918,.974,.418,.603,.444,1.088,.337,1.283,.477,.289,.508,.469,.337,.469,.723,.469,.485,.359,.537,.901,.64,.749,.523,.871,.23,.508,.634,.23,.337,1.197,1.188,.564,.93,.261,.789,.261,.544,.174,.774,.389,.369,.314,.5,.628,.485,.444,.616,.213,.23,.389,.408,.261,.261,.485,.571,.435,1.027,.469,.551,1.012,.337,.418,.326,.302,.408,.195,.95,.544,.213,.314,.461,.584,.261,.261,.246,.348,.38,.551,.23,.275,.337,.213,.261,.314,.348,.359,.302,.493,.246,.723,.326,.195,.195,.435,.469,.275,.123,.408,.246,.337,.326,.302,.151,.53,.275,.359,.5,.515,.359,.151,.289,.174,.174,.337,.348,.389,.461,.314,.246,.195,.289,.213,.246,.461,.246,.174,.348,.289,.337,.289,.289,.261,.289,.314,.174,.389,.289,.275,.289,.302,.348,.261,.195,.213,.246,.195,.174,.23,.23,.289,.174,.246,.213,.174,.23,.174,.123,.174,.213,.246,.151,.195,.151,.123,.151,.123],lm="bard",cm=["crow","frog","fox","moth","child","ghost","monk","cat","owl","moon","wind","snow","rain","fire","star","bell","mist","leaf","hill","sea","road","field","roof","pond","temple","gray","pale","small","quiet","last","white","lost","sleeps","sings","waits","listens","calls","wanders","falls","burns","fades","drifts","rises","turns","rings","the","a","no","over","under","in","dreams","of",",","—","."],hm=46,um=[9,9,10],dm=4,fm=[[[0,0,1,0,1,1,1,0,0],[1,1,1,0,0,1,0,0,1],[0,1,1,0,1,1,1,1,0],[1,1,0,0,0,1,1,0,1],[1,1,1,1,0,1,0,0,0],[1,0,1,0,1,1,1,0,0],[0,1,1,1,1,1,0,0,1],[1,1,1,0,1,1,0,0,0],[0,0,1,0,1,1,0,0,0],[0,0,1,1,0,1,0,1,1],[0,0,0,1,1,0,1,1,1],[0,0,1,1,0,0,1,1,1],[0,0,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,1],[0,1,0,0,0,1,1,1,1],[1,0,1,0,0,0,0,1,1],[0,1,1,0,1,0,0,1,1],[1,0,0,0,1,0,1,1,1],[1,1,0,1,0,0,1,0,1],[0,1,0,1,1,0,1,0,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,1,0,0,1,0],[1,1,0,1,0,0,1,0,1],[1,1,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0],[1,1,0,1,0,0,0,1,0],[0,1,0,1,0,1,0,0,0],[0,0,0,0,1,1,1,1,0],[0,0,1,0,0,0,1,1,0],[0,1,1,1,0,0,0,0,0],[1,0,0,1,0,1,1,0,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[0,0,0,0,1,0,0,1,1],[1,1,0,0,0,0,0,1,1],[0,1,0,0,0,1,0,1,0],[1,1,1,0,0,0,0,1,0],[1,0,1,1,0,0,0,1,1],[0,1,1,0,0,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,1,1,0,1,0,0,0,1],[0,0,0,1,0,0,0,0,0],[1,0,1,0,0,0,0,0,0],[0,0,1,1,0,0,0,0,0],[1,0,1,1,0,0,1,0,0],[1,1,0,1,0,0,1,0,0],[0,1,0,1,0,0,1,1,0],[0,1,1,0,0,1,1,1,0],[0,0,0,0,0,0,0,0,0],[1,0,0,0,0,0,0,1,1],[1,0,0,1,1,0,1,1,0],[1,1,0,1,1,0,1,1,1],[1,1,0,1,1,0,0,1,0]],[[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[1,0,0,0,1,0,0,1,0],[0,0,1,1,1,1,0,1,1],[0,1,0,0,1,0,1,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,1,1,1,0,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[0,0,0,1,1,1,0,1,1],[0,0,0,0,1,1,0,1,1],[1,1,1,0,0,1,0,0,1],[1,1,0,0,1,1,1,0,0],[0,1,1,0,1,1,1,1,1],[1,0,1,1,0,1,0,0,0],[1,0,1,0,0,1,1,1,0],[1,1,0,0,1,1,0,1,1],[0,1,1,1,0,1,0,1,1],[0,0,0,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,1,0,1,0,0,0],[0,0,0,0,0,1,1,0,0],[0,0,0,1,1,1,0,1,0],[0,0,0,0,0,1,1,0,1],[1,0,0,1,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,1,0],[0,1,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,0,0],[0,1,1,0,0,0,1,0,0],[1,0,1,0,0,1,0,0,1],[1,1,1,0,0,0,0,1,0],[0,0,1,1,0,1,0,0,0],[1,0,0,0,0,1,1,0,1],[1,0,0,1,0,1,0,1,1],[0,0,1,1,0,1,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,1,0],[0,0,1,0,1,0,0,0,1],[1,0,0,0,1,0,0,1,1],[0,0,0,1,1,1,0,0,1],[0,1,1,1,0,1,0,1,0],[1,1,0,1,1,0,0,0,0],[1,0,1,1,0,1,1,0,0],[0,1,0,1,0,0,1,1,0],[0,0,1,0,1,0,1,1,0],[0,1,1,0,0,0,0,1,0]],[[0,0,1,1,0,0,0,0,0,0],[0,0,0,1,1,0,1,0,0,0],[1,0,1,1,0,0,0,0,0,0],[0,0,0,0,0,0,1,1,1,0],[1,0,0,0,1,0,0,0,0,1],[0,0,1,0,0,1,0,0,1,1],[0,0,1,0,0,1,0,1,0,0],[1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,0,0],[0,0,1,1,0,1,0,0,0,1],[0,1,0,1,1,0,0,0,0,0],[0,0,1,0,1,0,1,1,1,0],[1,1,1,0,0,0,1,0,0,0],[1,0,1,0,0,0,1,0,1,0],[1,0,0,0,0,0,0,1,0,1],[0,1,0,1,0,0,1,1,0,0],[1,0,1,0,1,1,0,0,0,0],[1,0,1,0,0,0,0,1,1,0],[1,0,0,0,0,1,1,0,0,1],[0,0,1,1,0,1,1,0,0,1],[0,0,0,1,0,0,0,1,1,0],[0,1,1,0,0,1,1,1,0,1],[0,0,1,0,0,0,0,1,1,0],[1,0,0,1,0,0,0,1,0,0],[0,0,1,1,0,1,0,0,1,1],[1,1,0,0,0,0,0,0,0,0],[1,0,1,1,0,1,0,0,1,0],[1,1,0,0,0,0,0,0,0,0],[0,0,1,0,1,0,0,1,0,1],[0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,0,0,0,0],[0,0,0,1,0,1,1,0,1,1],[0,1,0,0,0,0,1,1,1,1],[0,0,1,1,0,1,0,1,0,1],[1,0,1,0,0,0,0,0,0,1],[1,0,1,1,1,0,1,0,0,1],[0,0,1,1,0,1,1,1,1,1],[1,0,1,0,0,0,1,0,0,0],[1,0,0,0,1,0,0,1,1,0],[0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,0,0,1],[0,0,1,0,1,1,0,0,0,0],[1,1,1,1,1,0,0,1,1,1],[0,0,0,0,1,1,0,0,1,0],[0,0,0,1,0,0,0,0,0,1],[0,0,0,1,0,0,0,0,0,1],[0,0,1,0,0,1,1,1,1,1],[0,1,0,1,0,0,1,0,0,0],[1,0,0,0,1,0,0,0,0,1],[1,1,0,1,1,0,0,0,1,0],[1,0,1,0,0,1,0,1,0,0],[1,1,1,1,1,1,0,0,1,0],[0,1,0,1,0,0,1,0,0,0],[0,1,0,0,0,0,1,1,1,0],[0,0,0,0,1,0,0,0,1,0],[0,0,0,0,0,0,0,0,0,0]]],pm=[[1,1,0,1,0,0,1,0,1,0,0,1,0,0,0,1,1,0,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,1,0,1,0,1,1],[1,1,0,1,0,0,0,1,1,0,1,1,0,1,0,1,1,1,0,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,1,1],[1,0,0,1,1,0,0,1,1,1,0,1,0,0,1,0,1,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,1,1,1,0,1,0,0,1,0,0,0,0,1,0],[1,1,0,1,0,1,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,0,1,0,0,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0],[1,1,1,0,0,0,0,1,1,0,0,1,0,1,1,1,1,1,0,0,1,1,1,1,0,1,0,0,0,0,1,0,1,1,0,1,1,0,1,0,0,0,1,1,0,0],[1,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,1,1,0,0,1,0,0,0,1,0,1],[1,0,1,1,0,0,0,0,0,1,1,0,1,0,0,1,1,0,0,1,1,0,1,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1],[1,1,1,0,1,0,1,0,0,0,0,0,0,1,1,1,0,1,1,0,0,1,1,1,1,1,0,1,0,0,1,0,0,0,0,1,0,0,1,0,0,1,1,0,1,1],[0,1,0,0,1,0,1,0,0,0,0,0,0,0,1,0,0,0,1,0,0,1,0,0,0,1,0,1,0,0,0,1,0,0,0,1,1,1,1,0,1,0,0,0,1,1],[0,1,0,0,1,1,1,1,0,1,0,0,1,1,0,1,0,1,1,0,1,1,0,0,0,1,1,1,0,0,1,0,1,1,1,0,1,0,1,1,0,0,1,0,0,1],[0,1,0,1,1,0,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,1,1,1,1,0,0,1,0,1,0,0,0,0,1],[0,0,0,0,0,1,1,0,0,1,0,0,1,0,0,0,0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,1,1,0,0],[0,1,0,1,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,0,1,0,1,1,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,1,0,1,1,0,1,0,0,1,1,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,1],[0,0,0,0,0,1,1,1,0,1,0,1,1,1,0,1,0,1,0,1,0,0,1,0,0,0,1,1,0,0,0,0,1,1,1,0,1,1,1,0,0,0,0,1,0,0],[0,1,0,1,0,0,0,0,1,1,1,0,0,1,1,0,0,0,0,0,0,1,1,1,0,0,1,0,1,1,1,1,0,0,0,1,1,1,0,1,0,1,0,1,0,0],[0,0,0,0,1,1,0,0,0,1,1,0,0,1,1,0,0,0,1,0,0,0,1,0,1,0,0,0,1,1,0,0,0,0,1,0,0,0,1,1,0,1,1,0,0,0],[1,0,1,0,1,1,0,0,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,0,1,0,0,1,1,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0],[0,0,0,0,0,0,0,0,1,1,1,0,1,0,0,0,1,0,0,0,1,1,0,1,0,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0],[1,0,0,1,0,1,0,1,0,1,1,1,0,0,0,1,0,1,0,0,1,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,1,1,0,0],[0,0,0,1,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0,1,0,1,1,0,1,0,0,0,0,0,1,0,1,0,0,0,0,0,0,1,1,1,0,0,0,1],[0,1,0,0,1,0,0,1,1,1,0,0,1,0,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,1],[0,1,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,1,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,0,0,1,0,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,0,1,1,0,0,1,1,0,0,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0],[0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,1,1,0,0,1,0,0,0,0,0,0,0,1,0,1,0,0,0],[1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,0,0,0,1,0,1,1,0,0,1,1]],mm=[4,7,2,5,4,4,4,4,4,8,4,5,3,5,3,4,3,5,3,3,121,5,43,3,5,4,4,12,4,4,4,3,4,4,4,4,4,4,6,5,3,4,5,3,3,5],gm=[[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,1,1,0,1,0,1,1,1,1,1,1,0,0,0,1,1,1,1,1,0],[0,1,0,1,1,1,0,0,0,1,1,0,1,0,1,0,1,0,1,1,1,0,0,0,1,1,0,1,1,0,1,1,1,0,0,0,0,1,0,0,1,1,1,0,0,1,1,1,1,0,1,1,0,0,1,1],[1,0,1,0,0,0,1,0,0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,0,0,0,1,1,1,1],[1,0,1,1,0,1,1,1,1,0,1,0,1,1,1,1,0,1,1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,1,1,0,0,1,1,0,0,1,0,0,0,1,1,1,0,1,0,1,0,0,1,1],[0,0,1,0,0,0,1,0,0,1,1,0,0,0,1,1,1,1,1,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,1,0,1,0,1,1,1,1],[0,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,1,0,1,1,0,1,1],[1,1,0,1,1,1,0,1,1,1,1,0,0,1,1,1,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,0,1,1],[0,1,0,0,0,0,0,0,0,1,0,0,1,0,1,1,1,1,0,0,0,0,0,0,1,1,1,0,0,0,0,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,0,0,0],[0,1,0,0,0,1,1,0,0,0,0,1,0,1,1,0,0,0,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,1,0,1,0,1,0,1,0,0,1,0,0,1,1,1,1,1,1,1,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0,1,1,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,1,1,0,0,1,0,1,0,1,1,1,1,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0],[0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,0,1,0,0,1,1,1,0,0,0,0,1],[0,0,0,0,0,0,1,0,1,1,0,1,1,0,1,1,0,1,1,0,1,0,0,0,0,0,0,1,0,0,0,0,0,1,1,1,0,1,0,0,0,0,1,1,0,1,1,1,1,0,0,1,0,0,0,0],[1,1,1,1,1,1,1,1,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,1,1,1,1,1,0,0,1,1,0,1,1,1,1,1,0,1,1,1,0,1,1,1,1],[0,0,1,1,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,0,1,1,0,0,1,0,1,0,0,0,1,0,1,1,1,1,1,0,0,0,0,1,0,1,0],[0,1,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,0,1,0,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1],[1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,1,0,1,1,0,0,0,1,1,0,1,0,1,0,1,0,0,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1],[0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,1,0,1,0,0,0,0,1,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,1,0,0,1,0,1,1,1,0,1,1,1,1],[0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,1,1,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,1,1,0,0,0,0,0,0,0,0,0],[1,1,0,1,1,1,0,1,1,0,0,0,1,1,1,0,1,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,1,1,0,0,1,1,0,1,1,0,0,0,1,0,0,1,1,0,0,1,0],[0,1,1,0,1,0,0,0,1,0,0,1,0,1,0,0,0,1,1,0,1,1,0,1,1,0,0,0,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,1,0,1,1,1,0,1],[0,1,1,1,1,1,0,1,0,0,0,1,0,1,0,0,1,0,0,1,1,0,1,0,1,0,0,1,1,1,0,0,0,0,1,1,1,0,0,1,0,1,0,1,0,1,0,0,1,0,1,0,1,1,1,1],[1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,0,1,1,0,1,1,1,1,1,0,0,0,1,1,0,0,1],[1,0,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,1,0,1,0,1,0,0,1,1,1,1,1,1,1,1,1,0,1,0,1,1,1,0,0,1,0,0,1,1,0,0,0,0,0,1,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,1,0,0,1,1,0,0,0,0,0,0,1,0,0,0,1,0,1,1,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,0,0,1,0,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,1,0,1],[1,1,0,1,0,0,0,0,0,1,0,1,1,1,0,0,0,1,0,0,1,1,1,1,0,1,0,0,0,0,1,1,0,0,0,0,0,1,1,0,0,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,0,1,1,1,0,1,1,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,1,0,0,1,1,0,0,1,0,1,0,0,0,0,0,1,0,0,0,1,1,0,1,0],[0,1,1,1,1,1,0,1,0,0,1,1,1,1,1,1,1,0,1,1,0,0,1,1,1,0,0,0,1,0,1,0,1,0,1,1,0,0,1,0,0,1,1,0,1,0,1,1,0,0,1,1,0,0,1,0],[1,0,1,0,0,0,1,0,0,1,1,1,0,0,0,0,1,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,1,0,1,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,1,0,0,1,0,1,0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,1,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1],[1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,1,0,1,1,1,1,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,1,1,0,0,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,0,0,1,1,0,0,1,0,1,0,0,0,1,1,0,1,0],[1,0,1,1,0,1,0,0,1,1,1,0,1,1,1,1,1,1,0,0,0,0,1,0,0,1,1,0,1,1,1,0,1,1,1,1,0,0,1,0,0,0,0,0,1,1,1,1,0,0,0,1,1,0,1,0],[0,1,0,1,1,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,1,0,1,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1],[0,0,0,1,0,0,0,1,0,0,1,1,1,1,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,1,1,0,0,1,0,0,0,1,1,0,0,1],[1,0,0,0,1,1,0,0,0,1,1,1,1,0,1,0,1,1,0,1,0,0,1,1,0,1,0,0,0,1,0,0,1,1,1,0,1,1,1,0,0,1,0,1,0,1,0,1,0,1,1,0,1,1,0,0],[1,0,0,0,0,0,0,0,0,1,1,0,1,1,1,1,0,1,0,0,0,0,1,0,0,0,1,1,0,0,0,0,0,1,1,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,1,1],[0,0,0,0,0,1,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,1,1,1,1,1,0,0,0,1,0,1,1,0,0,0,0,0,1,0,1,0,1,1,0],[1,0,0,1,1,1,0,0,1,1,1,0,0,0,1,1,0,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,1,1],[1,1,1,0,1,1,1,1,1,0,0,0,0,0,0,1,1,0,0,1,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,0,0,1,0],[0,1,0,0,0,0,0,1,1,0,1,0,1,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,0,0,0,0,1,1,1,0],[0,0,1,0,1,0,1,0,1,0,1,1,1,0,1,1,0,1,0,0,0,0,0,1,1,1,1,0,1,0,0,0,1,0,1,1,1,1,0,0,0,0,0,1,0,1,1,0,1,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,1,1,1,1,0,0,0,1,0,1,0,0,0,1,1,1],[0,0,1,1,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0,1,0,1,0,1,0,1,0,1,0,1,0,0,1,0,1,1,1,0,0,0,0,1,0,0,0,1,1,1,1,1,1,0,1],[0,0,1,0,1,0,0,1,0,0,0,0,1,1,1,0,1,1,1,0,1,1,1,0,0,0,1,0,0,0,1,1,1,0,0,0,0,0,1,0,1,0,0,1,0,1,1,0,1,1,0,1,0,1,0,1],[0,1,0,0,0,0,0,1,0,1,1,1,1,0,1,1,0,1,0,0,1,0,1,0,1,0,0,1,0,1,1,0,1,0,1,1,0,1,0,0,0,1,0,0,1,0,1,1,1,1,1,1,0,0,0,1],[0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,0,0,1,0,0,0,1,0,0,0,0,1,0,0,1,0,0,0,0,0,1,0,0,0,1,0,1,1,1,0,1,1,0,0],[1,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,1,0,1,1,0,0,1,1,0,0,0,1,1,1,1,1,0,1,1,0,0,0,0],[0,1,0,0,0,0,0,0,1,0,1,0,0,1,0,1,1,1,1,1,0,1,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,0,0,1,0,0,1,1,0,0,1,1,1,0,0,1,0,1,0,1],[0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1,1,0,0,0,0,1,0,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,0,0,1,1],[0,1,0,1,0,0,0,0,1,1,0,1,1,1,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,0,1,1,0,0,1,1,1,1,1,0,0,1],[0,0,0,1,0,0,1,0,0,0,0,1,0,1,1,1,0,0,1,1,0,0,1,0,1,0,1,1,1,0,1,1,0,0,0,1,1,1,1,1,0,0,1,1,1,0,1,1,1,1,0,1,0,0,1,1],[0,0,1,1,0,1,0,1,0,0,1,1,0,1,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,0,1,1,0,0,1,0,0,0,0,1,1,0,0,0,0,1,0,1,1,1,1,0,0,0,0,1],[0,0,0,0,1,1,0,0,0,1,0,1,1,0,1,0,0,0,1,1,0,1,1,0,0,1,0,1,0,0,0,0,1,1,0,1,0,0,1,0,0,0,0,0,0,1,1,1,1,1,0,1,1,0,0,1]],_m=[6,7,6,6,6,6,7,7,6,5,3,6,3,7,5,2,5,1,5,5,7,6,6,5,4,9,9,10,9,9,9,10,3,3,3,4,5,2,4,3,4,1,4,1,5,2,3,1,6,6,7,2,2,6,2,2],vm=[3,3,3,3,3,3,3,1,3,0,0,1,0,0,0,0,0,0,1,2,2,2,2,0,0,3,1,3,1,0,0,0,1,1,1,2,1,0,2,1,2,2,1,2,1,1,1,2,0,2,2,2,0,0,1,3,2],xm=[0,4,4,0,1,4,4,3,0,4,4,4,4,4,4,4,4,4,0,3,4,4,4,0,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,4,4,4,4,4,4,3,4,4,4,4,4,4,0,3,4,4,4],Mm={"0.0":{perfect:1,distinct:.932},"0.1":{perfect:.863,distinct:.975,recall:.03,grammar:.052,sense:.044},"0.2":{perfect:.795,distinct:.978,recall:.036,grammar:.092,sense:.068}},ym=[[[56,56,56],[45,46]],[[45,56,56],[25,26,27,28,29,30,31]],[[30,45,56],[2,3,5,7]],[[7,30,56],[32,34,35]],[[32,7,30],[53]],[[53,32,56],[48,49,50]],[[48,53,56],[45]],[[45,48,56],[20,22]],[[20,45,56],[45,46,47]],[[45,20,56],[10,12,17]],[[17,45,56],[38,41,43]],[[43,17,56],[54]],[[54,43,56],[45]],[[45,54,56],[7]],[[7,45,56],[32,34,35,51]],[[51,7,56],[52]],[[52,51,17],[17]],[[17,52,56],[55]],[[46,56,56],[25,26,27,28,29,30,31]],[[25,46,56],[0,1,6,7,8]],[[0,25,56],[34,36]],[[34,0,56],[53]],[[53,34,0],[48,50]],[[45,48,0],[20,21]],[[21,45,56],[45,46,47]],[[45,21,0],[11,13,16]],[[11,45,56],[38,41]],[[38,11,56],[54]],[[54,38,56],[45]],[[45,54,0],[0]],[[0,45,48],[34,36,51]],[[51,0,56],[52]],[[52,51,48],[11]],[[11,52,56],[55]],[[28,46,56],[1,2,4,6,8]],[[6,28,56],[33,34,35]],[[35,6,56],[53]],[[53,35,6],[48,49,50]],[[45,48,6],[18]],[[18,45,48],[45,46,47]],[[47,18,56],[9,10,13,14]],[[13,47,56],[39,40]],[[40,13,56],[54]],[[54,40,56],[45]],[[45,54,6],[6]],[[6,45,56],[33,34,35,51]],[[51,6,56],[52]],[[52,51,13],[13]],[[13,52,56],[55]],[[29,46,56],[0,2,6]],[[0,29,29],[34,36]],[[36,0,29],[53]],[[53,36,0],[48,50]],[[47,20,56],[10,12,17]],[[10,47,56],[38,43]],[[43,10,56],[54]],[[0,45,10],[34,36,51]],[[52,51,10],[10]],[[10,52,56],[55]],[[29,45,56],[0,2,6]],[[6,29,56],[33,34,35]],[[33,6,29],[53]],[[53,33,6],[48,49,50]],[[50,53,56],[45]],[[45,50,6],[24]],[[24,45,56],[45,46,47]],[[47,24,56],[10,15,17]],[[38,10,56],[54]],[[35,6,10],[55]],[[28,45,56],[1,2,4,6,8]],[[8,28,56],[35,36]],[[36,8,56],[53]],[[53,36,8],[48,49,50]],[[49,53,56],[45]],[[45,49,8],[24]],[[45,54,8],[8]],[[8,45,10],[35,36,51]],[[36,8,10],[55]],[[2,28,56],[34,35,37]],[[35,2,56],[53]],[[53,35,2],[48,49,50]],[[45,49,2],[18]],[[18,45,53],[45,46,47]],[[45,18,2],[9,10,13,14]],[[9,45,56],[40,42]],[[42,9,56],[54]],[[54,42,56],[45]],[[45,54,2],[2]],[[2,45,56],[34,35,37,51]],[[35,2,9],[55]],[[5,30,56],[34,36,37]],[[34,5,30],[53]],[[53,34,5],[48,49,50]],[[45,48,5],[19,20]],[[45,20,5],[10,12,17]],[[12,45,56],[38,40]],[[38,12,56],[54]],[[45,54,5],[5]],[[5,45,56],[34,36,37,51]],[[51,5,56],[52]],[[52,51,12],[12]],[[12,52,56],[55]],[[1,28,56],[32,33,36]],[[32,1,56],[53]],[[53,32,1],[48,50]],[[45,48,1],[21,23]],[[46,21,56],[13]],[[13,46,56],[39,40]],[[45,54,1],[1]],[[1,45,56],[32,33,36,51]],[[51,1,56],[52]],[[34,2,56],[53]],[[53,34,2],[48,49,50]],[[46,18,56],[9,10,13,14]],[[39,13,56],[54]],[[54,39,56],[45]],[[34,2,13],[55]],[[31,45,56],[0,4,5]],[[0,31,31],[34,36]],[[34,0,31],[53]],[[47,21,56],[11,13,16]],[[11,47,56],[38,41]],[[41,11,56],[54]],[[54,41,56],[45]],[[34,0,48],[55]],[[45,50,2],[20,21]],[[45,21,2],[11,13,16]],[[16,45,56],[41,42]],[[41,16,56],[54]],[[34,2,16],[55]],[[27,45,56],[1,3,4,7]],[[7,27,27],[32,34,35]],[[34,7,56],[53]],[[53,34,27],[48,49,50]],[[45,48,27],[20,22]],[[12,47,56],[38,40]],[[40,12,56],[54]],[[45,54,27],[7]],[[7,45,27],[32,34,35,51]],[[26,46,56],[3,5,8]],[[8,26,56],[35,36]],[[35,8,56],[53]],[[53,35,8],[48,49,50]],[[45,50,8],[21,24]],[[16,47,56],[41,42]],[[42,16,56],[54]],[[8,45,16],[35,36,51]],[[51,8,56],[52]],[[52,51,16],[16]],[[16,52,56],[55]],[[30,46,56],[2,3,5,7]],[[3,30,30],[32,37]],[[37,3,30],[53]],[[53,37,3],[48,49,50]],[[45,49,3],[22,24]],[[22,45,56],[45,46,47]],[[45,22,3],[11,12,14]],[[45,54,3],[3]],[[3,45,12],[32,37,51]],[[51,3,56],[52]],[[23,45,48],[45,46,47]],[[46,23,56],[9,17]],[[17,46,56],[38,41,43]],[[41,17,56],[54]],[[36,1,17],[55]],[[45,49,6],[18,24]],[[45,18,6],[9,10,13,14]],[[35,6,9],[55]],[[27,46,56],[1,3,4,7]],[[3,27,56],[32,37]],[[32,3,56],[53]],[[53,32,3],[48,49,50]],[[45,50,3],[24]],[[46,24,56],[10,15,17]],[[10,46,56],[38,43]],[[3,45,10],[32,37,51]],[[34,0,29],[53]],[[45,50,0],[20,21]],[[17,47,56],[38,41,43]],[[0,45,17],[34,36,51]],[[34,0,17],[55]],[[45,48,8],[21]],[[45,21,8],[11,13,16]],[[13,45,56],[39,40]],[[8,45,13],[35,36,51]],[[36,8,13],[55]],[[26,45,56],[3,5,8]],[[1,25,56],[32,33,36]],[[33,1,56],[53]],[[53,33,1],[48,50]],[[9,46,56],[40,42]],[[33,1,9],[55]],[[2,30,56],[34,35,37]],[[35,2,30],[53]],[[45,48,2],[18,20,21]],[[51,2,56],[52]],[[4,27,46],[32,33,35]],[[35,4,56],[53]],[[53,35,4],[48,49,50]],[[45,49,4],[18,22]],[[47,22,56],[11,12,14]],[[14,47,56],[38,39]],[[38,14,56],[54]],[[45,54,4],[4]],[[4,45,45],[32,33,35,51]],[[51,4,56],[52]],[[52,51,14],[14]],[[14,52,56],[55]],[[37,3,10],[55]],[[2,29,56],[34,35,37]],[[34,2,29],[53]],[[37,2,48],[55]],[[1,27,56],[32,33,36]],[[36,1,56],[53]],[[53,36,1],[48,50]],[[40,9,56],[54]],[[52,51,9],[9]],[[9,52,56],[55]],[[35,7,30],[53]],[[53,35,56],[48,49,50]],[[45,50,56],[20]],[[46,20,56],[10,17]],[[4,28,28],[32,33,35]],[[33,4,56],[53]],[[53,33,4],[48,49,50]],[[45,48,4],[18,19,22]],[[5,26,56],[34,36,37]],[[36,5,56],[53]],[[53,36,5],[48,49,50]],[[45,50,5],[19,20,24]],[[34,5,10],[55]],[[25,45,56],[0,1,6,7,8]],[[45,50,1],[21,23]],[[33,1,13],[55]],[[34,6,29],[53]],[[53,34,6],[48,49,50]],[[33,6,10],[55]],[[6,25,56],[33,34,35]],[[34,6,56],[53]],[[37,5,30],[53]],[[53,37,5],[48,49,50]],[[5,31,56],[34,36,37]],[[36,5,31],[53]],[[45,49,5],[24]],[[36,5,17],[55]],[[19,45,5],[45,46,47]],[[46,19,56],[9,14]],[[14,46,56],[38,39]],[[39,14,56],[54]],[[34,5,31],[53]],[[45,19,5],[9,14,16]],[[36,0,56],[53]],[[38,17,56],[54]],[[46,22,56],[14]],[[37,2,30],[53]],[[53,37,2],[48,49,50]],[[45,20,2],[10,12,17]],[[34,2,12],[55]],[[8,25,56],[35,36]],[[31,46,56],[0,4,5]],[[4,31,46],[32,33,35]],[[33,4,31],[53]],[[0,45,13],[34,36,51]],[[45,24,5],[10,15,17]],[[10,45,56],[38,43]],[[37,5,10],[55]],[[35,2,29],[53]],[[37,5,56],[53]],[[14,45,56],[38,39]],[[32,4,56],[53]],[[53,32,4],[48,49,50]],[[8,45,53],[35,36,51]],[[36,8,53],[55]],[[35,8,13],[55]],[[37,3,56],[53]],[[23,45,53],[45,46,47]],[[47,23,56],[9,12,17]],[[32,1,17],[55]],[[8,45,48],[35,36,51]],[[35,8,48],[55]],[[32,4,31],[53]],[[45,50,4],[19]],[[19,45,4],[45,46,47]],[[4,31,45],[32,33,35]],[[37,2,29],[53]],[[0,45,16],[34,36,51]],[[33,6,56],[53]],[[35,4,10],[55]],[[36,1,13],[55]],[[35,8,10],[55]],[[37,5,31],[53]],[[0,45,12],[34,36,51]],[[45,20,0],[10,12,17]],[[36,0,12],[55]],[[7,25,25],[32,34,35]],[[53,34,25],[48,49,50]],[[45,49,25],[22]],[[45,54,25],[7]],[[7,45,25],[32,34,35,51]],[[8,45,17],[35,36,51]],[[35,8,17],[55]],[[15,46,56],[40,44]],[[44,15,56],[54]],[[54,44,56],[45]],[[52,51,15],[15]],[[15,52,56],[55]],[[37,2,56],[53]],[[35,4,31],[53]],[[45,22,4],[11,12,14]],[[33,4,14],[55]],[[3,26,56],[32,37]],[[45,24,3],[10,15,17]],[[3,45,17],[32,37,51]],[[36,0,16],[55]],[[34,7,30],[53]],[[53,34,56],[48,49,50]],[[36,5,10],[55]],[[45,24,8],[10,15,17]],[[4,27,45],[32,33,35]],[[15,47,56],[40,44]],[[34,5,15],[55]],[[45,18,4],[9,10,13,14]],[[34,5,56],[53]],[[37,2,10],[55]],[[15,45,56],[40,44]],[[35,7,56],[53]],[[53,35,27],[48,49,50]],[[45,50,27],[20]],[[32,7,17],[55]],[[8,45,15],[35,36,51]],[[33,6,13],[55]],[[35,6,29],[53]],[[32,3,10],[55]],[[32,3,30],[53]],[[3,45,15],[32,37,51]],[[33,6,15],[55]],[[45,49,27],[22]],[[32,7,14],[55]],[[47,19,56],[9,14,16]],[[36,5,14],[55]],[[40,15,56],[54]],[[35,8,15],[55]],[[35,7,10],[55]],[[37,3,17],[55]],[[32,3,15],[55]],[[33,6,14],[55]],[[36,8,15],[55]],[[45,19,4],[9,14,16]],[[34,6,10],[55]],[[45,50,25],[20]],[[32,7,12],[55]],[[34,0,13],[55]],[[32,7,56],[53]],[[53,32,25],[48,49,50]],[[45,48,25],[20,22]],[[45,22,25],[11,12,14]],[[45,21,1],[11,13,16]],[[32,1,16],[55]],[[36,0,13],[55]],[[53,32,27],[48,49,50]],[[34,7,17],[55]],[[35,8,16],[55]],[[45,48,3],[22]],[[3,45,14],[32,37,51]],[[0,45,53],[34,36,51]],[[52,51,53],[11]],[[35,8,53],[55]],[[45,23,1],[9,12,17]],[[36,1,12],[55]],[[34,0,10],[55]],[[34,2,48],[55]],[[34,2,30],[53]],[[35,2,14],[55]],[[33,4,9],[55]],[[37,2,17],[55]],[[34,5,17],[55]],[[45,49,56],[22]],[[34,7,14],[55]],[[36,8,17],[55]],[[32,4,14],[55]],[[35,4,12],[55]],[[34,6,13],[55]],[[35,2,17],[55]],[[32,3,12],[55]],[[36,0,53],[55]],[[37,5,12],[55]],[[32,3,17],[55]],[[37,3,14],[55]],[[45,20,27],[10,12,17]],[[9,47,56],[40,42]],[[32,1,13],[55]],[[32,3,14],[55]],[[36,0,31],[53]],[[33,6,9],[55]],[[37,3,15],[55]],[[34,0,16],[55]],[[36,1,9],[55]],[[45,20,25],[10,12,17]],[[35,4,16],[55]],[[45,24,6],[10,15,17]],[[3,45,53],[32,37,51]],[[37,3,53],[55]],[[35,4,9],[55]],[[36,0,10],[55]],[[53,35,25],[48,49,50]],[[36,0,48],[55]],[[33,4,12],[55]],[[35,2,16],[55]],[[34,0,12],[55]],[[35,7,12],[55]],[[35,4,14],[55]],[[35,2,53],[55]],[[34,2,14],[55]],[[37,5,9],[55]],[[35,7,53],[55]],[[33,1,12],[55]],[[37,5,14],[55]],[[34,6,17],[55]],[[33,1,17],[55]],[[34,2,17],[55]],[[37,5,17],[55]],[[37,2,16],[55]],[[36,5,30],[53]],[[34,5,14],[55]],[[35,7,48],[55]],[[32,1,12],[55]],[[36,0,17],[55]],[[45,22,56],[11,12,14]],[[35,6,13],[55]],[[32,7,48],[55]],[[35,2,10],[55]],[[36,8,48],[55]],[[34,6,15],[55]],[[35,6,14],[55]],[[34,6,9],[55]],[[32,1,53],[55]],[[45,22,27],[11,12,14]],[[35,6,17],[55]],[[35,6,15],[55]],[[35,2,13],[55]],[[3,45,48],[32,37,51]],[[32,4,9],[55]],[[33,4,53],[55]],[[34,2,9],[55]],[[35,4,48],[55]],[[37,2,53],[55]],[[32,1,9],[55]],[[37,3,12],[55]],[[34,2,10],[55]],[[35,7,14],[55]],[[36,5,12],[55]],[[32,7,10],[55]],[[34,7,53],[55]],[[36,5,16],[55]],[[33,4,13],[55]],[[33,1,16],[55]],[[37,2,13],[55]],[[34,5,12],[55]],[[32,4,12],[55]],[[33,6,17],[55]],[[34,5,9],[55]],[[34,7,12],[55]],[[35,4,13],[55]],[[32,4,10],[55]],[[35,7,17],[55]],[[34,0,53],[55]],[[36,5,15],[55]],[[32,1,48],[55]],[[36,5,9],[55]],[[32,3,53],[55]],[[34,5,16],[55]],[[36,8,16],[55]],[[37,5,16],[55]],[[34,7,10],[55]],[[33,4,10],[55]],[[33,4,16],[55]],[[32,4,13],[55]],[[37,2,9],[55]],[[35,2,12],[55]],[[32,4,16],[55]],[[32,7,53],[55]],[[37,2,14],[55]],[[37,5,15],[55]],[[34,2,53],[55]],[[33,1,53],[55]],[[32,3,48],[55]],[[37,2,12],[55]],[[37,3,48],[55]],[[35,4,53],[55]],[[34,7,48],[55]],[[33,4,48],[55]],[[34,6,14],[55]],[[36,1,16],[55]],[[36,1,48],[55]],[[36,1,53],[55]],[[35,2,48],[55]],[[32,4,48],[55]],[[33,1,48],[55]],[[32,4,53],[55]]],Sm={cw:am,lang:lm,vocab:cm,H:hm,e:um,C:dm,E:fm,W1:pm,th:mm,W2:gm,c:_m,K:vm,Q:xm,report:Mm,contexts:ym},bm="tiny",Em=["moon","fox","sings","."],wm=4,Tm=4,Am=[0,0,1,3],Cm=[4,4,4,4,4],Rm=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],Pm=[2,2,2],Lm=[[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]],[[0,1],[1,0],[1,1],[0,0],[0,0]]],Dm=[2,1,1,2],Um=[[1,1,1,1],[1,1,1,1],[0,0,0,0],[0,1,0,0],[0,0,0,1],[0,1,1,1]],Nm=[[1,0,0,1],[0,0,1,1],[0,0,1,1],[0,1,0,1],[0,0,1,1],[0,1,1,1]],Im=[2,2,1,0],fo={lang:bm,vocab:Em,H:wm,C:Tm,K:Am,Q:Cm,contexts:Rm,e:Pm,E:Lm,th:Dm,W1:Um,W2:Nm,c:Im},Om="tiny",Fm="lock",Bm=["moon","fox","sings","."],km=4,zm=4,Hm=[0,0,1,3],Gm=[4,4,4,4,4],Vm=[[[4,4,4],[0,1]],[[0,4,4],[2]],[[1,4,4],[2]],[[2,1,4],[0,3]],[[2,0,4],[3]],[[0,2,4],[2]]],Wm=2,Xm=[[0,1],[1,0],[1,1],[0,0],[0,0]],$m=[[2,1,2,1],[0,1,2,2],[1,0,0,0],[0,0,0,0],[0,0,0,0],[1,1,0,1]],qm=[[1,0,0,0],[0,2,1,0],[0,0,1,2],[1,0,0,0]],On={lang:Om,kind:Fm,vocab:Bm,H:km,C:zm,K:Hm,Q:Gm,contexts:Vm,e:Wm,E:Xm,W1:$m,W2:qm},Ym="lock",jm="voice-gloomy",Km="gloomy",Zm=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],Jm=20,Qm=9,t2=4,e2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],n2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],i2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],s2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],r2=[[0,1,0,0,1,0,1,2,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,0,1,0,0,0,0,2,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,1,1,1,1,1,1,1,0,1,0,0,0,0,0,0,2,2],[0,0,0,0,0,1,0,0,0,0,0,1,0,1,0,0,1,1,0,0,0,0,1,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,1,1,0,0,0,0,1,0,0,0,1,0,0,0,0,0],[0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,2,2,0,0,0,1,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,1,1,1,0,0,0,0],[0,2,0,0,2,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,2,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,1,0,0,0],[2,0,1,2,0,1,0,0,2,2,2,0,0,0,0,1,1,1,1,1,1,0,1,0,1,0,0,0],[1,0,1,0,0,1,0,1,2,2,2,1,1,1,1,1,1,1,1,1,2,2,2,2,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,0,0,0,0,0],[1,0,2,2,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,0,0,0,1,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,0,0,1,0,0,0]],o2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],a2=[[[28,28,28],[0]],[[0,28,28],[8,9,10]],[[9,0,28],[15,16,17,19]],[[16,9,28],[23]],[[23,16,28],[26]],[[26,23,28],[2]],[[2,26,28],[3,11,12,13,14]],[[3,2,16],[20,22]],[[20,3,3],[7]],[[7,20,28],[26]],[[26,7,3],[0]],[[0,26,16],[8,9,10]],[[8,0,3],[12,14]],[[12,8,3],[21]],[[21,12,12],[26]],[[26,21,12],[5]],[[5,26,28],[0]],[[0,5,16],[16]],[[16,0,12],[23]],[[23,16,12],[27]],[[14,8,3],[21,22]],[[22,14,14],[26]],[[26,22,14],[5]],[[16,0,14],[23]],[[23,16,14],[27]],[[21,14,14],[26]],[[26,21,14],[5]],[[10,0,3],[11,13]],[[13,10,3],[21,23]],[[23,13,13],[26]],[[26,23,13],[5]],[[16,0,13],[23]],[[23,16,13],[27]],[[21,13,13],[26]],[[26,21,13],[5]],[[11,10,3],[21]],[[21,11,11],[26]],[[26,21,11],[5]],[[16,0,11],[23]],[[23,16,11],[27]],[[9,0,3],[11,14]],[[11,9,3],[21]],[[14,9,3],[21,22]],[[22,3,3],[7]],[[7,22,28],[26]],[[11,2,28],[20]],[[20,11,11],[7]],[[26,7,11],[0]],[[8,0,11],[12,14]],[[12,8,11],[21,24]],[[24,12,12],[26]],[[26,24,12],[5]],[[14,8,11],[21,22]],[[10,0,11],[11,13]],[[13,10,11],[21,23]],[[11,10,11],[21]],[[9,0,11],[11,14]],[[11,9,11],[21]],[[14,9,11],[21,22]],[[12,2,28],[20]],[[20,12,12],[7]],[[26,7,12],[0]],[[8,0,12],[12,14]],[[12,8,12],[21]],[[14,8,12],[21,22]],[[10,0,12],[11,13]],[[13,10,12],[21,23]],[[11,10,12],[21]],[[9,0,12],[11,14]],[[11,9,12],[21]],[[14,9,12],[21,22]],[[13,2,28],[20]],[[20,13,13],[7]],[[26,7,13],[0]],[[8,0,13],[12,14]],[[12,8,13],[21,24]],[[14,8,13],[21,22]],[[10,0,13],[11,13]],[[13,10,13],[21,23]],[[11,10,13],[21,24]],[[24,11,11],[26]],[[26,24,11],[5]],[[9,0,13],[11,14]],[[11,9,13],[21,24]],[[14,9,13],[21,22]],[[14,2,28],[20]],[[20,14,14],[7]],[[26,7,14],[0]],[[8,0,14],[12,14]],[[12,8,14],[21]],[[14,8,14],[21,22]],[[10,0,14],[11,13]],[[13,10,14],[21,23]],[[11,10,14],[21]],[[9,0,14],[11,14]],[[11,9,14],[21]],[[14,9,14],[21,22]],[[10,0,28],[15,16,17,18]],[[16,10,28],[23]],[[17,9,28],[23]],[[23,17,28],[26]],[[3,2,17],[20,22]],[[0,26,17],[8,9,10]],[[0,5,17],[17]],[[17,0,12],[23]],[[23,17,12],[27]],[[17,0,14],[23]],[[23,17,14],[27]],[[17,0,13],[23]],[[23,17,13],[27]],[[17,0,11],[23]],[[23,17,11],[27]],[[17,10,28],[23]],[[8,0,28],[15,18,19]],[[15,8,28],[22]],[[22,15,28],[26]],[[26,22,28],[2]],[[3,2,15],[20]],[[0,26,15],[8,9,10]],[[0,5,15],[15]],[[15,0,12],[22,23]],[[22,15,12],[27]],[[23,15,12],[27]],[[15,0,14],[22,23]],[[22,15,14],[27]],[[23,15,14],[27]],[[15,0,13],[22,23]],[[22,15,13],[27]],[[23,15,13],[27]],[[15,0,11],[22,23]],[[22,15,11],[27]],[[23,15,11],[27]],[[15,9,28],[22]],[[15,10,28],[23]],[[23,15,28],[26]],[[18,8,28],[22]],[[22,18,28],[26]],[[3,2,18],[20]],[[0,26,18],[8,9,10]],[[0,5,18],[18]],[[18,0,12],[22]],[[22,18,12],[27]],[[18,0,14],[22]],[[22,18,14],[27]],[[18,0,13],[22]],[[22,18,13],[27]],[[18,0,11],[22]],[[22,18,11],[27]],[[18,10,28],[22]],[[19,9,28],[22]],[[22,19,28],[26]],[[3,2,19],[20,24]],[[0,26,19],[8,9,10]],[[0,5,19],[19]],[[19,0,12],[22]],[[22,19,12],[27]],[[19,0,14],[22]],[[22,19,14],[27]],[[19,0,13],[22]],[[22,19,13],[27]],[[19,0,11],[22]],[[22,19,11],[27]],[[24,3,3],[7]],[[7,24,28],[26]],[[19,8,28],[22]]],l2={kind:Ym,lang:jm,voice:Km,vocab:Zm,H:Jm,e:Qm,C:t2,K:e2,Q:n2,E:i2,W1:s2,W2:r2,teeth:o2,contexts:a2},c2="lock",h2="voice-silly",u2="silly",d2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],f2=20,p2=9,m2=4,g2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],_2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],v2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],x2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],M2=[[0,0,0,0,2,2,1,2,2,0,0,1,1,0,1,1,1,1,1,1,0,0,0,2,0,0,2,0],[0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,1,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,1,0,0,0,0,0,1,1,0,0,1,0,0,0,0,0,0,2,0,0,0,2,0,0,0],[2,2,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,1,1,2,2,2,0,2,2,0,0],[0,1,0,0,1,0,0,0,0,1,1,1,1,1,1,2,2,2,2,2,1,0,0,0,1,0,0,1],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,1,0,0,0,0,1,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,0,0,0,0,1,1],[0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,2,2,1,0],[1,1,0,1,0,0,0,0,0,1,1,1,1,1,1,0,2,0,0,0,1,1,1,0,1,1,0,2],[0,1,0,0,0,2,0,0,2,0,0,1,1,0,0,0,0,1,1,1,0,0,0,2,0,0,0,0],[0,0,0,1,2,0,0,1,0,2,2,0,0,0,0,2,2,2,0,0,0,2,0,0,0,2,0,0],[1,0,1,0,0,0,1,0,0,1,1,0,0,0,0,0,0,0,0,0,0,2,2,0,0,2,0,1],[0,1,2,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,0,1,1,0,0,0,0,0]],y2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],S2=[[[28,28,28],[6]],[[6,28,28],[20,21,22,24,25]],[[20,6,28],[4]],[[4,20,28],[0]],[[0,4,28],[15,16,17,18,19]],[[15,0,28],[26]],[[26,15,28],[1]],[[1,26,28],[9,10,11,12,13,14]],[[11,1,28],[26]],[[26,11,11],[6]],[[6,26,20],[20,24]],[[20,6,11],[7]],[[7,20,28],[26]],[[26,7,11],[0,2]],[[0,26,15],[15]],[[15,0,11],[27]],[[2,26,11],[3]],[[3,2,15],[27]],[[24,6,11],[1]],[[1,24,11],[11]],[[11,1,11],[7]],[[7,11,28],[26]],[[10,1,28],[11,12,13,14]],[[11,10,28],[26]],[[9,1,28],[11,12,14]],[[11,9,28],[26]],[[12,1,28],[26]],[[26,12,12],[6]],[[20,6,12],[7]],[[26,7,12],[0,2]],[[15,0,12],[27]],[[2,26,12],[3]],[[24,6,12],[1]],[[1,24,12],[12]],[[12,1,12],[7]],[[7,12,28],[26]],[[12,10,28],[26]],[[12,9,28],[26]],[[13,1,28],[26]],[[26,13,13],[6]],[[20,6,13],[7]],[[26,7,13],[0,2]],[[15,0,13],[27]],[[2,26,13],[3]],[[24,6,13],[1]],[[1,24,13],[13]],[[13,1,13],[7]],[[7,13,28],[26]],[[13,10,28],[26]],[[14,1,28],[26]],[[26,14,14],[6]],[[20,6,14],[7]],[[26,7,14],[0,2]],[[15,0,14],[27]],[[2,26,14],[3]],[[24,6,14],[1]],[[1,24,14],[14]],[[14,1,14],[7]],[[7,14,28],[26]],[[14,10,28],[26]],[[14,9,28],[26]],[[16,0,28],[26]],[[26,16,28],[1]],[[0,26,16],[16]],[[16,0,11],[27]],[[3,2,16],[27]],[[16,0,12],[27]],[[16,0,13],[27]],[[16,0,14],[27]],[[17,0,28],[26]],[[26,17,28],[1]],[[0,26,17],[17]],[[17,0,11],[27]],[[3,2,17],[27]],[[17,0,12],[27]],[[17,0,13],[27]],[[17,0,14],[27]],[[18,0,28],[26]],[[26,18,28],[1]],[[0,26,18],[18]],[[18,0,11],[27]],[[3,2,18],[27]],[[18,0,12],[27]],[[18,0,13],[27]],[[18,0,14],[27]],[[19,0,28],[26]],[[26,19,28],[1]],[[0,26,19],[19]],[[19,0,11],[27]],[[3,2,19],[27]],[[19,0,12],[27]],[[19,0,13],[27]],[[19,0,14],[27]],[[21,6,28],[4]],[[4,21,28],[0]],[[6,26,21],[21,25]],[[21,6,11],[7]],[[7,21,28],[26]],[[25,6,11],[1]],[[1,25,11],[11]],[[21,6,12],[7]],[[25,6,12],[1]],[[1,25,12],[12]],[[21,6,13],[7]],[[25,6,13],[1]],[[1,25,13],[13]],[[21,6,14],[7]],[[25,6,14],[1]],[[1,25,14],[14]],[[22,6,28],[4]],[[4,22,28],[0]],[[6,26,22],[22,24]],[[22,6,11],[7]],[[7,22,28],[26]],[[22,6,12],[7]],[[22,6,13],[7]],[[22,6,14],[7]],[[24,6,28],[0]],[[0,24,28],[15,17,18,19]],[[6,26,24],[24,25]],[[25,6,28],[0]],[[0,25,28],[15,17,18,19]],[[6,26,25],[24,25]]],b2={kind:c2,lang:h2,voice:u2,vocab:d2,H:f2,e:p2,C:m2,K:g2,Q:_2,E:v2,W1:x2,W2:M2,teeth:y2,contexts:S2},E2="lock",w2="voice-haiku",T2="haiku",A2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],C2=20,R2=9,P2=4,L2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],D2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],U2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],N2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],I2=[[0,0,1,0,0,0,0,0,1,1,0,1,1,1,1,0,1,1,0,0,0,0,0,0,0,0,2,2],[0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,1,0],[0,0,0,0,0,2,0,1,1,1,0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0,1,1],[0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[1,0,1,0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1],[1,2,0,2,0,0,0,0,1,1,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,1,1,1,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,1,1,0,0,0,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0],[2,0,2,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,2],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,0,0,0,2,1,0,2,0,0,0,2,2,2,2,1,1,1,1,1,0,0,0,0,0,0,1,0],[0,0,1,0,0,0,0,1,0,0,0,1,1,1,1,0,1,1,0,0,2,2,2,0,0,0,1,0],[0,0,1,0,1,0,2,0,1,1,1,1,0,1,0,0,0,1,0,0,0,0,0,0,2,2,0,1],[0,0,0,0,1,0,0,1,0,0,2,0,0,0,0,2,0,0,1,1,0,0,0,2,0,0,1,0],[1,0,0,0,2,0,0,0,0,0,0,0,0,0,0,1,1,1,0,2,0,0,0,2,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,1],[1,2,1,2,0,0,0,1,1,1,0,0,0,0,0,0,1,1,0,1,0,0,0,2,0,0,0,1],[0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],[1,0,0,0,0,0,0,0,1,1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],O2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],F2=[[[28,28,28],[0,2,16,17]],[[0,28,28],[8,9,10]],[[9,0,28],[16,17]],[[16,9,28],[26]],[[26,16,28],[1,3]],[[1,26,28],[10,11,12,13,14]],[[11,1,28],[4]],[[4,11,16],[0]],[[0,4,16],[18,19]],[[18,0,11],[26]],[[26,18,11],[2,7]],[[2,26,11],[11]],[[11,2,11],[7]],[[7,11,28],[27]],[[7,26,28],[0]],[[0,7,18],[15,16,17]],[[16,0,11],[27]],[[17,0,11],[27]],[[15,0,11],[27]],[[19,0,11],[26]],[[26,19,11],[2]],[[3,26,16],[8,10,11,12,13,14]],[[11,3,3],[4]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,21,22]],[[21,5,11],[26]],[[26,21,11],[7]],[[0,7,16],[15,17]],[[22,5,11],[26]],[[26,22,11],[7]],[[20,5,11],[26]],[[26,20,11],[7]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[8,3,3],[11,12,14]],[[11,8,3],[5]],[[12,1,28],[4]],[[4,12,16],[0]],[[18,0,12],[26]],[[26,18,12],[2,7]],[[2,26,12],[12]],[[12,2,12],[7]],[[7,12,28],[27]],[[16,0,12],[27]],[[17,0,12],[27]],[[15,0,12],[27]],[[19,0,12],[26]],[[26,19,12],[2]],[[12,3,3],[4]],[[12,10,28],[5]],[[5,12,28],[20,21,22]],[[21,5,12],[26]],[[26,21,12],[7]],[[22,5,12],[26]],[[26,22,12],[7]],[[20,5,12],[26]],[[26,20,12],[7]],[[12,10,3],[5]],[[12,8,3],[5]],[[13,1,28],[4]],[[4,13,16],[0]],[[18,0,13],[26]],[[26,18,13],[2,7]],[[2,26,13],[13]],[[13,2,13],[7]],[[7,13,28],[27]],[[16,0,13],[27]],[[17,0,13],[27]],[[15,0,13],[27]],[[19,0,13],[26]],[[26,19,13],[2]],[[13,3,3],[4]],[[13,10,28],[5]],[[5,13,28],[20,21,22]],[[21,5,13],[26]],[[26,21,13],[7]],[[22,5,13],[26]],[[26,22,13],[7]],[[20,5,13],[26]],[[26,20,13],[7]],[[13,10,3],[5]],[[14,1,28],[4]],[[4,14,16],[0]],[[18,0,14],[26]],[[26,18,14],[2,7]],[[2,26,14],[14]],[[14,2,14],[7]],[[7,14,28],[27]],[[16,0,14],[27]],[[17,0,14],[27]],[[15,0,14],[27]],[[19,0,14],[26]],[[26,19,14],[2]],[[14,3,3],[4]],[[14,10,28],[5]],[[5,14,28],[20,21,22]],[[21,5,14],[26]],[[26,21,14],[7]],[[22,5,14],[26]],[[26,22,14],[7]],[[20,5,14],[26]],[[26,20,14],[7]],[[14,10,3],[5]],[[14,8,3],[5]],[[10,0,28],[16]],[[16,10,28],[26]],[[16,28,28],[23]],[[23,16,28],[7]],[[7,23,28],[26]],[[26,7,28],[1,3]],[[17,9,28],[26]],[[26,17,28],[1,3]],[[4,11,17],[0]],[[0,4,17],[18,19]],[[3,26,17],[8,10,11,12,13,14]],[[0,7,17],[15,16]],[[4,12,17],[0]],[[4,13,17],[0]],[[4,14,17],[0]],[[8,0,28],[17,18]],[[17,8,28],[26]],[[17,28,28],[23]],[[23,17,28],[7]],[[18,8,28],[26]],[[26,18,28],[1,3]],[[4,11,18],[0,8,9]],[[0,4,18],[18]],[[9,4,11],[16]],[[16,9,11],[26]],[[26,16,11],[2,7]],[[8,4,11],[17]],[[17,8,11],[26]],[[26,17,11],[2,7]],[[3,26,18],[8,10,11,12,13,14]],[[4,12,18],[0,8,9]],[[9,4,12],[16]],[[16,9,12],[26]],[[26,16,12],[2,7]],[[8,4,12],[17]],[[17,8,12],[26]],[[26,17,12],[2,7]],[[4,13,18],[0,8,9]],[[9,4,13],[16]],[[16,9,13],[26]],[[26,16,13],[2,7]],[[8,4,13],[17]],[[17,8,13],[26]],[[26,17,13],[2,7]],[[4,14,18],[0,8,9]],[[9,4,14],[16]],[[16,9,14],[26]],[[26,16,14],[2,7]],[[8,4,14],[17]],[[17,8,14],[26]],[[26,17,14],[2,7]],[[2,28,28],[15]],[[15,2,28],[7]],[[7,15,28],[26]],[[4,11,15],[0,8,9]],[[0,4,15],[18,19]],[[3,26,15],[8,10,11,12,13,14]],[[0,7,15],[15,17]],[[4,12,15],[0,8,9]],[[4,13,15],[0,8,9]],[[4,14,15],[0,8,9]]],B2={kind:E2,lang:w2,voice:T2,vocab:A2,H:C2,e:R2,C:P2,K:L2,Q:D2,E:U2,W1:N2,W2:I2,teeth:O2,contexts:F2},k2="lock",z2="voice-lullaby",H2="lullaby",G2=["the","a","no","one","in","still","who","now","old","cold","small","frog","crow","moth","ghost","moon","rain","snow","hat","soup","sings","sleeps","waits","falls","eats","wears","—","."],V2=20,W2=9,X2=4,$2=[4,4,4,0,4,4,4,4,4,4,4,0,0,0,0,1,1,1,1,1,2,2,2,2,2,2,4,4],q2=[1,0,0,1,1,4,2,4,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,4,4],Y2=[[1,0,1,1,1,1,0,0,0],[1,1,1,0,1,0,0,0,1],[1,0,1,0,1,0,1,0,1],[1,1,0,1,0,1,0,1,1],[1,0,0,0,0,1,1,0,0],[0,0,1,1,1,0,0,0,0],[1,0,1,0,1,0,1,1,1],[0,0,1,0,0,0,1,1,0],[1,0,0,0,0,0,0,0,0],[1,0,1,0,0,0,0,1,0],[1,1,1,0,1,0,0,0,0],[0,1,1,0,1,1,0,1,0],[0,1,0,0,1,1,0,1,1],[0,1,1,0,1,1,1,1,1],[0,1,0,1,1,1,1,1,0],[0,0,1,1,0,1,1,0,0],[0,0,1,0,0,1,1,1,1],[0,0,0,1,0,1,1,1,1],[0,0,1,0,0,1,0,0,1],[0,0,1,1,0,1,0,0,0],[0,1,1,0,1,0,0,1,1],[0,0,1,0,1,1,1,1,1],[0,0,0,1,1,0,0,1,1],[0,0,1,0,0,0,0,1,0],[0,0,0,1,0,0,1,1,0],[0,0,0,1,0,0,1,0,0],[1,0,1,1,0,0,1,1,1],[0,0,0,1,0,0,1,0,1],[1,0,1,0,0,0,1,1,0]],j2=[[1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0],[0,1,2,0,0,1,1,0,0,0,0,1,0,0,0,0,0,1,0,0],[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,2],[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,1,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,2,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,0,0,0,0,0,0,1,0,0,2,0],[0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0,2,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,2,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,1,0,2,0,1,0,0,1,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0],[0,2,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0],[0,1,0,1,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,0,0,0,0,1,0,1,0,0,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,0,0,0],[0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,2,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,2,0,0,0],[2,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1]],K2=[[0,0,0,0,1,0,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1,2,0],[1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0],[0,0,0,1,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0],[1,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,0,0,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0],[1,0,0,0,0,0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,1,0,0,0,1,1,1,1,0,0,0,0,0,1,0,1,0,0,0,0,2],[2,2,0,2,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,2,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,2,0,0,1,0,0,0,0,2,0,0,0,0,1,1,1,1,1,0,1,0,0,0,0,0,0],[0,0,0,0,2,0,2,0,2,2,0,1,1,1,1,0,0,0,0,0,0,0,0,0,2,2,1,0],[1,0,0,0,0,1,0,0,0,0,0,1,0,1,0,1,1,0,1,1,1,0,1,0,0,0,0,0],[0,0,2,0,0,0,0,0,0,0,2,1,1,1,1,2,2,2,2,2,1,0,0,0,0,0,1,0],[1,1,1,1,0,2,0,1,0,0,0,1,1,1,1,0,0,0,0,0,0,2,0,2,0,0,1,0],[0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0],[0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,1,0,2,0,0,0,0],[1,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,2],[0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0,1,0,1,0,1,0,0,0,0,0,0,0]],Z2=[[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]],J2=[[[28,28,28],[0]],[[0,28,28],[15,16,17,18,19]],[[15,0,28],[22,23]],[[22,15,28],[26]],[[26,22,28],[1,3]],[[1,26,28],[10]],[[10,1,28],[11,12,13,14]],[[11,10,28],[5]],[[5,11,28],[20,22,24]],[[20,5,11],[26]],[[26,20,11],[0]],[[0,26,15],[10]],[[10,0,11],[11]],[[11,10,11],[21]],[[21,11,11],[26]],[[26,21,11],[7]],[[7,26,28],[0,2]],[[0,7,15],[15]],[[15,0,11],[21]],[[21,15,11],[27]],[[2,7,11],[3]],[[3,2,15],[20]],[[20,3,3],[27]],[[22,5,11],[26]],[[26,22,11],[0]],[[24,5,11],[26]],[[26,24,11],[0]],[[12,10,28],[5]],[[5,12,28],[20,22,24]],[[20,5,12],[26]],[[26,20,12],[0]],[[10,0,12],[12]],[[12,10,12],[21]],[[21,12,12],[26]],[[26,21,12],[7]],[[15,0,12],[21]],[[21,15,12],[27]],[[2,7,12],[3]],[[22,5,12],[26]],[[26,22,12],[0]],[[24,5,12],[26]],[[26,24,12],[0]],[[13,10,28],[5]],[[5,13,28],[20,22,24]],[[20,5,13],[26]],[[26,20,13],[0]],[[10,0,13],[13]],[[13,10,13],[21]],[[21,13,13],[26]],[[26,21,13],[7]],[[15,0,13],[21]],[[21,15,13],[27]],[[2,7,13],[3]],[[22,5,13],[26]],[[26,22,13],[0]],[[24,5,13],[26]],[[26,24,13],[0]],[[14,10,28],[5]],[[5,14,28],[20,22,24]],[[20,5,14],[26]],[[26,20,14],[0]],[[10,0,14],[14]],[[14,10,14],[21]],[[21,14,14],[26]],[[26,21,14],[7]],[[15,0,14],[21]],[[21,15,14],[27]],[[2,7,14],[3]],[[22,5,14],[26]],[[26,22,14],[0]],[[24,5,14],[26]],[[26,24,14],[0]],[[3,26,15],[10]],[[10,3,3],[11,12,13,14]],[[11,10,3],[5]],[[12,10,3],[5]],[[13,10,3],[5]],[[14,10,3],[5]],[[23,15,28],[26]],[[26,23,28],[1,3]],[[16,0,28],[20,23]],[[23,16,28],[26]],[[0,26,16],[10]],[[0,7,16],[16]],[[16,0,11],[21]],[[21,16,11],[27]],[[3,2,16],[20]],[[16,0,12],[21]],[[21,16,12],[27]],[[16,0,13],[21]],[[21,16,13],[27]],[[16,0,14],[21]],[[21,16,14],[27]],[[3,26,16],[10]],[[20,16,28],[26]],[[26,20,28],[1,3]],[[17,0,28],[22,23]],[[23,17,28],[26]],[[0,26,17],[10]],[[0,7,17],[17]],[[17,0,11],[21]],[[21,17,11],[27]],[[3,2,17],[20]],[[17,0,12],[21]],[[21,17,12],[27]],[[17,0,13],[21]],[[21,17,13],[27]],[[17,0,14],[21]],[[21,17,14],[27]],[[3,26,17],[10]],[[22,17,28],[26]],[[18,0,28],[22]],[[22,18,28],[26]],[[0,26,18],[10]],[[0,7,18],[18]],[[18,0,11],[21]],[[21,18,11],[27]],[[3,2,18],[20]],[[18,0,12],[21]],[[21,18,12],[27]],[[18,0,13],[21]],[[21,18,13],[27]],[[18,0,14],[21]],[[21,18,14],[27]],[[3,26,18],[10]],[[19,0,28],[20,22]],[[22,19,28],[26]],[[0,26,19],[10]],[[0,7,19],[19]],[[19,0,11],[21]],[[21,19,11],[27]],[[3,2,19],[20]],[[19,0,12],[21]],[[21,19,12],[27]],[[19,0,13],[21]],[[21,19,13],[27]],[[19,0,14],[21]],[[21,19,14],[27]],[[3,26,19],[10]],[[20,19,28],[26]]],Q2={kind:k2,lang:z2,voice:H2,vocab:G2,H:V2,e:W2,C:X2,K:$2,Q:q2,E:Y2,W1:j2,W2:K2,teeth:Z2,contexts:J2},tg="lock",eg="real28",ng=["and","is","the","this","i","that","it","of","not","all","what","love","for","but","know","was","life","day","world","god","death","night","soul","time","king","heart","face","."],ig=20,sg=9,rg=4,og=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],ag=[4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4],lg=[[0,1,1,0,1,1,1,0,1],[0,1,0,1,0,1,1,0,0],[0,0,0,1,1,1,0,0,0],[1,1,1,0,1,1,1,1,0],[1,1,0,0,1,1,0,0,0],[1,1,1,1,1,1,1,0,0],[1,1,1,0,1,1,0,0,0],[0,1,0,1,1,1,1,0,1],[0,1,0,0,1,1,1,1,1],[1,0,0,0,0,1,1,1,0],[0,0,0,0,1,1,1,1,0],[0,0,0,0,0,1,0,1,0],[0,0,0,0,1,1,1,0,1],[1,0,1,1,1,1,1,0,1],[1,0,0,0,0,1,1,0,1],[1,1,0,0,1,1,1,0,1],[1,0,0,1,1,0,0,0,0],[1,1,0,1,0,0,0,0,1],[1,1,0,1,1,1,0,1,1],[1,0,0,0,0,0,0,1,0],[1,1,1,0,0,0,1,1,1],[0,0,0,0,0,0,1,0,1],[0,0,1,0,0,1,0,1,0],[1,1,1,0,0,0,0,0,1],[0,1,1,0,0,1,0,1,0],[1,0,1,1,0,1,0,1,1],[0,1,1,1,1,0,0,0,1],[0,1,1,0,1,0,0,1,0],[0,0,1,0,0,1,1,0,1]],cg=[[0,2,0,1,0,0,0,1,0,0,2,2,0,1,0,2,0,1,0,0],[0,2,0,0,0,0,1,2,0,1,0,1,0,0,0,2,2,0,0,1],[0,0,1,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,1],[0,0,0,2,0,1,0,0,0,0,1,1,0,0,2,0,1,1,0,1],[2,2,0,2,1,2,1,0,1,0,0,1,1,2,0,0,0,0,0,1],[2,0,2,2,2,2,0,0,0,0,2,2,0,2,0,0,0,2,2,0],[0,0,0,0,0,0,0,0,0,1,0,0,0,2,2,0,2,2,2,2],[0,1,1,1,0,0,0,0,0,0,0,2,1,2,1,0,2,1,0,0],[1,0,0,0,1,1,0,2,0,1,1,0,2,0,0,2,0,2,0,1],[0,0,0,0,2,1,0,0,0,1,0,1,0,0,0,0,0,0,0,0],[0,0,0,0,2,0,0,0,0,2,0,0,0,0,1,2,1,0,0,2],[0,0,0,0,0,0,0,0,1,0,0,2,0,0,2,0,1,0,0,0],[0,0,0,0,0,1,1,0,0,2,0,0,0,0,1,0,0,0,0,1],[0,0,0,0,0,1,0,0,0,0,0,2,0,2,0,0,0,0,0,0],[0,0,0,0,0,2,0,2,0,2,0,1,0,0,2,2,0,2,0,2],[0,0,0,0,1,0,2,0,0,2,0,0,0,0,2,0,0,0,0,2],[0,0,0,0,1,1,0,0,0,1,0,2,0,0,1,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,1,0,0,2,0,2,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]],hg=[[1,0,0,1,0,1,0,0,1,0,0,0,1,0,0,2,0,0,2,0,1,0,0,2,2,2,2,0],[1,0,0,0,0,0,0,0,0,0,1,0,1,0,0,0,1,0,1,1,1,1,0,1,1,1,1,0],[1,1,0,0,0,0,0,1,0,0,1,2,1,0,2,0,2,0,0,0,0,0,2,0,2,0,2,0],[0,1,0,0,1,0,1,0,1,0,0,0,1,0,1,1,0,2,0,2,0,2,2,0,2,2,0,1],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,1,1,1,1,0,0,0,0],[0,0,0,1,0,1,1,0,0,1,1,0,1,1,0,0,0,0,1,0,0,1,1,0,1,0,0,1],[0,1,0,1,0,0,0,0,1,0,0,1,0,2,0,0,1,1,0,1,0,0,1,0,1,0,1,0],[1,1,0,0,0,0,1,0,1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,1,0,0,1,0],[1,1,0,0,1,0,0,0,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,1,1,0],[0,1,0,0,1,0,1,1,0,1,0,1,0,0,1,0,1,0,0,0,0,0,0,0,0,0,1,0],[1,0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0,0,0,0,1,0,1,1,0,0,1,0],[1,1,1,0,0,1,0,1,1,1,0,1,0,0,1,0,1,1,0,0,0,1,0,0,1,0,0,0],[0,1,1,1,0,0,0,1,0,1,1,1,0,0,0,0,1,1,0,1,1,0,1,1,0,1,1,0],[1,0,0,0,0,1,0,0,0,1,0,1,0,1,1,0,1,0,1,1,0,0,1,1,0,1,1,0],[1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,1,0,0,1,1,0,0,0,1,1,0,1],[1,1,0,1,1,1,1,1,0,0,1,1,1,1,1,1,1,0,0,0,0,0,1,1,1,1,1,0],[1,0,0,1,1,1,1,1,1,1,0,0,1,0,0,1,0,1,1,0,1,1,1,0,1,0,0,0],[0,1,0,0,0,0,0,0,1,0,0,0,0,2,0,0,1,1,1,0,1,1,1,1,1,1,1,1],[0,0,2,2,2,2,2,0,2,2,2,0,2,0,1,0,0,0,0,0,2,1,1,0,0,1,0,0],[0,0,0,1,1,0,1,0,1,1,1,0,1,0,0,1,1,1,1,1,0,0,0,1,1,1,1,0]],ug=[[[0,1,28],[2,3,4,5,7,9,10,12]],[[0,3,28],[2,3,4,5,7,9,10,12]],[[0,4,28],[2,3,4,5,7,9,10,12]],[[0,5,28],[2,3,4,5,7,9,10,12]],[[0,6,28],[2,3,4,5,7,9,10,12]],[[0,7,28],[2,3,4,5,7,9,10,12]],[[0,8,28],[2,3,4,5,7,9,10,12]],[[0,9,28],[2,3,4,5,7,9,10,12]],[[0,10,28],[2,3,4,5,7,9,10,12]],[[0,11,28],[2,3,4,5,7,9,10,12]],[[0,12,28],[2,3,4,5,7,9,10,12]],[[0,13,28],[2,3,4,5,7,9,10,12]],[[0,14,28],[2,3,4,5,7,9,10,12]],[[0,15,28],[2,3,4,5,7,9,10,12]],[[0,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,18,28],[2,3,4,5,7,9,10,12]],[[0,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,22,28],[2,3,4,5,7,9,10,12]],[[0,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,24,28],[2,3,4,5,7,9,10,12]],[[0,25,28],[2,3,4,5,7,9,10,12]],[[0,26,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[0,28,28],[2,3,4,5,7,9,10,12]],[[1,0,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,2,28],[2,3,5,6,8,11,16,20,27]],[[1,3,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,4,28],[2,3,5,8,27]],[[1,5,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,6,28],[2,3,5,8,27]],[[1,8,28],[2,3,5,6,8,11,16,20,27]],[[1,9,28],[2,3,5,6,8,11,16,20,27]],[[1,10,28],[2,3,5,6,8,11,16,20,27]],[[1,11,28],[2,3,5,6,8,11,16,20,27]],[[1,12,28],[2,3,5,6,8,11,16,20,27]],[[1,13,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,14,28],[2,3,5,6,8,11,16,20,27]],[[1,16,28],[2,3,5,6,8,11,16,20,27]],[[1,17,28],[2,3,5,8,27]],[[1,18,28],[2,3,5,6,8,11,16,20,27]],[[1,19,28],[2,3,5,6,8,11,16,20,27]],[[1,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,21,28],[2,3,5,6,8,11,16,20,27]],[[1,22,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,23,28],[2,3,5,8,27]],[[1,24,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,25,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,26,28],[2,3,4,5,6,8,9,11,16,20,27]],[[1,28,28],[2,3,4,5,6,8,9]],[[2,0,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,1,28],[17,18,19,21,22,23,24,25]],[[2,2,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,3,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,4,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,5,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,6,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,7,28],[17,18,19,21,22,23,24,25]],[[2,8,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,9,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,10,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,11,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,12,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,13,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,14,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,15,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,16,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,17,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,18,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,19,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,20,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,21,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,22,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,23,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,24,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,25,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,26,28],[11,16,17,18,19,21,22,23,24,25,26]],[[2,28,28],[11,16,17,18,19,21,22,23,24,25,26]],[[3,0,28],[1,2,4,15,18,27]],[[3,1,28],[1,2,4,15,18,27]],[[3,3,28],[1,2,4,15,18,27]],[[3,4,28],[1,2,4,15,18,27]],[[3,5,28],[1,2,4,15,18,27]],[[3,6,28],[1,2,4,15,18,27]],[[3,7,28],[1,2,4,15,18,27]],[[3,8,28],[1,2,4,15,18,27]],[[3,9,28],[1,2,4,15,18,27]],[[3,10,28],[1,2,4,15,18,27]],[[3,11,28],[1,2,4,15,18,27]],[[3,12,28],[1,2,27]],[[3,13,28],[1,2,4,15,18,27]],[[3,14,28],[1,2,27]],[[3,15,28],[1,2,4,15,18,27]],[[3,16,28],[1,2,4,15,18,27]],[[3,17,28],[1,2,4,15,18,27]],[[3,18,28],[1,2,4,15,18,27]],[[3,19,28],[1,2,4,15,18,27]],[[3,22,28],[1,2,4,15,18,27]],[[3,23,28],[1,2,4,15,18,27]],[[3,25,28],[1,2,4,15,18,27]],[[3,28,28],[1,2,4,15]],[[4,0,28],[11,14,15,27]],[[4,1,28],[11,14,15,27]],[[4,3,28],[11,14,15,27]],[[4,4,28],[11,14,15,27]],[[4,5,28],[11,14,15,27]],[[4,6,28],[11,14,15,27]],[[4,7,28],[11,14,15,27]],[[4,8,28],[11,14,15,27]],[[4,9,28],[11,14,15,27]],[[4,10,28],[11,14,15,27]],[[4,11,28],[11,14,15,27]],[[4,12,28],[11,14,15,27]],[[4,13,28],[11,14,15,27]],[[4,14,28],[11,14,15,27]],[[4,15,28],[11,14,15,27]],[[4,16,28],[11,14,15,27]],[[4,17,28],[11,14,15,27]],[[4,18,28],[11,14,15,27]],[[4,19,28],[11,14,15,27]],[[4,20,28],[11,14,15,27]],[[4,21,28],[11,14,15,27]],[[4,22,28],[11,14,15,27]],[[4,23,28],[11,14,15,27]],[[4,24,28],[11,14,15,27]],[[4,25,28],[11,14,15,27]],[[4,28,28],[11,14,15]],[[5,0,28],[1,2,4,6,7,9,15,27]],[[5,1,28],[1,2,4,6,7,9,15,27]],[[5,3,28],[1,2,4,6,7,9,15,27]],[[5,4,28],[1,2,4,6,7,9,15,27]],[[5,5,28],[1,2,4,6,7,9,15,27]],[[5,6,28],[1,2,4,6,7,9,15,27]],[[5,7,28],[1,2,4,6,7,9,15,27]],[[5,8,28],[1,2,4,6,7,9,15,27]],[[5,9,28],[1,2,4,6,7,9,15,27]],[[5,10,28],[1,2,4,6,7,9,15,27]],[[5,11,28],[1,2,4,6,7,9,15,27]],[[5,12,28],[1,2,4,6,7,9,15,27]],[[5,13,28],[1,2,4,6,7,9,15,27]],[[5,14,28],[1,2,4,6,7,9,15,27]],[[5,15,28],[1,2,4,6,7,9,15,27]],[[5,16,28],[1,2,4,6,7,9,15,27]],[[5,17,28],[1,2,4,6,7,9,15,27]],[[5,18,28],[1,2,4,6,7,9,15,27]],[[5,19,28],[1,2,4,6,7,9,15,27]],[[5,20,28],[1,2,4,6,7,9,15,27]],[[5,21,28],[1,2,4,6,7,9,15,27]],[[5,22,28],[1,2,4,6,7,9,15,27]],[[5,23,28],[1,2,4,6,7,9,15,27]],[[5,24,28],[1,2,4,6,7,9,15,27]],[[5,25,28],[1,2,4,6,7,9,15,27]],[[5,26,28],[1,2,4,6,7,9,15,27]],[[5,28,28],[1,2,4,6,7,9,15]],[[6,0,28],[1,15,27]],[[6,1,28],[1,15,27]],[[6,2,28],[1,15,27]],[[6,3,28],[1,15,27]],[[6,4,28],[1,15,27]],[[6,5,28],[1,15,27]],[[6,6,28],[1,15,27]],[[6,7,28],[1,15,27]],[[6,8,28],[1,15,27]],[[6,9,28],[1,15,27]],[[6,10,28],[1,15,27]],[[6,11,28],[1,15,27]],[[6,12,28],[1,15,27]],[[6,13,28],[1,15,27]],[[6,14,28],[1,15,27]],[[6,15,28],[1,15,27]],[[6,16,28],[1,15,27]],[[6,17,28],[1,15,27]],[[6,18,28],[1,15,27]],[[6,19,28],[1,15,27]],[[6,21,28],[1,15,27]],[[6,22,28],[1,15,27]],[[6,23,28],[1,15,27]],[[6,24,28],[1,15,27]],[[6,25,28],[1,15,27]],[[6,26,28],[1,15,27]],[[6,28,28],[1,15]],[[7,0,28],[2,3,5,9,11,16,19]],[[7,1,28],[2,3,5,9,11,16,19]],[[7,3,28],[2,3,5,9,11,16,19]],[[7,4,28],[2,3,5,9,11,16,19]],[[7,5,28],[2,3,5,9,11,16,19]],[[7,6,28],[2,3,5,9,11,16,19]],[[7,8,28],[2,3,5,9,11,16,19]],[[7,9,28],[2,3,5,9,11,16,19]],[[7,10,28],[2,3,5,9,11,16,19]],[[7,11,28],[2,3,5,9,11,16,19]],[[7,12,28],[2,3,5,9,11,16,19]],[[7,13,28],[2,3,5,9,11,16,19]],[[7,14,28],[2,3,5,9,11,16,19]],[[7,15,28],[2,3,5,9,11,16,19]],[[7,16,28],[2,3,5,9,11,16,17,19,20]],[[7,17,28],[2,3,5,9,11,16,17,19,20]],[[7,18,28],[2,3,5,9,11,16,19]],[[7,19,28],[2,3,5,9,11,16,17,19,20]],[[7,20,28],[2,3,5,9,11,16,17,19,20]],[[7,21,28],[2,3,5,9,11,16,17,19,20]],[[7,22,28],[2,3,5,9,11,16,19]],[[7,23,28],[2,3,5,9,11,16,17,19,20]],[[7,24,28],[2,3,5,9,11,16,19]],[[7,25,28],[2,3,5,9,11,16,19]],[[7,26,28],[2,3,5,9,11,16,17,19,20]],[[7,28,28],[2,3,5,9]],[[8,0,28],[2,3,4,7,10,12,27]],[[8,1,28],[2,3,4,5,7,9,10,12,27]],[[8,2,28],[2,3,4,7,10,12,27]],[[8,3,28],[2,3,4,7,10,12,27]],[[8,4,28],[2,3,4,7,10,12,27]],[[8,5,28],[2,3,4,7,10,12,27]],[[8,6,28],[2,3,4,7,10,12,27]],[[8,8,28],[2,3,4,7,10,12,27]],[[8,10,28],[2,3,4,7,10,12,27]],[[8,11,28],[2,3,4,5,7,9,10,12,27]],[[8,12,28],[2,10,27]],[[8,13,28],[2,3,4,7,10,12,27]],[[8,14,28],[2,10,27]],[[8,15,28],[2,3,4,7,10,12,27]],[[8,18,28],[2,3,4,7,10,12,27]],[[8,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,21,28],[1,2,10,27]],[[8,22,28],[2,3,4,5,7,9,10,12,27]],[[8,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[8,25,28],[2,3,4,5,7,9,10,12,27]],[[8,26,28],[1,2,3,4,6,7,8,10,12,20,27]],[[8,28,28],[2,3,4,5,7,9,10,12,27]],[[9,0,28],[1,2,5,27]],[[9,1,28],[2,3,5,27]],[[9,2,28],[2,3,5,27]],[[9,3,28],[1,2,5,27]],[[9,4,28],[2,3,5,27]],[[9,5,28],[1,2,3,4,5,12,27]],[[9,6,28],[2,3,5,12,27]],[[9,7,28],[2,3,5,27]],[[9,8,28],[2,5,27]],[[9,9,28],[2,3,5,27]],[[9,10,28],[2,3,5,27]],[[9,11,28],[2,3,5,27]],[[9,12,28],[2,3,5,27]],[[9,13,28],[1,2,3,4,5,12,27]],[[9,14,28],[2,3,5,27]],[[9,15,28],[2,5,27]],[[9,17,28],[2,3,5,27]],[[9,18,28],[2,3,5,27]],[[9,19,28],[2,3,5,27]],[[9,20,28],[1,2,3,4,5,12,27]],[[9,21,28],[2,3,5,27]],[[9,23,28],[2,3,5,12,27]],[[9,25,28],[1,2,3,4,5,12,27]],[[9,26,28],[1,2,3,4,5,12,27]],[[9,28,28],[1,2,3,4,5,12,27]],[[10,0,28],[1,2,4,6,7,10,15,27]],[[10,1,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,2,28],[1,2,4,6,7,10,15,27]],[[10,4,28],[1,2,4,6,7,10,15,27]],[[10,5,28],[1,2,4,6,7,10,15,27]],[[10,6,28],[1,2,4,6,7,10,15,27]],[[10,7,28],[1,2,4,6,7,10,15,27]],[[10,8,28],[1,2,4,6,7,10,15,27]],[[10,9,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,10,28],[1,2,4,6,7,10,15,27]],[[10,11,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,12,28],[1,2,4,6,7,10,15,27]],[[10,13,28],[1,2,4,6,7,10,15,27]],[[10,14,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,15,28],[1,2,4,6,7,10,15,27]],[[10,16,28],[1,2,4,6,7,10,15,27]],[[10,18,28],[1,2,4,6,7,10,15,27]],[[10,20,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,22,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,23,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,24,28],[1,2,4,6,7,9,10,15,18,23,27]],[[10,26,28],[1,2,4,6,7,10,15,27]],[[10,28,28],[1,2,4,7,15,23]],[[11,0,28],[0,1,7,27]],[[11,1,28],[27]],[[11,2,28],[7,27]],[[11,3,28],[0,1,7,27]],[[11,4,28],[27]],[[11,5,28],[0,1,7,27]],[[11,6,28],[0,27]],[[11,7,28],[27]],[[11,8,28],[7,27]],[[11,9,28],[7,27]],[[11,10,28],[7,27]],[[11,11,28],[7,27]],[[11,12,28],[7,27]],[[11,13,28],[0,1,7,27]],[[11,14,28],[7,27]],[[11,15,28],[7,27]],[[11,16,28],[7,27]],[[11,19,28],[7,27]],[[11,22,28],[0,1,7,27]],[[11,23,28],[0,27]],[[11,25,28],[0,1,7,27]],[[11,28,28],[0,1,7,27]],[[12,0,28],[2,3,4,5,6,9,11]],[[12,1,28],[2,3,4,5,6,9,11]],[[12,3,28],[2,3,4,5,6,9,11]],[[12,4,28],[2,3,4,5,6,9,11]],[[12,5,28],[2,3,4,5,6,9,11]],[[12,6,28],[2,3,4,5,6,9,11]],[[12,7,28],[2,3,4,5,6,9,11]],[[12,8,28],[2,3,4,5,6,9,11]],[[12,9,28],[2,3,4,5,6,9,11]],[[12,10,28],[2,3,4,5,6,9,11]],[[12,11,28],[2,3,4,5,6,9,11]],[[12,13,28],[2,3,4,5,6,9,11]],[[12,14,28],[2,3,4,5,6,9,11]],[[12,15,28],[2,3,4,5,6,9,11]],[[12,16,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,17,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,18,28],[2,3,4,5,6,9,11]],[[12,19,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,20,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,21,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,22,28],[2,3,4,5,6,9,11]],[[12,23,28],[2,3,4,5,6,8,9,11,16,20,27]],[[12,24,28],[2,3,4,5,6,9,11]],[[12,25,28],[2,3,4,5,6,9,11]],[[12,28,28],[2,3,4,5,6,9,11]],[[13,0,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,1,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,2,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,3,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,4,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,5,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,6,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,7,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,8,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,9,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,10,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,11,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,12,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,13,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,14,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,15,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,16,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,17,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,19,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,20,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,21,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,22,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,23,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,24,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,25,28],[0,1,2,3,4,5,6,7,8,9,10,12,20,27]],[[13,28,28],[1,2,3,4,5,6,7,8,9,10,12]],[[14,0,28],[4,5,6,8,27]],[[14,3,28],[4,5,6,8,27]],[[14,4,28],[5,6,8,27]],[[14,5,28],[4,5,6,8,27]],[[14,6,28],[4,5,6,8,27]],[[14,8,28],[5,6,8,27]],[[14,9,28],[5,6,8,27]],[[14,10,28],[5,6,8,27]],[[14,11,28],[5,6,8,27]],[[14,12,28],[5,6,8,27]],[[14,13,28],[4,5,6,8,27]],[[14,15,28],[5,6,8,27]],[[14,28,28],[4,5,6,8,27]],[[15,0,28],[2,8,9,27]],[[15,3,28],[2,8,9,27]],[[15,4,28],[2,8,9,27]],[[15,5,28],[2,8,9,27]],[[15,6,28],[2,8,9,27]],[[15,7,28],[2,8,9,27]],[[15,8,28],[2,8,9,27]],[[15,9,28],[2,3,4,5,6,8,9,11,27]],[[15,10,28],[2,3,4,5,6,8,9,11,27]],[[15,11,28],[2,3,4,5,6,8,9,11,27]],[[15,12,28],[2,3,4,5,6,8,9,11,27]],[[15,13,28],[2,3,4,5,6,8,9,11,27]],[[15,14,28],[2,3,4,5,6,8,9,11,27]],[[15,16,28],[2,3,4,5,6,8,9,11,27]],[[15,17,28],[2,3,4,5,6,8,9,11,27]],[[15,18,28],[2,8,9,27]],[[15,19,28],[2,3,4,5,6,8,9,11,27]],[[15,20,28],[2,3,4,5,6,8,9,11,27]],[[15,21,28],[2,3,4,5,6,8,9,11,27]],[[15,22,28],[2,3,4,5,6,8,9,11,27]],[[15,23,28],[2,3,4,5,6,8,9,11,27]],[[15,24,28],[2,8,9,27]],[[15,25,28],[2,3,4,5,6,8,9,11,27]],[[15,26,28],[2,3,4,5,6,8,9,11,27]],[[15,28,28],[2,3,4,5,6,8,9,11,27]],[[16,0,28],[0,1,7,27]],[[16,1,28],[0,27]],[[16,2,28],[0,1,7,27]],[[16,3,28],[0,1,7,27]],[[16,4,28],[0,1,7,27]],[[16,5,28],[0,1,7,27]],[[16,7,28],[0,27]],[[16,8,28],[0,1,7,27]],[[16,9,28],[0,1,7,27]],[[16,10,28],[0,1,7,27]],[[16,11,28],[0,1,7,27]],[[16,12,28],[0,1,7,27]],[[16,13,28],[0,1,7,27]],[[16,15,28],[0,1,7,27]],[[16,16,28],[0,1,7,27]],[[16,20,28],[0,1,7,27]],[[16,28,28],[0,1,7,27]],[[17,0,28],[27]],[[17,1,28],[27]],[[17,2,28],[27]],[[17,3,28],[27]],[[17,5,28],[27]],[[17,6,28],[27]],[[17,7,28],[27]],[[17,8,28],[27]],[[17,9,28],[27]],[[17,10,28],[27]],[[17,12,28],[27]],[[17,13,28],[0,27]],[[17,15,28],[27]],[[17,17,28],[27]],[[17,28,28],[0,27]],[[18,0,28],[27]],[[18,2,28],[0,1,7,27]],[[18,3,28],[27]],[[18,5,28],[27]],[[18,10,28],[0,1,7,27]],[[18,28,28],[0,1,7,27]],[[19,0,28],[0,1,7,27]],[[19,1,28],[27]],[[19,2,28],[7,27]],[[19,3,28],[0,1,7,27]],[[19,4,28],[7,27]],[[19,5,28],[0,1,7,27]],[[19,6,28],[0,1,7,27]],[[19,7,28],[27]],[[19,8,28],[7,27]],[[19,10,28],[7,27]],[[19,11,28],[7,27]],[[19,12,28],[7,27]],[[19,13,28],[0,1,7,27]],[[19,14,28],[7,27]],[[19,15,28],[7,27]],[[19,19,28],[7,27]],[[19,28,28],[0,1,7,27]],[[20,0,28],[27]],[[20,1,28],[27]],[[20,2,28],[7,27]],[[20,3,28],[27]],[[20,5,28],[27]],[[20,6,28],[27]],[[20,7,28],[27]],[[20,8,28],[27]],[[20,9,28],[7,27]],[[20,10,28],[7,27]],[[20,11,28],[7,27]],[[20,12,28],[27]],[[20,13,28],[0,1,7,27]],[[20,15,28],[27]],[[20,16,28],[7,27]],[[20,20,28],[0,1,7,27]],[[20,23,28],[0,1,7,27]],[[20,24,28],[27]],[[20,28,28],[0,1,7,27]],[[21,0,28],[0,27]],[[21,1,28],[27]],[[21,2,28],[27]],[[21,3,28],[0,27]],[[21,5,28],[0,27]],[[21,6,28],[0,27]],[[21,7,28],[27]],[[21,8,28],[27]],[[21,9,28],[27]],[[21,12,28],[27]],[[21,13,28],[0,27]],[[21,15,28],[27]],[[21,17,28],[27]],[[21,28,28],[0,27]],[[22,0,28],[0,7,27]],[[22,2,28],[7,27]],[[22,3,28],[0,7,27]],[[22,5,28],[0,1,7,27]],[[22,7,28],[27]],[[22,10,28],[7,27]],[[22,12,28],[7,27]],[[22,13,28],[0,1,7,27]],[[22,22,28],[0,1,7,27]],[[22,25,28],[0,1,7,27]],[[22,28,28],[0,7,27]],[[23,0,28],[27]],[[23,1,28],[27]],[[23,2,28],[7,27]],[[23,3,28],[27]],[[23,4,28],[27]],[[23,5,28],[27]],[[23,7,28],[27]],[[23,8,28],[27]],[[23,9,28],[7,27]],[[23,10,28],[7,27]],[[23,12,28],[7,27]],[[23,13,28],[0,1,7,27]],[[23,15,28],[27]],[[23,16,28],[7,27]],[[23,17,28],[7,27]],[[23,21,28],[7,27]],[[23,23,28],[0,1,7,27]],[[23,28,28],[0,1,7,27]],[[24,0,28],[0,1,7,27]],[[24,1,28],[7,27]],[[24,2,28],[7,27]],[[24,3,28],[0,1,7,27]],[[24,5,28],[0,1,7,27]],[[24,7,28],[7,27]],[[24,8,28],[7,27]],[[24,12,28],[7,27]],[[24,15,28],[7,27]],[[24,28,28],[0,1,7,27]],[[25,0,28],[0,7,27]],[[25,1,28],[7,27]],[[25,2,28],[7,27]],[[25,3,28],[0,7,27]],[[25,5,28],[0,1,7,27]],[[25,6,28],[0,1,7,27]],[[25,7,28],[7,27]],[[25,8,28],[7,27]],[[25,9,28],[7,27]],[[25,10,28],[7,27]],[[25,12,28],[7,27]],[[25,13,28],[0,1,7,27]],[[25,25,28],[0,1,7,27]],[[25,28,28],[0,7,27]],[[26,0,28],[7,27]],[[26,1,28],[7,27]],[[26,2,28],[7,27]],[[26,3,28],[7,27]],[[26,4,28],[7,27]],[[26,5,28],[7,27]],[[26,6,28],[7,27]],[[26,7,28],[7,27]],[[26,8,28],[7,27]],[[26,9,28],[7,27]],[[26,10,28],[7,27]],[[26,12,28],[7,27]],[[26,28,28],[7,27]],[[28,28,28],[0,2,4,5,6,7,9,10,12,13]]],dg={kind:tg,lang:eg,vocab:ng,H:ig,e:sg,C:rg,K:og,Q:ag,E:lg,W1:cg,W2:hg,contexts:ug},fg={A:1.86,B:1.14,C:1.45},E0={B:1.43,C:2.06},pg={PLA:.2824,PETG:.1883},w0=2.6,Zr=.00981,Ti=(i,t,e)=>Math.max(t,Math.min(e,i)),T0=(i,t)=>i===1?!!t:i===2?!t:!1;class C1{constructor(t,e={}){this.m=t,this.V=t.vocab.length,this.words=[this.V,this.V,this.V],this.o={mu:.3,drag:0,grow:0,mat:"PLA",leaf:.5,...e},this.reset()}reset(){const t=this.m,e=n=>new Float64Array(n);this.x={A:e(t.W1.length),B:e(t.H),C:e(this.V)},this.S={B:0,C:0},this.hand={B:null,C:null},this.card=-6,this.cardTo=-6,this.load={A:e(t.W1.length),B:e(t.H)},this.blocked={B:[],C:[]}}set(t){Object.assign(this.o,t)}logic(t=this.words){const e=this.m,n=t.flatMap(r=>e.E[r]),s=Array.from({length:e.H},(r,a)=>n.some((o,l)=>T0(e.W1[l][a],o))?0:1);return{x:n,y:s,f:e.vocab.map((r,a)=>s.some((o,l)=>T0(e.W2[l][a],o))?0:1)}}get size(){const t=ze,e=this.o.grow;return{T:t.tooth/2+e,slack:t.slack-2*e,back:t.slack+t.back-2*e,free:t.stroke+t.over-2*e,play:t.play-2*e,k:pg[this.o.mat]*(this.o.leaf/.5)**3}}get wedged(){const t=this.size;return t.play<0||t.slack<0}friction(t){return this.o.mu*fg[t]*Zr+this.o.drag}step(t){const e=Math.max(1,Math.ceil(t/.004));for(let n=0;n<e;n++)this.sub(t/e)}sub(t){const{x:e,S:n,hand:s,m:r}=this,{k:a,slack:o,back:l,play:c}=this.size,h=ze,u=1-Math.exp(-t/.025),f=this.wedged;for(const g of["B","C"]){const m=e[g].length;let d=s[g];if(d===null){let M=0;for(const b of e[g])M+=a*(b-n[g]);const v=this.o.mu*E0[g]*Zr;d=Math.abs(M)>v?n[g]+(M-Math.sign(M)*v)/(m*a):n[g],n[g]+=(d-n[g])*u}else n[g]+=Ti(d-n[g],-14*t,14*t);n[g]=Ti(n[g],-.24,h.pull+.15)}this.load.A.fill(0),this.load.B.fill(0),this.upper("B","A",r.W1,u,f),this.upper("C","B",r.W2,u,f),this.card+=Ti(this.cardTo-this.card,-30*t,30*t);const p=this.words.flatMap(g=>r.E[g]),_=[];for(let g=0;g<e.A.length;g++){const m=this.friction("A")+2*this.o.mu*this.load.A[g],d=m/a;let M=Ti(e.A[g],-d,d),v=a*Math.abs(e.A[g]);p[g]&&this.card>M&&(M=this.card,v=9),f&&v<9&&(M=e.A[g]);const b=this.under("A",g,M,v);p[g]&&this.card>b+.05&&_.push(b),e.A[g]+=(b-e.A[g])*(v===9?1:u)}_.length&&(this.card=Math.min(this.card,Math.min(..._)+.05)),this.cardStuck=_.length>0}upper(t,e,n,s,r){const{x:a,S:o}=this,{T:l,slack:c,back:h,free:u,play:f,k:p}=this.size,_=this.o.grow,g=ze.stroke/2,m=this.friction(t),d=this.blocked[t]=[];for(let M=0;M<a[t].length;M++){const v=a[t][M];let b=-f,R=f,T=-1,C=!1;for(let L=0;L<n.length;L++){const F=n[L][M];if(!F)continue;C=!0;const V=a[e][L]-g;F===1?b=Math.max(b,V+l+_):R=Math.min(R,V-l-_),T<0&&(F===1?V+l+_>f:V-l-_<-f)&&(T=L)}T<0&&b>R+1e-9&&(T=n.findIndex(L=>L[M]));const H=v>c+f+1e-6,y=T>=0&&!H?c+f:C||t==="B"?u+f:9,w=p*(o[t]-v),N=m+(t==="B"?2*this.o.mu*this.load.B[M]:0),W=N/p;let Q=Ti(v,o[t]-W,o[t]+W);r&&(Q=v),Q=Ti(Q,-h-f,y),T>=0&&!H&&o[t]-W>y&&(d.push(M),this.load[e][T]+=w),a[t][M]=v+(t==="B"?this.under("B",M,Q,Math.abs(w))-v:Q-v)*s}}under(t,e,n,s){const r=t==="A"?"B":"C",a=t==="A"?this.m.W1[e]:this.m.W2[e],o=this.x[r],{T:l,slack:c,play:h}=this.size,u=this.o.grow,f=ze.stroke/2,p=this.x[t][e];if(Math.abs(n-p)<1e-6)return n;for(let _=0;_<o.length;_++){if(!a[_]||o[_]<=c+.9*h)continue;const g=a[_]===1?f-l-u+h:f+l+u-h;(a[_]===1?n>g&&p<=g+.02:n<g&&p>=g-.02)&&(this.hand[r]===null&&o[_]<=c+h+ze.bevel-.05&&s>2*this.friction(r)*1.9?o[_]=c+.9*h:n=g)}return n}force(t){const{k:e}=this.size,n=this.friction(t);if(this.hand[t]===null)return 0;let s=0;for(const r of this.x[t])s+=e*(this.S[t]-r);return Math.abs(s)+n*.5+this.o.mu*E0[t]*Zr}wrong(){const{x:t,y:e,f:n}=this.logic(),s=ze.pull-.1,r=this.cardTo>0,a={A:[],B:[],C:[]},o=(l,c,h)=>this.x[l].forEach((u,f)=>{(h==="out"?c[f]?u<(l==="C"?1.5:2.05):u>1:Math.abs(u)>(l==="A"?.5:.45))&&a[l].push(f)});return this.card>w0-.05||this.cardStuck?o("A",t,"out"):!r&&this.card<-5&&o("A",t,"in"),this.S.B>s?o("B",e,"out"):this.S.B<.1&&o("B",e,"in"),this.S.C>s?o("C",n,"out"):this.S.C<.1&&o("C",n,"in"),a}static moves(t="push"){const e=n=>t==="push"?[[s=>{s.hand[n]=-.4},.7],[s=>{s.hand[n]=null},.25]]:[[s=>{s.hand[n]=null},.9]];return[["Drop in the cards. They push the input bars",[[n=>{n.cardTo=w0},.7]]],["Pull comb B and hold it",[[n=>{n.hand.B=ze.pull},.8]]],["Pull comb C and hold it",[[n=>{n.hand.C=ze.pull},.9]]],[t==="push"?"Push comb C home":"Let go of comb C",e("C")],[t==="push"?"Push comb B home":"Let go of comb B",e("B")],["Take the cards out",[[n=>{n.cardTo=-6},.8]]]]}}const R1={...ze,over2:.6,mid:1.4,thin:.9,stiff:.8,c1:.3,c2:.85,c3:.45,c4:.9,loose:{A:1,B:.5,C:.9,D:.55,G:.4,L:.22},fit:.15},P1=(i,t)=>t==="write"||t==="gate"||t==="hold"?[i.tooth/2,i.thin/2]:t==="door"?[i.thin/2,i.tooth/2]:[i.tooth/2,i.tooth/2];function mg(i,t){const e=i.stroke,[n,s]=P1(i,t),r=n+i.slack,a=e/2+s+i.slack+i.over,o=-e-n-i.over,l=r+i.back,c=e/2+s+i.over;if(t==="open")return Up(i,0);if(t==="not1")return[[-r,l,-a,a],[o,l,-a,s]];if(t==="not0")return[[-r,l,-a,a],[o,l,-s,a]];if(t==="read")return[[-(i.mid+n),l,-a,a],[o,l,-a,-e/2+s+i.slack]];if(t==="write")return[[-(i.mid+n),l,-a,c],[o,l,-a,-e/2+s+i.c1],[o,l,e/2-s-i.c4,c]];if(t==="gate")return[[o-i.back,-i.mid+n,-a,c],[o-i.back,l,-a,-e/2+s+i.c2],[o-i.back,l,e/2-s-i.c3,c]];if(t==="hold"){const h=2*i.loose.G+.15,u=-i.pull-n-h,f=n+i.over2+h;return[[u,-i.mid+n,-a,c],[u,f,-a,-e/2+s+i.c2],[u,f,e/2-s-i.c3,c]]}if(t==="door"){const h=i.bar/2+.3;return[[o,l,-h,-e/2+s+i.slack],[-n-i.c2,l,-h,h],[o,-e+n+i.c3,-h,h]]}throw new Error("no such pocket "+t)}function Po(i){const t=i.V,e=i.regs.map((a,o)=>({...a,k:o,set:new Set(a.writes)})),n=[];for(const a of e)for(let o=0;o<a.bits;o++)n.push({reg:a.k,code:a.tap+o});for(let a=0;a<i.noise;a++)n.push({reg:-1,noise:a});const s=[],r=n.length;for(let a=0;a<r;a++)for(let o=0;o<i.H;o++)s.push(["A",a,"B",o,["open","not1","not0"][i.W1[a][o]]]);for(let a=0;a<i.H;a++)for(let o=0;o<t;o++)i.W2[a][o]&&s.push(["B",a,"C",o,["open","not1","not0"][i.W2[a][o]]]);n.forEach((a,o)=>{a.reg>=0&&s.push(["A",o,"D",a.code,"write"]),s.push(["A",o,"G",Math.max(0,a.reg),a.reg>0?"gate":"hold"])});for(let a=0;a<t;a++){for(let o=0;o<i.e;o++)i.E[a][o]&&s.push(["D",o,"C",a,"read"]);for(const o of e)o.set.has(a)||s.push(["G",o.k,"C",a,"read"]);s.push(["L",0,"C",a,"door"])}return{V:t,R:r,H:i.H,e:i.e,G:e.length,regs:e,cols:n,X:s,count:{A:r,B:i.H,C:t,D:i.e,G:e.length,L:1}}}const L1=["B+","C+","L+","C-","B-","G+","D+","A+","G-","A-","D-","L-"];function gg(i,t=L1,e=.72){const n=360/t.length,s=n*e/2,r={};return t.forEach((o,l)=>{var c;return(r[c=o[0]]??(r[c]=[])).push([n*(l+.5),o[1]==="+"])}),{step:n,half:s,at:(o,l)=>{const c=(o==="L"?0:-i.over2)-i.loose[o],h=(o==="L"?i.stroke:i.pull)+i.loose[o];if(!r[o])return o==="L"?0:-i.over2;let u=null;for(const[p,_]of r[o]){const g=(l-p+540)%360-180;if(Math.abs(g)<s){const m=(g+s)/(2*s),d=.5-.5*Math.cos(Math.PI*m);return c+(h-c)*(_?d:1-d)}}let f=1e9;for(const[p,_]of r[o]){const g=((l-p)%360+360)%360;g<f&&(f=g,u=_)}return u?h:c},moves:t,tracks:Object.keys(r)}}const A0=i=>{const t=[...new Set(i.flatMap(n=>[n[0],n[1]]))].sort((n,s)=>n-s),e=[];for(let n=0;n+1<t.length;n++){const s=(t[n]+t[n+1])/2,r=i.filter(o=>o[0]<=s&&o[1]>=s).map(o=>[o[2],o[3]]).sort((o,l)=>o[0]-l[0]),a=[];for(const o of r)a.length&&o[0]<=a.at(-1)[1]+1e-9?a.at(-1)[1]=Math.max(a.at(-1)[1],o[1]):a.push([...o]);e.push([t[n],t[n+1],a])}return e},_g=i=>i.map(([t,e,n,s])=>[n,s,t,e]);function Is(i,t,e,n,s){let r=-99,a=99;if(t-n<i[0][0]-1e-6||t+n>i.at(-1)[1]+1e-6)return null;for(const[o,l,c]of i){if(t+n<=o+1e-6||t-n>=l-1e-6)continue;const h=c.find(u=>e-s>=u[0]-1e-6&&e+s<=u[1]+1e-6);if(!h)return null;r=Math.max(r,h[0]+s),a=Math.min(a,h[1]-s)}return[r,a]}class vg{constructor(t,e={}){this.m=t,this.o=e;const n=this.L={...R1,...e.L},s=this.P=Po(t),r=this.rng=e.rng||Ao(e.seed||5),a=e.play||0,o=(e.fat||0)/2;this.cam=gg(n,e.moves||L1),this.shapes={};for(const l of["open","not1","not0","read","write","gate","hold","door"]){const c=mg(n,l);this.shapes[l]=[A0(_g(c)),A0(c),...P1(n,l).map(h=>h+o)]}this.pos={},this.side={},this.at={};for(const[l,c]of Object.entries(s.count))this.pos[l]=new Float64Array(c),this.side[l]=Float64Array.from({length:c},()=>(r()*2-1)*a),this.at[l]=Array.from({length:c},()=>[]);for(const l of s.X)this.at[l[0]][l[1]].push([l,0]),this.at[l[2]][l[3]].push([l,1]);this.noise=new Array(t.noise).fill(0),this.angle=0,this.jams=[],this.load={},this.log=null,this.held=-1,this.pos.A.fill(0),this.spine={},this.drive={},this.back={};for(const l of"ABCDGL")this.back[l]=typeof e.back=="object"?e.back[l]||0:n.loose[l]*(e.back??1);this.set(0)}set(t){var e,n;for(const s of["A","B","C","D","G","L"])this.drive[s]=this.cam.at(s,t-(((e=this.o.late)==null?void 0:e[s])||0))-(((n=this.o.lost)==null?void 0:n[s])||0),this.settle(s)}settle(t){const e=this.drive[t],n=this.cam.tracks.includes(t)?this.back[t]:0,s=Array.from(this.pos[t]).slice(t==="G"?1:0),r=t==="L"?this.spine.L??0:s.length?s.reduce((o,l)=>o+l,0)/s.length:this.spine[t]??e,a=this.spine[t];return this.spine[t]=Math.min(e+n,Math.max(e-n,r)),Math.abs(this.spine[t]-(a??1e9))>.001}range(t,e){let n=-99,s=99;const{pos:r,side:a,L:o}=this,l=r[t][e];for(const[[c,h,u,f,p],_]of this.at[t][e]){const g=a[c][h]-r[u][f],m=r[c][h]-o.stroke/2-a[u][f],[d,M,v,b]=this.shapes[p],R=_?Is(d,m,g,b,v):Is(M,g,m,v,b);if(!R)return this.jams.push(`${this.angle}°: ${c}${h} and ${u}${f} do not fit (${p})`),[l,l];_?(n=Math.max(n,a[c][h]-R[1]),s=Math.min(s,a[c][h]-R[0])):(n=Math.max(n,R[0]+o.stroke/2+a[u][f]),s=Math.min(s,R[1]+o.stroke/2+a[u][f]))}return[n,s]}move(t,e){const{L:n,o:s}=this,r=this.pos[t],a=(s.lag||0)+(s.mu?s.mu*(this.load[t+e]||0)/this.rate(t):0);let o=this.spine[t];t==="A"&&this.P.cols[e].reg<0&&!this.noise[this.P.cols[e].noise]&&(o=Math.min(o,this.o.near??.6)),t==="C"&&this.held===e&&(o=Math.max(o,n.stroke-.3));const l=t==="L"||t==="G"&&e===0;if(l||(o=Math.max(0,o)),!l&&Math.abs(o-r[e])<=a*(o===0&&this.spine[t]<-n.over2/2?0:1)||(!l&&a&&(o-=Math.sign(o-r[e])*a*(o===0&&this.spine[t]<-n.over2/2?0:1)),Math.abs(o-r[e])<1e-9))return!1;const[c,h]=this.range(t,e),u=Math.min(h,Math.max(c,o));l&&Math.abs(u-o)>.02&&this.jams.push(`${this.angle}°: ${t}${e} is driven but stuck at ${u.toFixed(2)} instead of ${o.toFixed(2)}`);const f=Math.abs(u-r[e])>1e-9;return r[e]=u,f}rate(t){return t==="G"?(this.L.stiff/this.L.leaf)**3:1}press(){const t=this.load={},{pos:e,side:n,L:s}=this;if(this.o.mu)for(const r of"ABCDG")for(let a=r==="G"?1:0;a<e[r].length;a++){const o=(this.spine[r]-e[r][a])*this.rate(r),l=e[r][a],c=[];if(!(Math.abs(o)<.02||o<0&&l<.01)){for(const[[h,u,f,p,_],g]of this.at[r][a]){const m=n[h][u]-e[f][p],d=e[h][u]-s.stroke/2-n[f][p],[M,v,b,R]=this.shapes[_],T=g?Is(M,d,m,R,b):Is(v,m,d,b,R);if(!T)continue;const C=g?n[h][u]-T[o>0?0:1]:T[o>0?1:0]+s.stroke/2+n[f][p];Math.abs(C-l)<.02&&c.push(g?h+u:f+p)}for(const h of c)t[h]=(t[h]||0)+Math.abs(o)/c.length}}}turn(t,e=1){var s;const n=Object.entries(this.P.count).flatMap(([r,a])=>Array.from({length:a},(o,l)=>[r,l]));for(;this.angle<t-1e-9;){if(this.angle=Math.min(t,this.angle+e),this.set(this.angle%360),this.press(),this.jams.length>20)return;for(let r=n.length-1;r>0;r--){const a=Math.floor(this.rng()*(r+1));[n[r],n[a]]=[n[a],n[r]]}for(let r=0;r<12;r++){let a=!1;for(const[o,l]of n)this.move(o,l)&&(a=!0);for(const o of"ABCDG")this.settle(o)&&(a=!0);if(!a)break}(s=this.log)==null||s.call(this,this)}}bit(t){return Array.from(this.pos[t],e=>e>this.L.mid?1:0)}force(t,e){return t==="L"?0:Array.from(this.pos[t]).reduce((n,s)=>n+e*this.rate(t)*(this.spine[t]-s),0)}}class xg{constructor(t){this.m=t,this.P=Po(t),this.start=t.regs.map(()=>t.V)}inputs(t,e){return this.P.cols.map(n=>n.reg<0?e[n.noise]:this.m.E[t[n.reg]][n.code])}step(t,e){const{m:n}=this,s=this.inputs(t,e),r=(l,c)=>l===1?c:l===2?!c:!1,a=Array.from({length:n.H},(l,c)=>s.some((h,u)=>r(n.W1[u][c],h))?0:1),o=Array.from({length:n.V},(l,c)=>a.some((h,u)=>r(n.W2[u][c],h))?0:1);return{x:s,y:a,free:o,words:o.flatMap((l,c)=>l?[c]:[])}}next(t,e){return t.map((n,s)=>this.P.regs[s].set.has(e)?e:n)}}function cr(i){const t=i.vocab.split(" "),e=n=>n.split(" ").map(s=>[...s].map(Number));return{kind:"crank",vocab:t,V:t.length-1,H:i.H,e:i.e,noise:i.noise,patterns:i.patterns.map(n=>Array.from({length:i.noise},(s,r)=>n>>r&1)),regs:i.regs.map(n=>({...n,writes:n.writes.split(" ").map(s=>t.indexOf(s))})),E:e(i.E),W1:e(i.W1),W2:e(i.W2)}}const Re=cr({vocab:"fox moon sings to .",e:3,H:6,noise:1,patterns:[0,1],regs:[{name:"newest word",writes:"fox moon sings to .",tap:0,bits:3},{name:"who",writes:"fox moon .",tap:0,bits:1},{name:"place",writes:"to .",tap:2,bits:1}],E:"011 111 101 001 000",W1:"000000 101021 221001 020100 121200 001002",W2:"1110 0111 1011 1011 1101 0111"});cr({vocab:"fox moon sings to .",e:3,H:5,noise:0,patterns:[0],regs:[{name:"newest word",writes:"fox moon sings to .",tap:0,bits:3},{name:"who",writes:"fox moon .",tap:0,bits:1},{name:"place",writes:"to .",tap:2,bits:1}],E:"111 011 001 001 000",W1:"10000 10120 20122 01002 12002",W2:"1110 0111 0011 1101 1011"});cr({vocab:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",e:6,H:20,noise:4,patterns:[3,5,9,6,10,12],regs:[{name:"newest word",writes:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",tap:0,bits:6},{name:"creature",writes:"crow frog fox moth ghost cat . of",tap:0,bits:4},{name:"weather",writes:"moon rain snow star wind .",tap:0,bits:5}],E:"110000 101000 100100 011000 010100 001100 010011 001110 111010 001011 011110 001111 011010 011110 101010 001101 001101 011101 011101 011001 011001 011001 111111 000110 010101 000010 000111 000000",W1:"00022220000011001000 00022001000000002000 00002001021000000000 02022000000110002002 22200020202020200010 00022021100002000102 00010000000100010000 00001000000100010000 00000100000100010000 00000010000000010000 01000000000000010000 00100001000200000000 01000002200000000000 01100002000010000000 11100022200000100002 10200000000000000000 00000000000000000000 01000000000000200000 00000000000000000000",W2:"101100111000011000100110111 010010010101010110011100011 010011001111100011000110010 111000000000000000100100010 100110000000000110111000001 010101010010000100001011001 001011001001001010000000000 000101100110100000001010000 110111100001010100000010101 000000111110000001001110010 110111000000011001011000011 010000010101100000110100111 110001010010001000100011111 001110111111111110100000100 000001101010101101000010001 000000001000000111111101110 100010100100000100000010000 001000000001111010100001111 110111111110100000011101000 000000100001111111110101101"});cr({vocab:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",e:6,H:18,noise:0,patterns:[0],regs:[{name:"newest word",writes:"crow frog fox moth ghost cat moon rain snow star wind gray pale small lost sleeps sings waits calls falls fades burns the no dreams of — .",tap:0,bits:6},{name:"creature",writes:"crow frog fox moth ghost cat . of",tap:0,bits:4},{name:"weather",writes:"moon rain snow star wind .",tap:0,bits:5}],E:"100100 101000 110100 111100 110000 101100 110010 001010 000110 010110 011010 010111 011101 000111 100101 100011 100011 110011 100011 110001 100001 110001 111111 011001 011011 001001 000011 000000",W1:"000000000022120100 000000000000002100 002201020000000000 000010000202020000 100000002000022000 010020000000000000 000000100000100012 002000000000001000 000000000001020000 000100020000000000 000000000000000010 000000000000100020 000000000000000101 000000100000000000 000000002000020001",W2:"010000000001111000001101010 111111010000100000000000011 100001000000100010100000000 101001000000000001000111001 111111000000000111111100100 000000101101111100000000010 000000001100000101101101110 010010000000011000100110001 000000111111111111100001101 000000010100000000001010010 000000111110000000010011000 010101000010000010000100001 000000100110000010010100011 101000000001000100100010110 001110100000000000000001000 100010010010000000001100001 010000111000000011110100000 000000000000000000000010100"});function Mg(i,t={}){const e={...R1,...t},n=Po(i),s=e.pitch,r=e.legs*e.legPitch+1.4,a={L:e,P:n,p:s,spring:r,spine:7,X:Math.max(n.R,n.V)*s,Y:i.H*s};a.rowD=p=>-(p+.5)*s,a.rowG=p=>-(i.e+p+.5)*s,a.rowL=-(i.e+n.G+.5)*s,a.yA=-(i.e+n.G)*s-.7,a.yC=a.rowL-s/2-5,a.zA=e.floor+.2,a.zB=a.zA+e.h+e.gap,a.zC=a.zB+e.h+e.gap,a.zP=a.zC+e.h+1,a.hub={A:a.zP-.35,C:a.zC+e.h+11},a.xs=a.X+3+r,a.ys=a.Y+3+r,a.xEnd=-4,a.yc=6;const o=11.7,l=20;a.tower=6,a.xB=a.xs+4,a.xc=a.xB+3*o+l,a.reach={L:l,G:l+o,D:l+2*o,B:l+3*o};const c=(p,_,g)=>{const m=[p*s/2,a.ys+a.spine+4+a.mid0],d=[(m[0]+a.xc)/2,m[1]+_];return{nose:m,pivot:d,pin:[a.xc,a.yc+g]}};a.mid0=(e.pull-e.over2)/2,a.lever={C:c(n.V,19,a.reach.B+12),A:c(n.R,0,Math.max(a.reach.B+29,a.ys+10-a.yc))},a.tilt=(p,_)=>{const{nose:g,pivot:m}=a.lever[p],d=m[0]-g[0],M=m[1]-g[1];let v=0;for(let b=0;b<6;b++)v-=(-d*Math.sin(v)-M*Math.cos(v)+M-(_-a.mid0))/(-d*Math.cos(v)+M*Math.sin(v));return v},a.follow=(p,_)=>{if(a.reach[p])return[-a.reach[p]+_,0];const{pivot:g,pin:m}=a.lever[p],d=a.tilt(p,_),M=m[0]-g[0],v=m[1]-g[1];return[g[0]+M*Math.cos(d)-v*Math.sin(d)-a.xc,g[1]+M*Math.sin(d)+v*Math.cos(d)-a.yc]},a.knob=Math.hypot(a.lever.A.pin[0]-a.xc,a.lever.A.pin[1]-a.yc)+9,a.disc=a.knob+5,a.rail={B:[a.xs+4.4,a.xs+28,(a.yc+6.5+a.Y)/2],D:[a.xs+4.4,a.xs+15,-i.e*s+4.4],G:[a.xs+4.4,a.xs+26,-(i.e+n.G)*s+4.4]};const h=p=>Math.abs(p+.5-i.noise/2),u=Array.from({length:i.noise},(p,_)=>_).sort((p,_)=>h(p)-h(_)||p-_);a.ring=p=>9+6.2*u.indexOf(p);const f=9+6.2*(i.noise-1);return a.yN=a.yC-12.5-(i.noise?f:0),a.xN=(n.R-i.noise/2)*s,a.nr=i.noise?f+6.5:0,a.core=a.X>120,a.box=a.core?[-7,a.xs+13,i.noise?a.yN-8:a.yC-3,a.ys+13]:[Math.min(-7,a.xN-a.nr),a.xc+a.disc+1,i.noise?a.yN-8:a.yC-3,a.lever.C.pivot[1]+8],a}const ft=i=>document.querySelector(i),ns=i=>String(i).replace(/[<>&"]/g,t=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"})[t]),C0=i=>i>.9995?"100 %":(i*100).toFixed(1)+" %",Ks={lock:"lock",click:"wheels",ball:"balls"},is=matchMedia("(prefers-reduced-motion: reduce)").matches,D1=new Worker(new URL(""+new URL("worker-D88SVDn1.js",import.meta.url).href,import.meta.url),{type:"module"}),po=new Map;let R0=0;D1.onmessage=({data:i})=>{const[t,e]=po.get(i.n);po.delete(i.n),i.error?e(new Error(i.error)):t(i.r)};const Xe=(i,t)=>new Promise((e,n)=>{po.set(++R0,[e,n]),D1.postMessage({n:R0,job:i,args:t})}),st={fam:["lock","lock"],pick:{weigh1:"pocket",add1:"anyblock",decide1:"slide",weigh2:"pocket",add2:"anyblock",pick2:"popout",enter:"card",remember:"slots",chance:"you"},play:.2,set:{gap:.3,ball:4.5},own:null,poet:"fox"},Lo=[["fox","Lost fox","The smallest board, 972 poems",Ro],["gloomy","Gloomy","Voice comb 1 of 4",l2],["silly","Silly","Voice comb 2 of 4",b2],["haiku","Haiku","Voice comb 3 of 4",B2],["lullaby","Lullaby","Voice comb 4 of 4",Q2],["real","Real poems","Learned from old books, rougher",dg]].map(([i,t,e,n])=>({id:i,name:t,line:e,m:n})),yg=()=>Lo.find(i=>i.id===st.poet);let ge="build",Fn=null,sn=null,vn="";const Le=()=>st.own&&st.own.kind==="lock"==(st.fam[0]==="lock")?st.own:st.fam[0]==="lock"?yg().m:Co,Do=()=>st.fam.every(i=>Dn[i].full),Sg=()=>({entry:st.pick.enter==="key"?"keys":"drums",memory:st.pick.remember==="rail"?"rail":"slots"}),Fi=[["weigh1","add1","decide1"],["weigh2","add2","pick2"]],U1=i=>E1.find(t=>t.id===i.replace(/\d$/,""));function wn(i,t){st.fam[i]=t;for(const e of Fi[i])st.pick[e]=Dn[t][e.replace(/\d$/,"")]}function bg(i,t){const e=Un[t],n=[],s={...st.pick};[...st.fam];const r=Fi.findIndex(o=>o.includes(i));if(r>=0)Rp(e,st.fam[r])||wn(r,e.fam[0]),st.pick[i]=t,st.fam[r]==="lock"&&st.fam[1-r]!=="lock"&&wn(1-r,"lock"),st.fam[r]!=="lock"&&st.fam[1-r]==="lock"&&wn(1-r,Dn[st.fam[r]].full?st.fam[r]:"click");else if(st.pick[i]=t,e.fam.includes("lock")&&st.fam[0]!=="lock"&&!e.fam.includes("any")&&(wn(0,"lock"),wn(1,"lock")),!e.fam.includes("any")&&!e.fam.includes("lock")&&st.fam[0]==="lock"){const o=e.fam[0];wn(0,o),wn(1,o)}const a=o=>o.fam.includes("any")||st.fam.some(l=>o.fam.includes(l));for(const[o,l]of[["enter",st.fam[0]==="lock"?"card":"drum"],["remember","slots"],["chance","spinner"]])o!==i&&!a(Un[st.pick[o]])&&(st.pick[o]=l);for(const o in st.pick)o!==i&&st.pick[o]!==s[o]&&n.push(Un[st.pick[o]].name.toLowerCase());vn=n.length?`“${e.name}” needs other partners. Also changed to: ${[...new Set(n)].join(", ")}.`:"",ei()}function Uo(i){i.layers.forEach((t,e)=>wn(e,t)),Object.assign(st.pick,i.pick),vn="",ei()}const ce=new b1(ft("#view"),{up:.95,under:ft("#desk")});let Ie=0;async function ei(){if(document.body.classList.toggle("live",ge==="physics"||ge==="crank"),ie=Qt=null,ge==="physics")return Ag();if(ge==="crank")return Ig();const i=++Ie;Bn(),Io(),document.body.classList.add("busy"),kn(),sn=null,Fn=null;try{let t;if(Do()){if(t=await Xe("machine",{id:"main",model:Le(),kinds:st.fam.map(e=>Ks[e]),how:Sg(),settings:st.set}),i!==Ie)return;ce.machine(t),Fn=t,sn=t.info}else{const e=Dn[st.fam[0]].full?1:0,n=Fi[e].map(r=>Un[st.pick[r]]),s=n[1].cell?n[1]:n.find(r=>r.cell);if(t=await Xe("cell",{id:"main",name:s.cell}),i!==Ie)return;ce.sample(t),vn=""}No(null)}catch(t){i===Ie&&(vn=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"),kn())}let Je=[],Zs=new Set,Bi=0,Bs=!1,Eg=Math.random;function P0(){if(st.fam[0]==="lock")return[["key",{key:1},"Drop in the cards: newest word, the word before, the remembered word",.9],["cards",{push1:1},"Their teeth push the input bars that are 1",.8],["b",{add1:1},"Pull comb B. Only bars that meet no tooth can follow",1.3],["c",{pick:1},"Pull comb C. The words that step back are the ones allowed next",1.3]];const i=[["key",{key:1},st.pick.enter==="key"?"Put in the keys":"Turn the drums to the last two words",1],...st.fam.includes("ball")?[["shoe",{shoe:1},"Slide the feed shoe over the plate: a ball drops into every hole",1.6]]:[],["push1",{push1:1},"Push the input bars. Teeth stop each bar that is 1 (orange)",.8]];return i.push(st.fam[0]==="ball"?["add1",{add1:1},"Open the first gate: the balls roll down and stack up",1.9]:["add1",{add1:1},"Roll the first carriage: every tooth clicks a wheel on by one",1.9],["push2",{push2:1},"Units that reached their threshold stop the next bars",.9]),st.fam[0]==="click"&&i.push(["back",{add1:0},"Roll the first carriage back: its wheels undo their clicks",1]),i.push(st.fam[1]==="ball"?["add2",{add2:1},"Open the second gate: one column for each word",1.9]:["add2",{add2:1},"Roll the second carriage: one wheel for each word",1.9],["pick",{pick:1},st.fam[1]==="ball"?"Let the bar fall: it lands on the highest column":"Lower the plate: all wheels click on together, the first flag wins",1.1]),i}const Js=i=>{Object.assign(ce.pose,i),ce.update()},hr=()=>({...wo,key:0,reset:0});function No(i){ce.last=ce.step,Fn&&ce.show(i,Le())}const wg=(i,t,e)=>new Promise(n=>{const s=Object.fromEntries(Object.keys(i).map(o=>[o,ce.pose[o]])),r=performance.now(),a=o=>{if(e!==Bi)return n(!1);const l=Math.min(1,(o-r)/t/1e3);Js(Object.fromEntries(Object.keys(i).map(c=>[c,s[c]+(i[c]-s[c])*l]))),l<1?requestAnimationFrame(a):n(!0)};requestAnimationFrame(a)}),mo=(i,t)=>new Promise(e=>setTimeout(()=>e(t===Bi),i*1e3));function Bn(){Bi++,Bs=!1,ft("#auto").textContent="Write a poem"}function Io(){Je=[Le().vocab.length],Zs=new Set,ce.last=null,ft("#choice").innerHTML="",ft("#phase").textContent="",Object.assign(ce.pose,hr(),{key:0}),Fn&&No(null),Oo()}const Zn=()=>Je.length>1&&(Je.at(-1)===Le().vocab.indexOf(".")||Je.length>25);function Oo(i){const t=Le().vocab,e=Je.slice(1).map((n,s)=>`${t[n].match(/^[.,]$/)?"":" "}<span class="${i&&s===Je.length-2?"new":""} ${Zs.has(s+1)?"bad":""}">${ns(t[n])}</span>`).join("");ft("#poem").innerHTML=e||"<i>Turn the crank to begin.</i>",ft("#next").disabled=Zn(),ft("#auto").disabled=!1}let Qs=null;async function N1(i){if(Zn())return;const t=++Bi,e=lr(Le()),n=A1(e,Je,st.pick,st.play,Eg),s=ft("#quick").checked||is,r=ft("#choice");if(r.innerHTML="",Qs=null,ft("#next").disabled=!0,Fn){ce.pose.reset=0,Object.assign(ce.pose,hr()),No(n),ce.explode&&Js({});const c=i?.55:1;if(s)ft("#phase").textContent="",Js(Object.assign({},...P0().map(h=>h[1])));else for(const[,h,u,f]of P0())if(ft("#phase").textContent=u,!await wg(h,f*c,t)||!await mo(.18*c,t))return}else if(ft("#phase").textContent="",!s&&!await mo(.35,t))return;let a=n.word;const o=Le().vocab,l=e.step(Je,{rng:()=>0}).tie;if(n.tie.length>1&&!i&&st.pick.chance==="you"){if(ft("#phase").textContent=`${n.tie.length} words are equally good`,r.innerHTML="<span>Choose one:</span>"+n.tie.map(c=>`<button data-w="${c}">${ns(o[c])}</button>`).join(""),a=await new Promise(c=>{Qs=c}),t!==Bi)return;r.innerHTML=""}else s||(ft("#phase").textContent=n.tie.length>1?`${n.tie.map(c=>o[c]).slice(0,7).join(", ")}: ${st.pick.chance==="spinner"?"the spinner":st.pick.chance==="galton"?"the peg board":"chance"} picks “${o[a]}”`:`Only one word fits: “${o[a]}”`);return l.includes(a)||Zs.add(Je.length),Je.push(a),Oo(!0),i||ft("#next").focus({preventScroll:!0}),Zn()&&(ft("#phase").textContent=Zs.size?"Done. Underlined words are slips of the mechanism.":"Done.",Bn()),t}async function Tg(){if(Bs)return Bn();(Zn()||!Je.length)&&Io(),Bs=!0,ft("#auto").textContent="Pause";const i=()=>ft("#quick").checked||is;for(;Bs&&!Zn();){const t=await N1(!0);if(!t||t!==Bi||Zn()||!await mo(i()?.22:.5,t))break}Zn()&&Bn(),Oo(!0)}ft("#next").onclick=()=>{Bn(),N1(!1)};ft("#auto").onclick=Tg;ft("#new").onclick=()=>{Bn(),Io(),Js(hr())};ft("#choice").onclick=i=>{const t=i.target.closest("button");t&&Qs&&Qs(+t.dataset.w)};ft("#apart input").oninput=i=>{ce.explode=+i.target.value,ce.update(),ce.fit()};let ie=null;const Nn={mu:.3,drag:0,grow:0,leaf:.5,mat:"PLA"},tr={how:"push"};async function Ag(){const i=++Ie;Bn(),document.body.classList.add("busy","live"),sn=null,Fn=null,ie=null,kn();try{const t=await Xe("machine",{id:"live",model:On,kinds:["lock","lock"],how:{},settings:{}});if(i!==Ie)return;const e=new C1(On,Nn);e.words=[2,1,4],ie={c:e,queue:[],count:[0,0],t:0},Cg(),ce.machine(t)}catch(t){i===Ie&&(vn=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"))}function Cg(){const{c:i}=ie,t=[...On.vocab.map(n=>n==="."?"full stop":n),"START"],e=n=>`<select data-card="${n}" aria-label="${["Newest word","Word before"][n]}">${t.map((s,r)=>`<option value="${r}" ${i.words[n]===r?"selected":""}>${ns(s)}</option>`).join("")}</select>`;ft("#hands").innerHTML=`<div class="row"><label for="hc">Cards ${e(0)} ${e(1)}</label><input id="hc" type="range" min="-6" max="2.6" step=".1" value="-6"><button data-free="card">Take out</button></div><div class="row"><label for="hB">Pull comb B</label><input id="hB" type="range" min="0" max="${ze.pull}" step=".05" value="0"><button data-free="B">Let go</button></div><div class="row"><label for="hC">Pull comb C</label><input id="hC" type="range" min="0" max="${ze.pull}" step=".05" value="0"><button data-free="C">Let go</button></div><div class="acts"><button class="main" id="cycle">Do one word for me</button><button id="ten">Do ten</button><button id="clean">Reset all bars</button></div>`}const go=()=>{ie.queue=[],ie.auto=!1};function L0(i){const{c:t}=ie;ie.queue.push([()=>{i&&(t.words=i,document.querySelectorAll("[data-card]").forEach((e,n)=>{e.value=i[n]}))},0]),C1.moves(tr.how).forEach(([e,n],s)=>{n.forEach(([r,a],o)=>ie.queue.push([()=>{o||(ie.text=e),r(t)},a])),s===2&&ie.queue.push([()=>{const r=t.wrong(),a=!r.B.length&&!r.C.length;ie.count[a?0:1]++,ie.said=`${I1(t)}. ${a?"Right":"Wrong: the weights say "+Fo(t.logic().f)}`},.8])})}const Fo=i=>[...i].flatMap((t,e)=>t?[On.vocab[e]==="."?"full stop":On.vocab[e]]:[]).join(" or ")||"nothing",I1=i=>"It offers "+Fo(i.x.C.map(t=>t>1.5?1:0));function Rg(i){const t=ie,{c:e}=t;if(t.queue.length){for(t.t-=i;t.t<=0&&t.queue.length;){const[l,c]=t.queue.shift();l(),t.t+=c}t.queue.length||(t.t=0,t.text="")}else t.t=0;if(e.set(Nn),e.step(i),ce.lockLive(e),(t.k=(t.k||0)+1)%6)return;const n=e.wrong(),s=ze.pull-.1,r=n.A.length+n.B.length+n.C.length,a=e.S.C>s?`${I1(e)}. ${n.B.length||n.C.length?"Wrong: the weights say "+Fo(e.logic().f):"Right"}`:e.wedged?"The bars are wider than their channels: nothing moves":e.cardStuck?"A card will not go in: a bar is caught":r?`${r} bar${r>1?"s are":" is"} not where it should be (red)`:t.text||"Every bar is where it should be";ft("#phase").textContent=a;const o=ft("#gauge");if(o&&(o.innerHTML=`<dt>Pull on comb B</dt><dd>${e.force("B").toFixed(1)} N</dd><dt>Pull on comb C</dt><dd>${e.force("C").toFixed(1)} N</dd><dt>Bar furthest from home</dt><dd>${e.S.B<.1&&e.S.C<.1&&e.hand.B===null?Math.max(...[...e.x.B,...e.x.C].map(Math.abs)).toFixed(2)+" mm":"in use"}</dd><dt>Words right</dt><dd>${t.count[0]} of ${t.count[0]+t.count[1]}</dd>`),t.queue.length)for(const[l,c]of[["hc",e.card],["hB",e.S.B],["hC",e.S.C]])ft("#"+l).value=c}ft("#hands").addEventListener("input",i=>{const t=ie==null?void 0:ie.c;if(!t)return;go();const{id:e,value:n}=i.target;e==="hc"?t.cardTo=+n:e==="hB"||e==="hC"?t.hand[e[1]]=+n:i.target.dataset.card&&(t.words=[...t.words],t.words[+i.target.dataset.card]=+n)});ft("#hands").addEventListener("click",i=>{const t=i.target.closest("button"),e=ie==null?void 0:ie.c;if(!t||!e)return;const n=t.dataset.free;if(n)go(),n==="card"?(e.cardTo=-6,ft("#hc").value=-6):(e.hand[n]=null,ft("#h"+n).value=0);else if(t.id==="clean"){go(),e.reset(),ie.count=[0,0];for(const[s,r]of[["hc",-6],["hB",0],["hC",0]])ft("#"+s).value=r}else if(t.id==="cycle")L0();else for(let s=0;s<10;s++)L0([Math.floor(Math.random()*5),Math.floor(Math.random()*5),4])});const O1=[["mu","Friction",.1,1.5,.05,i=>i.toFixed(2)],["drag","Rough sides",0,.5,.01,i=>i.toFixed(2)+" N"],["grow","Printed too fat",-.15,.15,.005,i=>(i*1e3).toFixed(0)+" µm"],["leaf","Spring leaf",.35,.65,.01,i=>i.toFixed(2)+" mm"]];function Pg(){return`<p>Nothing here follows a script. Springs, friction and teeth decide where every bar goes. Pull the combs yourself in the panel under the machine, then make the print worse and see what fails first.</p>
  <h2>How well did it print?</h2>${O1.map(([i,t,e,n,s,r])=>`<div class="row"><label for="p-${i}">${t}</label><input id="p-${i}" data-ph="${i}" type="range" min="${e}" max="${n}" step="${s}" value="${Nn[i]}"><output>${r(Nn[i])}</output></div>`).join("")}
  <div class="row"><label for="p-mat">Plastic</label><select id="p-mat" data-ph="mat">${["PLA","PETG"].map(i=>`<option ${Nn.mat===i?"selected":""}>${i}</option>`).join("")}</select><span></span></div>
  <div class="row"><label for="p-how">After a word</label><select id="p-how" data-ph="how"><option value="push" ${tr.how==="push"?"selected":""}>Push the combs home</option><option value="let go" ${tr.how==="let go"?"selected":""}>Only let go</option></select><span></span></div>
  <h2>Now</h2><dl id="gauge"></dl>
  <h2>What this is</h2><p>Each bar and each pulled spine moves on its own under spring force, friction and contact with the teeth it meets. “Printed too fat” counts per side. “Rough sides” is extra drag on every bar, for strings and blobs.</p><p class="soft">Bars cannot tip, climb over teeth, bend or warp in this view. A slower simulation with full contacts covers tipping and climbing; the two are compared in <code>tools/check-physics.mjs</code>. With “Only let go” this view is too kind: in the full simulation a spine also twists and catches. Friction values are guesses until somebody prints one.</p>`}ft("#panel").addEventListener("input",i=>{var e;const t=(e=i.target.dataset)==null?void 0:e.ph;!t||!ie||(t==="how"?tr.how=i.target.value:t==="mat"?Nn.mat=i.target.value:(Nn[t]=+i.target.value,i.target.nextElementSibling.textContent=O1.find(n=>n[0]===t)[5](Nn[t])),ie.count=[0,0])});let Qt=null;const ni={play:.1,fat:0,mu:.3},Lg=Mg(Re),ks=new xg(Re),Dg=2*Math.PI/(Re.patterns.length*Math.floor(8/Re.patterns.length)),Ug=["Pull comb B: it reads the memory","Pull comb C: one word can move, and does","Shut the door: it holds the word","Let comb C go","Let comb B go","Open the gates of the memories this word may write","Pull the code bars: they read the word","Pull comb A: the memory copies the code","Shut the gates: the word is stored","Let comb A go","Let the code bars go","Open the door"],Ng=()=>new vg(Re,{play:ni.play,fat:ni.fat,mu:ni.mu,lag:.1,rng:Ao(Math.floor(Math.random()*1e6))});function er(i=!1){Object.assign(Qt,{sim:Ng(),st:ks.start,want:null,line:[],told:"",bad:"",goal:0,spun:!0,pat:0,disc:0,run:i,was:-1}),Qt.sim.noise=Re.patterns[0]}async function Ig(){const i=++Ie;Bn(),document.body.classList.add("busy"),sn=null,Fn=null,kn();try{const t=await Xe("crank",{id:"crank"});if(i!==Ie)return;Qt={info:t.info,poems:[]},er(),ft("#hands").innerHTML='<p id="verse" class="verse"></p><div class="row"><label for="kr">Turn the crank</label><input id="kr" type="range" min="0" max="360" step="1" value="0"><output id="deg">0°</output></div><div class="acts"><button class="main" id="k1">One word</button><button id="kgo">Keep turning</button><button id="k0">Start again</button></div>',ce.crankParts(t,Lg),kn()}catch(t){i===Ie&&(ft("#phase").textContent=t.message)}i===Ie&&(document.body.classList.remove("busy"),document.body.classList.add("ready"))}function Og(i){const t=Qt,{sim:e}=t;if(!e)return;t.run&&!t.bad&&(t.goal=Math.max(t.goal,e.angle+5));const n=75*i;if(e.angle<t.goal&&!t.bad){const l=Math.min(t.goal,e.angle+(t.quick||n));e.angle%360,Math.floor(e.angle/360);for(let c=Math.floor(e.angle)+1;c<=l+1e-6;c++){e.turn(c);const h=c%360;if(h===75){const u=ks.step(t.st,Re.patterns[t.pat]),f=e.bit("C").flatMap((p,_)=>p?[_]:[]);if(t.v=f[0]??Re.V,f.join()!==u.words.join()){t.bad="Wrong word: the weights say "+(u.words.map(p=>Re.vocab[p]).join(" or ")||"the end");break}t.line.push(Re.vocab[t.v]),t.v===Re.V&&(t.poems.push(t.line.join(" ")),t.line=[])}if(h===185&&(t.pat=Math.floor(Math.random()*Re.patterns.length),t.spin=t.pat*Dg+2*Math.PI*(1+Math.floor(t.disc/2/Math.PI)),e.noise=Re.patterns[t.pat]),h===0&&(t.st=ks.next(t.st,t.v),e.bit("A").join()!==ks.inputs(t.st,Re.patterns[t.pat]).join()&&(t.bad="The memory holds the wrong word")),e.jams.length&&(t.bad="Jammed: a tooth is not where its pocket is"),t.bad)break}}t.spin!=null&&(t.disc=Math.min(t.spin,t.disc+i*14),t.disc>=t.spin&&(t.disc=t.spin,t.spin=null)),ce.crankLive(e,t.disc);const s=e.angle%360,r=e.angle>0;ft("#kr").value=s,ft("#deg").textContent=Math.round(s)+"°";const a=t.bad||(r?s>180&&s<212&&t.spin!=null?"Spin the small red disc: chance for the next word":Ug[Math.min(11,Math.floor(s/30))]:"Turn the crank. Everything else happens by itself, except spinning the small disc");ft("#phase").textContent!==a&&(ft("#phase").textContent=a);const o=[...t.poems.slice(-2),t.line.join(" ")].filter(Boolean).join(" ");t.told!==o&&(t.told=o,ft("#verse").textContent=o.replace(/ \./g,".")),ft("#kgo").textContent!==(t.run?"Stop":"Keep turning")&&(ft("#kgo").textContent=t.run?"Stop":"Keep turning")}ft("#hands").addEventListener("input",i=>{if(i.target.id!=="kr"||!Qt)return;Qt.run=!1;const t=Qt.sim.angle,e=+i.target.value,n=t%360;e>n&&(Qt.goal=t-n+Math.min(e,360))});ft("#hands").addEventListener("click",i=>{const t=i.target.id;!Qt||!/^k[1g0]/.test(t)||(t==="k0"?(Qt.poems=[],er()):(Qt.bad&&er(),t==="k1"?(Qt.run=!1,Qt.goal=(Math.floor(Qt.sim.angle/360+1e-6)+1)*360):(Qt.run=!Qt.run,Qt.run||(Qt.goal=Qt.sim.angle))))});const F1=[["play","Loose bars",0,.4,.01,i=>i.toFixed(2)+" mm"],["fat","Teeth too fat",0,.2,.01,i=>i.toFixed(2)+" mm"],["mu","Friction",.1,1.2,.05,i=>i.toFixed(2)]];function Fg(){const i=Qt==null?void 0:Qt.info;return`<p>This machine writes by itself. One disc with six grooves pulls every comb at the right moment. The word that moves is turned into its code, stored in latched bars and read again on the next turn.</p>
  <h2>How it does that</h2><ul><li><b>Choice:</b> a small disc, spun by hand once per word, sets a few random bars. The weights leave exactly one word free for each of its positions.</li><li><b>Memory:</b> orange bars hold a 1. Gates decide which memories a word may write, so “the last creature” stays until another creature comes.</li><li><b>The end:</b> when no word can move, the memory clears itself and a new poem starts.</li></ul>
  <h2>How well did it print?</h2>${F1.map(([t,e,n,s,r,a])=>`<div class="row"><label for="c-${t}">${e}</label><input id="c-${t}" data-ck="${t}" type="range" min="${n}" max="${s}" step="${r}" value="${ni[t]}"><output>${a(ni[t])}</output></div>`).join("")}<p class="soft">Moving a slider starts the machine again. The motion is simulated bar by bar. Tipping, bending and wear are not in it.</p>
  <h2>Print it</h2>${i?`<dl><dt>Printed parts</dt><dd>${i.count}, nothing to buy</dd><dt>Plastic</dt><dd>about ${Math.round(i.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${Bo(i.hours)} on ${i.plates} plates</dd></dl><p></p>`:""}<button class="main" data-zip="crank" ${i?"":"disabled"}>Download the crank machine</button><p class="warn">Nobody has printed this. It has finer teeth than the hand-pulled combs (0.9 mm), so print the four-word comb test first.</p>
  <h2>And at full size?</h2><p>The weights exist: 27 words, 40 different poems when it runs by itself, or 948 and counting when you pick each word and the crank does the rest. The combs of the first were checked for collisions. Its drive is not designed yet, and it needs a board in two pieces.</p>`}ft("#panel").addEventListener("input",i=>{var e;const t=(e=i.target.dataset)==null?void 0:e.ck;t&&(ni[t]=+i.target.value,i.target.nextElementSibling.textContent=F1.find(n=>n[0]===t)[5](ni[t]),Qt&&er(Qt.run))});const Bg=[["build","Build"],["physics","Physics"],["crank","Crank"],["compare","Compare"],["scale","Scale"],["print","Print"]],Jr=i=>`<span class="dots" role="img" aria-label="${i} of 5">${[1,2,3,4,5].map(t=>`<i class="${t<=i?"on":""}"></i>`).join("")}</span>`,B1={physics:"Simulated with friction",fit:"Every position checked for collisions",estimate:"Estimated from tolerances"},Li=i=>Math.cbrt(i.print*i.work*i.build)*2,Bo=i=>i<1?Math.round(i*60)+" min":Math.round(i)+" h",zs={};let D0="",U0=null;const kg=()=>{var t,e;const i=JSON.stringify([st.pick,st.play,st.poet,(e=(t=st.own)==null?void 0:t.vocab)==null?void 0:e.length]);return i!==D0&&(D0=i,U0=Dp(Le(),st.pick,st.play)),U0};function kn(){ft("nav").innerHTML=Bg.map(([e,n])=>`<button role="tab" data-tab="${e}" aria-selected="${ge===e}">${n}</button>`).join("");const i=zn.find(e=>e.layers.every((n,s)=>n===st.fam[s]));ft("#what").textContent=ge==="crank"?"Four words, and nobody has to choose":ge==="physics"?"The four-word test machine, simulated live":i?i.line:"Your own mix";const t=ge==="physics"||ge==="crank"?"":[vn,zg()].filter(Boolean).join(" ");ft("#notice").hidden=!t,ft("#notice").textContent=t,ft("#body").innerHTML={build:Hg,physics:Pg,crank:Fg,compare:z1,scale:Wg,print:Xg}[ge](),ge==="compare"&&Gg()}const zg=()=>{if(Do())return"";const i=Dn[st.fam[0]].full?1:0,t=st.pick["add"+(i+1)],e=(i?Le().W2:Le().W1).length,n=w1(t,st.play);return`This is one unit, as a sample: there is no complete machine for it yet. At ${st.play.toFixed(2)} mm of joint play I expect it to hold about ${n} inputs; layer ${i+1} has ${e}.${n<e?" The poem shows the slips.":""}`},Qr=i=>`<button data-slot="${i}"><span>${U1(i).name}</span><b>${Un[st.pick[i]].name}</b><em>Change</em></button>`;function Hg(){const i=Le(),t=kg(),e=i.H;return`<h2>Start from a machine</h2><div class="presets">${zn.map(n=>`<button data-preset="${n.id}" aria-pressed="${n.layers.every((s,r)=>s===st.fam[r])}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>
  ${st.fam[0]==="lock"&&!st.own?`<h2>Who is writing?</h2><div class="presets">${Lo.map(n=>`<button data-poet="${n.id}" aria-pressed="${n.id===st.poet}"><b>${n.name}</b><span>${n.line}</span></button>`).join("")}</div>${i.voice?'<p class="soft">The four voices share the board, combs A and B and all cards. To change the voice you lift off comb C and lay on another.</p>':st.poet==="real"?'<p class="soft">Trained on lines from public-domain books and tested on books it never saw. It beats a look-up table of the same size by about 8 %. The lines hold for three or four words, then drift.</p>':""}`:""}
  <h2>Layer 1 <small>${i.W1.length} inputs, ${e} hidden units</small></h2><div class="slots">${Fi[0].map(Qr).join("")}</div>
  <h2>Layer 2 <small>${e} hidden units, ${i.vocab.length} words</small></h2><div class="slots">${Fi[1].map(Qr).join("")}</div>
  <h2>Around it</h2><div class="slots">${["enter","remember","chance"].map(Qr).join("")}</div>
  <h2>This machine</h2>${k1()}
  <h2>How it would write <small>simulated</small></h2><div class="row"><label for="play">Loose joints</label><input id="play" type="range" min="0" max=".6" step=".05" value="${st.play}"><output>${st.play.toFixed(2)} mm</output></div>
  <dl><dt>Words right</dt><dd>${C0(t.words)}</dd><dt>Poems without a slip</dt><dd>${C0(t.poems)}</dd><dt>Different poems in 160</dt><dd>${Math.round(t.distinct*160)}</dd></dl>${st.fam[0]==="lock"?'<p class="soft">The combs stay exact up to 0.25 mm of play each way. Beyond that bars start to jam; this slider does not model jams.</p>':""}`}const k1=()=>sn?`<dl><dt>Printed parts</dt><dd>${sn.count}${st.fam[0]==="lock"?", of which 4 are the machine and the rest are word cards":""}</dd><dt>Not printed</dt><dd>${sn.bought.join(", ")||"Nothing"}</dd><dt>Plastic</dt><dd>about ${Math.round(sn.grams/10)*10} g</dd><dt>Printing</dt><dd>about ${Bo(sn.hours)} on ${sn.plates} plates</dd></dl>`:Do()?'<p class="soft">Measuring the parts.</p>':'<p class="soft">Only a sample of this one can be printed.</p>';function z1(){const i=[...E1],t=st.play;return`<h2>Whole machines</h2><div class="scroll"><table><tr><th>Machine</th><th class="n">Parts</th><th class="n">Plastic</th><th class="n">Printing</th><th>Bought</th></tr>${zn.map(e=>{const n=zs[e.id];return`<tr><td><button data-preset="${e.id}">${e.name}</button></td>${n?`<td class="n">${n.count}</td><td class="n">${Math.round(n.grams/10)*10} g</td><td class="n">${Bo(n.hours)}</td><td>${n.bought.length?"Balls":"Nothing"}</td>`:'<td colspan="4" class="soft">Measuring</td>'}</tr>`}).join("")}</table></div>
  <h2>Mechanisms, best first</h2><p>The score combines three marks out of 5: comes off the printer working, calculates reliably, and needs little assembly. The marks are my judgement; the last line of each entry says what is behind them.</p>
  ${i.map(e=>`<h2>${e.name}</h2><table><tr><th></th><th class="n">Print</th><th class="n">Work</th><th class="n">Build</th><th class="n">Score</th></tr>${To.filter(n=>n.slot===e.id).sort((n,s)=>Li(s)-Li(n)).map(n=>`<tr><td><button data-look="${n.id}">${n.name}</button><small>${n.none?"No part":B1[n.proof]}${js[n.id]?`. ${(s=>s>=300?"No limit found":"Up to "+s+" inputs")(w1(n.id,t))}`:""}${n.bought?`. Needs ${n.bought}`:""}</small></td><td class="n">${n.print}</td><td class="n">${n.work}</td><td class="n">${n.build}</td><td class="n"><b>${Li(n).toFixed(1)}</b></td></tr>`).join("")}</table>`).join("")}
  <p class="soft">“Up to n inputs” is where one reading in a thousand goes wrong with ${t.toFixed(2)} mm of joint play, from the error estimate for that adder.</p>`}let to=!1;async function Gg(){if(!to){for(const i of zn)if(!zs[i.id]){to=!0;try{const t=i.layers[0]==="lock";zs[i.id]=(await Xe("machine",{id:"cmp",model:t?Ro:Co,kinds:i.layers.map(e=>Ks[e]),how:{entry:i.pick.enter==="key"?"keys":"drums",memory:"slots"},settings:{}})).info}catch{zs[i.id]=null}if(to=!1,ge!=="compare")return;ft("#body").querySelector(".scroll").outerHTML=new DOMParser().parseFromString(z1(),"text/html").querySelector(".scroll").outerHTML}}}const ss={V:28,H:10},Vg=[["This machine",28,10],["Bigger poems",56,46],["200 words",200,150],["1000 words",1e3,600]];function Wg(){const{V:i,H:t}=ss,e=Math.ceil(Math.log2(i+1))+2,n=3*e,s=n*t+t*i,r=s*.53/1e4,a=Math.ceil(n/28)*Math.ceil(t/28)+Math.ceil(t/28)*Math.ceil(i/28),o=h=>s*{lock:.73,click:1.6,ball:2.7}[h],l=h=>h<1e3?Math.round(h/10)*10+" g":(h/1e3).toFixed(h<1e4?1:0)+" kg",c=(h,u)=>{const f=lr(h),p=[];let _=7;const g=()=>(_=_*16807%2147483647)/2147483647;for(let m=0;m<u;m++)p.push(f.write({rng:g},25).words.join(" ").replace(/ ([.,])/g,"$1"));return p};return`<h2>How far does it go?</h2><p>The machine grows with the number of crossings: every input meets every unit. Double the words and the units, and it is about three to four times as big.</p>
  <div class="presets">${Vg.map(([h,u,f])=>`<button data-size="${u},${f}" aria-pressed="${i===u&&t===f}"><b>${h}</b><span>${f} hidden units</span></button>`).join("")}</div>
  <div class="row"><label for="zv">Words</label><input id="zv" type="range" min="10" max="1000" step="2" value="${i}"><output>${i}</output></div><div class="row"><label for="zh">Hidden units</label><input id="zh" type="range" min="4" max="600" step="2" value="${t}"><output>${t}</output></div>
  <dl><dt>Crossings (weights)</dt><dd>${s.toLocaleString("en")}</dd><dt>Working area</dt><dd>${r<1?(r*1e4).toFixed(0)+" cm²":r.toFixed(1)+" m²"}</dd><dt>Tiles of 28 by 28</dt><dd>${a}</dd><dt>Plastic, combs</dt><dd>${l(o("lock"))}</dd><dt>Plastic, star wheels</dt><dd>${l(o("click"))}</dd><dt>Plastic, balls</dt><dd>${l(o("ball"))}</dd></dl><p class="soft">Rough figures, scaled up from the measured parts of the small machines.</p>
  <h2>What limits each kind</h2><ul><li>Combs: an extra tile adds friction, not error. They need more hidden units than counting machines, because they cannot count.</li><li>Star wheels: a wheel counts to 11. Bigger layers need a carry wheel.</li><li>Balls: tall columns. A tile 28 rows deep needs about 6 cm of slope.</li><li>Analog adders stop at 5 to 60 inputs, whatever the size of the printer.</li></ul>
  <h2>What more words buy</h2><p>A trained model of 56 words and 46 hidden units (5 tiles, simulated only) writes:</p>${c(Sm,3).map(h=>`<p class="verse">${ns(h)}</p>`).join("")}<p>The machine on the bench writes:</p>${c(Ro,3).map(h=>`<p class="verse">${ns(h)}</p>`).join("")}
  <h2>Other things than words</h2><p>The same counting layers can read handwritten digits. I trained hole-or-no-hole networks on 8 by 8 pixel digits and tested them on 450 unseen ones:</p><table><tr><th class="n">Hidden units</th><th class="n">Holes</th><th class="n">Digits right</th></tr><tr><td class="n">16</td><td class="n">316</td><td class="n">58 to 67 %</td></tr><tr><td class="n">40</td><td class="n">802</td><td class="n">81 to 83 %</td></tr><tr><td class="n">100</td><td class="n">1,834</td><td class="n">91 %</td></tr></table><p class="soft">Two training runs each. Some units add up 13, so this wants balls or a carry wheel. You would draw the digit with 64 sliders.</p>
  <h2>And GPT-2?</h2><p>124 million weights at one crossing each would cover about 6,600 m²: nearly a football pitch, printed. Its weights are also not yes or no, so in truth several pitches.</p>`}function Xg(){const i=st.fam[0];return`<p class="warn"><b>Nobody has printed this yet.</b> The parts are checked in software for collisions, readings, tolerances and, for the combs, friction. Files downloaded before 22 December 2026 had cards that were too short: do not print those. Print the small test first.</p>
  <h2>1. Test print</h2><p>${i==="lock"?"A complete machine with four words. It writes “fox sings moon sings.” It has the same springs and clearances as the big one.":"One small layer, six inputs by four outputs, with the same clearances as the big one."}</p><button data-zip="test">Download test print</button>
  <h2>2. The machine</h2>${k1()}<p></p><button class="main" data-zip="main" ${Fn?"":"disabled"}>Download the machine</button>${i==="lock"&&Le().voice?' <button data-zip="swap">Only this voice’s comb C</button>':""}<p class="soft">A zip with filled plates (3MF), every part (STL) and the assembly steps.</p>
  <h2>Settings</h2><p class="soft">0.4 mm nozzle, 0.2 mm layers, two walls, 15 % infill, no supports. PETG for the combs if you have it: it bends further than PLA.</p>
  ${i==="lock"?'<p class="soft">The combs have one fixed set of clearances: 0.25 mm between tooth and pocket.</p>':`<div class="row"><label for="gap">Clearance</label><input id="gap" type="range" min=".2" max=".45" step=".05" value="${st.set.gap}"><output>${st.set.gap.toFixed(2)} mm</output></div>`}
  <h2>Your own weights</h2><p>Load a JSON file with your vocabulary and weights and the machine is cut again to fit. The download contains <code>model.json</code> as an example of the format.</p><button id="load">Load weights</button> ${st.own?'<button id="unload">Back to mine</button>':""}<input type="file" id="file" accept=".json,application/json" hidden>
  <p class="soft">The same generator runs on the command line: <code>npm run generate -- model.json machine.zip</code></p>
  <h2>Assembly</h2>${i==="lock"?"<ol><li>Lay the base board down.</li><li>Feed the tips of comb A, the inputs, under the name ledge from behind, then press its spine down over the studs.</li><li>Lay comb B across it, teeth up.</li><li>Lay comb C on top, names to the front.</li></ol><p>That is all of it. No screws, glue, axles or balls.</p>":"<p>The steps are in the README of the download: panels and pegs first, then each layer, then the drums or keys. Count on an afternoon.</p>"}`}let ne=null,nr=null,H1=null,Yn=0;const $g=i=>Fi.findIndex(t=>t.includes(i));function N0(i,t){H1=i,nr=t||st.pick[i];const e=U1(i),n=ft("#picker");n.hidden=!1;const s=$g(i),r=To.filter(a=>a.slot===e.id).sort((a,o)=>Li(o)-Li(a));n.innerHTML=`<header><h2>${e.name}</h2><button data-close>Close</button></header><div class="show"><canvas aria-label="Moving sample"></canvas><p></p></div><div id="list"><p class="soft">${e.ask}${s>=0?`, in layer ${s+1}`:""}.</p>${r.map(a=>`<div class="opt" data-id="${a.id}"><button aria-expanded="false"><h3>${a.name}<small>${Li(a).toFixed(1)}</small></h3><p>${a.how}</p></button><div class="more"><ul><li>${a.good}</li><li class="no">${a.bad}</li></ul><div class="rate"><span>Prints well</span>${Jr(a.print)}<span>Works reliably</span>${Jr(a.work)}<span>Little assembly</span>${Jr(a.build)}</div><p class="soft">${a.none?"":B1[a.proof]+". "}${a.bought?"Needs "+a.bought+".":a.none?"No part.":"Nothing to buy."}</p><div class="acts"><button class="main" data-use="${a.id}">${a.id===st.pick[i]?"In use":"Use this"}</button>${a.none?"":'<button data-zip="cell">Download this sample</button>'}</div></div></div>`).join("")}</div>`,ne=new b1(n.querySelector("canvas"),{up:.7}),V1(nr),n.querySelector("[data-close]").focus()}function _o(){var i,t;ft("#picker").hidden=!0,ft("#picker").innerHTML="",ne==null||ne.clear(),ne==null||ne.r.dispose(),(t=ne==null?void 0:(i=ne.r).forceContextLoss)==null||t.call(i),ne=null,Yn++}const G1=i=>`^(?!key|recall|dock|drum|panel|cross|tray)[a-z]+${i}(-\\d+)?$${i===2?"|^finish$|^bail$":""}`;async function V1(i){nr=i;const t=Un[i],e=++Yn;for(const s of document.querySelectorAll(".opt")){const r=s.dataset.id===i;s.classList.toggle("on",r),s.firstElementChild.setAttribute("aria-expanded",r)}const n=ft(".show p");if(n.textContent=t.none?"Nothing to show: this one needs no part.":"Cutting the sample",ne.clear(),ne.dirty=!0,ne.loop=null,!t.none)try{if(t.cell){const s=await Xe("cell",{id:"cell",name:t.cell});if(e!==Yn)return;ne.sample(s)}else{const[s,r,a]=t.tile;if(s==="lock"){const l=await Xe("machine",{id:"cell",model:On,kinds:["lock","lock"],how:{},settings:{}});if(e!==Yn)return;ne.machine(l,{focus:new RegExp("^"+r)}),I0(On)}else if(s==="wheels"||s==="balls"){const l=await Xe("machine",{id:"cell",model:fo,kinds:[s,s],how:{entry:"keys",memory:"slots"},settings:{},only:G1(r)});if(e!==Yn)return;ne.machine(l,{focus:a,turn:r===2?[.8,-1]:[-1,-.5]}),I0(fo)}else{const l={key:"^key-(crow|frog|moon|the|sings|stop)$",drum:"^drum",memory:"^(memory|recall-(crow|frog|fox|moon|rain|snow))$",rail:"^(rail|finder.)$"}[s],c=await Xe("machine",{id:"cell",model:Co,kinds:["wheels","wheels"],how:{entry:s==="key"?"keys":"drums",memory:s==="rail"?"rail":"slots"},settings:{},only:l});if(e!==Yn)return;ne.exhibit(c)}}n.textContent=t.cell||!ne.loop?"":"A small one with four words, moving slowly"}catch(s){e===Yn&&(n.textContent=s.message)}}function I0(i){const t=lr(i);let e=[t.V];const n=i.kind==="lock",s=n?[{key:1},{push1:1},{add1:1},{pick:1}]:[{shoe:1},{push1:1,push2:1},{add1:1,add2:1},{pick:1}];let r=0,a=ne;const o=()=>{a.pose={...hr(),key:n?0:1};const l=t.step(e);a.show(l,i),e.push(l.word),l.word===t.stop&&(e=[t.V])};if(o(),is){a.pose={...wo,key:1,push1:1,add1:1,push2:1,add2:1,pick:1,shoe:1},a.update();return}a.loop=l=>{r+=l/1.5;const c=Math.floor(r);if(c>=s.length){r>s.length+.9&&(r=0,o());return}for(let h=0;h<s.length;h++)for(const u in s[h])a.pose[u]=h<c?1:h>c?0:r-c;a.update()}}async function qg(i,t){const e=t.textContent;t.disabled=!0,t.textContent="Packing";try{let n=i==="crank"?"Crank machine, four words":i==="cell"?Un[nr].name:st.fam.map(a=>Dn[a].name).join(" + ");if(i==="test"){const a=st.fam[0],o=Dn[a].full?a:"click";n="Test print, "+Dn[o].name,await Xe("machine",o==="lock"?{id:"test",model:On,kinds:["lock","lock"],how:{},settings:{}}:{id:"test",model:fo,kinds:[Ks[o],Ks[o]],how:{entry:"keys"},settings:st.set,only:G1(1)+"|^pin$|^peg$|^longpeg$"})}i==="swap"&&(n="Voice comb, "+Le().voice,await Xe("machine",{id:i,model:Le(),kinds:["lock","lock"],how:{},settings:{},only:"^combC$"}));const s=await Xe("zip",{id:i,title:n}),r=document.createElement("a");r.href=URL.createObjectURL(new Blob([s],{type:"application/zip"})),r.download=`poem-engine-${n.toLowerCase().replace(/[^a-z]+/g,"-")}.zip`,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),9e3),t.textContent=e}catch(n){t.textContent="Could not pack: "+n.message}t.disabled=!1}ft("#panel").addEventListener("click",i=>{const t=i.target.closest("button");if(!t)return;const e=t.dataset;if(e.tab){const n=ge;ge=e.tab,kn(),n!==ge&&[n,ge].some(s=>s==="physics"||s==="crank")&&ei(),ft("#body").scrollTop=0,document.querySelector(`[data-tab=${ge}]`).focus()}else if(e.poet)st.poet=e.poet,vn="",ei();else if(e.preset)Uo(zn.find(n=>n.id===e.preset));else if(e.slot)N0(e.slot);else if("close"in e)_o();else if(e.use){const n=H1;_o(),st.pick[n]!==e.use&&bg(n,e.use)}else if(e.zip)qg(e.zip,t);else if(e.look){const n=Un[e.look].slot;N0({weigh:"weigh1",add:"add1",decide:"decide1",pick:"pick2"}[n]||n,e.look)}else e.size?([ss.V,ss.H]=e.size.split(",").map(Number),Hs()):t.id==="load"?ft("#file").click():t.id==="unload"?(st.own=null,ei()):t.parentElement.classList.contains("opt")&&V1(t.parentElement.dataset.id)});const Hs=i=>{var e;const t=ft("#body").scrollTop;kn(),ft("#body").scrollTop=t,i&&((e=ft("#"+i))==null||e.focus())};ft("#panel").addEventListener("input",i=>{const{id:t,value:e}=i.target;t==="play"?(st.play=+e,Hs(t)):t==="zv"?(ss.V=+e,Hs(t)):t==="zh"?(ss.H=+e,Hs(t)):t==="gap"&&(i.target.nextElementSibling.textContent=(+e).toFixed(2)+" mm")});ft("#panel").addEventListener("change",async i=>{if(i.target.id==="gap"&&(st.set.gap=+i.target.value,ei()),i.target.id==="file"){const t=i.target.files[0];if(!t)return;try{const e=JSON.parse(await t.text()),n=Ip(e);if(n.length)throw new Error(n.join(". "));if(st.own=e,e.kind==="lock"!=(st.fam[0]==="lock"))return Uo(zn[e.kind==="lock"?0:1]);vn="",ei()}catch(e){vn="Could not use that file: "+e.message,kn()}}});addEventListener("keydown",i=>{i.key==="Escape"&&!ft("#picker").hidden&&_o()});let O0=performance.now();const W1=i=>{var e;const t=Math.min(.1,(i-O0)/1e3);O0=i,ie&&Rg(t),Qt&&Og(t),ce.render(is?0:t),ne&&((e=ne.loop)==null||e.call(ne,t),ne.render(is?0:t)),requestAnimationFrame(W1)};requestAnimationFrame(W1);const Di=location.hash.slice(1).replace(/^m=/,""),Yg=zn.find(i=>i.id===Di);(Di==="physics"||Di==="crank")&&(ge=Di);Lo.some(i=>i.id===Di)&&(st.poet=Di);Uo(Yg||zn[0]);
