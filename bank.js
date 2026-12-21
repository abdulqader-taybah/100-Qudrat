const bank=[],skills={},Q='Quantitative',V='Verbal'
function shuffle(a,seed){a=a.slice();for(let i=a.length-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let j=seed%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const square=n=>`<svg viewBox="0 0 320 200" width="100%" height="100%"><defs><pattern id="h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="6" height="6" fill="#585c68"/><path d="M0 0V6" stroke="white"/></pattern></defs><rect x="80" y="8" width="160" height="160" fill="url(#h)" stroke="white"/><circle cx="160" cy="88" r="80" fill="#16171b" stroke="white"/><text x="160" y="190" fill="white" text-anchor="middle">${n} cm</text></svg>`
function add(s,t,a,why,wrong=[],d=2,pic='',hint=''){
let id=bank.length,ans=String(a),options=[...new Set([a,...wrong].map(String))]
for(let i=1;options.length<4;i++)if(!options.includes(String(+a+i)))options.push(String(+a+i))
options=shuffle(options.slice(0,4),Math.imul(id+71,2654435761))
bank.push({s,t,a:options.indexOf(ans),why,options,d,pic,id,hint:hint||skills[s].rule,...{group:skills[s].group}})
}
function family(topic,s,rule,trap,fn){
 skills[s]={topic,rule,trap,group:Q}
 for(let i=0;i<500;i++){
 const x=i%25+2,y=Math.floor(i/25)+3
 let [t,a,why,w,pic]=fn(x,y)
 add(s,t,a,why,w,1+Math.floor(i/100),pic)
 }}
family('Geometry','Shaded regions','Subtract the circle area πr² from the outer area. In a square with an inscribed circle, the diameter equals the side length.','The radius is half the diameter. Square it before multiplying by π.',(x,y)=>{
 const n=2*(x+4),r=n/2,f=k=>n*n+' − '+k+'π cm²'
 if(y>3){
 const width=2*(x+y+3),height=2*(y+3),area=width*height
 return [`A circular hole of radius ${y} cm is cut out of a rectangular sheet ${width} cm by ${height} cm. How many square centimetres remain?`,area+' − '+y*y+'π',`Multiply the sides to get ${area}. Remove a disk of area ${y}²π.`,[area+' − '+2*y+'π',area+' − '+4*y*y+'π',area+' − '+y+'π']]
 }
 return ['A circle is inscribed in a square with side length '+n+' cm. What is the area of the shaded region?',f(r*r),'The radius is '+r+' cm. The square covers '+n*n+' cm² and the circle covers '+r*r+'π cm². Subtract the circle.',[f(n),f(2*r*r),r*r+'π cm²'],square(n)]})
family('Arithmetic','Percent change','Multiply by 1 − p/100 for a discount.','The amount saved is only part of the price.',(x,y)=>[`A bag costs ${x*100} SAR. What is its price after a ${y}% discount?`,x*(100-y),`Each 1% is ${x} SAR. Subtract ${x*y} from ${x*100}.`,[x*y,x*100-y,x*(100+y)]])
family('Word problems','Work rates','Rate = output ÷ time. Multiply the unit rate by the new time.','Compare outputs over equal intervals.',(x,y)=>[`A machine packs ${x*4} boxes in 4 minutes. How many boxes will it pack at this rate in ${y+4} minutes?`,x*(y+4),`It packs ${x} boxes a minute. Multiply by ${y+4}.`,[x*y,x*4+y,4*x*(y+4)]])
family('Algebra','Linear equations','Undo addition first, then divide both sides by the coefficient.','Divide the entire remaining side.',(x,y)=>[`If ${x}k + ${y+3} = ${x*y+y+3}, find k.`,y,`Subtract ${y+3} to get ${x}k = ${x*y}. Divide by ${x}.`,[y+3,y-1,x*y]])
family('Algebra','Sequences','Term n = first term + (n − 1) × common difference.','The first term has zero jumps.',(x,y)=>[`What is the 10th term of this arithmetic sequence?  ${x}, ${x+y}, ${x+2*y}, …`,x+9*y,`Start at ${x} and make nine jumps of ${y}.`,[x+8*y,x+10*y,10*y]])
family('Geometry','Triangles','Area = base × perpendicular height ÷ 2.','Use the perpendicular height, not a sloping side.',(x,y)=>[`A triangle has base ${2*x} cm and height ${y} cm. Find its area in cm².`,x*y,`Halve the base first, then calculate ${x} × ${y}.`,[2*x*y,2*x+y,x+y]])
family('Geometry','Rectangles','Perimeter = 2(length + width).','Area counts squares. Perimeter counts boundary length.',(x,y)=>[`A field is ${x+y} m long and ${x} m wide. What length of fencing surrounds it, in metres?`,4*x+2*y,`Two sides of ${x+y} plus two sides of ${x} give ${4*x+2*y}.`,[2*x+y,x*(x+y),2*x+2*y]])
family('Geometry','Angles','Angles on a straight line total 180°.','Use 90° only for complementary angles.',(x,y)=>[`Two supplementary angles measure ${x}° and (k + ${y})°. Find k.`,180-x-y,`Subtract both known parts from 180° to leave ${180-x-y}°.`,[90-x-y,180-x+y,180-x]])
family('Arithmetic','Remainders','Remove complete groups of the divisor.','A remainder must be smaller than its divisor.',(x,y)=>[`What is the remainder when ${x*31+y} is divided by 31?`,y,`Remove ${x} groups of 31, or ${31*x}. The amount left is ${y}.`,[31-y,y+1,y-1]])
family('Statistics','Averages','Sum = mean × count. Use a change in totals to find a missing value.','Include the new member when calculating the new total.',(x,y)=>[`Five numbers average ${x}. A sixth raises the average to ${x+y}. What is the sixth number?`,x+6*y,`The sum changes from ${5*x} to ${6*(x+y)}. Subtract to find the added number.`,[x+5*y,6*y,x+y]])
family('Statistics','Probability','Probability = favorable outcomes ÷ all equally likely outcomes.','Count both colors in the denominator.',(x,y)=>[`A bag holds ${x} blue and ${y} red balls. One is drawn at random. Find the probability of blue.`,x+'/'+(x+y),`There are ${x+y} balls and ${x} favorable outcomes.`,[x+'/'+(x+y+1),x+'/'+(x+y-1),x+'/'+(x+y+2)]])
family('Ratios','Sharing a total','Divide the total by the sum of ratio parts. Multiply by the requested share.','Check which person comes first.',(x,y)=>[`Ali and Sami split ${(x+3)*y} SAR in the ratio ${x} to 3. How much does Ali get?`,x*y,`There are ${x+3} parts worth ${y} each. Ali gets ${x} parts.`,[3*y,y,(x+3)*y]])
family('Ratios','Unit price','Divide total cost by quantity before comparing purchases.','Keep the unit price fixed as quantity changes.',(x,y)=>[`${x} identical notebooks cost ${x*y} SAR. How much would ${x+3} cost?`,(x+3)*y,`Each costs ${y} SAR. Three additional books cost ${3*y} extra.`,[x*y+3,x*y,3*y]])
family('Word problems','Speed','Distance = speed × time in matching units.','Convert minutes to hours before using km/h.',(x,y)=>[`A train travels at ${6*x} km/h for ${10*y} minutes. How many km does it travel?`,x*y,`Ten minutes is one sixth of an hour, so the train travels ${x} km every ten minutes. Multiply by ${y}.`,[6*x*y,x*y*10,x+y]])
family('Algebra','Powers','Add exponents when multiplying like bases. Subtract them when dividing.','The common base stays unchanged.',(x,y)=>[`If (2^${x+y} × 2^${y}) ÷ 2^${x} = 2^k, what is k?`,2*y,`Combine the exponents. ${x+y} + ${y} − ${x} = ${2*y}.`,[x+2*y,x+y,y]])
family('Arithmetic','Difference of squares','a² − b² = (a − b)(a + b).','Squaring the difference gives a different expression.',(x,y)=>[`Evaluate ${x+y}² − ${x}².`,y*(2*x+y),`Multiply the difference ${y} by the sum ${2*x+y}.`,[y*y,x*y,(x+y)*y]])
family('Algebra','Systems','Add equations with opposite coefficients to eliminate one variable.','After adding, check the coefficient of the remaining variable.',(x,y)=>[`If a + b = ${2*x+y} and a − b = ${y}, what is a?`,x+y,`Add the equations to obtain 2a = ${2*(x+y)}. Halve this.`,[x,2*x+y,2*(x+y)]])
family('Word problems','Ages','An age difference stays constant as both people grow older.','Both ages change with time.',(x,y)=>[`Noor is ${x} years older than Amal. In 4 years Amal will be ${y+4}. How old is Noor now?`,x+y,`Amal is ${y} today. Add the ${x}-year gap.`,[x+y+4,x+y+8,y]])
family('Arithmetic','Reverse percentages','After an increase, divide the final amount by the growth factor.','Do not deduct the same percentage from the new total.',(x,y)=>[`After a ${y}% increase, a price becomes ${x*(100+y)} SAR. What was the original price?`,100*x,`Divide ${x*(100+y)} by ${100+y} to get the original 1%, then multiply by 100.`,[x*(100+y),x*(100-y),100*x+y]])
family('Comparison','Compare products','Subtract the second expression from the first. A positive result favors A.','Compare whole expressions before deciding.',(x,y)=>[`Compare A = ${x+1} × ${y} and B = ${x} × ${y+1}.`,y>x?'A is larger':x>y?'B is larger':'Equal',`Both contain ${x} × ${y}. A adds ${y} and B adds ${x}.`,['A is larger','B is larger','Equal','Cannot determine']])
const verbal=(s,rule,trap,items)=>{skills[s]={topic:'Verbal',group:V,rule,trap};items.trim().split('\n').forEach((line,i)=>{let [t,a,w,y]=line.split('|');add(s,t,a,y,w.split(';'),i%4+1)})}
verbal('Analogies','Describe how the first word relates to the second. Preserve direction.','A shared topic alone does not establish a matching relationship.',`
Compass → direction. Which pair matches?|Thermometer → temperature|Map → paper;Clock → wrist;Rain → umbrella|A tool indicates a particular quantity or property.
Seed → tree. Which pair matches?|Egg → bird|Bread → flour;Garden → soil;Leaf → branch|The first develops into the second.
Editor → manuscript. Which pair matches?|Mechanic → engine|Driver → road;Author → reader;Print → ink|A professional corrects faults in the second item.
Chapter → novel. Which pair matches?|Act → play|Actor → stage;Page → ink;Plot → writer|A chapter and an act are structural divisions.
Drought → scarcity. Which pair matches?|Friction → heat|Cold → winter;Flood → rain;Stream → river|The first can cause the second. Flood and rain reverses that order.
Whisper → speak. Which pair matches?|Stroll → walk|Run → rest;Silence → hear;Shout → whisper|The first is a gentle way of performing the second action.
Glove → hand. Which pair matches?|Helmet → head|Sleeve → shirt;Boot → lace;Foot → sandal|A covering comes before the body part it protects.
Chisel → sculptor. Which pair matches?|Scalpel → surgeon|Canvas → gallery;Painter → brush;Clock → time|The tool comes before its specialist user.
Archive → records. Which pair matches?|Reservoir → water|Library → librarian;Rain → clouds;Road → cars|A repository holds a resource for later use.
Brittle → fracture. Which pair matches?|Flammable → ignite|Rigid → bend;Durable → decay;Heavy → float|The adjective describes a tendency to undergo the action.
`)
verbal('Sentence completion','Read the whole sentence. Mark words that signal contrast or cause.','Check the tone of both clauses.',`
Although the map looked precise, its distances were ___.|inaccurate|exact;verified;consistent|Although signals a contrast with apparent precision.
The second trial ___ the first, producing nearly identical results.|corroborated|undermined;prevented;replaced|Matching findings support each other.
Because the soil retained little water, the crops required ___ irrigation.|frequent|rare;accidental;delayed|Rapid water loss calls for repeated watering.
The critic was ___ in private but chose her words carefully in public.|blunt|guarded;silent;hesitant|The contrast calls for direct speech in private.
To make the route more ___, planners removed two unnecessary detours.|direct|winding;remote;uncertain|Fewer detours mean a straighter journey.
The witness gave two incompatible accounts, casting doubt on her ___.|credibility|punctuality;curiosity;generosity|Inconsistent accounts weaken trust.
The budget was fixed, so adding a new feature required a ___ elsewhere.|cut|surplus;bonus;delay in income|With a fixed total, an increase must be offset by savings.
Even a modest error can ___ when repeated thousands of times.|accumulate|vanish;stabilize;reverse itself|Repeated small errors can add up.
The proposal was technically feasible yet financially ___.|impractical|affordable;profitable;efficient|Yet signals a contrast with feasibility.
The researchers called the result ___ because several key tests were still pending.|preliminary|definitive;irreversible;conclusive|Pending tests make the conclusion provisional.
`)
verbal('Contextual errors','Identify the word that contradicts the sentence’s logic.','Replace the suspected word and read the sentence again.',`
Which word conflicts with the meaning? The airtight seal allowed air to pass freely, defeating its purpose. Assume the seal worked perfectly.|allowed|air;pass;purpose|An intact airtight seal prevents airflow.
Which word conflicts? To reduce energy use, the school increased the number of hours its empty rooms were lit.|increased|reduce;hours;empty|Reducing lighting hours supports the stated aim.
Which word conflicts? The editor shortened the essay by adding several unnecessary paragraphs.|adding|shortened;essay;paragraphs|Removing paragraphs would shorten it.
Which word conflicts? The transparent window blocked all visible light, so the view was clear.|blocked|transparent;visible;clear|A clear view requires light to pass through.
Which word conflicts? The new road made the trip shorter by increasing the distance between the same stops.|increasing|road;shorter;stops|A shorter route decreases distance.
`)
verbal('Reading comprehension','Separate what the passage states from what merely sounds plausible.','Avoid conclusions stronger than the evidence.',`
A library extended its evening hours. Evening visits doubled, but total weekly visits stayed the same. What follows?|Visits at other times decreased|More people joined;Staff costs doubled;Every visitor changed hours|With a fixed total, more evening visits imply fewer visits outside the evening.
Two gardens received equal amounts of water. One also received compost and produced more tomatoes. Soil type differed between gardens. Why is the conclusion uncertain?|Soil could explain the difference|Water was not measured;Both gardens received compost;No tomatoes grew|Soil is a second variable besides compost.
A survey found cyclists reported less stress. The study did not track stress before people took up cycling. What can it establish?|An association|A guaranteed benefit;A medical treatment;The direction of causation|The survey records a relationship without identifying the cause.
A town planted trees along one street. Summer pavement temperatures there fell, while temperatures on a nearby unplanted street stayed similar. What is the strongest supported inference?|Shade may have helped cool the pavement|All streets cooled;Rainfall increased;Trees prevent every heat wave|The difference is consistent with local cooling but does not prove a universal effect.
A museum removed its entry fee. Attendance and donations rose. What extra information would establish whether total visitor revenue fell?|Previous ticket income and the change in donations|The age of the building;The number of paintings;The weather|Compare lost ticket sales and the donation change. The gain in donations may or may not offset ticket income.
`)
verbal('Odd one out','Find a precise category shared by three choices.','Test your grouping against every option.',`
Which word is different?|Diameter|Metre;Kilometre;Centimetre|Diameter is a distance across a circle. The others are units.
Which word is different?|Copper|Oak;Pine;Cedar|Copper is a metal. The others are trees.
Which word is different?|Reluctant|Eager;Enthusiastic;Keen|Reluctant expresses unwillingness.
Which word is different?|Evaporation|Triangle;Circle;Square|Evaporation is a process. The others are shapes.
Which word is different?|Chronology|Simile;Metaphor;Hyperbole|Chronology orders events. The others are figures of speech.
`)
verbal('Vocabulary','Use the sentence to infer meaning before looking at the choices.','A familiar word can have a different meaning in context.',`
The evidence was sparse. What does sparse mean?|Scant|Compelling;Abundant;False|Sparse means limited in quantity. Its opposite is abundant.
The board rescinded its decision. What did it do?|Withdrew it|Confirmed it;Explained it;Published it|Rescind means to revoke, the opposite of uphold.
The two accounts diverged. What happened?|They became different|They matched;They were lost;They became shorter|Diverge means move apart. Converge means come together.
A meticulous review is what kind of review?|Thorough|Careless;Rapid;Hostile|Meticulous means attentive to detail, the opposite of careless.
The instructions were ambiguous. What was the problem?|More than one interpretation was possible|They were too loud;They were precise;They arrived late|Ambiguous means open to multiple readings. Its opposite is unambiguous.
`)
const words=[
['frugal','thrifty','wasteful'],['lucid','clear','confusing'],['impartial','neutral','biased'],['resilient','quick to recover','fragile'],['tedious','boring','engaging'],['concise','brief','long-winded'],['obsolete','outdated','current'],['scarce','rare','plentiful'],['vivid','strikingly clear','faint'],['hostile','unfriendly','welcoming'],['cautious','careful','reckless'],['plausible','believable','implausible'],['transparent','see-through','opaque'],['transient','temporary','lasting'],['diligent','hardworking','lazy'],['unanimous','fully agreed','divided'],['credible','trustworthy','unreliable'],['abrupt','sudden','gradual'],['dormant','inactive','active'],['deliberate','intentional','accidental'],['rigid','inflexible','flexible'],['genuine','authentic','fake'],['remote','distant','nearby'],['arid','dry','humid'],['enormous','huge','tiny'],['adjacent','next to','far from'],['inevitable','unavoidable','avoidable'],['tangible','touchable','intangible'],['reluctant','unwilling','eager'],['intricate','complex','simple']]
words.forEach(([w,a,z],i)=>add('Vocabulary','Which choice is '+(i%2?'opposite in meaning':'closest in meaning')+' to “'+w+'”?',i%2?z:a,w+' means '+a+'. Its opposite is '+z+'.',[i%2?a:z,words[(i+6)%30][1],words[(i+11)%30][1]],2+i%3))
const skillNames=Object.keys(skills)
