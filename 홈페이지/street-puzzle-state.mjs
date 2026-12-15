export const solved=pieces=>pieces.length===6&&pieces.every((piece,i)=>piece===i);
export const correctCount=pieces=>pieces.filter((piece,i)=>piece===i).length;
export function shuffle(random=Math.random){const pieces=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=Math.floor(random()*(i+1));[pieces[i],pieces[j]]=[pieces[j],pieces[i]];}if(solved(pieces))[pieces[0],pieces[1]]=[pieces[1],pieces[0]];return pieces;}
export function swap(pieces,a,b){if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=6||b>=6)return pieces;const next=[...pieces];[next[a],next[b]]=[next[b],next[a]];return next;}
export function help(pieces){const index=pieces.findIndex((piece,i)=>piece!==i);return index<0?pieces:swap(pieces,index,pieces.indexOf(index));}
