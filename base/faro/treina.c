// regressão logística com pedaços de letras (3 a 5) espalhados em 2^B casas
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <math.h>
#define B 18
#define M (1u<<B)
typedef uint32_t u32;
static u32 fnv(const char*s,int n,u32 h){for(int i=0;i<n;i++){h^=(unsigned char)s[i];h*=16777619u;}h^=h>>15;h*=0x85ebca6bu;h^=h>>13;return h&(M-1);}
// as mesmas pistas têm que sair no JavaScript, na mesma ordem não importa
static int pistas(const char*h,u32*o){
  char t[300];int n=strlen(h);if(n>250)n=250;t[0]='^';memcpy(t+1,h,n);t[n+1]='$';t[n+2]=0;int L=n+2,k=0;
  for(int g=3;g<=5;g++)for(int i=0;i+g<=L;i++)o[k++]=fnv(t+i,g,2166136261u+g);
  int pontos=0,dig=0,tra=0,vog=0,let=0,ult=-1,pen=-1;for(int i=0;i<n;i++){char c=h[i];if(c=='.'){pontos++;pen=ult;ult=i;}else if(c>='0'&&c<='9')dig++;else if(c=='-')tra++;else{let++;if(strchr("aeiouy",c))vog++;}}
  char b[320];
  #define F(...) {int m=snprintf(b,sizeof b,__VA_ARGS__);o[k++]=fnv(b,m,99991u);}
  F("tld:%s",h+ult+1); F("fim:%s",h+pen+1); F("p:%d",pontos>5?5:pontos); F("d:%d",dig>8?8:dig); F("t:%d",tra>4?4:tra); F("n:%d",(n>60?60:n)/5); F("v:%d",let?vog*10/let:0); F("dt:%d%d",dig>0,tra>0); F("pt:%d:%s",pontos>4?4:pontos,h+ult+1);
  return k;}
static float w[M],G[M],b0,g0b;
static float pon(const u32*f,int k){float s=b0;for(int i=0;i<k;i++)s+=w[f[i]];return s;}
int main(int c,char**a){ // treina <arquivo rot\tpeso\thost> <epocas> <l1> <saida pesos float>
  FILE*f=fopen(a[1],"r");char*l=NULL;size_t z=0;ssize_t r;size_t n=0,cap=1<<21;char**H=malloc(cap*sizeof*H);signed char*Y=malloc(cap);float*P=malloc(cap*4);
  while((r=getline(&l,&z,f))>0){l[r-1]=0;char*x=strchr(l,'\t'),*y=strchr(x+1,'\t');*x=*y=0;if(n==cap){cap*=2;H=realloc(H,cap*sizeof*H);Y=realloc(Y,cap);P=realloc(P,cap*4);}Y[n]=atoi(l);P[n]=atof(x+1);H[n++]=strdup(y+1);}fclose(f);
  int E=atoi(a[2]);float l1=atof(a[3]),lr=.12f;u32*O=malloc(n*4);for(size_t i=0;i<n;i++)O[i]=i;u32 s=12345;u32 q[1200];for(u32 i=0;i<M;i++)G[i]=1e-1f;g0b=1;
  for(int e=0;e<E;e++){for(size_t i=n-1;i>0;i--){s^=s<<13;s^=s>>17;s^=s<<5;size_t j=s%(i+1);u32 t=O[i];O[i]=O[j];O[j]=t;}double pe=0;float v=lr/(1+.6f*e);
    for(size_t x=0;x<n;x++){u32 i=O[x];int k=pistas(H[i],q);float sc=pon(q,k),p=1/(1+expf(-sc)),g=(p-Y[i])*P[i];pe-=P[i]*logf(fmaxf(1e-7f,Y[i]?p:1-p));for(int j=0;j<k;j++){u32 d=q[j];float gg=g;G[d]+=gg*gg;w[d]-=v*gg/sqrtf(G[d]);if(l1>0){float t=v*l1/sqrtf(G[d]);w[d]=w[d]>t?w[d]-t:w[d]<-t?w[d]+t:0;}}g0b+=g*g;b0-=v*g/sqrtf(g0b);}
    fprintf(stderr,"época %d perda %.4f\n",e+1,pe/n);}
  f=fopen(a[4],"wb");fwrite(&b0,4,1,f);fwrite(w,4,M,f);fclose(f);int nz=0;for(u32 i=0;i<M;i++)nz+=w[i]!=0;fprintf(stderr,"pesos vivos %d de %d, base %.3f\n",nz,M,b0);return 0;}
