function grandBay(){
 const city=[]
 const put=(...entry)=>{if(entry[0]===37)city.push([0,entry[1],entry[2],0]);city.push(entry)}
 function plot(x,z,k,r=0){
   put(0,x,z,0)
   if(k)put(k,x,z,r)
 }
 function line(x,z,x2,z2,k=37){
   for(let i=x;i<=x2;i++)for(let j=z;j<=z2;j++)put(k,i,j,0)
 }
 // The two squares share a north-south pedestrian axis.
 put(40,-3,-2,0);put(41,1,-2,0)
 for(const x of [-4,0,4])line(x,-2,x,0)
 for(const z of [-3,1])line(-4,z,4,z)
 for(const [i,k] of [18,12,2,14,0,13,3,9,18].entries())plot(i-4,-4,k)
 put(24,-4,2,0);put(30,2,2,0)
 line(-1,2,1,2)
 put(25,-1,3,0);put(37,1,3,0);plot(5,2,14,3)
 for(const [x,z,k] of [[-4,-5,43],[-3,-5,44],[-2,-5,45],[3,-5,42],[4,-5,47],[-5,3,46],[5,3,46]]){
   // Sidewalk furniture sits on extra terraces outside the main loop.


   put(37,x,z,0);put(k,x,z,0)
 }
 // Northern residential crescent.
 line(0,-6,0,-5,1)
 line(-5,-7,5,-7)
 for(const [i,k] of [5,9,2,18,3,9,2,18,3,9,5].entries())plot(i-5,-8,k)
 for(const x of [-4,-3,2,3])plot(x,-9,x===-3?18:9)
 for(const [x,k] of [[-5,18],[-4,11],[-2,42],[-1,43],[1,44],[3,12],[4,18]])plot(x,-6,k,2)
 put(26,5,-6,0);put(29,-8,-7,0)
 // Western aquaculture and produce wharf.
 put(38,-8,-2,0);put(48,-7,1,0);put(1,-8,1,0)
 line(-9,-5,-9,2)
 line(-13,-2,-10,-2)
 line(-13,1,-10,1)
 line(-12,-1,-12,0,1)
 line(-13,-6,-11,-5,15);line(-13,-4,-11,-3,16)
 for(const [z,k] of [[-5,5],[-4,18],[-3,10],[-1,14],[0,12]])plot(-10,z,k,1)
 line(-11,-1,-11,0,17)
 put(20,-13,2,0);put(19,-10,3,0)
 plot(-10,2,11);plot(-13,0,18);plot(-13,-1,9)
 line(-9,-7,-9,-6,1)
 // Eastern shipyard, with an opening channel for tall boats.
 put(39,5,-2,0);put(50,5,1,0,true);line(8,1,9,1,1)
 line(10,-5,10,3);line(11,-2,14,-2);line(11,1,14,1)
 put(27,11,-5,0);put(28,11,-1,0);put(21,13,-1,0)
 put(22,11,2,0);put(32,8,-7,0);put(23,11,-8,0)
 plot(14,-5,10);plot(14,-4,11);plot(14,-3,18)
 plot(11,-6,10);plot(12,-6,10);plot(13,-6,5)
 put(1,7,-6,0);plot(10,4,18);plot(14,2,4)
 // South breakwater and customs channel.
 put(49,1,4,1)
 line(-6,7,6,7)
 put(31,-2,8,0);put(25,2,8,0);put(19,5,8,0)
 for(const [x,k] of [[-6,4],[-5,18],[-4,9],[-3,12],[1,44],[4,18]])plot(x,8,k)
 line(-6,4,-6,6,1);line(-8,4,-7,4,1);line(-8,2,-8,3,1)
 plot(-5,6,18);plot(-4,6,14);plot(-3,6,13)
 plot(3,6,46);plot(4,6,43);plot(5,6,42);plot(6,6,4)
 // Place boats along the shipping lanes and under the high spans.
 for(const boat of [
   [33,-6,1,0,0],[34,-11,4,0,1],[35,-14,-3,0,2],[36,7,-3,0,0],
   [51,-7,-3,0,3],[52,-2,5,1,5],[53,6,1,0,0],[54,3,4,3,7],
   [55,-8,8,0,2],[56,0,5,1,3],[57,9,-5,0,7],[58,-5,-1,2,4],
   [59,8,6,0,6],[34,-14,2,0,2],[33,2,-6,2,4],[33,5,-1,0,1],
   [51,14,4,2,1],[35,-3,9,1,2],[33,-6,-5,3,5]
 ])put(...boat)
 return city
}




