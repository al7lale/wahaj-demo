# Checks the proposed difficulty curve of Power & Challenge. Run: python docs/proposals/power-curve-check.py
from math import sqrt
M=lambda p:sqrt(1+p/50)                      # what sword or shield points do in battle
def floor(n):
    x=n-1;q=x/(x+40)
    suggested=2*x+80*x/(x+30)
    life=100*M(suggested)*(1+.24*q+.003*x)
    hit=20*M(suggested)*(1+.18*q+.0022*x)
    return suggested,life,hit,1+.25*q
def feel(n,points):                          # blows for one enemy, and health lost to one hit
    s,l,h,_=floor(n);return l/(100*M(points)),h/M(points)
suggested=lambda n:floor(n)[0]
bare=lambda n:2*(n-1)                        # only the strength every cleared floor gives, no gear at all
best=lambda n:2*(n-1)+112                    # the best gear of today, fully raised, without its extra attributes
if __name__=="__main__":
    print("floor suggested life hit speed | suggested: blows, health lost | no gear | best gear")
    for n in (1,2,5,10,20,30,50,75,100,150,200,300):
        s,l,h,v=floor(n);print(n,round(s),round(l),round(h,1),"%.2f"%v,"|",*("%.2f %.1f |"%feel(n,f(n)) for f in (suggested,bare,best)))
    for name,f in (("suggested",suggested),("no gear",bare),("best gear",best)):
        bad=[n for n in range(2 if name!="best gear" else 40,10001) if not all(b>a for a,b in zip(feel(n-1,f(n-1)),feel(n,f(n))))]
        print(name,"- floors that are not harder than the one before:",bad[:5],len(bad))
