export const createSign=()=>({name:'',caption:'우리 가족의 따뜻한 한 끼',theme:'green',font:'simple',motif:'omi'});
export function updateSign(state,patch){const next={...state};for(const [key,max]of [['name',12],['caption',24]])if(typeof patch[key]==='string')next[key]=[...patch[key].replace(/[\r\n\t]/g,' ')].slice(0,max).join('');for(const [key,values]of [['theme',['green','brick','gold']],['font',['simple','serif']],['motif',['omi','sprout','none']]])if(values.includes(patch[key]))next[key]=patch[key];return next;}
export const displayName=state=>state.name.trim()||'우리 집 오리탕';
