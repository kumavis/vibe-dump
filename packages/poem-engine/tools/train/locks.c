// network of locks: a bar moves only if nothing blocks it. Weights: 0 none, 1 blocks when the crossing bar has moved, 2 blocks when it is at rest
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
#define MX 700
static int N,V,H,e,n,K3[MX][3];static char leg[MX][64],E[64][12],W1[36][64],W2[64][64];static double w[MX];static unsigned long long s0;
static short hb[MX][64],vb[MX][64];static char x[MX][36];static double cc[MX];static double wm;
static inline double rnd(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return (s0>>11)*(1./9007199254740992.);}
#define BL(w,b) ((w)==1?(b):(w)==2?!(b):0)
static double sm;static double cost(int k){int ill=0,ok=0,lo=99;double mis=0;for(int v=0;v<V;v++){int b=vb[k][v];if(b==0){if(leg[k][v])ok++;else ill++;}else if(leg[k][v]){mis+=1+sm*(b-1);if(b<lo)lo=b;}}return (ill*2.+(ok?0:2+sm*3*(lo-1))+mis*wm)*w[k];}
static void full(int k){for(int a=0;a<3;a++)for(int i=0;i<e;i++)x[k][a*e+i]=E[K3[k][a]][i];for(int h=0;h<H;h++){int s=0;for(int i=0;i<n;i++)s+=BL(W1[i][h],x[k][i]);hb[k][h]=s;}for(int v=0;v<V;v++){int s=0;for(int h=0;h<H;h++)s+=BL(W2[h][v],hb[k][h]==0);vb[k][v]=s;}cc[k]=cost(k);}
static short shb[MX][64],svb[MX][64];static char sx[MX][36];static double sc[MX];static int tl[MX],nt;
static void save(int k){memcpy(shb[k],hb[k],sizeof hb[k]);memcpy(svb[k],vb[k],sizeof vb[k]);memcpy(sx[k],x[k],36);sc[k]=cc[k];tl[nt++]=k;}
static void seth(int k,int h,int nb){int o=hb[k][h]==0,y=nb==0;hb[k][h]=nb;if(o!=y)for(int v=0;v<V;v++){int q=W2[h][v];if(q)vb[k][v]+=BL(q,y)-BL(q,o);}}
int main(int ac,char**av){double secs=atof(av[2]),T0=atof(av[3]),T1=atof(av[4]);s0=88172645463325252ULL^(atoll(av[5])*2654435761ULL);H=atoi(av[6]);e=atoi(av[7]);wm=atof(av[8]);sm=atof(av[9]);for(int i=0;i<30;i++)rnd();int i,j,k,q;FILE*f=fopen(av[1],"r");if(fscanf(f,"%d%d",&N,&V)!=2)return 1;n=3*e;
 for(k=0;k<N;k++){int m;if(fscanf(f,"%d%d%d%lf%d",K3[k],K3[k]+1,K3[k]+2,w+k,&m)!=5)return 1;while(m--){if(fscanf(f,"%d",&q)!=1)return 1;leg[k][q]=1;}}
 for(i=0;i<=V;i++)for(j=0;j<e;j++)E[i][j]=rnd()<.5;for(i=0;i<n;i++)for(j=0;j<H;j++)W1[i][j]=rnd()<.85?0:1+(rnd()<.5);for(i=0;i<H;i++)for(j=0;j<V;j++)W2[i][j]=rnd()<.9?0:1+(rnd()<.15);
 double tot=0;for(k=0;k<N;k++){full(k);tot+=cc[k];}double bt=1e9;static char bE[64][12],b1[36][64],b2[64][64];clock_t t0=clock();long it=0;double T=T0;
 for(;;it++){if(it%500==0){double u=(double)(clock()-t0)/CLOCKS_PER_SEC/secs;if(u>=1||bt==0)break;T=T0*pow(T1/T0,u);}
  double r=rnd();nt=0;int kind,a=0,b=0,o=0;
  if(r<.4){kind=0;a=rnd()*H;b=rnd()*V;o=W2[a][b];int z=(o+1+(int)(rnd()*2))%3;W2[a][b]=z;for(k=0;k<N;k++){int y=hb[k][a]==0,d=BL(z,y)-BL(o,y);if(d){save(k);vb[k][b]+=d;cc[k]=cost(k);}}}
  else if(r<.7){kind=1;a=rnd()*n;b=rnd()*H;o=W1[a][b];int z=(o+1+(int)(rnd()*2))%3;W1[a][b]=z;for(k=0;k<N;k++){int d=BL(z,x[k][a])-BL(o,x[k][a]);if(d){save(k);seth(k,b,hb[k][b]+d);cc[k]=cost(k);}}}
  else{kind=2;a=rnd()*(V+1);b=rnd()*e;E[a][b]^=1;for(k=0;k<N;k++)if(K3[k][0]==a||K3[k][1]==a||K3[k][2]==a){save(k);for(int g=0;g<3;g++)if(K3[k][g]==a){int c=g*e+b;x[k][c]^=1;for(int h=0;h<H;h++){int q=W1[c][h];if(q)seth(k,h,hb[k][h]+BL(q,x[k][c])-BL(q,!x[k][c]));}}cc[k]=cost(k);}}
  double dl=0;for(i=0;i<nt;i++)dl+=cc[tl[i]]-sc[tl[i]];
  if(dl<=0||rnd()<exp(-dl/T)){tot+=dl;if(tot<bt-1e-9){bt=tot<1e-9?0:tot;memcpy(bE,E,sizeof E);memcpy(b1,W1,sizeof W1);memcpy(b2,W2,sizeof W2);}}
  else{while(nt){k=tl[--nt];memcpy(hb[k],shb[k],sizeof hb[k]);memcpy(vb[k],svb[k],sizeof vb[k]);memcpy(x[k],sx[k],36);cc[k]=sc[k];}if(kind==0)W2[a][b]=o;else if(kind==1)W1[a][b]=o;else E[a][b]^=1;}}
 memcpy(E,bE,sizeof E);memcpy(W1,b1,sizeof W1);memcpy(W2,b2,sizeof W2);int ill=0,emp=0,mis=0,leq=0;for(k=0;k<N;k++){full(k);int ok=0;for(j=0;j<V;j++){leq+=leg[k][j];if(!vb[k][j]){if(leg[k][j])ok++;else ill++;}else if(leg[k][j])mis++;}emp+=!ok;}
 fprintf(stderr,"H %d e %d seed %s cost %.2f moves %ldk | contexts %d: wrong words offered %d, stuck %d, legal words missed %d of %d\n",H,e,av[5],bt,it/1000,N,ill,emp,mis,leq);
 for(i=0;i<=V;i++)for(j=0;j<e;j++)printf("%d ",E[i][j]);for(i=0;i<n;i++)for(j=0;j<H;j++)printf("%d ",W1[i][j]);for(i=0;i<H;i++)for(j=0;j<V;j++)printf("%d ",W2[i][j]);return 0;}
