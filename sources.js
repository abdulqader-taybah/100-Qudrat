'use strict'
// Keep all historical IDs. Append each new grading entry after the existing list.
const scanKeys="0Bg 1Al 2Ba 3Au 4Bp 5Dt 6Dr 7Ca 8Cl 9Bt 10Ap 11Ct 12D% 13Ap 14Ah 15Bc 16Bn 18Bp 19Am 20Bs 21Cu 22Ac 24A% 25Dx 26Bf 27Bp 28At 29Aw 30Cw 31Bh 32A% 33Ca 34Bl 35Bw 37Aw 38Bs 39Cv 40Bn 41Bg 42Cn 43Ac 44An 45Ag 46Ac 47C% 48Bp 49Bp 50B% 51Bn 52B% 53B% 54A% 55Dt 56Cg 57Bd 58C% 59Af 60Bl 61Cm 62Cn 63Bh 65Dc 66Bx 67Cr 68Dr 69Bp 70Cm 71An 73Dc 74Bg 75Ap 77Ap 78Ap 79Bh 80Dc 81Ap 82Cn 83Az 84Dv 85Cg 86Ba 87D% 88Aw 89Ct 90Ao 91Ao 92Cn 93Cn 94C% 95Dn 96Cd 97Bt 98Cl 99Cp 100Bm 101Au 103Dl 105Cn 106Ag 107Bh 108Ah 109Ch 110Cl 111Au 112Au 113Ct 114Ap 115Ca 116Cp 117Dy 118Bw 119Dz 120B% 121Da 123Ah 124Cf 125Aa 126Ao 127Bt 128By 129Ag 130Bs 131Bh 133Bx 134Dt 135Bg 136Dw 137Cm 138Da 139Dz 140B% 141Dn 142Cp 145Bs 146Bw 147Dp 149Bz 150Cn 151Br 152An 153Az 155Cz 156Az 158Cz 162Bf 163Br 164Cr 165Dp 166Dh 167Bp 168An 169Ax 170Bs 171Cs 172Cx 174Dp 175Ar 177Bs 178Bn 179Bl 180Bg 181As 182Cx 183Cv 184Cf 185Cl 186Al 187Av 188Al 190Bw 191Cp 192Ci 193Dp 194Cp 195Ac 196Bc 197Cm 198Bp 199Cm 200Bm 201Bo 202An 203Dm 204Bm 205Al 206Dc 207Ac 210Dp 211Bm 212Cz 213Cs 214Dc 216Bn 218Aw 219Ac 220B% 221Cx 222Cl 223Cn 224Dw 225Bu 226Cf 228Bv 229B% 230Bs 231Bw 233Dz 235Dx 236Dc 237Bc 238B% 241Br 246Bz 247Ay 248Az 252Bn 253C% 254Ct 255Cl 257Bt 258Bg 259An 260Ba 261Bs 262Bh 266Bn 267Bw 268Bl 269Ba 270Cx 271Cl 272C% 273Bw 274Cn 275Bw 276B% 277Bw 278Bl 279Dn 280Bp 281Dc 282Az 285Bp 286Bg 287Bf 289Ct 290Ba 291Bw 293Cs 294Cp 295Bn 296Ak 297Bn 298Ba 299Bv 300Cd 301B% 302Cg 303Bo 304Ah 305A% 306Aw 307Bl 308Bs 309Cm 310Ap 311Cn 312Ch 313Ag 314Bh 315Bw 316Dz 318Bj 321Az 322Bg 323Cz 324Cz 325Cf 326Bz 329Dg 332Bq".split(' ')
const scanTopics={k:'Compare products',j:'Averages',i:'Ages',g:'Shaded regions',l:'Linear equations',a:'Angles',u:'Unit price',p:'Powers',t:'Triangles',r:'Rectangles','%':'Percent change',h:'Sharing a total',m:'Remainders',s:'Sequences',x:'Systems',f:'Work rates',v:'Speed',d:'Difference of squares',y:'Reverse percentages',c:'Comparing quantities',n:'Number operations',w:'Word problems',z:'Data interpretation',o:'Circles',q:'Quadratics'}
const scanRules={
 c:['Comparison','Try simplifying both expressions. For unknown values, test several allowed cases.','A single example cannot establish that a comparison always holds.'],
 n:['Arithmetic','Evaluate grouping symbols and powers before multiplication, division, addition and subtraction.','Convert fractions to a common denominator before adding.'],
 w:['Reasoning','List what is given and translate the question into a diagram or equation.','Check units and read which value the question asks for.'],
 z:['Statistics','Read the title, scale and legend, then isolate the relevant categories.','Check the base for percentages and the number of entries for averages.'],
 o:['Geometry','Use circumference 2πr and area πr². An arc takes the same fraction of the circumference as its angle takes of 360°.','Convert the diameter to a radius first.'],
 q:['Algebra','Move everything to one side, factor the quadratic and set each factor to zero.','Check both roots against the choices.'],
 g:['Geometry','Split the diagram into familiar shapes and subtract the unshaded area.'],
 m:['Arithmetic','Use factors, divisibility tests or the remainder after division. Check each condition.'],
 s:['Algebra','Look at successive differences, ratios or a repeating block.'],
 p:['Algebra','Write roots as fractional powers. Look for a common base before comparing or simplifying.'],
 h:['Ratios','Find the scale factor between corresponding quantities, then multiply by the requested number of parts.']
}
const scanSolutions={
0:'B · The right triangle has legs of 2, so its area is 2 × 2 ÷ 2 = 2. The second quantity, π, is larger.',
1:'A · Equal nonzero reciprocals have equal denominators. Solve 7x + 1 = x + 13 to get x = 2.',
2:'B · The angles in a quadrilateral total 360°. Subtract 130° and 20°, then divide the remaining 210° by 5 to get 42°.',
3:'A · Twenty notebooks cost as much as forty pens. So 60 pens cost 60 riyals and a notebook costs 2.',
158:'C · Trucks and 4×4s account for 13% + 17% = 30%. Multiply 1,000,000 by 0.30 to get 300,000.',
162:'B · The regular printer makes 720 ÷ 120 = 6 batches. The laser printer makes 6 × 420 = 2,520 sheets in the same time.',
174:'D · Set t = 4x. Since √(1/t) = t, t is positive and t³ = 1. Thus t = 1 and x = 1/4.',
233:'D · Add private vehicles and heavy trucks for each day. The totals are 150, 160, 200 and 120. Tuesday has the lowest total.',
305:'A · A 40% profit adds 0.40 × 5,300 = 2,120 to the original price. The selling price is 7,420.',
332:'B · Rearrange to x² + 2x − 8 = 0. Factor as (x + 4)(x − 2) = 0. Both −4 and 2 work, but only −4 appears among the choices.'}
for(const [code,[topic,rule,trap]] of Object.entries(scanRules)){
 const s=scanTopics[code]
 if(!skills[s])skillNames.push(s)
 skills[s]={topic,group:Q,rule,trap:trap||skills[s].trap}
}
const sourceLabel=c=>'Part '+c.part+' · #'+c.n+' · p. '+c.p
for(const key of scanKeys){
 const card=cards[+key.slice(0,-2)],s=scanTopics[key.at(-1)],a='ABCD'.indexOf(key.at(-2))
 const d=[1,4,8,12,19,21,26,40,52,54,61,70,87,101,105,146,183,229,279,287,325].includes(card.id)?1:
 [53,85,90,95,97,106,129,134,135,167,174,180,182,193,242,258,286,313].includes(card.id)?5:
 'gxoqd'.includes(key.at(-1))?4:'un%mv'.includes(key.at(-1))?2:3
 bank.push({id:bank.length,s,card,a,group:Q,t:sourceLabel(card),options:[...'ABCD'],d,hint:skills[s].rule,why:scanSolutions[card.id]||'See the marked answer from the worksheet below.'})
}
const core=bank.filter(q=>q.card||q.group===V)
const sourceName=q=>q.card?'Tutor worksheet':q.group===V?'Supplementary verbal':'Generated math'
const scanImage=(q,marked=false)=>{
 const url='cards/'+q.card.id+'-'+Number(marked)+'.jpg'
 return '<a class="scan" href="'+url+'" target="_blank" rel="noopener"><img loading="lazy" alt="'+q.t+(marked?' marked solution':' original question')+'" src="'+url+'"></a>'
}
