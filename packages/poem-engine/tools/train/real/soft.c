// Annealing for the three-comb machine on real text. Same machine as ../locks.c, other goal: least surprise of the true next word, if the
// player picks evenly among the offered bars. in: N V U H e eps | labels[U] | per context: cur prev rec, target weight[V].
// args: file seconds T0 T1 seed shaping tickets(max marks per bar) relabel(0, 1: doubled bars may change word, 2: also to the full stop) cards(2: the memory card stays unused, 3). out: E W1 W2 labels tickets.
// surprise = -log((1-eps) g_w/G) if word w has g_w of the G marks on the free bars, -log(eps/(V - words offered)) if it is not offered.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#define MN 12000
#define MU 100
#define MH 72
static int N,V,U,H,e,n,K3[MN][3],lab[MU],tk[MU];static char E[MU][12],W1[36][MH],W2[MH][MU],bE[MU][12],b1[36][MH],b2[MH][MU];static int bl[MU],bt[MU];
static float T[MN][MU],NT[MN];static signed char hb[MH][MN],vb[MU][MN],x[36][MN];static unsigned char g[MU][MN];static float A[MN],nin[MN],sh[MN],cc[MN];static short G[MN],nof[MN];
static float lg[1000],L1,Le,sm,pen=.3;static unsigned long long s0;
static inline double rnd(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return (s0>>11)*(1./9007199254740992.);}
#define BL(w,b) ((w)==1?(b):(w)==2?!(b):0)
#define EX(b) ((b)>1?(b)-1:0)
static inline float val(float A,float nin,int G,int nof,float NT,float ts,float sh){float p=0;if(!G){A=0;nin=ts;G=nof=1;p=pen*NT;}return -(A+nin*(L1-lg[G]))-(NT-nin)*(Le-lg[V-nof>0?V-nof:1])+p+sm*sh;}
static inline float cost(int k){return val(A[k],nin[k],G[k],nof[k],NT[k],T[k][V-1],sh[k]);}
static inline void tog(int k,int u,int d){int w=lab[u],a=g[w][k],b=a+d*tk[u];float t=T[k][w];A[k]+=t*(lg[b]-lg[a]);if(!a){nin[k]+=t;nof[k]++;}if(!b){nin[k]-=t;nof[k]--;}g[w][k]=b;G[k]+=d*tk[u];}
static inline void setv(int k,int u,int d){int o=vb[u][k],b=o+d;vb[u][k]=b;sh[k]+=T[k][lab[u]]*(EX(b)-EX(o));if(!o!=!b)tog(k,u,b?-1:1);}
static double full(){double s=0;memset(g,0,sizeof g);for(int k=0;k<N;k++){A[k]=nin[k]=sh[k]=0;G[k]=nof[k]=0;for(int a=0;a<3;a++)for(int i=0;i<e;i++)x[a*e+i][k]=E[K3[k][a]][i];
 for(int h=0;h<H;h++){int q=0;for(int i=0;i<n;i++)q+=BL(W1[i][h],x[i][k]);hb[h][k]=q;}for(int u=0;u<U;u++){int q=0;for(int h=0;h<H;h++)q+=BL(W2[h][u],hb[h][k]==0);vb[u][k]=0;if(q){vb[u][k]=q;sh[k]+=T[k][lab[u]]*(q-1);}else tog(k,u,1);}s+=cc[k]=cost(k);}return s;}
static int tl[MN],nt;static char mark[MN];
static void seth(int k,int h,int d){int o=hb[h][k]==0,y=hb[h][k]+d==0;hb[h][k]+=d;if(o!=y){if(!mark[k]){mark[k]=1;tl[nt++]=k;}for(int u=0;u<U;u++){int q=W2[h][u];if(q)setv(k,u,BL(q,y)-BL(q,o));}}}
static void doW1(int a,int h,int o,int z){W1[a][h]=z;for(int k=0;k<N;k++){int d=BL(z,x[a][k])-BL(o,x[a][k]);if(d)seth(k,h,d);}}
static int byw[MU][MN],nb[MU];
static void doE(int a,int b){E[a][b]^=1;for(int j=0;j<nb[a];j++){int k=byw[a][j];for(int c=0;c<3;c++)if(K3[k][c]==a){int i=c*e+b;x[i][k]^=1;for(int h=0;h<H;h++){int q=W1[i][h];if(q)seth(k,h,BL(q,x[i][k])-BL(q,!x[i][k]));}}}}
int main(int c,char**v){double secs=atof(v[2]),T0=atof(v[3]),T1=atof(v[4]);s0=88172645463325252ULL^((unsigned long long)atoll(v[5])*2654435761ULL);sm=atof(v[6]);int mt=atoi(v[7]),rel=atoi(v[8]),live;for(int i=0;i<30;i++)rnd();FILE*f=fopen(v[1],"r");double ep;
 if(fscanf(f,"%d%d%d%d%d%lf",&N,&V,&U,&H,&e,&ep)!=6||N>MN)return 1;n=3*e;live=atoi(v[9])*e;L1=log(1-ep);Le=log(ep);for(int i=1;i<1000;i++)lg[i]=log(i);for(int i=0;i<U;i++){if(fscanf(f,"%d",lab+i)!=1)return 1;tk[i]=1;}
 for(int k=0;k<N;k++){if(fscanf(f,"%d%d%d",K3[k],K3[k]+1,K3[k]+2)!=3)return 1;for(int w=0;w<V;w++){if(fscanf(f,"%f",&T[k][w])!=1)return 1;NT[k]+=T[k][w];}for(int a=0;a<3;a++){int q=K3[k][a],s=0;for(int b=0;b<a;b++)s|=K3[k][b]==q;if(!s)byw[q][nb[q]++]=k;}}
 int i,j;for(i=0;i<=V;i++)for(j=0;j<e;j++)E[i][j]=rnd()<.5;for(i=0;i<live;i++)for(j=0;j<H;j++)W1[i][j]=rnd()<.85?0:1+(rnd()<.5);for(i=0;i<H;i++)for(j=0;j<U;j++)W2[i][j]=rnd()<.93?0:1+(rnd()<.3);
 double tot=full(),b=1e18,Tm=T0;clock_t t0=clock();long it=0;
 #define KEEP {b=tot;memcpy(bE,E,sizeof E);memcpy(b1,W1,sizeof W1);memcpy(b2,W2,sizeof W2);memcpy(bl,lab,sizeof lab);memcpy(bt,tk,sizeof tk);}
 int half=0;for(;;it++){if(it%200==0){double u=(double)(clock()-t0)/CLOCKS_PER_SEC/secs;if(u>=1)break;Tm=T0*pow(T1/T0,u);if(!half&&u>.8){half=1;sm=0;b=1e18;tot=full();}if(it%20000==0)tot=full();if(it%2000==0&&u>.75&&tot<b)KEEP}
  double r=rnd();
  if(r<.5){int h=rnd()*H,u=rnd()*U,o=W2[h][u],z=(o+1+(int)(rnd()*2))%3,w=lab[u],t=tk[u];double d=0;signed char*Y=hb[h],*B=vb[u];nt=0;
   for(int k=0;k<N;k++){int y=Y[k]==0,q=BL(z,y)-BL(o,y);if(q){int bo=B[k],bn=bo+q;if(!bo!=!bn){int a=g[w][k],m=bn?-t:t;float tt=T[k][w];d+=val(A[k]+tt*(lg[a+m]-lg[a]),nin[k]+(!a?tt:a+m?0:-tt),G[k]+m,nof[k]+(!a?1:a+m?0:-1),NT[k],T[k][V-1],sh[k]+tt*(EX(bn)-EX(bo)))-cc[k];}else d+=sm*T[k][w]*(EX(bn)-EX(bo));}}
   if(d<=0||rnd()<exp(-d/Tm)){W2[h][u]=z;for(int k=0;k<N;k++){int y=Y[k]==0,q=BL(z,y)-BL(o,y);if(q){setv(k,u,q);cc[k]=cost(k);}}tot+=d;}continue;}
  int kind=0,a=0,h=0,o=0,z=0;double d=0;nt=0;
  if((mt>1||rel)&&r>.97){int u=rnd()*U,ol=lab[u],ot=tk[u],nl=ol,nn=ot;if(rel&&u>=V&&rnd()<.5)nl=rnd()*(rel>1?V:V-1);else if(mt>1)nn=1+(int)(rnd()*mt);if(nl==ol&&nn==ot)continue;
   #define SW(l,tt) for(int k=0;k<N;k++){if(!vb[u][k])tog(k,u,-1);sh[k]-=T[k][lab[u]]*EX(vb[u][k]);}lab[u]=l;tk[u]=tt;for(int k=0;k<N;k++){if(!vb[u][k])tog(k,u,1);sh[k]+=T[k][lab[u]]*EX(vb[u][k]);}
   SW(nl,nn);for(int k=0;k<N;k++)d+=cost(k)-cc[k];if(d<=0||rnd()<exp(-d/Tm)){tot+=d;for(int k=0;k<N;k++)cc[k]=cost(k);}else{SW(ol,ot)}continue;}
  if(r<.8){kind=1;a=rnd()*live;h=rnd()*H;o=W1[a][h];z=(o+1+(int)(rnd()*2))%3;doW1(a,h,o,z);}else{kind=2;a=rnd()*(V+1);h=rnd()*e;doE(a,h);}
  int m=nt;for(i=0;i<m;i++)d+=cost(tl[i])-cc[tl[i]];
  if(d<=0||rnd()<exp(-d/Tm)){tot+=d;for(i=0;i<m;i++)cc[tl[i]]=cost(tl[i]);}else if(kind==1)doW1(a,h,z,o);else doE(a,h);
  for(i=0;i<nt;i++)mark[tl[i]]=0;}
 sm=0;tot=full();if(tot<b)KEEP memcpy(E,bE,sizeof E);memcpy(W1,b1,sizeof W1);memcpy(W2,b2,sizeof W2);memcpy(lab,bl,sizeof lab);memcpy(tk,bt,sizeof tk);tot=full();double tn=0;for(int k=0;k<N;k++)tn+=NT[k];
 fprintf(stderr,"H %d e %d seed %s moves %ldk nats/word %.4f ppl %.3f\n",H,e,v[5],it/1000,tot/tn,exp(tot/tn));
 for(i=0;i<=V;i++)for(j=0;j<e;j++)printf("%d ",E[i][j]);for(i=0;i<n;i++)for(j=0;j<H;j++)printf("%d ",W1[i][j]);for(i=0;i<H;i++)for(j=0;j<U;j++)printf("%d ",W2[i][j]);for(i=0;i<U;i++)printf("%d ",lab[i]);for(i=0;i<U;i++)printf("%d ",tk[i]);return 0;}
