#define main main_treina
#include "treina.c"
#undef main
int main(int c,char**a){FILE*f=fopen(a[1],"rb");if(fread(&b0,4,1,f)!=1||fread(w,4,M,f)!=M)return 1;fclose(f);char*l=NULL;size_t z=0;ssize_t r;u32 q[1200];while((r=getline(&l,&z,stdin))>0){l[r-1]=0;char*x=strrchr(l,'\t');char*h=x?x+1:l;int k=pistas(h,q);printf("%.3f\t%s\n",pon(q,k),l);}return 0;}
