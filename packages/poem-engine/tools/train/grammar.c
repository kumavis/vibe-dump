/* Simulated annealing over the rows of W1 (each hidden bar: ignore, blocked by 1 or blocked by 0, per input). W2 follows: a word may use every hidden bar that never moves when the word is wanted. See ../grammar.mjs */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>
typedef unsigned long long u64;enum{R=13,V=37,MW=70};static int N,W,H,x[4400][R],want[4400];static u64 one[R][MW],zero[R][MW],need[V][MW],wild[MW],cu[40][MW];static int c[40][R];static u64 s0;static double rnd(){s0^=s0<<13;s0^=s0>>7;s0^=s0<<17;return(s0>>11)*(1./9007199254740992.);}
static void cube(int h,u64*o){memcpy(o,wild,sizeof(u64)*W);for(int i=0;i<R;i++)if(c[h][i])for(int w=0;w<W;w++)o[w]&=c[h][i]==1?zero[i][w]:one[i][w];}
static int cost(){static u64 u[V][MW];memcpy(u,need,sizeof u);for(int h=0;h<H;h++)for(int v=0;v<V;v++){u64 z=0;for(int w=0;w<W;w++)z|=cu[h][w]&need[v][w];if(!z)for(int w=0;w<W;w++)u[v][w]|=cu[h][w];}int t=0;for(int v=0;v<V;v++)for(int w=0;w<W;w++)t+=__builtin_popcountll(wild[w]&~u[v][w]);return t;}
int main(int a,char**v){FILE*f=fopen(v[1],"r");H=atoi(v[2]);double sec=atof(v[3]);s0=88172645463325252ULL^atoll(v[4])*2654435761ULL;for(int i=0;i<30;i++)rnd();if(fscanf(f,"%d",&N)!=1)return 1;W=(N+63)/64;for(int r=0;r<N;r++){for(int i=0;i<R;i++)if(fscanf(f,"%d",&x[r][i])!=1)return 1;if(fscanf(f,"%d",want+r)!=1)return 1;u64 b=1ull<<r%64;wild[r/64]|=b;for(int i=0;i<R;i++)(x[r][i]?one:zero)[i][r/64]|=b;if(want[r]>=0)need[want[r]][r/64]|=b;}
int k=0;if(H>=16){for(int j=0;j<3;j++){c[k++][10+j]=1;c[k++][10+j]=2;c[k][10+j]=1;c[k++][4+j]=1;c[k++][4+j]=2;}for(int j=0;j<2;j++){c[k][10+j]=1;c[k++][8+j]=1;c[k++][8+j]=2;}}
int ix[5]={0,1,2,3,7};for(;k<H;k++)for(int i=0;i<5;i++)c[k][ix[i]]=rnd()<.6?0:rnd()<.5?1:2;for(int h=0;h<H;h++)cube(h,cu[h]);int now=cost(),best=1e9;double T0=60,T1=.4;clock_t t0=clock();long it=0;u64 old[MW];int oc[R];for(;;it++){double q=(double)(clock()-t0)/CLOCKS_PER_SEC/sec;if(q>=1)break;double T=T0*pow(T1/T0,q);int h=rnd()*H;memcpy(old,cu[h],sizeof old);memcpy(oc,c[h],sizeof oc);int m=1+(rnd()<.4);while(m--){int i=rnd()<.5?ix[(int)(rnd()*5)]:rnd()*R;c[h][i]=(c[h][i]+1+(rnd()<.5))%3;}cube(h,cu[h]);int n=cost();if(n<=now||rnd()<exp((now-n)/T)){now=n;if(n<best){best=n;if(!n)break;}}else{memcpy(cu[h],old,sizeof old);memcpy(c[h],oc,sizeof oc);}}
printf("%s H %d seed %s best %d last %d its %ld",v[1],H,v[4],best,now,it);if(!now){printf(" CUBES");for(int h=0;h<H;h++){printf(" ");for(int i=0;i<R;i++)printf("%d",c[h][i]);}}printf("\n");return 0;}
